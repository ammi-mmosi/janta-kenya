import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma.service.js';

describe('Janta API (e2e)', () => {
  let app: INestApplication<App>;
  let enrollmentRecord: {
    id: string;
    userId: string;
    courseId: string;
    progress: number;
    curriculumProgress: number;
    completed: boolean;
    course: { id: string; title: string; category: string; level: string; description: string; durationHours: number; isFree: boolean };
  } | null;

  beforeEach(async () => {
    enrollmentRecord = null;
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
        opportunity: {
          findMany: async ({ where }: any) =>
            where.verified
              ? [{
                  id: 'public-opportunity',
                  title: 'Junior Developer',
                  company: 'Janta',
                  location: 'Nairobi',
                  type: 'INTERNSHIP',
                  description: 'Build accessible web interfaces.',
                  skills: ['HTML', 'CSS'],
                  salary: 'KES 35,000',
                  sourceName: 'Example Job Board',
                  sourceUrl: 'https://jobs.example.com/posting/123',
                  postedAt: new Date('2026-12-01T00:00:00.000Z'),
                  sourceCheckedAt: new Date('2026-12-05T00:00:00.000Z'),
                  verified: true,
                }]
              : [],
        },
        enrollment: {
          count: async () => 0,
          findUnique: async () => enrollmentRecord,
          findMany: async () => enrollmentRecord ? [{
            courseId: enrollmentRecord.courseId,
            completed: enrollmentRecord.completed,
            curriculumProgress: enrollmentRecord.curriculumProgress,
          }] : [],
          create: async ({ data }: { data: { userId: string; courseId: string } }) => {
            enrollmentRecord = {
              id: 'test-enrollment',
              userId: data.userId,
              courseId: data.courseId,
              progress: 0,
              curriculumProgress: 0,
              completed: false,
              course: {
                id: data.courseId,
                title: 'AI Engineering Foundations',
                category: 'AI Engineering',
                level: 'Beginner',
                description: 'Build dependable AI applications.',
                durationHours: 18,
                isFree: true,
              },
            };
            return enrollmentRecord;
          },
        },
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

  it('/opportunities/public (GET) lists verified opportunities without authentication', () => {
    return request(app.getHttpServer())
      .get('/opportunities/public')
      .expect(200)
      .expect((response) => {
        expect(response.body).toHaveLength(1);
        expect(response.body[0]).toMatchObject({
          id: 'public-opportunity',
          title: 'Junior Developer',
          sourceUrl: 'https://jobs.example.com/posting/123',
          verified: true,
        });
      });
  });

  it('/courses/:id/preview (GET) exposes only the first lesson without enrollment', async () => {
    const response = await request(app.getHttpServer())
      .get('/courses/course-ai-engineering/preview')
      .expect(200);

    expect(response.body.modules[0].lessons[0].paragraphs).toBeDefined();
    expect(response.body.modules[0].lessons[1]).not.toHaveProperty('paragraphs');
    expect(response.body.modules[0]).not.toHaveProperty('quiz');
  });

  it('/courses/:id/content (GET) rejects requests without authentication', () => {
    return request(app.getHttpServer())
      .get('/courses/course-ai-engineering/content')
      .expect(401);
  });

  it('unlocks full course content only after the authenticated learner enrolls', async () => {
    const registration = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        phone: '+254712345678',
        password: 'SecurePass123!',
        name: 'Test Learner',
        age: 20,
        location: 'Nairobi',
      })
      .expect(201);
    const authorization = `Bearer ${registration.body.accessToken}`;
    const contentUrl = '/courses/course-ai-engineering/content';

    await request(app.getHttpServer())
      .get(contentUrl)
      .set('Authorization', authorization)
      .expect(403);

    await request(app.getHttpServer())
      .post('/enrollments')
      .set('Authorization', authorization)
      .send({ courseId: 'course-ai-engineering' })
      .expect(201);

    const content = await request(app.getHttpServer())
      .get(contentUrl)
      .set('Authorization', authorization)
      .expect(200);

    expect(content.body.modules[0].lessons[1].paragraphs).toBeDefined();
    expect(JSON.stringify(content.body)).not.toContain('answerIndex');
  });

  afterEach(async () => {
    await app.close();
  });
});
