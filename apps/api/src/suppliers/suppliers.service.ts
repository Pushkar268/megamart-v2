import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.supplier.findMany({ orderBy: { createdAt: 'desc' } });
  }

  create(dto: CreateSupplierDto) {
    return this.prisma.supplier.create({
      data: {
        name: dto.name.trim(),
        contactNo: dto.contactNo.trim(),
        address: dto.address?.trim(),
        gstNo: dto.gstNo?.trim() || undefined,
      },
    });
  }

  async update(id: string, dto: UpdateSupplierDto) {
    const exists = await this.prisma.supplier.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Supplier not found');

    return this.prisma.supplier.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        contactNo: dto.contactNo?.trim(),
        address: dto.address?.trim(),
        gstNo: dto.gstNo?.trim(),
      },
    });
  }
}
