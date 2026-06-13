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
exports.SuppliersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SuppliersService = class SuppliersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    list() {
        return this.prisma.supplier.findMany({ orderBy: { createdAt: 'desc' } });
    }
    create(dto) {
        var _a, _b;
        return this.prisma.supplier.create({
            data: {
                name: dto.name.trim(),
                contactNo: dto.contactNo.trim(),
                address: (_a = dto.address) === null || _a === void 0 ? void 0 : _a.trim(),
                gstNo: ((_b = dto.gstNo) === null || _b === void 0 ? void 0 : _b.trim()) || undefined,
            },
        });
    }
    async update(id, dto) {
        var _a, _b, _c, _d;
        const exists = await this.prisma.supplier.findUnique({ where: { id } });
        if (!exists)
            throw new common_1.NotFoundException('Supplier not found');
        return this.prisma.supplier.update({
            where: { id },
            data: {
                name: (_a = dto.name) === null || _a === void 0 ? void 0 : _a.trim(),
                contactNo: (_b = dto.contactNo) === null || _b === void 0 ? void 0 : _b.trim(),
                address: (_c = dto.address) === null || _c === void 0 ? void 0 : _c.trim(),
                gstNo: (_d = dto.gstNo) === null || _d === void 0 ? void 0 : _d.trim(),
            },
        });
    }
};
exports.SuppliersService = SuppliersService;
exports.SuppliersService = SuppliersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SuppliersService);
//# sourceMappingURL=suppliers.service.js.map