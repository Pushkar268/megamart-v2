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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const roles_guard_1 = require("../auth/roles.guard");
const current_user_decorator_1 = require("../auth/current-user.decorator");
const tenant_scope_util_1 = require("../auth/tenant-scope.util");
const create_barcode_dto_1 = require("./dto/create-barcode.dto");
const create_product_dto_1 = require("./dto/create-product.dto");
const update_product_dto_1 = require("./dto/update-product.dto");
const quick_intake_dto_1 = require("./dto/quick-intake.dto");
const products_service_1 = require("./products.service");
const READ_ROLES = [
    'TENANT_ADMIN',
    'TENANT_MANAGER',
    'STORE_MANAGER',
    'CASHIER',
    'INVENTORY_USER',
    'REPORTING_USER',
];
let ProductsController = class ProductsController {
    productsService;
    constructor(productsService) {
        this.productsService = productsService;
    }
    createProduct(user, dto) {
        return this.productsService.createProduct((0, tenant_scope_util_1.requireTenantId)(user), dto);
    }
    /**
     * POS Quick Intake — scan a GTIN barcode to auto-create a product with
     * GS1 metadata pre-fill. Atomic: Product + Barcode + StoreInventory created
     * in a single transaction. Idempotent: returns existing product if already catalogued.
     *
     * Store is resolved from dto.storeId or X-Store-Id header, validated against
     * the caller's JWT-derived storeIds (no client-trusted store selection).
     */
    quickIntake(user, dto, headerStoreId) {
        const tenantId = (0, tenant_scope_util_1.requireTenantId)(user);
        const storeId = (0, tenant_scope_util_1.resolveActiveStoreId)(user, dto.storeId, headerStoreId);
        return this.productsService.quickIntake(tenantId, storeId, dto);
    }
    listProducts(user) {
        return this.productsService.listProducts((0, tenant_scope_util_1.requireTenantId)(user));
    }
    // Must be registered before :id (SEC / routing correctness)
    findByBarcode(user, value) {
        return this.productsService.findByBarcode((0, tenant_scope_util_1.requireTenantId)(user), value);
    }
    getProduct(user, id) {
        return this.productsService.getProduct((0, tenant_scope_util_1.requireTenantId)(user), id);
    }
    updateProduct(user, id, dto) {
        return this.productsService.updateProduct((0, tenant_scope_util_1.requireTenantId)(user), id, dto);
    }
    addBarcode(user, id, dto) {
        return this.productsService.addBarcode((0, tenant_scope_util_1.requireTenantId)(user), id, dto);
    }
};
exports.ProductsController = ProductsController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_product_dto_1.CreateProductDto]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "createProduct", null);
__decorate([
    (0, common_1.Post)('quick-intake'),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'CASHIER'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-store-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, quick_intake_dto_1.QuickIntakeDto, String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "quickIntake", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(...READ_ROLES),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "listProducts", null);
__decorate([
    (0, common_1.Get)('barcodes/:value'),
    (0, roles_decorator_1.Roles)(...READ_ROLES),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('value')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "findByBarcode", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(...READ_ROLES),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "getProduct", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_product_dto_1.UpdateProductDto]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "updateProduct", null);
__decorate([
    (0, common_1.Post)(':id/barcodes'),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, create_barcode_dto_1.CreateBarcodeDto]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "addBarcode", null);
exports.ProductsController = ProductsController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('products'),
    __metadata("design:paramtypes", [products_service_1.ProductsService])
], ProductsController);
//# sourceMappingURL=products.controller.js.map