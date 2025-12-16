export type OrderProduct =
  | 'name-a-z'
  | 'name-z-a'
  | 'price-asc'
  | 'price-desc'
  | 'expiration-asc'
  | 'expiration-desc';

export interface GetProductsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  expirationStart?: string;
  expirationEnd?: string;
  order?: OrderProduct;
}