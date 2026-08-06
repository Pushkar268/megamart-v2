import { BadRequestException } from '@nestjs/common';
import { ReportsService } from './reports.service';

describe('ReportsService date range (SEC-001)', () => {
  const prisma = {
    sale: { findMany: jest.fn().mockResolvedValue([]) },
    inventoryItem: { findMany: jest.fn().mockResolvedValue([]) },
  };
  const service = new ReportsService(prisma as any);

  it('rejects start after end', async () => {
    await expect(service.salesSummary('2026-02-10', '2026-02-01')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects ranges longer than 366 days', async () => {
    await expect(service.salesSummary('2024-01-01', '2026-01-10')).rejects.toThrow(
      /366 days/,
    );
  });

  it('accepts a valid same-day range', async () => {
    const result = await service.salesSummary('2026-02-01', '2026-02-01');
    expect(result.totalOrders).toBe(0);
    expect(prisma.sale.findMany).toHaveBeenCalled();
  });
});
