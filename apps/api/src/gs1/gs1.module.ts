import { Module } from '@nestjs/common';
import { Gs1Controller } from './gs1.controller';
import { Gs1Service } from './gs1.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [Gs1Controller],
  providers: [Gs1Service],
  exports: [Gs1Service],
})
export class Gs1Module {}
