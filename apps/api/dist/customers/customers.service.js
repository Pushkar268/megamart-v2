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
exports.CustomersService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let CustomersService = class CustomersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    list(tenantId) {
        return this.prisma.customer.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } });
    }
    async create(tenantId, dto) {
        const mobile = dto.mobile.replace(/\D/g, '');
        if (mobile.length < 8)
            throw new common_1.BadRequestException('Mobile is required');
        try {
            return await this.prisma.customer.create({
                data: { tenantId, name: dto.name.trim(), mobile },
            });
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                throw new common_1.ConflictException('Customer mobile already exists');
            }
            throw e;
        }
    }
    async update(tenantId, id, dto) {
        const exists = await this.prisma.customer.findFirst({ where: { id, tenantId } });
        if (!exists)
            throw new common_1.NotFoundException('Customer not found');
        const mobile = dto.mobile ? dto.mobile.replace(/\D/g, '') : undefined;
        if (dto.mobile !== undefined && (!mobile || mobile.length < 8)) {
            throw new common_1.BadRequestException('Mobile is required');
        }
        try {
            return await this.prisma.customer.update({
                where: { id },
                data: {
                    name: dto.name?.trim(),
                    mobile,
                },
            });
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                throw new common_1.ConflictException('Customer mobile already exists');
            }
            throw e;
        }
    }
};
exports.CustomersService = CustomersService;
exports.CustomersService = CustomersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CustomersService);
//# sourceMappingURL=customers.service.js.map