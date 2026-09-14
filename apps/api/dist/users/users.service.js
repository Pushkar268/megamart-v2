"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
const prisma_service_1 = require("../prisma/prisma.service");
const userSelect = {
    id: true,
    fullName: true,
    email: true,
    status: true,
    createdAt: true,
    role: { select: { id: true, name: true, scope: true } },
    stores: { select: { store: { select: { id: true, name: true, code: true } } } },
    moduleAccess: {
        select: {
            products: true,
            inventory: true,
            sales: true,
            users: true,
            reports: true,
            purchaseOrders: true,
        },
    },
};
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    // Supports both old boolean payload and new string payload: NONE/READ/FULL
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
        if (role === 'TENANT_ADMIN') {
            return {
                products: true,
                inventory: true,
                sales: true,
                users: true,
                reports: true,
                purchaseOrders: true,
            };
        }
        if (role === 'TENANT_MANAGER' || role === 'STORE_MANAGER') {
            return {
                products: true,
                inventory: true,
                sales: true,
                users: false,
                reports: true,
                purchaseOrders: true,
            };
        }
        if (role === 'INVENTORY_USER') {
            return {
                products: false,
                inventory: true,
                sales: false,
                users: false,
                reports: false,
                purchaseOrders: true,
            };
        }
        if (role === 'REPORTING_USER') {
            return {
                products: false,
                inventory: false,
                sales: false,
                users: false,
                reports: true,
                purchaseOrders: false,
            };
        }
        // CASHIER and any unrecognized role: least privilege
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
            products: this.toBool(access?.products, base.products),
            inventory: this.toBool(access?.inventory, base.inventory),
            sales: this.toBool(access?.sales, base.sales),
            users: this.toBool(access?.users, base.users),
            reports: this.toBool(access?.reports, base.reports),
            purchaseOrders: this.toBool(access?.purchaseOrders, base.purchaseOrders),
        };
    }
    async listUsers(tenantId) {
        // SEC-030: never expose passwordHash
        return this.prisma.user.findMany({
            where: { tenantId },
            select: userSelect,
            orderBy: { createdAt: 'desc' },
        });
    }
    async createUser(tenantId, dto) {
        const role = await this.prisma.role.findUnique({
            where: { tenantId_name: { tenantId, name: dto.roleName.toUpperCase() } },
        });
        if (!role)
            throw new common_1.BadRequestException('Invalid role');
        if (role.scope === 'STORE' && (!dto.storeIds || dto.storeIds.length === 0)) {
            throw new common_1.BadRequestException('storeIds is required for this role');
        }
        if (dto.storeIds?.length) {
            const validStores = await this.prisma.store.count({
                where: { id: { in: dto.storeIds }, tenantId },
            });
            if (validStores !== dto.storeIds.length) {
                throw new common_1.BadRequestException('One or more storeIds are invalid for this tenant');
            }
        }
        const email = dto.email.trim().toLowerCase();
        const existing = await this.prisma.user.findUnique({ where: { email } });
        if (existing)
            throw new common_1.BadRequestException('Email already exists');
        const passwordHash = await bcrypt.hash(dto.password, 12);
        const base = this.defaultAccessForRole(role.name);
        const user = await this.prisma.user.create({
            data: {
                fullName: dto.fullName.trim(),
                email,
                passwordHash,
                tenantId,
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
                stores: role.scope === 'STORE' && dto.storeIds?.length
                    ? { create: dto.storeIds.map((storeId) => ({ storeId })) }
                    : undefined,
            },
            select: userSelect,
        });
        return user;
    }
    async getUserAccess(tenantId, userId, roleName, email) {
        if (!userId && !email)
            throw new common_1.BadRequestException('User identity missing');
        const where = userId ? { id: userId, tenantId } : { email: (email || '').toLowerCase(), tenantId };
        const user = await this.prisma.user.findFirst({
            where,
            include: { role: true, moduleAccess: true },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return this.mapAccess(user.moduleAccess, roleName || user.role?.name);
    }
    async getUserAccessByIdentity(tenantId, identity) {
        return this.getUserAccess(tenantId, identity.userId, identity.roleName, identity.email);
    }
    async updateUserAccess(tenantId, callerId, userId, dto) {
        // A user must never be able to widen or narrow their own authorization
        // context — module access changes only apply to other users.
        if (callerId === userId) {
            throw new common_1.ForbiddenException('You cannot change your own access');
        }
        const user = await this.prisma.user.findFirst({
            where: { id: userId, tenantId },
            include: { role: true },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const base = this.defaultAccessForRole(user.role?.name);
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
        return this.mapAccess(access, user.role?.name);
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map