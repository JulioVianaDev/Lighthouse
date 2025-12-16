import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { SeedModule } from './modules/seed/seed.module';
import { FastifyMulterModule } from '@nest-lab/fastify-multer';
import { configuration } from 'src/config/config';
import { StatusLoggerService } from './status-logger.service';
import { ElasticSearchModule } from './infra';
import { ProductModule } from './modules/products/products.module';
import { PromotionsModule } from './modules/promotions/promotions.module';
import { CartModule } from './modules/cart/cart.module';
import { CheckoutModule } from './modules/checkout/checkout.module';
import { LogsModule } from './modules/logs/logs.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    ScheduleModule.forRoot(),
    ElasticSearchModule,
    ProductModule,
    PromotionsModule,
    CartModule,
    CheckoutModule,
    LogsModule,
    SeedModule,
    FastifyMulterModule,
  ],
  controllers: [AppController],
  providers: [AppService, StatusLoggerService],
})
export class AppModule {}
