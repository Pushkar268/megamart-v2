"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SalesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SalesService = class SalesService {
    prisma;
    createKeys = new Map();
    constructor(prisma) {
        this.prisma = prisma;
    }
    money(n) {
        return Number(Number(n).toFixed(2));
    }
    consumeCreateKey(key) {
        if (!key)
            return;
        const normalized = key.trim().slice(0, 128);
        if (!normalized)
            return;
        const existing = this.createKeys.get(normalized);
        if (existing && Date.now() - existing.at < 24 * 60 * 60 * 1000) {
            throw new common_1.ConflictException('Duplicate sale request (idempotency key)');
        }
    }
    storeCreateKey(key, saleId) {
        if (!key)
            return;
        const normalized = key.trim().slice(0, 128);
        if (!normalized)
            return;
        this.createKeys.set(normalized, { at: Date.now(), saleId, payload: null });
        if (this.createKeys.size > 5000) {
            const cutoff = Date.now() - 24 * 60 * 60 * 1000;
            for (const [k, v] of this.createKeys) {
                if (v.at < cutoff)
                    this.createKeys.delete(k);
            }
        }
    }
    // Invoice numbers are scoped per store (Sale.@@unique([storeId, invoiceNo])),
    // so this counter's contention is bounded to one store's daily traffic
    // rather than the whole platform's.
    async generateInvoiceNo(tx, storeId) {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const datePart = `${yyyy}${mm}${dd}`;
        const dayStart = new Date(yyyy, now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const nextDayStart = new Date(yyyy, now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
        const todayCount = await tx.sale.count({
            where: {
                storeId,
                createdAt: {
                    gte: dayStart,
                    lt: nextDayStart,
                },
            },
        });
        const seq = String(todayCount + 1).padStart(4, '0');
        return `GBS-${datePart}-${seq}`;
    }
    async createSale(tenantId, storeId, userId, dto, idempotencyKey) {
        if (!dto.items || dto.items.length === 0) {
            throw new common_1.BadRequestException('Sale must have at least one item');
        }
        this.consumeCreateKey(idempotencyKey);
        // Merge duplicate product lines (SEC: server-side totals)
        const qtyByProduct = new Map();
        for (const item of dto.items) {
            const qty = Number(item.quantity);
            if (!Number.isInteger(qty) || qty < 1) {
                throw new common_1.BadRequestException('Invalid item quantity');
            }
            qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + qty);
        }
        const productIds = [...qtyByProduct.keys()];
        // tenantId here is the IDOR guard: a product ID from another tenant's
        // catalog simply won't be found, not silently sold.
        const products = await this.prisma.product.findMany({
            where: { id: { in: productIds }, tenantId, status: 'ACTIVE' },
            include: { storeInventory: { where: { storeId } } },
        });
        if (products.length !== productIds.length) {
            throw new common_1.NotFoundException('One or more products not found');
        }
        const productMap = new Map(products.map((p) => [p.id, p]));
        let subtotal = 0;
        let taxAmount = 0;
        const saleItemsData = productIds.map((productId) => {
            const product = productMap.get(productId);
            const quantity = qtyByProduct.get(productId);
            const inventory = product.storeInventory[0];
            if (!inventory)
                throw new common_1.BadRequestException(`Inventory missing for ${product.sku} at this store`);
            if (inventory.quantity < quantity) {
                throw new common_1.BadRequestException(`Insufficient stock for product ${product.sku}`);
            }
            const unitPrice = Number(product.price);
            const lineSubtotal = unitPrice * quantity;
            const lineTax = (lineSubtotal * Number(product.taxPercent)) / 100;
            subtotal += lineSubtotal;
            taxAmount += lineTax;
            return {
                productId: product.id,
                quantity,
                unitPrice,
                taxPercent: Number(product.taxPercent),
                lineTotal: this.money(lineSubtotal + lineTax),
            };
        });
        const discountAmount = this.money(dto.discountAmount ?? 0);
        const totalAmount = this.money(subtotal + taxAmount - discountAmount);
        if (totalAmount < 0) {
            throw new common_1.BadRequestException('Total amount cannot be negative');
        }
        if (this.money(dto.payment.amount) !== totalAmount) {
            throw new common_1.BadRequestException('Payment amount must equal invoice total');
        }
        const sale = await this.prisma.$transaction(async (tx) => {
            const invoiceNo = await this.generateInvoiceNo(tx, storeId);
            if (dto.customerMobile) {
                const mobile = String(dto.customerMobile).replace(/\D/g, '');
                if (mobile.length >= 8) {
                    const existing = await tx.customer.findUnique({
                        where: { tenantId_mobile: { tenantId, mobile } },
                    });
                    if (!existing) {
                        await tx.customer.create({
                            data: {
                                tenantId,
                                name: dto.customerName?.trim() || 'Walk-in Customer',
                                mobile,
                            },
                        });
                    }
                    else if (dto.customerName?.trim() && existing.name !== dto.customerName.trim()) {
                        await tx.customer.update({
                            where: { id: existing.id },
                            data: { name: dto.customerName.trim() },
                        });
                    }
                }
            }
            for (const item of saleItemsData) {
                const updated = await tx.storeInventory.updateMany({
                    where: {
                        productId: item.productId,
                        storeId,
                        quantity: { gte: item.quantity },
                    },
                    data: { quantity: { decrement: item.quantity } },
                });
                if (updated.count === 0) {
                    const product = productMap.get(item.productId);
                    throw new common_1.BadRequestException(`Insufficient stock for product ${product?.sku || item.productId}`);
                }
                await tx.stockAdjustment.create({
                    data: {
                        productId: item.productId,
                        storeId,
                        delta: -item.quantity,
                        reason: 'SALE',
                        notes: invoiceNo,
                    },
                });
            }
            return tx.sale.create({
                data: {
                    storeId,
                    invoiceNo,
                    totalAmount,
                    taxAmount: this.money(taxAmount),
                    discountAmount,
                    createdById: userId,
                    items: { create: saleItemsData },
                    payment: {
                        create: {
                            method: dto.payment.method,
                            amount: totalAmount,
                            upiTransactionId: dto.payment.upiTransactionId?.trim() || undefined,
                            cardLast4: dto.payment.cardLast4?.trim() || undefined,
                        },
                    },
                },
                include: { items: true, payment: true },
            });
        });
        this.storeCreateKey(idempotencyKey, sale.id);
        return sale;
    }
    async refundSale(storeIds, saleId, reason, notes) {
        const trimmedReason = reason.trim();
        if (!trimmedReason)
            throw new common_1.BadRequestException('Reason is required');
        return this.prisma.$transaction(async (tx) => {
            // storeIds here is the caller's authorized store list — a sale from
            // another store (or another tenant, transitively, since stores never
            // cross tenants) is simply not found, not refunded.
            const sale = await tx.sale.findFirst({
                where: { id: saleId, storeId: { in: storeIds } },
                include: { items: true },
            });
            if (!sale)
                throw new common_1.NotFoundException('Sale not found');
            if (sale.status === 'REFUNDED') {
                throw new common_1.ConflictException('Sale already refunded');
            }
            const updatedSale = await tx.sale.update({
                where: { id: saleId },
                data: { status: 'REFUNDED' },
                include: { items: true, payment: true },
            });
            for (const item of sale.items) {
                await tx.storeInventory.update({
                    where: { productId_storeId: { productId: item.productId, storeId: sale.storeId } },
                    data: { quantity: { increment: item.quantity } },
                });
                await tx.stockAdjustment.create({
                    data: {
                        productId: item.productId,
                        storeId: sale.storeId,
                        delta: item.quantity,
                        reason: trimmedReason,
                        notes: notes?.trim() || `Refund ${sale.invoiceNo}`,
                    },
                });
            }
            return updatedSale;
        });
    }
    async listSales(storeIds) {
        return this.prisma.sale.findMany({
            where: { storeId: { in: storeIds } },
            include: {
                payment: true,
                items: true,
                createdBy: {
                    select: { id: true, fullName: true, email: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getSale(storeIds, id) {
        const sale = await this.prisma.sale.findFirst({
            where: { id, storeId: { in: storeIds } },
            include: {
                payment: true,
                items: { include: { product: true } },
                createdBy: {
                    select: { id: true, fullName: true, email: true },
                },
            },
        });
        if (!sale)
            throw new common_1.NotFoundException('Sale not found');
        return sale;
    }
};
exports.SalesService = SalesService;
exports.SalesService = SalesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SalesService);
//# sourceMappingURL=sales.service.js.map