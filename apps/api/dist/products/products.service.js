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
var ProductsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const gs1_service_1 = require("../gs1/gs1.service");
let ProductsService = ProductsService_1 = class ProductsService {
    prisma;
    gs1Service;
    logger = new common_1.Logger(ProductsService_1.name);
    constructor(prisma, gs1Service) {
        this.prisma = prisma;
        this.gs1Service = gs1Service;
    }
    async resolveCategoryId(tenantId, categoryId) {
        if (categoryId) {
            const existing = await this.prisma.category.findFirst({ where: { id: categoryId, tenantId } });
            if (!existing)
                throw new common_1.BadRequestException('Invalid categoryId');
            return existing.id;
        }
        const general = await this.prisma.category.findUnique({
            where: { tenantId_name: { tenantId, name: 'General' } },
        });
        if (general)
            return general.id;
        const created = await this.prisma.category.create({ data: { tenantId, name: 'General' } });
        return created.id;
    }
    async createProduct(tenantId, dto) {
        const sku = dto.sku.trim().toUpperCase();
        if (!sku)
            throw new common_1.BadRequestException('SKU is required');
        const exists = await this.prisma.product.findUnique({ where: { tenantId_sku: { tenantId, sku } } });
        if (exists)
            throw new common_1.ConflictException('SKU already exists');
        const categoryId = await this.resolveCategoryId(tenantId, dto.categoryId);
        const barcodes = dto.barcodes || [];
        for (const b of barcodes) {
            const value = b.value.trim();
            if (!value)
                throw new common_1.BadRequestException('Barcode value is required');
            const taken = await this.prisma.barcode.findUnique({ where: { tenantId_value: { tenantId, value } } });
            if (taken)
                throw new common_1.ConflictException(`Barcode already exists: ${value}`);
        }
        try {
            return await this.prisma.product.create({
                data: {
                    tenantId,
                    sku,
                    name: dto.name.trim(),
                    categoryId,
                    price: dto.price,
                    cost: dto.cost,
                    taxPercent: dto.taxPercent ?? 0,
                    barcodes: barcodes.length > 0
                        ? {
                            create: barcodes.map((b, index) => ({
                                tenantId,
                                value: b.value.trim(),
                                type: b.type || 'EAN-13',
                                isPrimary: b.isPrimary ?? index === 0,
                            })),
                        }
                        : undefined,
                },
                include: { barcodes: true, storeInventory: true, category: true },
            });
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                throw new common_1.ConflictException('SKU or barcode already exists');
            }
            throw e;
        }
    }
    async listProducts(tenantId) {
        return this.prisma.product.findMany({
            where: { tenantId },
            include: { barcodes: true, storeInventory: true, category: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getProduct(tenantId, id) {
        const product = await this.prisma.product.findFirst({
            where: { id, tenantId },
            include: { barcodes: true, storeInventory: true, category: true },
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        return product;
    }
    async updateProduct(tenantId, id, dto) {
        const exists = await this.prisma.product.findFirst({ where: { id, tenantId } });
        if (!exists)
            throw new common_1.NotFoundException('Product not found');
        return this.prisma.product.update({
            where: { id },
            data: {
                name: dto.name?.trim(),
                price: dto.price,
                cost: dto.cost,
                taxPercent: dto.taxPercent,
            },
            include: { barcodes: true, storeInventory: true, category: true },
        });
    }
    async addBarcode(tenantId, productId, dto) {
        const product = await this.prisma.product.findFirst({ where: { id: productId, tenantId } });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        const value = dto.value.trim();
        if (!value)
            throw new common_1.BadRequestException('Barcode value is required');
        const existing = await this.prisma.barcode.findUnique({ where: { tenantId_value: { tenantId, value } } });
        if (existing)
            throw new common_1.ConflictException('Barcode already exists');
        if (dto.isPrimary) {
            await this.prisma.barcode.updateMany({
                where: { productId, isPrimary: true },
                data: { isPrimary: false },
            });
        }
        try {
            return await this.prisma.barcode.create({
                data: {
                    tenantId,
                    productId,
                    value,
                    type: dto.type || 'EAN-13',
                    isPrimary: !!dto.isPrimary,
                },
            });
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                throw new common_1.ConflictException('Barcode already exists');
            }
            throw e;
        }
    }
    async findByBarcode(tenantId, value) {
        const barcode = await this.prisma.barcode.findUnique({
            where: { tenantId_value: { tenantId, value: value.trim() } },
            include: { product: { include: { barcodes: true, storeInventory: true, category: true } } },
        });
        if (!barcode || barcode.status !== 'ACTIVE') {
            throw new common_1.NotFoundException('Barcode not found');
        }
        return barcode.product;
    }
    /**
     * POS Quick Intake — scans a GTIN, auto-populates product details from the
     * global GS1 master, and atomically creates Product + Barcode + StoreInventory
     * in a single transaction. Idempotent: if the barcode already exists for this
     * tenant the existing product is returned (action = ALREADY_EXISTS).
     *
     * Security: storeId is validated externally via assertStoreInScope before
     * this method is called (enforced in the controller).
     */
    async quickIntake(tenantId, storeId, dto) {
        const gtin = dto.gtin.trim();
        // ── 1. Idempotency: barcode already catalogued for this tenant ────────
        const existing = await this.prisma.barcode.findUnique({
            where: { tenantId_value: { tenantId, value: gtin } },
            include: {
                product: {
                    include: {
                        barcodes: true,
                        storeInventory: { where: { storeId } },
                        category: true,
                    },
                },
            },
        });
        if (existing && existing.status === 'ACTIVE') {
            const inv = existing.product.storeInventory[0];
            return {
                action: 'ALREADY_EXISTS',
                product: {
                    id: existing.product.id,
                    sku: existing.product.sku,
                    name: existing.product.name,
                    price: Number(existing.product.price),
                    taxPercent: Number(existing.product.taxPercent),
                    status: existing.product.status,
                    category: existing.product.category,
                    barcodes: existing.product.barcodes.map((b) => ({
                        id: b.id,
                        value: b.value,
                        type: b.type,
                        isPrimary: b.isPrimary,
                    })),
                },
                storeInventory: {
                    storeId,
                    quantity: inv?.quantity ?? 0,
                },
            };
        }
        // ── 2. Fetch GS1 metadata (local cache → Open Food Facts fallback) ────
        let gs1Meta;
        try {
            const gs1 = await this.gs1Service.findByGtin(gtin);
            gs1Meta = {
                productName: gs1.productName,
                brandName: gs1.brandName,
                imageUrl: gs1.imageUrl,
                source: gs1.source,
                confidenceScore: gs1.confidenceScore,
            };
        }
        catch {
            this.logger.warn(`No GS1 metadata for GTIN ${gtin} — continuing with minimal product data`);
        }
        // ── 3. Resolve product name (override > GS1 > GTIN fallback) ─────────
        const productName = dto.nameOverride?.trim() || gs1Meta?.productName || `Product ${gtin}`;
        // ── 4. Resolve category ───────────────────────────────────────────────
        const categoryId = await this.resolveCategoryId(tenantId, dto.categoryId);
        // ── 5. Generate unique SKU from GTIN ──────────────────────────────────
        const sku = `GTIN-${gtin}`;
        const skuExists = await this.prisma.product.findUnique({ where: { tenantId_sku: { tenantId, sku } } });
        if (skuExists) {
            // Edge case: same GTIN previously added with different barcode record — merge barcode
            throw new common_1.ConflictException(`Product with SKU ${sku} already exists. Use PATCH /products/:id/barcodes to add this barcode.`);
        }
        // ── 6. Atomic transaction: Product + Barcode + StoreInventory ─────────
        const result = await this.prisma.$transaction(async (tx) => {
            const product = await tx.product.create({
                data: {
                    tenantId,
                    sku,
                    name: productName,
                    categoryId,
                    price: dto.price,
                    cost: dto.cost ?? 0,
                    taxPercent: dto.taxPercent ?? 0,
                    barcodes: {
                        create: {
                            tenantId,
                            value: gtin,
                            type: 'EAN-13',
                            isPrimary: true,
                        },
                    },
                },
                include: { barcodes: true, category: true },
            });
            const inventory = await tx.storeInventory.create({
                data: {
                    storeId,
                    productId: product.id,
                    quantity: dto.initialQty ?? 0,
                    reorderLevel: 0,
                },
            });
            return { product, inventory };
        });
        return {
            action: 'CREATED',
            product: {
                id: result.product.id,
                sku: result.product.sku,
                name: result.product.name,
                price: Number(result.product.price),
                taxPercent: Number(result.product.taxPercent),
                status: result.product.status,
                category: result.product.category,
                barcodes: result.product.barcodes.map((b) => ({
                    id: b.id,
                    value: b.value,
                    type: b.type,
                    isPrimary: b.isPrimary,
                })),
            },
            storeInventory: {
                storeId,
                quantity: result.inventory.quantity,
            },
            gs1Metadata: gs1Meta,
        };
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = ProductsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        gs1_service_1.Gs1Service])
], ProductsService);
//# sourceMappingURL=products.service.js.map