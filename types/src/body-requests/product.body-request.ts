export interface CreateProductBodyRequest {
  sku: string;
  name: string;
  price: number; // in dollars, will be converted to cents
}

export interface UpdateProductBodyRequest {
  name?: string;
  price?: number; // in dollars, will be converted to cents
}