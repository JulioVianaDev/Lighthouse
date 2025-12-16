import { GetProductsDto } from '../dtos/products.dto';
import { ProductEntity } from '@global-types/entities/product.entity';

export interface ProductsRepositoryContract {
  getProducts(params: GetProductsDto): Promise<{
    data: ProductEntity[];
    metadata: {
      page: number;
      hasNextPage: boolean;
      total: number;
      hasPreviousPage: boolean;
    };
  }>;
  getProductBySku(sku: string): Promise<ProductEntity | null>;
  insertProduct(product: ProductEntity): Promise<ProductEntity>;
  insertProducts(products: ProductEntity[]): Promise<void>;
  updateProduct(sku: string, product: Partial<ProductEntity>): Promise<ProductEntity>;
  deleteProduct(sku: string): Promise<void>;
  deleteAll(): Promise<void>;
}
