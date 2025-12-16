import { Module } from '@nestjs/common';
import { PromotionsService } from './services/promotions.service';
import { PromotionsController } from './controllers/promotions.controller';

@Module({
  imports: [],
  providers: [PromotionsService],
  controllers: [PromotionsController],
  exports: [PromotionsService],
})
export class PromotionsModule {}
