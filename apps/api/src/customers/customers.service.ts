import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  list(tenantId: string) {
    return this.prisma.customer.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } });
  }

  async create(tenantId: string, dto: CreateCustomerDto) {
    const mobile = dto.mobile.replace(/\D/g, '');
    if (mobile.length < 8) throw new BadRequestException('Mobile is required');

    try {
      return await this.prisma.customer.create({
        data: { tenantId, name: dto.name.trim(), mobile },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Customer mobile already exists');
      }
      throw e;
    }
  }

  async update(tenantId: string, id: string, dto: UpdateCustomerDto) {
    const exists = await this.prisma.customer.findFirst({ where: { id, tenantId } });
    if (!exists) throw new NotFoundException('Customer not found');

    const mobile = dto.mobile ? dto.mobile.replace(/\D/g, '') : undefined;
    if (dto.mobile !== undefined && (!mobile || mobile.length < 8)) {
      throw new BadRequestException('Mobile is required');
    }

    try {
      return await this.prisma.customer.update({
        where: { id },
        data: {
          name: dto.name?.trim(),
          mobile,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Customer mobile already exists');
      }
      throw e;
    }
  }
}
