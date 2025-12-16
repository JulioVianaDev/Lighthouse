import { PromotionType } from '../entities/promotion.entity';

export interface CreatePromotionBodyRequest {
  type: PromotionType;
  name: string;
  description: string;
  buyQuantity?: number;
  getQuantity?: number;
  triggerSku?: string;
  freeSku?: string;
  minQuantity?: number;
  discountPercentage?: number;
  targetSku: string;
  active?: boolean;
}

export interface UpdatePromotionBodyRequest {
  name?: string;
  description?: string;
  buyQuantity?: number;
  getQuantity?: number;
  triggerSku?: string;
  freeSku?: string;
  minQuantity?: number;
  discountPercentage?: number;
  targetSku?: string;
  active?: boolean;
}
