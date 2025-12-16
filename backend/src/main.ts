import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

import path from 'node:path';
import fastifyMulter from 'fastify-multer';
import * as dotenv from 'dotenv';
import { ConfigService } from '@nestjs/config';
import { TransformNestedKeysPipe } from './common/transformNeastKeyPipe';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function bootstrap() {
  const app =
    await NestFactory.create<NestFastifyApplication>(
      AppModule,
      new FastifyAdapter(),
    );
  const configService = app.get(ConfigService);

  app.useGlobalPipes(
    new TransformNestedKeysPipe(),
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  // const redisIoAdapter = new RedisIoAdapter(app);

  // await redisIoAdapter.connectToRedis();

  // app.useWebSocketAdapter(redisIoAdapter);
  const config = new DocumentBuilder()
    .setTitle('Lighthouse Backend Challenge API Documentation')
    .setDescription(
      'Complete API documentation for the Lighthouse checkout system. This API provides endpoints for managing products, shopping carts, promotions, and processing checkouts with automatic discount application.',
    )
    .addServer('/v1')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'access-token',
    )
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(
    app,
    config,
  );
  SwaggerModule.setup('/api', app, document);

  app.useStaticAssets({
    root: `${configService.get('rootPath')}/${configService.get('upload.folderBase')}`,
    prefix: '/v1/uploads/',
  });

  app.enableVersioning();
  app.enableCors({
    origin: '*',
  });

  await app.register(fastifyMulter.contentParser);

  await app.listen(process.env.NEST_PORT, '0.0.0.0');
}
bootstrap();