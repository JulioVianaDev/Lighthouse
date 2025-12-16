export enum PromotionType {
  BUY_X_GET_Y = 'BUY_X_GET_Y', // Buy 3 get 2 (pay for 2)
  FREE_ITEM = 'FREE_ITEM', // Buy X get free Y
  DISCOUNT = 'DISCOUNT', // Percentage discount when buying more than X
}

export interface PromotionEntity {
  id?: string;
  type: PromotionType;
  name: string;
  description: string;
  // For BUY_X_GET_Y: buyQuantity = 3, getQuantity = 2
  buyQuantity?: number;
  getQuantity?: number;
  // For FREE_ITEM: triggerSku = "43N23P", freeSku = "344222"
  triggerSku?: string;
  freeSku?: string;
  // For DISCOUNT: minQuantity = 3, discountPercentage = 10
  minQuantity?: number;
  discountPercentage?: number;
  // Target SKU for the promotion
  targetSku: string;
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
