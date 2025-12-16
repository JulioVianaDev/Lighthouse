import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { ProductsRepositoryContract } from '../repositories/product.repository.contract';
import { ELASTICSEARCH_REPOSITORY_TOKENS } from 'src/infra/elasticsearch/tokens/repository-tokens';
import { NotFoundException } from '@nestjs/common';
import { ProductEntity } from '@global-types/entities/product.entity';
import { GetProductsDto } from '../dtos/products.dto';
import { CreateProductDto } from '../dtos/create-product.dto';
import { UpdateProductDto } from '../dtos/update-product.dto';

describe('ProductsService', () => {
  let service: ProductsService;
  let repository: jest.Mocked<ProductsRepositoryContract>;

  const mockProduct: ProductEntity = {
    sku: '120P90',
    name: 'Google Home',
    price: 4999, // in cents
  };

  const mockProductResponse = {
    ...mockProduct,
    price: 49.99, // in dollars
  };

  beforeEach(async () => {
    const mockRepository: jest.Mocked<ProductsRepositoryContract> = {
      getProducts: jest.fn(),
      getProductBySku: jest.fn(),
      insertProduct: jest.fn(),
      insertProducts: jest.fn(),
      updateProduct: jest.fn(),
      deleteProduct: jest.fn(),
      deleteAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: ELASTICSEARCH_REPOSITORY_TOKENS.PRODUCT_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    repository = module.get(ELASTICSEARCH_REPOSITORY_TOKENS.PRODUCT_REPOSITORY);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('searchProducts', () => {
    it('should return products with prices converted to dollars', async () => {
      const queryDto: GetProductsDto = { page: 1, pageSize: 10 };
      const mockResult = {
        data: [mockProduct],
        metadata: {
          page: 1,
          hasNextPage: false,
          total: 1,
          hasPreviousPage: false,
        },
      };

      repository.getProducts.mockResolvedValue(mockResult);

      const result = await service.searchProducts(queryDto);

      expect(repository.getProducts).toHaveBeenCalledWith(queryDto);
      expect(result.data[0].price).toBe(49.99);
      expect(result.metadata).toEqual(mockResult.metadata);
    });

    it('should handle multiple products', async () => {
      const queryDto: GetProductsDto = { page: 1, pageSize: 10 };
      const products = [
        { ...mockProduct, sku: '120P90', price: 4999 },
        { ...mockProduct, sku: '43N23P', price: 539999 },
      ];
      const mockResult = {
        data: products,
        metadata: {
          page: 1,
          hasNextPage: false,
          total: 2,
          hasPreviousPage: false,
        },
      };

      repository.getProducts.mockResolvedValue(mockResult);

      const result = await service.searchProducts(queryDto);

      expect(result.data).toHaveLength(2);
      expect(result.data[0].price).toBe(49.99);
      expect(result.data[1].price).toBe(5399.99);
    });
  });

  describe('getProductBySku', () => {
    it('should return product with price converted to dollars', async () => {
      repository.getProductBySku.mockResolvedValue(mockProduct);

      const result = await service.getProductBySku('120P90');

      expect(repository.getProductBySku).toHaveBeenCalledWith('120P90');
      expect(result).toEqual(mockProductResponse);
    });

    it('should return null when product not found', async () => {
      repository.getProductBySku.mockResolvedValue(null);

      const result = await service.getProductBySku('INVALID');

      expect(result).toBeNull();
    });
  });

  describe('createProduct', () => {
    it('should create product and convert price to cents for storage', async () => {
      const createDto: CreateProductDto = {
        sku: '120P90',
        name: 'Google Home',
        price: 49.99,
      };

      repository.getProductBySku.mockResolvedValue(null);
      repository.insertProduct.mockResolvedValue(mockProduct);

      const result = await service.createProduct(createDto);

      expect(repository.getProductBySku).toHaveBeenCalledWith('120P90');
      expect(repository.insertProduct).toHaveBeenCalledWith({
        sku: '120P90',
        name: 'Google Home',
        price: 4999, // converted to cents
      });
      expect(result.price).toBe(49.99); // converted back to dollars
    });

    it('should throw error if product already exists', async () => {
      const createDto: CreateProductDto = {
        sku: '120P90',
        name: 'Google Home',
        price: 49.99,
      };

      repository.getProductBySku.mockResolvedValue(mockProduct);

      await expect(service.createProduct(createDto)).rejects.toThrow(
        'Product with SKU 120P90 already exists',
      );
    });
  });

  describe('updateProduct', () => {
    it('should update product name only', async () => {
      const updateDto: UpdateProductDto = {
        name: 'Updated Name',
      };
      const updatedProduct = { ...mockProduct, name: 'Updated Name' };

      repository.getProductBySku.mockResolvedValue(mockProduct);
      repository.updateProduct.mockResolvedValue(updatedProduct);

      const result = await service.updateProduct('120P90', updateDto);

      expect(repository.updateProduct).toHaveBeenCalledWith('120P90', {
        name: 'Updated Name',
      });
      expect(result.name).toBe('Updated Name');
      expect(result.price).toBe(49.99);
    });

    it('should update product price only', async () => {
      const updateDto: UpdateProductDto = {
        price: 59.99,
      };
      const updatedProduct = { ...mockProduct, price: 5999 };

      repository.getProductBySku.mockResolvedValue(mockProduct);
      repository.updateProduct.mockResolvedValue(updatedProduct);

      const result = await service.updateProduct('120P90', updateDto);

      expect(repository.updateProduct).toHaveBeenCalledWith('120P90', {
        price: 5999, // converted to cents
      });
      expect(result.price).toBe(59.99); // converted back to dollars
    });

    it('should update both name and price', async () => {
      const updateDto: UpdateProductDto = {
        name: 'Updated Name',
        price: 59.99,
      };
      const updatedProduct = { ...mockProduct, name: 'Updated Name', price: 5999 };

      repository.getProductBySku.mockResolvedValue(mockProduct);
      repository.updateProduct.mockResolvedValue(updatedProduct);

      const result = await service.updateProduct('120P90', updateDto);

      expect(repository.updateProduct).toHaveBeenCalledWith('120P90', {
        name: 'Updated Name',
        price: 5999,
      });
      expect(result.name).toBe('Updated Name');
      expect(result.price).toBe(59.99);
    });

    it('should throw NotFoundException when product not found', async () => {
      const updateDto: UpdateProductDto = {
        name: 'Updated Name',
      };

      repository.getProductBySku.mockResolvedValue(null);

      await expect(service.updateProduct('INVALID', updateDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.updateProduct('INVALID', updateDto)).rejects.toThrow(
        'Product with SKU INVALID not found',
      );
    });
  });

  describe('deleteProduct', () => {
    it('should delete product when it exists', async () => {
      repository.getProductBySku.mockResolvedValue(mockProduct);
      repository.deleteProduct.mockResolvedValue(undefined);

      await service.deleteProduct('120P90');

      expect(repository.getProductBySku).toHaveBeenCalledWith('120P90');
      expect(repository.deleteProduct).toHaveBeenCalledWith('120P90');
    });

    it('should throw NotFoundException when product not found', async () => {
      repository.getProductBySku.mockResolvedValue(null);

      await expect(service.deleteProduct('INVALID')).rejects.toThrow(NotFoundException);
      await expect(service.deleteProduct('INVALID')).rejects.toThrow(
        'Product with SKU INVALID not found',
      );
    });
  });

  describe('insertProduct', () => {
    it('should insert product', async () => {
      repository.insertProduct.mockResolvedValue(mockProduct);

      const result = await service.insertProduct(mockProduct);

      expect(repository.insertProduct).toHaveBeenCalledWith(mockProduct);
      expect(result).toEqual(mockProduct);
    });
  });

  describe('insertProducts', () => {
    it('should insert multiple products', async () => {
      const products = [mockProduct];
      repository.insertProducts.mockResolvedValue(undefined);

      await service.insertProducts(products);

      expect(repository.insertProducts).toHaveBeenCalledWith(products);
    });
  });

  describe('deleteAll', () => {
    it('should delete all products', async () => {
      repository.deleteAll.mockResolvedValue(undefined);

      await service.deleteAll();

      expect(repository.deleteAll).toHaveBeenCalled();
    });
  });
});
