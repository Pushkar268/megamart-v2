import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.customer.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async create(dto: CreateCustomerDto) {
    const mobile = dto.mobile.replace(/\D/g, '');
    if (!mobile) throw new BadRequestException('Mobile is required');

    return this.prisma.customer.create({
      data: { name: dto.name.trim(), mobile },
    });
  }

  async update(id: string, dto: UpdateCustomerDto) {
    const exists = await this.prisma.customer.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Customer not found');

    return this.prisma.customer.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        mobile: dto.mobile ? dto.mobile.replace(/\D/g, '') : undefined,
      },
    });
  }
}
