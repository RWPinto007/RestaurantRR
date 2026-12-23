import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { AppModule } from './../src/app.module';

describe('Restaurant API (e2e)', () => {
  let app: INestApplication;
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGO_URI = mongo.getUri();
    process.env.SEED_ON_BOOT = 'true';
    process.env.JWT_SECRET = 'test_secret';
    process.env.CORS_ORIGINS = 'http://localhost:3000';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  }, 120000);

  afterAll(async () => {
    if (app) {
      await app.close();
    }
    if (mongo) {
      await mongo.stop();
    }
  });

  it('/health (GET)', async () => {
    await request(app.getHttpServer()).get('/health').expect(200);
  });

  it('registers, lists the menu, places an order, and pays with card', async () => {
    const email = `guest${Date.now()}@burger.com`;
    const register = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Test Guest', email, password: 'password123' })
      .expect(201);

    const token = register.body.access_token;
    const menu = await request(app.getHttpServer()).get('/menu').expect(200);
    expect(menu.body.length).toBeGreaterThan(0);

    const order = await request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ menuItemId: menu.body[0]._id || menu.body[0].id, quantity: 1 }],
        orderType: 'pickup',
        customerEmail: email,
        deliveryInfo: {
          name: 'Test Guest',
          phone: '5550100',
        },
      })
      .expect(201);

    const payment = await request(app.getHttpServer())
      .post('/payments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        orderId: order.body._id || order.body.id,
        method: 'card',
        card: {
          brand: 'visa',
          last4: '4242',
          expMonth: '12',
          expYear: '30',
          holderName: 'Test Guest',
        },
      })
      .expect(201);

    const confirmed = await request(app.getHttpServer())
      .post('/payments/confirm')
      .set('Authorization', `Bearer ${token}`)
      .send({ paymentId: payment.body.payment._id || payment.body.payment.id })
      .expect(201);

    expect(confirmed.body.order.paymentStatus).toBe('paid');
    expect(confirmed.body.order.status).toBe('confirmed');
  });
});
