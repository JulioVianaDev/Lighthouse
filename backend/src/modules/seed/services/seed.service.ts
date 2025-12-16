import { Injectable, Logger } from '@nestjs/common';
import { productsSeeded } from '../data/products.seed';
import { promotionsSeeded } from '../data/promotions.seed';
import { ProductsService } from 'src/modules/products/services/products.service';
import { PromotionsService } from 'src/modules/promotions/services/promotions.service';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly productService: ProductsService,
    private readonly promotionsService: PromotionsService,
  ) {}

  async seedAll() {
    this.logger.log('Starting seed process...');
    
    // Clean Elasticsearch indexes
    this.logger.log('Cleaning Elasticsearch indexes...');
    await this.cleanAll();
    
    // Seed products and promotions
    await this.seedProducts();
    await this.seedPromotions();
    
    this.logger.log('Seed process completed successfully');
  }

  async cleanAll() {
    try {
      await this.productService.deleteAll();
      this.logger.log('All products deleted from Elasticsearch');
    } catch (error) {
      this.logger.warn('Error deleting products (index might not exist):', error);
    }

    try {
      await this.promotionsService.deleteAll();
      this.logger.log('All promotions deleted from Elasticsearch');
    } catch (error) {
      this.logger.warn('Error deleting promotions (index might not exist):', error);
    }
  }

  async seedProducts() {
    this.logger.log(`Inserting ${productsSeeded.length} products...`);
    await this.productService.insertProducts(productsSeeded);
    this.logger.log('Products seeded successfully');
  }

  async seedPromotions() {
    this.logger.log(`Inserting ${promotionsSeeded.length} promotions...`);
    for (const promotion of promotionsSeeded) {
        await this.promotionsService.createPromotion(promotion);
    
    }
    this.logger.log('Promotions seeded successfully');
  }
}
