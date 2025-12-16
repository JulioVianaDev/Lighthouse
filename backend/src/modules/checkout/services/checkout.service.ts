import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CheckoutEntity, CheckoutItemEntity } from '@global-types/entities/checkout.entity';
import { CartEntity, CartItemEntity } from '@global-types/entities/cart.entity';
import { PromotionEntity, PromotionType } from '@global-types/entities/promotion.entity';
import { ProductEntity } from '@global-types/entities/product.entity';
import { ProductsRepositoryContract } from '../../products/repositories/product.repository.contract';
import { PromotionRepositoryContract } from '../../promotions/repositories/promotion.repository.contract';
import { CartRepositoryContract } from '../../cart/repositories/cart.repository.contract';
import { LogsService } from '../../logs/services/logs.service';
import { ELASTICSEARCH_REPOSITORY_TOKENS } from 'src/infra/elasticsearch/tokens/repository-tokens';
import { LogAction } from '@global-types/entities/log.entity';
import { randomUUID } from 'crypto';
import { centsToDollars } from 'src/common/utils/price.util';
import { CreateCheckoutResponse } from '@global-types/responses/checkout.responses';

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);

  constructor(
    @Inject(ELASTICSEARCH_REPOSITORY_TOKENS.PRODUCT_REPOSITORY)
    private readonly productRepository: ProductsRepositoryContract,
    @Inject(ELASTICSEARCH_REPOSITORY_TOKENS.PROMOTION_REPOSITORY)
    private readonly promotionRepository: PromotionRepositoryContract,
    @Inject(ELASTICSEARCH_REPOSITORY_TOKENS.CART_REPOSITORY)
    private readonly cartRepository: CartRepositoryContract,
    private readonly logsService: LogsService,
  ) {}

  async createCheckout(cartId: string): Promise<CreateCheckoutResponse> {
    // Fetch cart
    const cart = await this.cartRepository.findById(cartId);
    if (!cart) {
      throw new NotFoundException(`Cart with id ${cartId} not found`);
    }

    if (!cart.items || cart.items.length === 0) {
      throw new NotFoundException(`Cart ${cartId} is empty`);
    }

    // Convert cart items to checkout items format
    const items = cart.items.map((item) => ({
      sku: item.sku,
      quantity: item.quantity,
    }));

    // Fetch all products
    const productsMap = new Map<string, ProductEntity>();
    for (const item of items) {
      const product = await this.productRepository.getProductBySku(item.sku);
      if (!product) {
        throw new NotFoundException(`Product with SKU ${item.sku} not found`);
      }
      productsMap.set(item.sku, product);
    }

    // Build checkout items
    const checkoutItems: CheckoutItemEntity[] = items.map((item) => {
      const product = productsMap.get(item.sku)!;
      return {
        sku: product.sku,
        name: product.name,
        price: product.price, // in cents
        quantity: item.quantity,
        originalPrice: product.price,
        discountApplied: 0,
      };
    });

    // Fetch all active promotions for items in cart
    const allPromotions: PromotionEntity[] = [];
    for (const item of items) {
      const promotions = await this.promotionRepository.findByTargetSku(
        item.sku,
      );
      allPromotions.push(...promotions);
    }

    // Fetch free products from promotions that are not in cart
    // This is needed to calculate discounts for free items not in cart (line 198)
    const freeProductSkus = new Set<string>();
    for (const promotion of allPromotions) {
      if (promotion.type === 'FREE_ITEM' && promotion.freeSku) {
        if (!productsMap.has(promotion.freeSku)) {
          freeProductSkus.add(promotion.freeSku);
        }
      }
    }
    for (const freeSku of freeProductSkus) {
      const freeProduct = await this.productRepository.getProductBySku(freeSku);
      if (freeProduct) {
        productsMap.set(freeSku, freeProduct);
      }
    }

    // Apply promotions
    const { items: finalItems, freeItems, discounts, promotionsApplied } =
      await this.applyPromotions(checkoutItems, allPromotions, productsMap);

    // Calculate totals
    const subtotal = finalItems.reduce(
      (sum, item) => sum + item.originalPrice * item.quantity,
      0,
    );
    const total = subtotal - discounts;

    const checkout: CheckoutEntity = {
      id: randomUUID(),
      items: finalItems,
      freeItems,
      subtotal,
      discounts,
      total,
      promotionsApplied,
      createdAt: new Date(),
    };

    // Log checkout
    await this.logsService.createLog(LogAction.CHECKOUT_CREATED, {
      checkoutId: checkout.id,
      itemsCount: finalItems.length,
      freeItemsCount: freeItems.length,
      subtotal,
      discounts,
      total,
      promotionsApplied: promotionsApplied.map((p) => p.id),
    });

    return this.convertCheckoutPrices(checkout);
  }

  private convertCheckoutPrices(checkout: CheckoutEntity): CreateCheckoutResponse {
    return {
      ...checkout,
      items: checkout.items.map((item: CheckoutItemEntity) => ({
        ...item,
        price: centsToDollars(item.price),
        originalPrice: centsToDollars(item.originalPrice),
        discountApplied: centsToDollars(item.discountApplied),
      })),
      freeItems: checkout.freeItems.map((item: CheckoutItemEntity) => ({
        ...item,
        price: centsToDollars(item.price),
        originalPrice: centsToDollars(item.originalPrice),
        discountApplied: centsToDollars(item.discountApplied),
      })),
      subtotal: centsToDollars(checkout.subtotal),
      discounts: centsToDollars(checkout.discounts),
      total: centsToDollars(checkout.total),
    };
  }

  private async applyPromotions(
    items: CheckoutItemEntity[],
    promotions: PromotionEntity[],
    productsMap: Map<string, ProductEntity>,
  ): Promise<{
    items: CheckoutItemEntity[];
    freeItems: CheckoutItemEntity[];
    discounts: number;
    promotionsApplied: PromotionEntity[];
  }> {
    const finalItems = items.map((item) => ({ ...item }));
    const freeItems: CheckoutItemEntity[] = [];
    const promotionsApplied: PromotionEntity[] = [];

    // Group items by SKU for easier processing
    const itemsBySku = new Map<string, CheckoutItemEntity>();
    finalItems.forEach((item) => {
      itemsBySku.set(item.sku, item);
    });

    // Apply each promotion
    for (const promotion of promotions) {
      if (!promotion.active) continue;

      const targetItem = itemsBySku.get(promotion.targetSku);
      if (!targetItem) continue;

      switch (promotion.type) {
        case PromotionType.BUY_X_GET_Y:
          this.applyBuyXGetY(promotion, targetItem, promotionsApplied);
          break;

        case PromotionType.FREE_ITEM:
          this.applyFreeItem(
            promotion,
            targetItem,
            freeItems,
            productsMap,
            promotionsApplied,
            finalItems,
          );
          break;

        case PromotionType.DISCOUNT:
          this.applyDiscount(promotion, targetItem, promotionsApplied);
          break;
      }
    }

    // Calculate total discounts from all items
    // For free items that are already in cart, discount is already applied in finalItems
    // For free items not in cart, we need to count their discount
    const freeItemsSkusInCart = new Set(
      finalItems.map((item) => item.sku),
    );
    const freeItemsDiscounts = freeItems
      .filter((item) => !freeItemsSkusInCart.has(item.sku))
      .reduce((sum, item) => sum + item.discountApplied, 0);
    
    const totalDiscounts =
      finalItems.reduce((sum, item) => sum + item.discountApplied, 0) +
      freeItemsDiscounts;

    return {
      items: finalItems,
      freeItems,
      discounts: totalDiscounts,
      promotionsApplied,
    };
  }

  private applyBuyXGetY(
    promotion: PromotionEntity,
    item: CheckoutItemEntity,
    promotionsApplied: PromotionEntity[],
  ): void {
    if (!promotion.buyQuantity || !promotion.getQuantity) return;

    // Calculate how many sets of "buy X get Y" we have
    const sets = Math.floor(item.quantity / promotion.buyQuantity);
    if (sets === 0) return;

    // Calculate how many items are free
    // Example: Buy 3 get 2 means pay for 2, so 1 is free per set
    const freeQuantity = sets * (promotion.buyQuantity - promotion.getQuantity);
    const discountPerItem = item.originalPrice;
    const discount = freeQuantity * discountPerItem;

    item.discountApplied += discount;
    item.promotionApplied = promotion.name;

    if (!promotionsApplied.find((p) => p.id === promotion.id)) {
      promotionsApplied.push(promotion);
    }
  }

  private applyFreeItem(
    promotion: PromotionEntity,
    item: CheckoutItemEntity,
    freeItems: CheckoutItemEntity[],
    productsMap: Map<string, ProductEntity>,
    promotionsApplied: PromotionEntity[],
    finalItems: CheckoutItemEntity[],
  ): void {
    if (!promotion.triggerSku || !promotion.freeSku) return;

    // Check if trigger item is in cart
    if (item.sku !== promotion.triggerSku) return;

    const freeProduct = productsMap.get(promotion.freeSku);
    if (!freeProduct) {
      this.logger.warn(
        `Free product ${promotion.freeSku} not found for promotion ${promotion.id}`,
      );
      return;
    }

    // Check if the free item is already in the cart
    const freeItemInCart = finalItems.find(
      (fi) => fi.sku === promotion.freeSku,
    );

    // Calculate how many free items should be given (one per trigger item)
    const freeQuantity = item.quantity;
    const discountAmount = freeProduct.price * freeQuantity;

    if (freeItemInCart) {
      // If free item is already in cart, apply discount to it
      // Make sure we don't discount more than what's in the cart
      const discountableQuantity = Math.min(freeQuantity, freeItemInCart.quantity);
      const discountToApply = freeProduct.price * discountableQuantity;
      
      freeItemInCart.discountApplied += discountToApply;
      freeItemInCart.promotionApplied = promotion.name;
      
      // Update price to reflect discount
      if (freeItemInCart.discountApplied >= freeItemInCart.originalPrice * freeItemInCart.quantity) {
        freeItemInCart.price = 0;
      } else {
        const remainingPrice = (freeItemInCart.originalPrice * freeItemInCart.quantity) - freeItemInCart.discountApplied;
        freeItemInCart.price = Math.round(remainingPrice / freeItemInCart.quantity);
      }
    }

    // Add free item to freeItems array for display (one per trigger item)
    const existingFreeItem = freeItems.find(
      (fi) => fi.sku === promotion.freeSku,
    );
    if (existingFreeItem) {
      existingFreeItem.quantity += freeQuantity;
      existingFreeItem.discountApplied += discountAmount;
    } else {
      freeItems.push({
        sku: freeProduct.sku,
        name: freeProduct.name,
        price: 0, // Free
        quantity: freeQuantity,
        originalPrice: freeProduct.price,
        discountApplied: discountAmount, // Full discount
        promotionApplied: promotion.name,
      });
    }

    if (!promotionsApplied.find((p) => p.id === promotion.id)) {
      promotionsApplied.push(promotion);
    }
  }

  private applyDiscount(
    promotion: PromotionEntity,
    item: CheckoutItemEntity,
    promotionsApplied: PromotionEntity[],
  ): void {
    if (!promotion.minQuantity || !promotion.discountPercentage) return;

    // Check if minimum quantity is met (applies when quantity >= minQuantity)
    if (item.quantity < promotion.minQuantity) return;

    // Calculate discount
    const discountPercentage = promotion.discountPercentage / 100;
    const discount = Math.round(
      item.originalPrice * item.quantity * discountPercentage,
    );

    item.discountApplied += discount;
    item.promotionApplied = promotion.name;

    if (!promotionsApplied.find((p) => p.id === promotion.id)) {
      promotionsApplied.push(promotion);
    }
  }
}
