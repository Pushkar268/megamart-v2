import { Test, TestingModule } from '@nestjs/testing';
import { Gs1Controller } from './gs1.controller';
import { Gs1Service } from './gs1.service';
import { Gs1Source } from '@prisma/client';
import { Gs1ProductResponseDto } from './dto/gs1-product-response.dto';

describe('Gs1Controller', () => {
  let controller: Gs1Controller;
  let service: Gs1Service;

  const mockGs1Service = {
    findByGtin: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [Gs1Controller],
      providers: [{ provide: Gs1Service, useValue: mockGs1Service }],
    }).compile();

    controller = module.get<Gs1Controller>(Gs1Controller);
    service = module.get<Gs1Service>(Gs1Service);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('lookupByGtin', () => {
    it('should delegate lookup to Gs1Service and return product response', async () => {
      const mockResponse: Gs1ProductResponseDto = {
        id: 'uuid-1',
        gtin: '8901030865421',
        productName: 'Maggi 2-Minute Masala Noodles',
        brandName: 'Nestlé',
        description: null,
        category: 'Packaged Foods',
        hsnCode: '1902',
        companyName: 'Nestlé India Ltd',
        netContent: '70g',
        unitOfMeasure: 'g',
        mrp: 14.0,
        imageUrl: null,
        source: Gs1Source.OPEN_DATA,
        confidenceScore: 85,
        lastSyncedAt: new Date(),
        createdAt: new Date(),
      };

      mockGs1Service.findByGtin.mockResolvedValue(mockResponse);

      const result = await controller.lookupByGtin({ gtin: '8901030865421' });

      expect(service.findByGtin).toHaveBeenCalledWith('8901030865421');
      expect(result).toEqual(mockResponse);
    });
  });
});
