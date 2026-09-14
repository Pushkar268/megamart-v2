import { Test, TestingModule } from '@nestjs/testing';
import { Gs1Service } from './gs1.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { Gs1Source } from '@prisma/client';

describe('Gs1Service', () => {
  let service: Gs1Service;

  const mockPrismaService = {
    gs1Product: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        Gs1Service,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<Gs1Service>(Gs1Service);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('normalizeGtin', () => {
    it('should trim whitespace from GTIN input', () => {
      expect(service.normalizeGtin('  8901030865421  ')).toBe('8901030865421');
    });
  });

  describe('findByGtin', () => {
    it('should return a sanitized product when found in the local database', async () => {
      const mockRecord = {
        id: 'uuid-1',
        gtin: '8901030865421',
        productName: 'Maggi 2-Minute Masala Noodles',
        brandName: 'Nestlé',
        description: 'Instant noodles',
        category: 'Packaged Foods',
        hsnCode: '1902',
        companyName: 'Nestlé India Ltd',
        netContent: '70g',
        unitOfMeasure: 'g',
        mrp: '14.00',
        imageUrl: 'https://images.megamart.com/maggi.png',
        source: Gs1Source.OPEN_DATA,
        confidenceScore: 90,
        rawResponse: { internal_secret: 'confidential-provider-data' },
        lastSyncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.gs1Product.findUnique.mockResolvedValue(mockRecord);

      const result = await service.findByGtin('8901030865421');

      expect(result.gtin).toBe('8901030865421');
      expect(result.productName).toBe('Maggi 2-Minute Masala Noodles');
      expect(result.brandName).toBe('Nestlé');
      expect(result.mrp).toBe(14);
      // Ensure internal rawResponse is NOT exposed in the DTO
      expect((result as any).rawResponse).toBeUndefined();
    });

    it('should fetch, cache, and return metadata when not in local database', async () => {
      mockPrismaService.gs1Product.findUnique.mockResolvedValue(null);

      const mockOpenDataResponse = {
        status: 1,
        product: {
          product_name: 'Tata Salt 1kg',
          brands: 'Tata',
          categories: 'Groceries, Spices',
          image_url: 'https://images.megamart.com/tata-salt.png',
          quantity: '1 kg',
        },
      };

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => mockOpenDataResponse,
      }) as any;

      const mockSavedRecord = {
        id: 'uuid-2',
        gtin: '8901058852441',
        productName: 'Tata Salt 1kg',
        brandName: 'Tata',
        description: null,
        category: 'Groceries',
        hsnCode: null,
        companyName: null,
        netContent: '1 kg',
        unitOfMeasure: null,
        mrp: null,
        imageUrl: 'https://images.megamart.com/tata-salt.png',
        source: Gs1Source.OPEN_DATA,
        confidenceScore: 85,
        rawResponse: mockOpenDataResponse,
        lastSyncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.gs1Product.create.mockResolvedValue(mockSavedRecord);

      const result = await service.findByGtin('8901058852441');

      expect(mockPrismaService.gs1Product.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          gtin: '8901058852441',
          productName: 'Tata Salt 1kg',
          brandName: 'Tata',
          source: Gs1Source.OPEN_DATA,
        }),
      });
      expect(result.productName).toBe('Tata Salt 1kg');
      expect(result.brandName).toBe('Tata');
    });

    it('should throw NotFoundException if GTIN is not found anywhere', async () => {
      mockPrismaService.gs1Product.findUnique.mockResolvedValue(null);
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ status: 0 }),
      }) as any;

      await expect(service.findByGtin('0000000000000')).rejects.toThrow(NotFoundException);
    });
  });
});
