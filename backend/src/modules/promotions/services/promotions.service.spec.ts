import { Test, TestingModule } from '@nestjs/testing';
import { PromotionsService } from './promotions.service';
import { PromotionRepositoryContract } from '../repositories/promotion.repository.contract';
import { ELASTICSEARCH_REPOSITORY_TOKENS } from 'src/infra/elasticsearch/tokens/repository-tokens';
import { NotFoundException } from '@nestjs/common';
import { PromotionEntity, PromotionType } from '@global-types/entities/promotion.entity';
import { CreatePromotionDto } from '../dtos/create-promotion.dto';
import { UpdatePromotionDto } from '../dtos/update-promotion.dto';

describe('PromotionsService', () => {
  let service: PromotionsService;
  let repository: jest.Mocked<PromotionRepositoryContract>;

  const mockPromotion: PromotionEntity = {
    id: 'promo-1',
    type: PromotionType.BUY_X_GET_Y,
    name: 'Buy 3 Get 2',
    description: 'Buy 3 items get 2',
    buyQuantity: 3,
    getQuantity: 2,
    targetSku: '120P90',
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockRepository: jest.Mocked<PromotionRepositoryContract> = {
      create: jest.fn(),
      findById: jest.fn(),
      findByTargetSku: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromotionsService,
        {
          provide: ELASTICSEARCH_REPOSITORY_TOKENS.PROMOTION_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<PromotionsService>(PromotionsService);
    repository = module.get(ELASTICSEARCH_REPOSITORY_TOKENS.PROMOTION_REPOSITORY);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createPromotion', () => {
    it('should create promotion from DTO', async () => {
      const createDto: CreatePromotionDto = {
        type: PromotionType.BUY_X_GET_Y,
        name: 'Buy 3 Get 2',
        description: 'Buy 3 items get 2',
        buyQuantity: 3,
        getQuantity: 2,
        targetSku: '120P90',
        active: true,
      };

      repository.create.mockResolvedValue(mockPromotion);

      const result = await service.createPromotion(createDto);

      expect(repository.create).toHaveBeenCalledWith({
        type: PromotionType.BUY_X_GET_Y,
        name: 'Buy 3 Get 2',
        description: 'Buy 3 items get 2',
        buyQuantity: 3,
        getQuantity: 2,
        targetSku: '120P90',
        active: true,
      });
      expect(result).toEqual(mockPromotion);
    });

    it('should create promotion from Entity', async () => {
      repository.create.mockResolvedValue(mockPromotion);

      const result = await service.createPromotion(mockPromotion);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          type: mockPromotion.type,
          name: mockPromotion.name,
          description: mockPromotion.description,
          targetSku: mockPromotion.targetSku,
          active: mockPromotion.active,
        }),
      );
      expect(result).toEqual(mockPromotion);
    });

    it('should default active to true when not provided', async () => {
      const createDto: CreatePromotionDto = {
        type: PromotionType.BUY_X_GET_Y,
        name: 'Test',
        description: 'Test description',
        targetSku: '120P90',
      };

      repository.create.mockResolvedValue({ ...mockPromotion, active: true });

      await service.createPromotion(createDto);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({ active: true }),
      );
    });
  });

  describe('getPromotionById', () => {
    it('should return promotion when found', async () => {
      repository.findById.mockResolvedValue(mockPromotion);

      const result = await service.getPromotionById('promo-1');

      expect(repository.findById).toHaveBeenCalledWith('promo-1');
      expect(result).toEqual(mockPromotion);
    });

    it('should return null when not found', async () => {
      repository.findById.mockResolvedValue(null);

      const result = await service.getPromotionById('invalid');

      expect(result).toBeNull();
    });
  });

  describe('getPromotionsByTargetSku', () => {
    it('should return promotions for target SKU', async () => {
      const promotions = [mockPromotion];
      repository.findByTargetSku.mockResolvedValue(promotions);

      const result = await service.getPromotionsByTargetSku('120P90');

      expect(repository.findByTargetSku).toHaveBeenCalledWith('120P90');
      expect(result).toEqual(promotions);
    });

    it('should return empty array when no promotions found', async () => {
      repository.findByTargetSku.mockResolvedValue([]);

      const result = await service.getPromotionsByTargetSku('INVALID');

      expect(result).toEqual([]);
    });
  });

  describe('getAllPromotions', () => {
    it('should return promotions with default pagination', async () => {
      const mockResult = {
        data: [mockPromotion],
        metadata: {
          page: 1,
          hasNextPage: false,
          total: 1,
          hasPreviousPage: false,
        },
      };

      repository.findAll.mockResolvedValue(mockResult);

      const result = await service.getAllPromotions();

      expect(repository.findAll).toHaveBeenCalledWith(1, 10);
      expect(result).toEqual(mockResult);
    });

    it('should return promotions with custom pagination', async () => {
      const mockResult = {
        data: [mockPromotion],
        metadata: {
          page: 2,
          hasNextPage: true,
          total: 10,
          hasPreviousPage: true,
        },
      };

      repository.findAll.mockResolvedValue(mockResult);

      const result = await service.getAllPromotions(2, 5);

      expect(repository.findAll).toHaveBeenCalledWith(2, 5);
      expect(result).toEqual(mockResult);
    });
  });

  describe('updatePromotion', () => {
    it('should update promotion when it exists', async () => {
      const updateDto: UpdatePromotionDto = {
        name: 'Updated Name',
        active: false,
      };
      const updatedPromotion = { ...mockPromotion, name: 'Updated Name', active: false };

      repository.findById.mockResolvedValue(mockPromotion);
      repository.update.mockResolvedValue(updatedPromotion);

      const result = await service.updatePromotion('promo-1', updateDto);

      expect(repository.findById).toHaveBeenCalledWith('promo-1');
      expect(repository.update).toHaveBeenCalledWith('promo-1', updateDto);
      expect(result).toEqual(updatedPromotion);
    });

    it('should throw NotFoundException when promotion not found', async () => {
      const updateDto: UpdatePromotionDto = {
        name: 'Updated Name',
      };

      repository.findById.mockResolvedValue(null);

      await expect(service.updatePromotion('invalid', updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.updatePromotion('invalid', updateDto)).rejects.toThrow(
        'Promotion with id invalid not found',
      );
    });
  });

  describe('deletePromotion', () => {
    it('should delete promotion when it exists', async () => {
      repository.findById.mockResolvedValue(mockPromotion);
      repository.delete.mockResolvedValue(undefined);

      await service.deletePromotion('promo-1');

      expect(repository.findById).toHaveBeenCalledWith('promo-1');
      expect(repository.delete).toHaveBeenCalledWith('promo-1');
    });

    it('should throw NotFoundException when promotion not found', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.deletePromotion('invalid')).rejects.toThrow(NotFoundException);
      await expect(service.deletePromotion('invalid')).rejects.toThrow(
        'Promotion with id invalid not found',
      );
    });
  });

  describe('deleteAll', () => {
    it('should delete all promotions', async () => {
      repository.deleteAll.mockResolvedValue(undefined);

      await service.deleteAll();

      expect(repository.deleteAll).toHaveBeenCalled();
    });
  });
});
