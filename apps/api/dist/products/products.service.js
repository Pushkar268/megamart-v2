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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ProductsService = class ProductsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createProduct(dto) {
        var _a;
        const exists = await this.prisma.product.findUnique({ where: { sku: dto.sku } });
        if (exists)
            throw new common_1.BadRequestException('SKU already exists');
        return this.prisma.product.create({
            data: {
                sku: dto.sku.trim(),
                name: dto.name.trim(),
                categoryId: dto.categoryId,
                price: dto.price,
                cost: dto.cost,
                taxPercent: (_a = dto.taxPercent) !== null && _a !== void 0 ? _a : 0,
                inventory: { create: { quantity: 0, reorderLevel: 0 } },
            },
            include: { barcodes: true, inventory: true },
        });
    }
    async listProducts() {
        return this.prisma.product.findMany({
            include: { barcodes: true, inventory: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getProduct(id) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: { barcodes: true, inventory: true },
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        return product;
    }
    async updateProduct(id, dto) {
        var _a;
        const exists = await this.prisma.product.findUnique({ where: { id } });
        if (!exists)
            throw new common_1.NotFoundException('Product not found');
        return this.prisma.product.update({
            where: { id },
            data: {
                name: (_a = dto.name) === null || _a === void 0 ? void 0 : _a.trim(),
                price: dto.price,
                cost: dto.cost,
                taxPercent: dto.taxPercent,
            },
            include: { barcodes: true, inventory: true },
        });
    }
    async addBarcode(productId, dto) {
        const product = await this.prisma.product.findUnique({ where: { id: productId } });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        const value = dto.value.trim();
        const existing = await this.prisma.barcode.findUnique({ where: { value } });
        if (existing)
            throw new common_1.BadRequestException('Barcode already exists');
        if (dto.isPrimary) {
            await this.prisma.barcode.updateMany({
                where: { productId, isPrimary: true },
                data: { isPrimary: false },
            });
        }
        return this.prisma.barcode.create({
            data: {
                productId,
                value,
                type: dto.type || 'EAN-13',
                isPrimary: !!dto.isPrimary,
            },
        });
    }
    async findByBarcode(value) {
        const barcode = await this.prisma.barcode.findUnique({
            where: { value },
            include: { product: { include: { barcodes: true, inventory: true } } },
        });
        if (!barcode)
            throw new common_1.NotFoundException('Barcode not found');
        return barcode.product;
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map