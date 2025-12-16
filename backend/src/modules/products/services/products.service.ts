import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { GetProductsDto } from '../dtos/products.dto';
import { CreateProductDto } from '../dtos/create-product.dto';
import { UpdateProductDto } from '../dtos/update-product.dto';
import { ProductsRepositoryContract } from '../repositories/product.repository.contract';
import { ELASTICSEARCH_REPOSITORY_TOKENS } from 'src/infra/elasticsearch/tokens/repository-tokens';
import { ProductEntity } from '@global-types/entities/product.entity';
import { dollarsToCents, centsToDollars } from 'src/common/utils/price.util';
import { GetProductsResponse, GetProductByIdResponse } from '@global-types/responses/product.responses';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    @Inject(ELASTICSEARCH_REPOSITORY_TOKENS.PRODUCT_REPOSITORY)
    private readonly productRepository: ProductsRepositoryContract,
  ) {}

  async searchProducts(queryDto: GetProductsDto): Promise<GetProductsResponse> {
    const result = await this.productRepository.getProducts(queryDto);
    
    // Convert prices from cents to dollars for response
    const data: ProductEntity[] = result.data.map((product: ProductEntity) => ({
      ...product,
      price: centsToDollars(product.price),
    }));

    return {
      data,
      metadata: result.metadata,
    };
  }

  async getProductBySku(sku: string): Promise<GetProductByIdResponse> {
    const product = await this.productRepository.getProductBySku(sku);
    if (!product) {
      return null;
    }
    
    // Convert price from cents to dollars
    return {
      ...product,
      price: centsToDollars(product.price),
    };
  }

  async createProduct(
    createDto: CreateProductDto,
  ): Promise<ProductEntity> {
    const existing = await this.productRepository.getProductBySku(
      createDto.sku,
    );
    if (existing) {
      throw new Error(`Product with SKU ${createDto.sku} already exists`);
    }

    const product: ProductEntity = {
      sku: createDto.sku,
      name: createDto.name,
      price: dollarsToCents(createDto.price), // Convert to cents
    };

    const savedProduct = await this.productRepository.insertProduct(product);
    
    // Convert price from cents to dollars for response
    return {
      ...savedProduct,
      price: centsToDollars(savedProduct.price),
    };
  }

  async updateProduct(
    sku: string,
    updateDto: UpdateProductDto,
  ): Promise<ProductEntity> {
    const existing = await this.productRepository.getProductBySku(sku);
    if (!existing) {
      throw new NotFoundException(`Product with SKU ${sku} not found`);
    }

    const updateData: Partial<ProductEntity> = {};
    if (updateDto.name !== undefined) {
      updateData.name = updateDto.name;
    }
    if (updateDto.price !== undefined) {
      updateData.price = dollarsToCents(updateDto.price); // Convert to cents
    }

    const updatedProduct = await this.productRepository.updateProduct(sku, updateData);
    
    // Convert price from cents to dollars for response
    return {
      ...updatedProduct,
      price: centsToDollars(updatedProduct.price),
    };
  }

  async deleteProduct(sku: string): Promise<void> {
    const existing = await this.productRepository.getProductBySku(sku);
    if (!existing) {
      throw new NotFoundException(`Product with SKU ${sku} not found`);
    }

    await this.productRepository.deleteProduct(sku);
  }

  async insertProduct(product: ProductEntity): Promise<ProductEntity> {
    return await this.productRepository.insertProduct(product);
  }

  async insertProducts(products: ProductEntity[]): Promise<void> {
    await this.productRepository.insertProducts(products);
  }

  async deleteAll(): Promise<void> {
    await this.productRepository.deleteAll();
  }
}
