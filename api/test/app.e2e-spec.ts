import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma.service.js';

describe('Janta API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        user: {
          findUnique: async ({ where }: any) =>
            where.phone === '+254700000001'
              ? {
                  id: 'demo-user',
                  phone: '+254700000001',
                  passwordHash: '$2b$10$QW1eGmBvY6HPO9P3OZcN8u4uIu1yVJ9wXxH5oD6I0p0zRzQwGmK4C',
                  name: 'Amina',
                  role: 'USER',
                }
              : null,
          findMany: async () => [],
          create: async () => ({ id: 'demo-user', phone: '+254700000001', name: 'Amina', role: 'USER' }),
        },
        course: { findMany: async () => [] },
        opportunity: { findMany: async () => [] },
        enrollment: { count: async () => 0 },
        application: { count: async () => 0 },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Janta API is running');
  });

  afterEach(async () => {
    await app.close();
  });
});
