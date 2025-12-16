import { PromotionEntity } from '@global-types/entities/promotion.entity';

export interface PromotionRepositoryContract {
  create(promotion: PromotionEntity): Promise<PromotionEntity>;
  findById(id: string): Promise<PromotionEntity | null>;
  findByTargetSku(sku: string): Promise<PromotionEntity[]>;
  findAll(page?: number, pageSize?: number): Promise<{
    data: PromotionEntity[];
    metadata: {
      page: number;
      hasNextPage: boolean;
      total: number;
      hasPreviousPage: boolean;
    };
  }>;
  update(id: string, promotion: Partial<PromotionEntity>): Promise<PromotionEntity>;
  delete(id: string): Promise<void>;
  deleteAll(): Promise<void>;
}
