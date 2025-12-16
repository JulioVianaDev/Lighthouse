import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ELASTICSEARCH_REPOSITORY_TOKENS } from 'src/infra/elasticsearch/tokens/repository-tokens';
import { PromotionRepositoryContract } from '../repositories/promotion.repository.contract';
import { PromotionEntity } from '@global-types/entities/promotion.entity';
import { CreatePromotionDto } from '../dtos/create-promotion.dto';
import { UpdatePromotionDto } from '../dtos/update-promotion.dto';

@Injectable()
export class PromotionsService {
  private readonly logger = new Logger(PromotionsService.name);

  constructor(
    @Inject(ELASTICSEARCH_REPOSITORY_TOKENS.PROMOTION_REPOSITORY)
    private readonly promotionRepository: PromotionRepositoryContract,
  ) {}

  async createPromotion(
    createDto: CreatePromotionDto | PromotionEntity,
  ): Promise<PromotionEntity> {
    // Handle both DTO and Entity for seeding purposes
    const promotion: PromotionEntity = {
      type: createDto.type,
      name: createDto.name,
      description: createDto.description,
      buyQuantity: createDto.buyQuantity,
      getQuantity: createDto.getQuantity,
      triggerSku: createDto.triggerSku,
      freeSku: createDto.freeSku,
      minQuantity: createDto.minQuantity,
      discountPercentage: createDto.discountPercentage,
      targetSku: createDto.targetSku,
      active: createDto.active ?? true,
    };

    return await this.promotionRepository.create(promotion);
  }

  async getPromotionById(id: string): Promise<PromotionEntity | null> {
    return await this.promotionRepository.findById(id);
  }

  async getPromotionsByTargetSku(sku: string): Promise<PromotionEntity[]> {
    return await this.promotionRepository.findByTargetSku(sku);
  }

  async getAllPromotions(
    page: number = 1,
    pageSize: number = 10,
  ): Promise<{
    data: PromotionEntity[];
    metadata: {
      page: number;
      hasNextPage: boolean;
      total: number;
      hasPreviousPage: boolean;
    };
  }> {
    return await this.promotionRepository.findAll(page, pageSize);
  }

  async updatePromotion(
    id: string,
    updateDto: UpdatePromotionDto,
  ): Promise<PromotionEntity> {
    const existing = await this.promotionRepository.findById(id);
    if (!existing) {
      throw new NotFoundException(`Promotion with id ${id} not found`);
    }

    return await this.promotionRepository.update(id, updateDto);
  }

  async deletePromotion(id: string): Promise<void> {
    const existing = await this.promotionRepository.findById(id);
    if (!existing) {
      throw new NotFoundException(`Promotion with id ${id} not found`);
    }

    await this.promotionRepository.delete(id);
  }

  async deleteAll(): Promise<void> {
    await this.promotionRepository.deleteAll();
  }
}
