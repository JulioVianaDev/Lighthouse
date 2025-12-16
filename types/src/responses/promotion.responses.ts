import { PromotionEntity } from '../entities/promotion.entity';

export type CreatePromotionResponse = PromotionEntity;
export type GetPromotionResponse = PromotionEntity | null;
export type GetPromotionsResponse = {
  data: PromotionEntity[];
  metadata: {
    page: number;
    hasNextPage: boolean;
    total: number;
    hasPreviousPage: boolean;
  };
};
export type UpdatePromotionResponse = PromotionEntity;
export type DeletePromotionResponse = { success: boolean };
