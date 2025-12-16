import { Test, TestingModule } from '@nestjs/testing';
import { SeedService } from './seed.service';
import { ProductsService } from '../../products/services/products.service';
import { PromotionsService } from '../../promotions/services/promotions.service';

// Mock the seed data to avoid import issues
jest.mock('../data/products.seed', () => ({
  productsSeeded: [
    { sku: '120P90', name: 'Google Home', price: 4999 },
    { sku: '43N23P', name: 'Mac Pro', price: 539999 },
  ],
}));

jest.mock('../data/promotions.seed', () => ({
  promotionsSeeded: [
    { type: 'BUY_X_GET_Y', name: 'Test Promotion', description: 'Test', targetSku: '120P90', active: true },
  ],
}));

import { productsSeeded } from '../data/products.seed';
import { promotionsSeeded } from '../data/promotions.seed';

describe('SeedService', () => {
  let service: SeedService;
  let productsService: jest.Mocked<ProductsService>;
  let promotionsService: jest.Mocked<PromotionsService>;
  let loggerSpy: jest.SpyInstance;

  beforeEach(async () => {
    const mockProductsService: jest.Mocked<ProductsService> = {
      insertProducts: jest.fn(),
      deleteAll: jest.fn(),
    } as any;

    const mockPromotionsService: jest.Mocked<PromotionsService> = {
      createPromotion: jest.fn(),
      deleteAll: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SeedService,
        {
          provide: ProductsService,
          useValue: mockProductsService,
        },
        {
          provide: PromotionsService,
          useValue: mockPromotionsService,
        },
      ],
    }).compile();

    service = module.get<SeedService>(SeedService);
    productsService = module.get(ProductsService);
    promotionsService = module.get(PromotionsService);
    loggerSpy = jest.spyOn(service['logger'], 'log');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('seedAll', () => {
    it('should clean and seed all data', async () => {
      productsService.deleteAll.mockResolvedValue(undefined);
      promotionsService.deleteAll.mockResolvedValue(undefined);
      productsService.insertProducts.mockResolvedValue(undefined);
      promotionsService.createPromotion.mockResolvedValue({} as any);

      await service.seedAll();

      expect(productsService.deleteAll).toHaveBeenCalled();
      expect(promotionsService.deleteAll).toHaveBeenCalled();
      expect(productsService.insertProducts).toHaveBeenCalledWith(productsSeeded);
      expect(promotionsService.createPromotion).toHaveBeenCalledTimes(
        promotionsSeeded.length,
      );
      expect(loggerSpy).toHaveBeenCalledWith('Starting seed process...');
      expect(loggerSpy).toHaveBeenCalledWith('Seed process completed successfully');
    });
  });

  describe('cleanAll', () => {
    it('should clean products and promotions', async () => {
      productsService.deleteAll.mockResolvedValue(undefined);
      promotionsService.deleteAll.mockResolvedValue(undefined);

      await service.cleanAll();

      expect(productsService.deleteAll).toHaveBeenCalled();
      expect(promotionsService.deleteAll).toHaveBeenCalled();
      expect(loggerSpy).toHaveBeenCalledWith('All products deleted from Elasticsearch');
      expect(loggerSpy).toHaveBeenCalledWith('All promotions deleted from Elasticsearch');
    });

    it('should handle errors when deleting products gracefully', async () => {
      const error = new Error('Index not found');
      productsService.deleteAll.mockRejectedValue(error);
      promotionsService.deleteAll.mockResolvedValue(undefined);
      const warnSpy = jest.spyOn(service['logger'], 'warn');

      await service.cleanAll();

      expect(warnSpy).toHaveBeenCalledWith(
        'Error deleting products (index might not exist):',
        error,
      );
      expect(promotionsService.deleteAll).toHaveBeenCalled();
    });

    it('should handle errors when deleting promotions gracefully', async () => {
      const error = new Error('Index not found');
      productsService.deleteAll.mockResolvedValue(undefined);
      promotionsService.deleteAll.mockRejectedValue(error);
      const warnSpy = jest.spyOn(service['logger'], 'warn');

      await service.cleanAll();

      expect(warnSpy).toHaveBeenCalledWith(
        'Error deleting promotions (index might not exist):',
        error,
      );
      expect(productsService.deleteAll).toHaveBeenCalled();
    });
  });

  describe('seedProducts', () => {
    it('should seed all products', async () => {
      productsService.insertProducts.mockResolvedValue(undefined);

      await service.seedProducts();

      expect(productsService.insertProducts).toHaveBeenCalledWith(productsSeeded);
      expect(loggerSpy).toHaveBeenCalledWith(
        `Inserting ${productsSeeded.length} products...`,
      );
      expect(loggerSpy).toHaveBeenCalledWith('Products seeded successfully');
    });
  });

  describe('seedPromotions', () => {
    it('should seed all promotions', async () => {
      promotionsService.createPromotion.mockResolvedValue({} as any);

      await service.seedPromotions();

      expect(promotionsService.createPromotion).toHaveBeenCalledTimes(
        promotionsSeeded.length,
      );
      expect(loggerSpy).toHaveBeenCalledWith(
        `Inserting ${promotionsSeeded.length} promotions...`,
      );
      expect(loggerSpy).toHaveBeenCalledWith('Promotions seeded successfully');
    });

    it('should seed each promotion individually', async () => {
      promotionsService.createPromotion.mockResolvedValue({} as any);

      await service.seedPromotions();

      promotionsSeeded.forEach((promotion) => {
        expect(promotionsService.createPromotion).toHaveBeenCalledWith(promotion);
      });
    });
  });
});
