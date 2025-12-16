import { Test, TestingModule } from '@nestjs/testing';
import { NestFastifyApplication, FastifyAdapter } from '@nestjs/platform-fastify';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { SeedService } from '../src/modules/seed/services/seed.service';

describe('CheckoutController (e2e)', () => {
  let app: NestFastifyApplication;
  let seedService: SeedService;

  beforeAll(async () => {
    jest.setTimeout(30000); // Increase timeout for app initialization
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter({ logger: false }),
    );
    
    // Enable versioning like in main.ts
    app.enableVersioning();
    
    await app.init();
    
    // Ensure Fastify is ready
    const fastifyInstance = app.getHttpAdapter().getInstance();
    await fastifyInstance.ready();

    seedService = moduleFixture.get<SeedService>(SeedService);
  });

  beforeEach(async () => {
    // Clean all databases before each test
    await seedService.cleanAll();
    // Seed products and promotions
    await seedService.seedAll();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Promotion: Buy 3 Google Homes for the price of 2', () => {
    it('should apply BUY_X_GET_Y promotion: 3 Google Homes = $99.98', async () => {
      // Step 1: Get products
      const productsResponse = await request(app.getHttpServer())
        .get('/v1/products')
        .expect(200);

      expect(productsResponse.body.data).toBeDefined();
      const googleHome = productsResponse.body.data.find(
        (product: any) => product.sku === '120P90',
      );
      expect(googleHome).toBeDefined();
      expect(googleHome.name).toBe('Google Home');
      expect(googleHome.price).toBe(49.99);

      // Step 2: Create cart
      const createCartResponse = await request(app.getHttpServer())
        .post('/v1/cart')
        .expect(201);

      const cartId = createCartResponse.body.id;

      // Step 3: Add 3 Google Homes to cart
      await request(app.getHttpServer())
        .post(`/v1/cart/${cartId}/items`)
        .send({ sku: '120P90', quantity: 3 })
        .expect(201);

      // Step 4: Process checkout and verify total
      const checkoutResponse = await request(app.getHttpServer())
        .post('/v1/checkout')
        .send({ cartId })
        .expect(201);

      expect(checkoutResponse.body).toMatchObject({
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            quantity: 3,
          },
        ],
        total: 99.98, // 3 items, pay for 2 = 2 * 49.99 = 99.98
        promotionsApplied: expect.arrayContaining([
          expect.objectContaining({
            type: 'BUY_X_GET_Y',
            name: 'Buy 3 Google Homes for the price of 2',
          }),
        ]),
      });

      // Verify discount applied
      const googleHomeItem = checkoutResponse.body.items.find(
        (item: any) => item.sku === '120P90',
      );
      expect(googleHomeItem.discountApplied).toBe(49.99); // One item free
      expect(googleHomeItem.originalPrice * googleHomeItem.quantity).toBe(149.97); // 3 * 49.99
    });
  });

  describe('Promotion: Free Raspberry Pi with MacBook Pro', () => {
    it('should apply FREE_ITEM promotion: MacBook Pro + Raspberry Pi = $5,399.99', async () => {
      // Step 1: Get products
      const productsResponse = await request(app.getHttpServer())
        .get('/v1/products')
        .expect(200);

      expect(productsResponse.body.data).toBeDefined();
      const macBookPro = productsResponse.body.data.find(
        (product: any) => product.sku === '43N23P',
      );
      const raspberryPi = productsResponse.body.data.find(
        (product: any) => product.sku === '344222',
      );
      expect(macBookPro).toBeDefined();
      expect(macBookPro.name).toBe('Mac Pro');
      expect(macBookPro.price).toBe(5399.99);
      expect(raspberryPi).toBeDefined();
      expect(raspberryPi.name).toBe('Raspberry Pi');
      expect(raspberryPi.price).toBe(30.0);

      // Step 2: Create cart
      const createCartResponse = await request(app.getHttpServer())
        .post('/v1/cart')
        .expect(201);

      const cartId = createCartResponse.body.id;

      // Step 3: Add MacBook Pro to cart
      await request(app.getHttpServer())
        .post(`/v1/cart/${cartId}/items`)
        .send({ sku: '43N23P', quantity: 1 })
        .expect(201);

      // Step 3: Add Raspberry Pi to cart (should be free)
      await request(app.getHttpServer())
        .post(`/v1/cart/${cartId}/items`)
        .send({ sku: '344222', quantity: 1 })
        .expect(201);

      // Step 4: Process checkout and verify total
      const checkoutResponse = await request(app.getHttpServer())
        .post('/v1/checkout')
        .send({ cartId })
        .expect(201);

      expect(checkoutResponse.body).toMatchObject({
        total: 5399.99, // Only MacBook Pro price, Raspberry Pi is free
        promotionsApplied: expect.arrayContaining([
          expect.objectContaining({
            type: 'FREE_ITEM',
            name: 'Free Raspberry Pi with MacBook Pro',
          }),
        ]),
      });

      // Verify free items
      expect(checkoutResponse.body.freeItems).toHaveLength(1);
      const freeRaspberryPi = checkoutResponse.body.freeItems.find(
        (item: any) => item.sku === '344222',
      );
      expect(freeRaspberryPi).toBeDefined();
      expect(freeRaspberryPi.price).toBe(0);
      expect(freeRaspberryPi.discountApplied).toBe(30.0); // Full discount
    });
  });

  describe('Promotion: 10% discount on 3+ Alexa Speakers', () => {
    it('should apply DISCOUNT promotion: 3 Alexa Speakers = $295.65', async () => {
      // Step 1: Get products
      const productsResponse = await request(app.getHttpServer())
        .get('/v1/products')
        .expect(200);

      expect(productsResponse.body.data).toBeDefined();
      const alexaSpeaker = productsResponse.body.data.find(
        (product: any) => product.sku === 'A304SD',
      );
      expect(alexaSpeaker).toBeDefined();
      expect(alexaSpeaker.name).toBe('Alexa Speaker');
      expect(alexaSpeaker.price).toBe(109.5);

      // Step 2: Create cart
      const createCartResponse = await request(app.getHttpServer())
        .post('/v1/cart')
        .expect(201);

      const cartId = createCartResponse.body.id;

      // Step 3: Add 3 Alexa Speakers to cart
      await request(app.getHttpServer())
        .post(`/v1/cart/${cartId}/items`)
        .send({ sku: 'A304SD', quantity: 3 })
        .expect(201);

      // Step 4: Process checkout and verify total
      const checkoutResponse = await request(app.getHttpServer())
        .post('/v1/checkout')
        .send({ cartId })
        .expect(201);

      // 3 * 109.50 = 328.50
      // 10% discount = 32.85
      // Total = 328.50 - 32.85 = 295.65
      expect(checkoutResponse.body).toMatchObject({
        items: [
          {
            sku: 'A304SD',
            name: 'Alexa Speaker',
            quantity: 3,
          },
        ],
        total: 295.65,
        promotionsApplied: expect.arrayContaining([
          expect.objectContaining({
            type: 'DISCOUNT',
            name: '10% discount on Alexa Speakers',
          }),
        ]),
      });

      // Verify discount applied
      const alexaItem = checkoutResponse.body.items.find(
        (item: any) => item.sku === 'A304SD',
      );
      expect(alexaItem.discountApplied).toBe(32.85); // 10% of 328.50
      expect(alexaItem.originalPrice * alexaItem.quantity).toBe(328.5); // 3 * 109.50
    });
  });
});
