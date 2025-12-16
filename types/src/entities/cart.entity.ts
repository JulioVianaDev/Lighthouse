export interface CartItemEntity {
  sku: string;
  name: string;
  price: number; // in cents
  quantity: number;
}

export interface CartEntity {
  id?: string;
  items: CartItemEntity[];
  subtotal: number; // in cents
  discounts: number; // in cents
  freeItems: CartItemEntity[]; // items added for free
  total: number; // in cents
  createdAt?: Date;
  updatedAt?: Date;
}
