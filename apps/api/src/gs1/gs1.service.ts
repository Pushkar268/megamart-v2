import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Gs1ProductResponseDto } from './dto/gs1-product-response.dto';
import { Gs1Product, Gs1Source } from '@prisma/client';

@Injectable()
export class Gs1Service {
  private readonly logger = new Logger(Gs1Service.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Normalizes GTIN by trimming whitespace.
   */
  normalizeGtin(gtin: string): string {
    return gtin.trim();
  }

  /**
   * Retrieves a GS1 product by GTIN from the global master table,
   * falling back to Open Food Facts live query and auto-caching if missing.
   */
  async findByGtin(rawGtin: string): Promise<Gs1ProductResponseDto> {
    const gtin = this.normalizeGtin(rawGtin);

    // 1. Query local GS1 global master table
    let record = await this.prisma.gs1Product.findUnique({
      where: { gtin },
    });

    // 2. Fallback to open data provider if not cached locally
    if (!record) {
      this.logger.log(`GTIN ${gtin} not found in local table. Querying Open Food Facts...`);
      record = await this.fetchAndCacheFromOpenData(gtin);
    }

    if (!record) {
      throw new NotFoundException(`No GS1 product metadata found for barcode: ${gtin}`);
    }

    // 3. Return sanitized representation without rawResponse
    return this.mapToResponseDto(record);
  }

  /**
   * Fetches product metadata from Open Food Facts API and caches in global gs1_products table.
   */
  private async fetchAndCacheFromOpenData(gtin: string): Promise<Gs1Product | null> {
    try {
      const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${gtin}.json`, {
        headers: { 'User-Agent': 'MegaMart-POS/0.1.0' },
      });

      if (!response.ok) return null;
      const json: any = await response.json();

      if (!json || json.status !== 1 || !json.product) return null;

      const p = json.product;
      const productName = p.product_name || p.product_name_en || p.generic_name;
      if (!productName) return null;

      const brandName = p.brands ? p.brands.split(',')[0].trim() : null;
      const category = p.categories ? p.categories.split(',')[0].trim() : null;
      const imageUrl = p.image_url || p.image_front_url || null;
      const netContent = p.quantity || null;

      return await this.prisma.gs1Product.create({
        data: {
          gtin,
          productName,
          brandName,
          category,
          imageUrl,
          netContent,
          source: Gs1Source.OPEN_DATA,
          confidenceScore: 85,
          rawResponse: json,
          lastSyncedAt: new Date(),
        },
      });
    } catch (error) {
      this.logger.error(`Error fetching external metadata for GTIN ${gtin}:`, error);
      return null;
    }
  }

  private mapToResponseDto(record: Gs1Product): Gs1ProductResponseDto {
    return {
      id: record.id,
      gtin: record.gtin,
      productName: record.productName,
      brandName: record.brandName,
      description: record.description,
      category: record.category,
      hsnCode: record.hsnCode,
      companyName: record.companyName,
      netContent: record.netContent,
      unitOfMeasure: record.unitOfMeasure,
      mrp: record.mrp ? Number(record.mrp) : null,
      imageUrl: record.imageUrl,
      source: record.source,
      confidenceScore: record.confidenceScore,
      lastSyncedAt: record.lastSyncedAt,
      createdAt: record.createdAt,
    };
  }
}
