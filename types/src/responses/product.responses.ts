import { ProductEntity } from "../entities/product.entity";
export interface GetProductsResponse {
    data: ProductEntity[];
    metadata: {
        page: number;
        hasNextPage: boolean;
        total: number;
        hasPreviousPage: boolean;
    };
}

export type UpdateOrCreateProductResponse = ProductEntity;

export type GetProductByIdResponse = ProductEntity | null;
