import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { ProductsService } from '../services/products.service';
import { GetProductsDto } from '../dtos/products.dto';
import { CreateProductDto } from '../dtos/create-product.dto';
import { UpdateProductDto } from '../dtos/update-product.dto';
import { GetProductBySkuDto } from '../dtos/get-product-by-sku.dto';
import { ProductEntity } from '@global-types/entities/product.entity';
import { GetProductsResponse, GetProductByIdResponse } from '@global-types/responses/product.responses';

@ApiTags('products')
@Controller({ path: 'products', version: '1' })
export class ProductsController {
  constructor(private readonly productService: ProductsService) {}

  @Get()
  @ApiOperation({
    summary: 'Search and list products',
    description: 'Get a paginated list of products with optional filters (search, price range, expiration, sorting)',
  })
  @ApiResponse({
    status: 200,
    description: 'List of products retrieved successfully',
    schema: {
      example: {
        data: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 49.99,
          },
          {
            sku: '43N23P',
            name: 'MacBook Pro',
            price: 5399.99,
          },
        ],
        metadata: {
          page: 1,
          hasNextPage: false,
          total: 2,
          hasPreviousPage: false,
        },
      },
    },
  })
  async getProducts(@Query() query: GetProductsDto): Promise<GetProductsResponse> {
    return await this.productService.searchProducts(query);
  }

  @Get(':sku')
  @ApiOperation({
    summary: 'Get product by SKU',
    description: 'Retrieve a single product by its SKU (Stock Keeping Unit)',
  })
  @ApiParam({
    name: 'sku',
    description: 'Product SKU (Stock Keeping Unit)',
    example: '120P90',
  })
  @ApiResponse({
    status: 200,
    description: 'Product retrieved successfully',
    schema: {
      example: {
        sku: '120P90',
        name: 'Google Home',
        price: 49.99,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Product not found',
        error: 'Not Found',
      },
    },
  })
  async getProductBySku(@Param() params: GetProductBySkuDto): Promise<GetProductByIdResponse> {
    return await this.productService.getProductBySku(params.sku);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new product',
    description: 'Create a new product with SKU, name, and price. Price will be converted from dollars to cents for storage.',
  })
  @ApiResponse({
    status: 201,
    description: 'Product created successfully',
    schema: {
      example: {
        sku: '120P90',
        name: 'Google Home',
        price: 49.99,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
    schema: {
      example: {
        statusCode: 400,
        message: ['SKU must contain only uppercase letters and numbers', 'price must be greater than 0'],
        error: 'Bad Request',
      },
    },
  })
  async createProduct(
    @Body() createDto: CreateProductDto,
  ): Promise<ProductEntity> {
    return await this.productService.createProduct(createDto);
  }

  @Put(':sku')
  @ApiOperation({
    summary: 'Update a product',
    description: 'Update an existing product by SKU. Only provided fields will be updated.',
  })
  @ApiParam({
    name: 'sku',
    description: 'Product SKU (Stock Keeping Unit)',
    example: '120P90',
  })
  @ApiResponse({
    status: 200,
    description: 'Product updated successfully',
    schema: {
      example: {
        sku: '120P90',
        name: 'Google Home Mini',
        price: 39.99,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Product not found',
        error: 'Not Found',
      },
    },
  })
  async updateProduct(
    @Param() params: GetProductBySkuDto,
    @Body() updateDto: UpdateProductDto,
  ): Promise<ProductEntity> {
    return await this.productService.updateProduct(params.sku, updateDto);
  }

  @Delete(':sku')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a product',
    description: 'Delete a product by its SKU',
  })
  @ApiParam({
    name: 'sku',
    description: 'Product SKU (Stock Keeping Unit)',
    example: '120P90',
  })
  @ApiResponse({
    status: 204,
    description: 'Product deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Product not found',
        error: 'Not Found',
      },
    },
  })
  async deleteProduct(@Param() params: GetProductBySkuDto): Promise<void> {
    await this.productService.deleteProduct(params.sku);
  }
}
