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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = require("bcrypt");
const prisma_service_1 = require("../prisma/prisma.service");
let UsersService = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    toBool(value, fallback) {
        if (value === null || value === undefined)
            return fallback;
        if (typeof value === 'boolean')
            return value;
        const raw = String(value).toUpperCase().trim();
        if (raw === 'NONE')
            return false;
        if (raw === 'READ')
            return true;
        if (raw === 'FULL')
            return true;
        return fallback;
    }
    defaultAccessForRole(roleName) {
        const role = (roleName || '').toUpperCase();
        if (role === 'ADMIN') {
            return {
                products: true,
                inventory: true,
                sales: true,
                users: true,
                reports: true,
                purchaseOrders: true,
            };
        }
        if (role === 'MANAGER') {
            return {
                products: true,
                inventory: true,
                sales: true,
                users: false,
                reports: true,
                purchaseOrders: true,
            };
        }
        return {
            products: false,
            inventory: false,
            sales: true,
            users: false,
            reports: false,
            purchaseOrders: false,
        };
    }
    mapAccess(access, roleName) {
        const base = this.defaultAccessForRole(roleName);
        return {
            products: this.toBool(access === null || access === void 0 ? void 0 : access.products, base.products),
            inventory: this.toBool(access === null || access === void 0 ? void 0 : access.inventory, base.inventory),
            sales: this.toBool(access === null || access === void 0 ? void 0 : access.sales, base.sales),
            users: this.toBool(access === null || access === void 0 ? void 0 : access.users, base.users),
            reports: this.toBool(access === null || access === void 0 ? void 0 : access.reports, base.reports),
            purchaseOrders: this.toBool(access === null || access === void 0 ? void 0 : access.purchaseOrders, base.purchaseOrders),
        };
    }
    async listUsers() {
        return this.prisma.user.findMany({
            include: { role: true, moduleAccess: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createUser(dto) {
        const role = await this.prisma.role.findUnique({
            where: { name: dto.roleName.toUpperCase() },
        });
        if (!role)
            throw new common_1.BadRequestException('Invalid role');
        const existing = await this.prisma.user.findUnique({
            where: { email: dto.email.toLowerCase() },
        });
        if (existing)
            throw new common_1.BadRequestException('Email already exists');
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const base = this.defaultAccessForRole(role.name);
        return this.prisma.user.create({
            data: {
                fullName: dto.fullName,
                email: dto.email.toLowerCase(),
                passwordHash,
                roleId: role.id,
                moduleAccess: {
                    create: {
                        products: base.products,
                        inventory: base.inventory,
                        sales: base.sales,
                        users: base.users,
                        reports: base.reports,
                        purchaseOrders: base.purchaseOrders,
                    },
                },
            },
            include: { role: true, moduleAccess: true },
        });
    }
    async getUserAccess(userId, roleName, email) {
        var _a;
        if (!userId && !email)
            throw new common_1.BadRequestException('User identity missing');
        const where = userId ? { id: userId } : { email: (email || '').toLowerCase() };
        const user = await this.prisma.user.findUnique({
            where,
            include: { role: true, moduleAccess: true },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return this.mapAccess(user.moduleAccess, roleName || ((_a = user.role) === null || _a === void 0 ? void 0 : _a.name));
    }
    async getUserAccessByIdentity(identity) {
        return this.getUserAccess(identity.userId, identity.roleName, identity.email);
    }
    async updateUserAccess(userId, dto) {
        var _a, _b;
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { role: true },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const base = this.defaultAccessForRole((_a = user.role) === null || _a === void 0 ? void 0 : _a.name);
        const req = dto;
        const data = {
            products: this.toBool(req.products, base.products),
            inventory: this.toBool(req.inventory, base.inventory),
            sales: this.toBool(req.sales, base.sales),
            users: this.toBool(req.users, base.users),
            reports: this.toBool(req.reports, base.reports),
            purchaseOrders: this.toBool(req.purchaseOrders, base.purchaseOrders),
        };
        const access = await this.prisma.userModuleAccess.upsert({
            where: { userId },
            update: data,
            create: { userId, ...data },
        });
        return this.mapAccess(access, (_b = user.role) === null || _b === void 0 ? void 0 : _b.name);
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map