import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CartEntity, CartItemEntity } from '@global-types/entities/cart.entity';
import { ProductsRepositoryContract } from '../../products/repositories/product.repository.contract';
import { CartRepositoryContract } from '../repositories/cart.repository.contract';
import { ELASTICSEARCH_REPOSITORY_TOKENS } from 'src/infra/elasticsearch/tokens/repository-tokens';
import { ProductEntity } from '@global-types/entities/product.entity';
import { randomUUID } from 'crypto';
import { centsToDollars } from 'src/common/utils/price.util';
import {
  CreateCartResponse,
  GetCartResponse,
  UpdateCartResponse,
} from '@global-types/responses/cart.responses';

@Injectable()
export class CartService {
  private readonly logger = new Logger(CartService.name);

  constructor(
    @Inject(ELASTICSEARCH_REPOSITORY_TOKENS.PRODUCT_REPOSITORY)
    private readonly productRepository: ProductsRepositoryContract,
    @Inject(ELASTICSEARCH_REPOSITORY_TOKENS.CART_REPOSITORY)
    private readonly cartRepository: CartRepositoryContract,
  ) {}

  async createCart(): Promise<CreateCartResponse> {
    const cart: CartEntity = {
      id: randomUUID(),
      items: [],
      subtotal: 0,
      discounts: 0,
      freeItems: [],
      total: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const savedCart = await this.cartRepository.create(cart);
    return this.convertCartPrices(savedCart);
  }

  async getCart(cartId: string): Promise<GetCartResponse> {
    const cart = await this.cartRepository.findById(cartId);
    if (!cart) {
      return null;
    }
    return this.convertCartPrices(cart);
  }

  async addItemToCart(
    cartId: string,
    sku: string,
    quantity: number,
  ): Promise<UpdateCartResponse> {
    const rawCart = await this.cartRepository.findById(cartId);
    if (!rawCart) {
      throw new NotFoundException(`Cart with id ${cartId} not found`);
    }

    const product = await this.productRepository.getProductBySku(sku);
    if (!product) {
      throw new NotFoundException(`Product with SKU ${sku} not found`);
    }

    // Check if item already exists in cart
    const existingItemIndex = rawCart.items.findIndex((item) => item.sku === sku);
    if (existingItemIndex >= 0) {
      rawCart.items[existingItemIndex].quantity += quantity;
    } else {
      rawCart.items.push({
        sku: product.sku,
        name: product.name,
        price: product.price, // already in cents
        quantity,
      });
    }

    const recalculatedCart = await this.recalculateCart(rawCart);
    const updatedCart = await this.cartRepository.update(cartId, recalculatedCart);
    return this.convertCartPrices(updatedCart);
  }

  async updateCartItem(
    cartId: string,
    sku: string,
    quantity: number,
  ): Promise<UpdateCartResponse> {
    const rawCart = await this.cartRepository.findById(cartId);
    if (!rawCart) {
      throw new NotFoundException(`Cart with id ${cartId} not found`);
    }

    const itemIndex = rawCart.items.findIndex((item) => item.sku === sku);
    if (itemIndex < 0) {
      throw new NotFoundException(
        `Item with SKU ${sku} not found in cart ${cartId}`,
      );
    }

    if (quantity <= 0) {
      rawCart.items.splice(itemIndex, 1);
    } else {
      rawCart.items[itemIndex].quantity = quantity;
    }

    const recalculatedCart = await this.recalculateCart(rawCart);
    const updatedCart = await this.cartRepository.update(cartId, recalculatedCart);
    return this.convertCartPrices(updatedCart);
  }

  async removeItemFromCart(cartId: string, sku: string): Promise<UpdateCartResponse> {
    const rawCart = await this.cartRepository.findById(cartId);
    if (!rawCart) {
      throw new NotFoundException(`Cart with id ${cartId} not found`);
    }

    rawCart.items = rawCart.items.filter((item) => item.sku !== sku);

    const recalculatedCart = await this.recalculateCart(rawCart);
    const updatedCart = await this.cartRepository.update(cartId, recalculatedCart);
    return this.convertCartPrices(updatedCart);
  }

  async clearCart(cartId: string): Promise<CartEntity> {
    const rawCart = await this.cartRepository.findById(cartId);
    if (!rawCart) {
      throw new NotFoundException(`Cart with id ${cartId} not found`);
    }

    rawCart.items = [];
    rawCart.freeItems = [];

    const recalculatedCart = await this.recalculateCart(rawCart);
    return await this.cartRepository.update(cartId, recalculatedCart);
  }

  async deleteCart(cartId: string): Promise<void> {
    const cart = await this.cartRepository.findById(cartId);
    if (!cart) {
      throw new NotFoundException(`Cart with id ${cartId} not found`);
    }

    await this.cartRepository.delete(cartId);
  }

  private async recalculateCart(cart: CartEntity): Promise<CartEntity> {
    // Calculate subtotal (without discounts)
    cart.subtotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    // Discounts and free items will be calculated in checkout service
    cart.discounts = 0;
    cart.freeItems = [];
    cart.total = cart.subtotal;

    return cart;
  }

  private convertCartPrices(cart: CartEntity): CreateCartResponse {
    return {
      ...cart,
      items: cart.items.map((item: CartItemEntity) => ({
        ...item,
        price: centsToDollars(item.price),
      })),
      freeItems: cart.freeItems.map((item: CartItemEntity) => ({
        ...item,
        price: centsToDollars(item.price),
      })),
      subtotal: centsToDollars(cart.subtotal),
      discounts: centsToDollars(cart.discounts),
      total: centsToDollars(cart.total),
    };
  }
}
