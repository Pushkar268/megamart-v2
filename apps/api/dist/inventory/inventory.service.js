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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let InventoryService = class InventoryService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getInventory(tenantId, storeId, productId) {
        // tenantId proves the product belongs to the caller's tenant catalog;
        // storeId is already caller-scoped by the controller (assertStoreInScope).
        const product = await this.prisma.product.findFirst({ where: { id: productId, tenantId } });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        const inventory = await this.prisma.storeInventory.findUnique({
            where: { productId_storeId: { productId, storeId } },
        });
        if (!inventory)
            throw new common_1.NotFoundException('Inventory not found');
        return inventory;
    }
    async adjust(tenantId, storeId, dto) {
        if (!Number.isInteger(dto.delta) || dto.delta === 0) {
            throw new common_1.BadRequestException('Delta must be a non-zero integer');
        }
        const reason = dto.reason.trim();
        if (!reason)
            throw new common_1.BadRequestException('Reason is required');
        return this.prisma.$transaction(async (tx) => {
            const product = await tx.product.findFirst({ where: { id: dto.productId, tenantId } });
            if (!product)
                throw new common_1.NotFoundException('Product not found');
            let inventory = await tx.storeInventory.findUnique({
                where: { productId_storeId: { productId: dto.productId, storeId } },
            });
            if (!inventory) {
                if (dto.delta < 0) {
                    throw new common_1.BadRequestException('Stock cannot go negative');
                }
                inventory = await tx.storeInventory.create({
                    data: {
                        productId: dto.productId,
                        storeId,
                        quantity: 0,
                        reorderLevel: 0,
                    },
                });
            }
            // Atomic non-negative guard (SEC / race-safe)
            const updatedCount = await tx.storeInventory.updateMany({
                where: {
                    productId: dto.productId,
                    storeId,
                    ...(dto.delta < 0 ? { quantity: { gte: Math.abs(dto.delta) } } : {}),
                },
                data: { quantity: { increment: dto.delta } },
            });
            if (updatedCount.count === 0) {
                throw new common_1.BadRequestException('Stock cannot go negative');
            }
            await tx.stockAdjustment.create({
                data: {
                    productId: dto.productId,
                    storeId,
                    delta: dto.delta,
                    reason,
                    notes: dto.notes?.trim() || undefined,
                },
            });
            const updated = await tx.storeInventory.findUnique({
                where: { productId_storeId: { productId: dto.productId, storeId } },
            });
            if (!updated)
                throw new common_1.NotFoundException('Inventory not found');
            return updated;
        });
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map