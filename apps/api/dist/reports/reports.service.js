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
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const MAX_RANGE_DAYS = 366;
let ReportsService = class ReportsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    parseDayBound(value, endOfDay) {
        // Accept YYYY-MM-DD or ISO; reject garbage
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) {
            throw new common_1.BadRequestException('Invalid date. Use YYYY-MM-DD or ISO datetime.');
        }
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            const [y, m, day] = value.split('-').map(Number);
            return endOfDay
                ? new Date(y, m - 1, day, 23, 59, 59, 999)
                : new Date(y, m - 1, day, 0, 0, 0, 0);
        }
        return d;
    }
    getRange(start, end) {
        if (!start || !end) {
            const now = new Date();
            const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
            return { start: startOfDay, end: endOfDay };
        }
        const rangeStart = this.parseDayBound(start, false);
        const rangeEnd = this.parseDayBound(end, true);
        if (rangeStart > rangeEnd) {
            throw new common_1.BadRequestException('start must be before or equal to end');
        }
        const days = (rangeEnd.getTime() - rangeStart.getTime()) / (1000 * 60 * 60 * 24);
        if (days > MAX_RANGE_DAYS) {
            throw new common_1.BadRequestException(`Date range cannot exceed ${MAX_RANGE_DAYS} days`);
        }
        return { start: rangeStart, end: rangeEnd };
    }
    // storeIds is always the caller's server-derived authorized store list
    // (never client input) — every report is scoped to it, which transitively
    // scopes to the caller's tenant too, since stores never cross tenants.
    saleWhere(storeIds, range) {
        return {
            storeId: { in: storeIds },
            createdAt: { gte: range.start, lte: range.end },
            status: { not: 'REFUNDED' },
        };
    }
    async salesSummary(storeIds, start, end) {
        const range = this.getRange(start, end);
        const sales = await this.prisma.sale.findMany({
            where: this.saleWhere(storeIds, range),
            select: {
                totalAmount: true,
                taxAmount: true,
                discountAmount: true,
                items: { select: { quantity: true } },
            },
        });
        const totalOrders = sales.length;
        const totalSales = sales.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);
        const totalTax = sales.reduce((sum, s) => sum + Number(s.taxAmount || 0), 0);
        const totalDiscount = sales.reduce((sum, s) => sum + Number(s.discountAmount || 0), 0);
        const totalItems = sales.reduce((sum, s) => sum + s.items.reduce((iSum, i) => iSum + Number(i.quantity || 0), 0), 0);
        return {
            start: range.start,
            end: range.end,
            totalOrders,
            totalItems,
            totalSales: Number(totalSales.toFixed(2)),
            totalTax: Number(totalTax.toFixed(2)),
            totalDiscount: Number(totalDiscount.toFixed(2)),
        };
    }
    async lowStock(storeIds) {
        const items = await this.prisma.storeInventory.findMany({
            where: { storeId: { in: storeIds } },
            include: {
                product: { select: { id: true, name: true, sku: true, status: true } },
            },
            orderBy: { quantity: 'asc' },
        });
        return items
            .filter((i) => i.product.status === 'ACTIVE' && i.quantity <= Math.max(0, i.reorderLevel || 0))
            .map((i) => ({
            productId: i.productId,
            storeId: i.storeId,
            name: i.product.name,
            sku: i.product.sku,
            quantity: i.quantity,
            reorderLevel: i.reorderLevel,
        }));
    }
    async inventoryValuation(storeIds) {
        const items = await this.prisma.storeInventory.findMany({
            where: { storeId: { in: storeIds } },
            include: {
                product: { select: { cost: true, status: true } },
            },
        });
        const active = items.filter((i) => i.product.status === 'ACTIVE');
        const totalUnits = active.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
        const totalValue = active.reduce((sum, i) => sum + Number(i.quantity || 0) * Number(i.product.cost || 0), 0);
        return {
            totalItems: active.length,
            totalUnits,
            totalValue: Number(totalValue.toFixed(2)),
        };
    }
    async paymentModeSummary(storeIds, start, end) {
        const range = this.getRange(start, end);
        const sales = await this.prisma.sale.findMany({
            where: this.saleWhere(storeIds, range),
            select: {
                totalAmount: true,
                payment: { select: { method: true } },
            },
        });
        let cash = 0;
        let online = 0;
        let others = 0;
        let upi = 0;
        let card = 0;
        for (const s of sales) {
            const amount = Number(s.totalAmount || 0);
            const method = String(s.payment?.method || '').toUpperCase();
            if (method === 'CASH') {
                cash += amount;
            }
            else if (method === 'UPI') {
                upi += amount;
                online += amount;
            }
            else if (method === 'CARD') {
                card += amount;
                online += amount;
            }
            else {
                others += amount;
            }
        }
        return {
            start: range.start,
            end: range.end,
            totalOrders: sales.length,
            cash: Number(cash.toFixed(2)),
            online: Number(online.toFixed(2)),
            others: Number(others.toFixed(2)),
            onlineBreakup: {
                upi: Number(upi.toFixed(2)),
                card: Number(card.toFixed(2)),
            },
        };
    }
    async profitLoss(storeIds, start, end) {
        const range = this.getRange(start, end);
        const sales = await this.prisma.sale.findMany({
            where: this.saleWhere(storeIds, range),
            select: {
                items: {
                    select: {
                        quantity: true,
                        unitPrice: true,
                        product: { select: { cost: true } },
                    },
                },
            },
        });
        let revenue = 0;
        let cost = 0;
        for (const s of sales) {
            for (const i of s.items) {
                const qty = Number(i.quantity || 0);
                revenue += Number(i.unitPrice || 0) * qty;
                cost += Number(i.product?.cost || 0) * qty;
            }
        }
        const profit = revenue - cost;
        return {
            start: range.start,
            end: range.end,
            revenue: Number(revenue.toFixed(2)),
            cost: Number(cost.toFixed(2)),
            profit: profit >= 0 ? Number(profit.toFixed(2)) : 0,
            loss: profit < 0 ? Number(Math.abs(profit).toFixed(2)) : 0,
            net: Number(profit.toFixed(2)),
        };
    }
    async agingReport(storeIds) {
        const items = await this.prisma.storeInventory.findMany({
            where: { storeId: { in: storeIds }, quantity: { gt: 0 } },
            include: {
                product: { select: { sku: true, name: true, status: true } },
            },
            orderBy: { createdAt: 'asc' },
        });
        const now = Date.now();
        return items
            .filter((i) => i.product.status === 'ACTIVE')
            .map((i) => {
            const createdAt = new Date(i.createdAt).getTime();
            const agingDays = Math.max(0, Math.floor((now - createdAt) / (1000 * 60 * 60 * 24)));
            return {
                productId: i.productId,
                storeId: i.storeId,
                sku: i.product.sku,
                name: i.product.name,
                quantity: i.quantity,
                availableSince: i.createdAt,
                agingDays,
            };
        });
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map