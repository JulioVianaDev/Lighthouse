import { Module } from '@nestjs/common';
import { CartService } from './services/cart.service';
import { CartController } from './controllers/cart.controller';

@Module({
  imports: [],
  providers: [CartService],
  controllers: [CartController],
  exports: [CartService],
})
export class CartModule {}
