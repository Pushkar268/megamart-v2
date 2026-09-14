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
exports.PurchaseOrdersController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const roles_guard_1 = require("../auth/roles.guard");
const current_user_decorator_1 = require("../auth/current-user.decorator");
const active_store_decorator_1 = require("../auth/active-store.decorator");
const tenant_scope_util_1 = require("../auth/tenant-scope.util");
const create_purchase_order_dto_1 = require("./dto/create-purchase-order.dto");
const receive_purchase_order_dto_1 = require("./dto/receive-purchase-order.dto");
const purchase_orders_service_1 = require("./purchase-orders.service");
let PurchaseOrdersController = class PurchaseOrdersController {
    purchaseOrders;
    constructor(purchaseOrders) {
        this.purchaseOrders = purchaseOrders;
    }
    create(user, dto, activeStore) {
        const storeId = (0, tenant_scope_util_1.resolveActiveStoreId)(user, dto.storeId, activeStore);
        return this.purchaseOrders.create((0, tenant_scope_util_1.requireTenantId)(user), storeId, user.userId, dto);
    }
    list(user) {
        return this.purchaseOrders.list(user.storeIds ?? []);
    }
    getById(user, id) {
        return this.purchaseOrders.getById(user.storeIds ?? [], id);
    }
    receive(user, id, dto, idempotencyKey) {
        return this.purchaseOrders.receive(user.storeIds ?? [], id, dto, idempotencyKey);
    }
};
exports.PurchaseOrdersController = PurchaseOrdersController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN', 'STORE_MANAGER'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, active_store_decorator_1.ActiveStore)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_purchase_order_dto_1.CreatePurchaseOrderDto, Object]),
    __metadata("design:returntype", void 0)
], PurchaseOrdersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'INVENTORY_USER', 'REPORTING_USER'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PurchaseOrdersController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'INVENTORY_USER', 'REPORTING_USER'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], PurchaseOrdersController.prototype, "getById", null);
__decorate([
    (0, common_1.Post)(':id/receive'),
    (0, roles_decorator_1.Roles)('TENANT_ADMIN', 'STORE_MANAGER', 'INVENTORY_USER'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Headers)('idempotency-key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, receive_purchase_order_dto_1.ReceivePurchaseOrderDto, String]),
    __metadata("design:returntype", void 0)
], PurchaseOrdersController.prototype, "receive", null);
exports.PurchaseOrdersController = PurchaseOrdersController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('purchase-orders'),
    __metadata("design:paramtypes", [purchase_orders_service_1.PurchaseOrdersService])
], PurchaseOrdersController);
//# sourceMappingURL=purchase-orders.controller.js.map