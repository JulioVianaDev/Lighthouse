import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import * as fs from 'fs';
import * as path from 'path';
import { stringify } from 'yaml';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function bootstrap() {
  try {
    // Create the app context without starting the server
    const app = await NestFactory.create<NestFastifyApplication>(
      AppModule,
      new FastifyAdapter(),
      { logger: false },
    );

    // Match the exact configuration from backend/src/main.ts
    // Use relative server URL for Docusaurus - webpack proxy will handle the redirection
    const config = new DocumentBuilder()
      .setTitle('Lighthouse Backend Challenge API Documentation')
      .setDescription(
        'Complete API documentation for the Lighthouse checkout system. This API provides endpoints for managing products, shopping carts, promotions, and processing checkouts with automatic discount application.',
      )
      .addServer('/v1', 'Development Server')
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

    const document = SwaggerModule.createDocument(app, config);

    // Convert to YAML
    const yamlString = stringify(document);

    // Define output path (relative to docussaurus/api-swagger)
    const outputPath = path.resolve(
      __dirname,
      '../../docussaurus/api-swagger/backend-api.yaml',
    );

    // Ensure directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, yamlString);
    console.log(`✅ OpenAPI spec written to ${outputPath}`);

    await app.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error generating OpenAPI spec:', error);
    process.exit(1);
  }
}

bootstrap();
