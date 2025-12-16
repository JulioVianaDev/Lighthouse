import { Module } from '@nestjs/common';
import { SeedService } from './services/seed.service';
import { ProductModule } from '../products/products.module';
import { PromotionsModule } from '../promotions/promotions.module';

@Module({
  imports: [ProductModule, PromotionsModule],
  providers: [SeedService],
  controllers: [],
})
export class SeedModule {}
