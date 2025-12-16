export interface CreateCheckoutBodyRequest {
  cartId?: string;
  items: Array<{
    sku: string;
    quantity: number;
  }>;
}
