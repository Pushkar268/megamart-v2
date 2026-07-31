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
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateInvoiceNo(tx) {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const datePart = `${yyyy}${mm}${dd}`;
        const dayStart = new Date(yyyy, now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const nextDayStart = new Date(yyyy, now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
        const todayCount = await tx.sale.count({
            where: {
                createdAt: {
                    gte: dayStart,
                    lt: nextDayStart,
                },
            },
        });
        const seq = String(todayCount + 1).padStart(4, '0');
        return `GBS-${datePart}-${seq}`;
    }
    async createSale(dto) {
        var _a;
        if (!dto.items || dto.items.length === 0) {
            throw new common_1.BadRequestException('Sale must have at least one item');
        }
        const productIds = dto.items.map((i) => i.productId);
        const products = await this.prisma.product.findMany({
            where: { id: { in: productIds } },
            include: { inventory: true },
        });
        if (products.length !== productIds.length) {
            throw new common_1.NotFoundException('One or more products not found');
        }
        const productMap = new Map(products.map((p) => [p.id, p]));
        let subtotal = 0;
        let taxAmount = 0;
        const saleItemsData = dto.items.map((item) => {
            const product = productMap.get(item.productId);
            if (!product.inventory)
                throw new common_1.BadRequestException('Inventory missing for product');
            if (product.inventory.quantity < item.quantity) {
                throw new common_1.BadRequestException(`Insufficient stock for product ${product.sku}`);
            }
            const unitPrice = Number(product.price);
            const lineSubtotal = unitPrice * item.quantity;
            const lineTax = (lineSubtotal * Number(product.taxPercent)) / 100;
            subtotal += lineSubtotal;
            taxAmount += lineTax;
            return {
                productId: product.id,
                quantity: item.quantity,
                unitPrice,
                taxPercent: Number(product.taxPercent),
                lineTotal: lineSubtotal + lineTax,
            };
        });
        const discountAmount = (_a = dto.discountAmount) !== null && _a !== void 0 ? _a : 0;
        const totalAmount = subtotal + taxAmount - discountAmount;
        if (totalAmount < 0) {
            throw new common_1.BadRequestException('Total amount cannot be negative');
        }
        if (Number(dto.payment.amount) !== Number(totalAmount)) {
            throw new common_1.BadRequestException('Payment amount must equal invoice total');
        }
        return this.prisma.$transaction(async (tx) => {
            var _a, _b;
            const invoiceNo = await this.generateInvoiceNo(tx);
            if (dto.customerMobile) {
                const mobile = String(dto.customerMobile).replace(/\D/g, '');
                if (mobile) {
                    const existing = await tx.customer.findUnique({ where: { mobile } });
                    if (!existing) {
                        await tx.customer.create({
                            data: {
                                name: ((_a = dto.customerName) === null || _a === void 0 ? void 0 : _a.trim()) || 'Walk-in Customer',
                                mobile,
                            },
                        });
                    }
                    else if (((_b = dto.customerName) === null || _b === void 0 ? void 0 : _b.trim()) && existing.name !== dto.customerName.trim()) {
                        await tx.customer.update({
                            where: { id: existing.id },
                            data: { name: dto.customerName.trim() },
                        });
                    }
                }
            }
            const sale = await tx.sale.create({
                data: {
                    invoiceNo,
                    totalAmount,
                    taxAmount,
                    discountAmount,
                    items: { create: saleItemsData },
                    payment: {
                        create: {
                            method: dto.payment.method,
                            amount: dto.payment.amount,
                            upiTransactionId: dto.payment.upiTransactionId,
                            cardLast4: dto.payment.cardLast4,
                        },
                    },
                },
                include: { items: true, payment: true },
            });
            for (const item of dto.items) {
                await tx.inventoryItem.update({
                    where: { productId: item.productId },
                    data: { quantity: { decrement: item.quantity } },
                });
            }
            return sale;
        });
    }
    async refundSale(saleId, reason, notes) {
        const sale = await this.prisma.sale.findUnique({
            where: { id: saleId },
            include: { items: true },
        });
        if (!sale)
            throw new common_1.NotFoundException('Sale not found');
        if (sale.status === 'REFUNDED') {
            throw new common_1.BadRequestException('Sale already refunded');
        }
        return this.prisma.$transaction(async (tx) => {
            const updatedSale = await tx.sale.update({
                where: { id: saleId },
                data: { status: 'REFUNDED' },
                include: { items: true, payment: true },
            });
            for (const item of sale.items) {
                await tx.inventoryItem.update({
                    where: { productId: item.productId },
                    data: { quantity: { increment: item.quantity } },
                });
                await tx.stockAdjustment.create({
                    data: {
                        productId: item.productId,
                        delta: item.quantity,
                        reason,
                        notes,
                    },
                });
            }
            return updatedSale;
        });
    }
    async listSales() {
        return this.prisma.sale.findMany({
            include: { payment: true, items: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getSale(id) {
        const sale = await this.prisma.sale.findUnique({
            where: { id },
            include: { payment: true, items: { include: { product: true } } },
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