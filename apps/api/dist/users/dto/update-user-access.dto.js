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
exports.UpdateUserAccessDto = exports.AccessLevelDto = void 0;
const class_validator_1 = require("class-validator");
var AccessLevelDto;
(function (AccessLevelDto) {
    AccessLevelDto["NONE"] = "NONE";
    AccessLevelDto["READ"] = "READ";
    AccessLevelDto["FULL"] = "FULL";
})(AccessLevelDto || (exports.AccessLevelDto = AccessLevelDto = {}));
class UpdateUserAccessDto {
    products;
    inventory;
    sales;
    users;
    reports;
    purchaseOrders;
}
exports.UpdateUserAccessDto = UpdateUserAccessDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(AccessLevelDto),
    __metadata("design:type", String)
], UpdateUserAccessDto.prototype, "products", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(AccessLevelDto),
    __metadata("design:type", String)
], UpdateUserAccessDto.prototype, "inventory", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(AccessLevelDto),
    __metadata("design:type", String)
], UpdateUserAccessDto.prototype, "sales", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(AccessLevelDto),
    __metadata("design:type", String)
], UpdateUserAccessDto.prototype, "users", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(AccessLevelDto),
    __metadata("design:type", String)
], UpdateUserAccessDto.prototype, "reports", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(AccessLevelDto),
    __metadata("design:type", String)
], UpdateUserAccessDto.prototype, "purchaseOrders", void 0);
//# sourceMappingURL=update-user-access.dto.js.map