import { CartEntity } from './cart.entity';
import { PromotionEntity } from './promotion.entity';

export interface CheckoutItemEntity {
  sku: string;
  name: string;
  price: number; // in cents
  quantity: number;
  originalPrice: number; // in cents (before discount)
  discountApplied: number; // in cents
  promotionApplied?: string; // promotion ID or name
}

export interface CheckoutEntity {
  id?: string;
  items: CheckoutItemEntity[];
  freeItems: CheckoutItemEntity[];
  subtotal: number; // in cents
  discounts: number; // in cents
  total: number; // in cents
  promotionsApplied: PromotionEntity[];
  createdAt?: Date;
}
