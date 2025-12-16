import { Test, TestingModule } from '@nestjs/testing';
import { CartService } from './cart.service';
import { ProductsRepositoryContract } from '../../products/repositories/product.repository.contract';
import { CartRepositoryContract } from '../repositories/cart.repository.contract';
import { ELASTICSEARCH_REPOSITORY_TOKENS } from 'src/infra/elasticsearch/tokens/repository-tokens';
import { NotFoundException } from '@nestjs/common';
import { CartEntity, CartItemEntity } from '@global-types/entities/cart.entity';
import { ProductEntity } from '@global-types/entities/product.entity';

describe('CartService', () => {
  let service: CartService;
  let productRepository: jest.Mocked<ProductsRepositoryContract>;
  let cartRepository: jest.Mocked<CartRepositoryContract>;

  const mockProduct: ProductEntity = {
    sku: '120P90',
    name: 'Google Home',
    price: 4999, // in cents
  };

  const mockCart: CartEntity = {
    id: 'cart-1',
    items: [],
    subtotal: 0,
    discounts: 0,
    freeItems: [],
    total: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockProductRepo: jest.Mocked<ProductsRepositoryContract> = {
      getProducts: jest.fn(),
      getProductBySku: jest.fn(),
      insertProduct: jest.fn(),
      insertProducts: jest.fn(),
      updateProduct: jest.fn(),
      deleteProduct: jest.fn(),
      deleteAll: jest.fn(),
    };

    const mockCartRepo: jest.Mocked<CartRepositoryContract> = {
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        {
          provide: ELASTICSEARCH_REPOSITORY_TOKENS.PRODUCT_REPOSITORY,
          useValue: mockProductRepo,
        },
        {
          provide: ELASTICSEARCH_REPOSITORY_TOKENS.CART_REPOSITORY,
          useValue: mockCartRepo,
        },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
    productRepository = module.get(ELASTICSEARCH_REPOSITORY_TOKENS.PRODUCT_REPOSITORY);
    cartRepository = module.get(ELASTICSEARCH_REPOSITORY_TOKENS.CART_REPOSITORY);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCart', () => {
    it('should create a new empty cart', async () => {
      cartRepository.create.mockResolvedValue(mockCart);

      const result = await service.createCart();

      expect(cartRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          items: [],
          subtotal: 0,
          discounts: 0,
          freeItems: [],
          total: 0,
        }),
      );
      expect(result.id).toBeDefined();
      expect(result.items).toEqual([]);
      expect(result.subtotal).toBe(0);
      expect(result.total).toBe(0);
    });
  });

  describe('getCart', () => {
    it('should return cart with prices converted to dollars', async () => {
      const cartWithItems: CartEntity = {
        ...mockCart,
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 4999,
            quantity: 2,
          },
        ],
        subtotal: 9998,
        total: 9998,
      };

      cartRepository.findById.mockResolvedValue(cartWithItems);

      const result = await service.getCart('cart-1');

      expect(cartRepository.findById).toHaveBeenCalledWith('cart-1');
      expect(result.items[0].price).toBe(49.99);
      expect(result.subtotal).toBe(99.98);
      expect(result.total).toBe(99.98);
    });

    it('should return null when cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      const result = await service.getCart('invalid');

      expect(result).toBeNull();
    });
  });

  describe('addItemToCart', () => {
    it('should add new item to cart', async () => {
      const cart: CartEntity = { ...mockCart, items: [] };
      const updatedCart: CartEntity = {
        ...cart,
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 4999,
            quantity: 1,
          },
        ],
        subtotal: 4999,
        total: 4999,
      };

      cartRepository.findById.mockResolvedValue(cart);
      productRepository.getProductBySku.mockResolvedValue(mockProduct);
      cartRepository.update.mockResolvedValue(updatedCart);

      const result = await service.addItemToCart('cart-1', '120P90', 1);

      expect(productRepository.getProductBySku).toHaveBeenCalledWith('120P90');
      expect(result.items).toHaveLength(1);
      expect(result.items[0].quantity).toBe(1);
    });

    it('should increment quantity when item already exists', async () => {
      const cart: CartEntity = {
        ...mockCart,
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 4999,
            quantity: 1,
          },
        ],
      };
      const updatedCart: CartEntity = {
        ...cart,
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 4999,
            quantity: 3,
          },
        ],
        subtotal: 14997,
        total: 14997,
      };

      cartRepository.findById.mockResolvedValue(cart);
      productRepository.getProductBySku.mockResolvedValue(mockProduct);
      cartRepository.update.mockResolvedValue(updatedCart);

      const result = await service.addItemToCart('cart-1', '120P90', 2);

      expect(result.items[0].quantity).toBe(3);
    });

    it('should throw NotFoundException when cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      await expect(service.addItemToCart('invalid', '120P90', 1)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.addItemToCart('invalid', '120P90', 1)).rejects.toThrow(
        'Cart with id invalid not found',
      );
    });

    it('should throw NotFoundException when product not found', async () => {
      cartRepository.findById.mockResolvedValue(mockCart);
      productRepository.getProductBySku.mockResolvedValue(null);

      await expect(service.addItemToCart('cart-1', 'INVALID', 1)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.addItemToCart('cart-1', 'INVALID', 1)).rejects.toThrow(
        'Product with SKU INVALID not found',
      );
    });
  });

  describe('updateCartItem', () => {
    it('should update item quantity', async () => {
      const cart: CartEntity = {
        ...mockCart,
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 4999,
            quantity: 1,
          },
        ],
      };
      const updatedCart: CartEntity = {
        ...cart,
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 4999,
            quantity: 5,
          },
        ],
        subtotal: 24995,
        total: 24995,
      };

      cartRepository.findById.mockResolvedValue(cart);
      cartRepository.update.mockResolvedValue(updatedCart);

      const result = await service.updateCartItem('cart-1', '120P90', 5);

      expect(result.items[0].quantity).toBe(5);
    });

    it('should remove item when quantity is 0', async () => {
      const cart: CartEntity = {
        ...mockCart,
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 4999,
            quantity: 1,
          },
        ],
      };
      const updatedCart: CartEntity = {
        ...cart,
        items: [],
        subtotal: 0,
        total: 0,
      };

      cartRepository.findById.mockResolvedValue(cart);
      cartRepository.update.mockResolvedValue(updatedCart);

      const result = await service.updateCartItem('cart-1', '120P90', 0);

      expect(result.items).toHaveLength(0);
    });

    it('should throw NotFoundException when cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      await expect(service.updateCartItem('invalid', '120P90', 5)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException when item not found in cart', async () => {
      cartRepository.findById.mockResolvedValue(mockCart);

      await expect(service.updateCartItem('cart-1', 'INVALID', 5)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.updateCartItem('cart-1', 'INVALID', 5)).rejects.toThrow(
        'Item with SKU INVALID not found in cart cart-1',
      );
    });
  });

  describe('removeItemFromCart', () => {
    it('should remove item from cart', async () => {
      const cart: CartEntity = {
        ...mockCart,
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 4999,
            quantity: 1,
          },
        ],
      };
      const updatedCart: CartEntity = {
        ...cart,
        items: [],
        subtotal: 0,
        total: 0,
      };

      cartRepository.findById.mockResolvedValue(cart);
      cartRepository.update.mockResolvedValue(updatedCart);

      const result = await service.removeItemFromCart('cart-1', '120P90');

      expect(result.items).toHaveLength(0);
    });

    it('should throw NotFoundException when cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      await expect(service.removeItemFromCart('invalid', '120P90')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('clearCart', () => {
    it('should clear all items from cart', async () => {
      const cart: CartEntity = {
        ...mockCart,
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 4999,
            quantity: 1,
          },
        ],
        freeItems: [
          {
            sku: '344222',
            name: 'Raspberry Pi',
            price: 3000,
            quantity: 1,
          },
        ],
      };
      const clearedCart: CartEntity = {
        ...cart,
        items: [],
        freeItems: [],
        subtotal: 0,
        total: 0,
      };

      cartRepository.findById.mockResolvedValue(cart);
      cartRepository.update.mockResolvedValue(clearedCart);

      const result = await service.clearCart('cart-1');

      expect(result.items).toHaveLength(0);
      expect(result.freeItems).toHaveLength(0);
    });

    it('should throw NotFoundException when cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      await expect(service.clearCart('invalid')).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteCart', () => {
    it('should delete cart when it exists', async () => {
      cartRepository.findById.mockResolvedValue(mockCart);
      cartRepository.delete.mockResolvedValue(undefined);

      await service.deleteCart('cart-1');

      expect(cartRepository.findById).toHaveBeenCalledWith('cart-1');
      expect(cartRepository.delete).toHaveBeenCalledWith('cart-1');
    });

    it('should throw NotFoundException when cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      await expect(service.deleteCart('invalid')).rejects.toThrow(NotFoundException);
      await expect(service.deleteCart('invalid')).rejects.toThrow(
        'Cart with id invalid not found',
      );
    });
  });

  describe('convertCartPrices with freeItems', () => {
    it('should convert freeItems prices from cents to dollars', async () => {
      const cart: CartEntity = {
        ...mockCart,
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 4999,
            quantity: 1,
          },
        ],
        freeItems: [
          {
            sku: '344222',
            name: 'Raspberry Pi',
            price: 3000,
            quantity: 1,
          },
        ],
        subtotal: 4999,
        total: 4999,
      };

      cartRepository.findById.mockResolvedValue(cart);

      const result = await service.getCart('cart-1');

      expect(result.freeItems).toHaveLength(1);
      expect(result.freeItems[0].price).toBe(30.0); // Converted from cents
      expect(result.freeItems[0].sku).toBe('344222');
    });
  });
});
