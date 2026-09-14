"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const health_controller_1 = require("./health/health.controller");
const prisma_module_1 = require("./prisma/prisma.module");
const keyvault_module_1 = require("./keyvault/keyvault.module");
const products_module_1 = require("./products/products.module");
const sales_module_1 = require("./sales/sales.module");
const inventory_module_1 = require("./inventory/inventory.module");
const auth_module_1 = require("./auth/auth.module");
const jwt_auth_guard_1 = require("./auth/jwt-auth.guard");
const roles_guard_1 = require("./auth/roles.guard");
const users_module_1 = require("./users/users.module");
const reports_module_1 = require("./reports/reports.module");
const purchase_orders_module_1 = require("./purchase-orders/purchase-orders.module");
const customers_module_1 = require("./customers/customers.module");
const suppliers_module_1 = require("./suppliers/suppliers.module");
const platform_module_1 = require("./platform/platform.module");
const stores_module_1 = require("./stores/stores.module");
const gs1_module_1 = require("./gs1/gs1.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            // KeyVaultModule is @Global — available everywhere without re-importing
            keyvault_module_1.KeyVaultModule,
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            products_module_1.ProductsModule,
            sales_module_1.SalesModule,
            inventory_module_1.InventoryModule,
            reports_module_1.ReportsModule,
            purchase_orders_module_1.PurchaseOrdersModule,
            customers_module_1.CustomersModule,
            suppliers_module_1.SuppliersModule,
            platform_module_1.PlatformModule,
            stores_module_1.StoresModule,
            gs1_module_1.Gs1Module,
        ],
        controllers: [health_controller_1.HealthController],
        providers: [
            { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard },
            { provide: core_1.APP_GUARD, useClass: roles_guard_1.RolesGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map