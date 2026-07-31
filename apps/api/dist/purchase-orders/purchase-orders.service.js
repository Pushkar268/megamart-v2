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
exports.PurchaseOrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PurchaseOrdersService = class PurchaseOrdersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generatePoNumber(tx) {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const datePart = `${yyyy}${mm}${dd}`;
        const start = new Date(yyyy, now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const end = new Date(yyyy, now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
        const count = await tx.purchaseOrder.count({
            where: { createdAt: { gte: start, lt: end } },
        });
        return `PO-${datePart}-${String(count + 1).padStart(4, '0')}`;
    }
    async create(userId, dto) {
        var _a, _b;
        if (!((_a = dto.items) === null || _a === void 0 ? void 0 : _a.length))
            throw new common_1.BadRequestException('At least one item is required');
        if (!((_b = dto.supplierName) === null || _b === void 0 ? void 0 : _b.trim()))
            throw new common_1.BadRequestException('Supplier name is required');
        const productIds = dto.items.map((i) => i.productId);
        const products = await this.prisma.product.findMany({
            where: { id: { in: productIds } },
        });
        if (products.length !== productIds.length) {
            throw new common_1.NotFoundException('One or more products not found');
        }
        return this.prisma.$transaction(async (tx) => {
            var _a, _b, _c;
            const poNumber = await this.generatePoNumber(tx);
            const items = dto.items.map((i) => {
                const quantity = Number(i.quantity);
                const unitCost = Number(i.unitCost);
                const lineTotal = quantity * unitCost;
                return {
                    productId: i.productId,
                    quantity,
                    receivedQty: 0,
                    unitCost,
                    lineTotal,
                };
            });
            const totalAmount = items.reduce((sum, i) => sum + i.lineTotal, 0);
            return tx.purchaseOrder.create({
                data: {
                    poNumber,
                    supplierName: dto.supplierName.trim(),
                    supplierMobile: ((_a = dto.supplierMobile) === null || _a === void 0 ? void 0 : _a.trim()) || undefined,
                    supplierEmail: ((_b = dto.supplierEmail) === null || _b === void 0 ? void 0 : _b.trim()) || undefined,
                    notes: ((_c = dto.notes) === null || _c === void 0 ? void 0 : _c.trim()) || undefined,
                    status: 'SENT',
                    totalAmount,
                    createdById: userId,
                    items: { create: items },
                },
                include: { items: { include: { product: true } }, createdBy: true },
            });
        });
    }
    async list() {
        return this.prisma.purchaseOrder.findMany({
            include: { items: { include: { product: true } }, createdBy: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getById(id) {
        const po = await this.prisma.purchaseOrder.findUnique({
            where: { id },
            include: { items: { include: { product: true } }, createdBy: true },
        });
        if (!po)
            throw new common_1.NotFoundException('Purchase order not found');
        return po;
    }
    async receive(id, dto) {
        var _a;
        const po = await this.prisma.purchaseOrder.findUnique({
            where: { id },
            include: { items: true },
        });
        if (!po)
            throw new common_1.NotFoundException('Purchase order not found');
        if (!((_a = dto.items) === null || _a === void 0 ? void 0 : _a.length))
            throw new common_1.BadRequestException('At least one receive row is required');
        return this.prisma.$transaction(async (tx) => {
            for (const incoming of dto.items) {
                const poItem = po.items.find((x) => x.id === incoming.purchaseOrderItemId);
                if (!poItem)
                    throw new common_1.BadRequestException(`Invalid item: ${incoming.purchaseOrderItemId}`);
                const qtyReceived = Number(incoming.qtyReceived);
                const pending = Number(poItem.quantity || 0) - Number(poItem.receivedQty || 0);
                if (qtyReceived <= 0)
                    throw new common_1.BadRequestException('qtyReceived must be greater than 0');
                if (qtyReceived > pending) {
                    throw new common_1.BadRequestException(`Received qty exceeds pending qty for item ${poItem.id}`);
                }
                const unitCost = Number(incoming.unitCost);
                if (unitCost < 0)
                    throw new common_1.BadRequestException('Cost values cannot be negative');
                const batchNo = String(incoming.batchNo || '').trim();
                if (!batchNo)
                    throw new common_1.BadRequestException('Batch no is required');
                const totalCost = Number((qtyReceived * unitCost).toFixed(2));
                await tx.purchaseOrderItem.update({
                    where: { id: poItem.id },
                    data: {
                        receivedQty: { increment: qtyReceived },
                        unitCost,
                        lineTotal: Number(poItem.quantity || 0) * unitCost,
                    },
                });
                await tx.inventoryBatch.create({
                    data: {
                        productId: poItem.productId,
                        purchaseOrderId: po.id,
                        purchaseOrderItemId: poItem.id,
                        batchNo,
                        productionDate: incoming.productionDate ? new Date(incoming.productionDate) : undefined,
                        expiryDate: incoming.expiryDate ? new Date(incoming.expiryDate) : undefined,
                        qtyReceived,
                        qtyOnHand: qtyReceived,
                        unitCost,
                        totalCost,
                    },
                });
                const existingInv = await tx.inventoryItem.findUnique({
                    where: { productId: poItem.productId },
                });
                if (existingInv) {
                    await tx.inventoryItem.update({
                        where: { productId: poItem.productId },
                        data: { quantity: { increment: qtyReceived } },
                    });
                }
                else {
                    await tx.inventoryItem.create({
                        data: {
                            productId: poItem.productId,
                            quantity: qtyReceived,
                            reorderLevel: 0,
                        },
                    });
                }
                await tx.stockAdjustment.create({
                    data: {
                        productId: poItem.productId,
                        delta: qtyReceived,
                        reason: 'PURCHASE_RECEIPT',
                        notes: `PO ${po.poNumber} | Batch ${batchNo}`,
                    },
                });
            }
            const latest = await tx.purchaseOrder.findUnique({
                where: { id: po.id },
                include: { items: true },
            });
            if (!latest)
                throw new common_1.NotFoundException('Purchase order not found');
            const totalOrdered = latest.items.reduce((s, i) => s + Number(i.quantity || 0), 0);
            const totalReceived = latest.items.reduce((s, i) => s + Number(i.receivedQty || 0), 0);
            const status = totalReceived === 0 ? 'SENT' : totalReceived < totalOrdered ? 'PARTIALLY_RECEIVED' : 'RECEIVED';
            return tx.purchaseOrder.update({
                where: { id: po.id },
                data: { status },
                include: { items: { include: { product: true } }, createdBy: true },
            });
        });
    }
};
exports.PurchaseOrdersService = PurchaseOrdersService;
exports.PurchaseOrdersService = PurchaseOrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PurchaseOrdersService);
//# sourceMappingURL=purchase-orders.service.js.map