export interface AddItemToCartBodyRequest {
  sku: string;
  quantity: number;
}

export interface UpdateCartItemBodyRequest {
  sku: string;
  quantity: number;
}

export interface RemoveCartItemBodyRequest {
  sku: string;
}
