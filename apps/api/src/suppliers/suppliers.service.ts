import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(private readonly prisma: PrismaService) {}

  list(tenantId: string) {
    return this.prisma.supplier.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } });
  }

  async create(tenantId: string, dto: CreateSupplierDto) {
    try {
      return await this.prisma.supplier.create({
        data: {
          tenantId,
          name: dto.name.trim(),
          contactNo: dto.contactNo.trim(),
          address: dto.address?.trim() || undefined,
          gstNo: dto.gstNo?.trim() || undefined,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Supplier GST number already exists');
      }
      throw e;
    }
  }

  async update(tenantId: string, id: string, dto: UpdateSupplierDto) {
    const exists = await this.prisma.supplier.findFirst({ where: { id, tenantId } });
    if (!exists) throw new NotFoundException('Supplier not found');

    try {
      return await this.prisma.supplier.update({
        where: { id },
        data: {
          name: dto.name?.trim(),
          contactNo: dto.contactNo?.trim(),
          address: dto.address?.trim(),
          gstNo: dto.gstNo?.trim(),
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Supplier GST number already exists');
      }
      throw e;
    }
  }
}
