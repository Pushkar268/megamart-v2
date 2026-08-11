import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StoresService {
  constructor(private readonly prisma: PrismaService) {}

  // storeIds is always the caller's own server-derived list (see
  // JwtStrategy.validate) — this never accepts a tenantId/storeId from the
  // client, so it can't be used to enumerate another tenant's stores.
  async listMine(storeIds: string[]) {
    if (storeIds.length === 0) return [];
    return this.prisma.store.findMany({
      where: { id: { in: storeIds } },
      select: { id: true, name: true, code: true, status: true },
      orderBy: { name: 'asc' },
    });
  }
}
