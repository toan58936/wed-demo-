import type { INestApplication } from '@nestjs/common';
import { config as loadDotenv } from 'dotenv';
import { resolve } from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaService } from '../src/common/prisma.service.js';
import { createApp } from '../src/create-app.js';
import {
  INVITATION_TTL_MS,
  generateInvitationToken,
  hashInvitationToken,
} from '../src/modules/identity/domain/identity-rules.js';
import { AuthRateLimiter } from '../src/modules/identity/infrastructure/auth-rate-limiter.js';

function assertSafeTestDatabaseUrl(rawUrl: string | undefined): string {
  if (!rawUrl) {
    throw new Error('Thiếu TEST_DATABASE_URL trong .env.');
  }
  const url = new URL(rawUrl);
  if (
    url.hostname !== '127.0.0.1' ||
    url.port !== '5432' ||
    url.pathname !== '/jobs_test' ||
    url.username !== 'web_test'
  ) {
    throw new Error(
      'TEST_DATABASE_URL không khớp DB thử (127.0.0.1:5432/jobs_test, user web_test). Dừng trước khi ghi.',
    );
  }
  return rawUrl;
}

describe('Dashboard API (/api/v1/dashboard & /role-rankings) trên jobs_test', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let rateLimiter: AuthRateLimiter;
  let originalDatabaseUrl: string | undefined;

  beforeAll(async () => {
    loadDotenv({ path: resolve(import.meta.dirname, '../../../.env') });
    const testDbUrl = assertSafeTestDatabaseUrl(process.env.TEST_DATABASE_URL);
    originalDatabaseUrl = process.env.DATABASE_URL;
    process.env.DATABASE_URL = testDbUrl;
    app = await createApp();
    await app.init();
    prisma = app.get(PrismaService);
    rateLimiter = app.get(AuthRateLimiter);
  });

  beforeEach(async () => {
    rateLimiter.resetAll();
    await prisma.activeBatch.deleteMany();
    await prisma.jobPosting.deleteMany();
    await prisma.dataBatch.deleteMany();
    await prisma.session.deleteMany();
    await prisma.appUser.deleteMany();
    await prisma.invitation.deleteMany();
  });

  afterAll(async () => {
    await app?.close();
    if (originalDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDatabaseUrl;
    }
  });

  async function loginAgent(email = 'da@example.test') {
    const token = generateInvitationToken();
    const password = 'mat-khau-test-hop-le';
    await prisma.invitation.create({
      data: {
        email,
        tokenHash: hashInvitationToken(token),
        expiresAt: new Date(Date.now() + INVITATION_TTL_MS),
      },
    });
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ token, email, password })
      .expect(201);
    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);
    return agent;
  }

  async function seedSampleBatch(batchRef = 'b-test-1') {
    await prisma.dataBatch.create({
      data: {
        batchRef,
        batchDate: new Date('2026-08-23T00:00:00.000Z'),
        fileHash: 'sha256-test-sample',
      },
    });
    await prisma.jobPosting.createMany({
      data: [
        {
          batchRef,
          source: 'topcv',
          jobId: 't-1',
          jobRole: 'business_analyst',
          locations: ['Hà Nội'],
          jobSkills: ['SQL', 'Excel'],
          seniorityLevel: 'middle',
          workMode: 'onsite',
          salaryStatus: 'disclosed',
          salaryMin: 20,
          salaryMax: 30,
          salaryCurrency: 'VND (Millions)',
        },
        {
          batchRef,
          source: 'topcv',
          jobId: 't-2',
          jobRole: 'business_analyst',
          locations: ['Hồ Chí Minh'],
          jobSkills: ['SQL'],
          seniorityLevel: 'junior',
          workMode: 'hybrid',
          salaryStatus: 'negotiable',
          salaryMin: null,
          salaryMax: null,
          salaryCurrency: 'VND (Millions)',
        },
        {
          batchRef,
          source: 'topcv',
          jobId: 't-3',
          jobRole: 'data_analyst',
          locations: ['Hà Nội'],
          jobSkills: ['Python', 'SQL'],
          seniorityLevel: 'middle',
          workMode: 'onsite',
          salaryStatus: 'disclosed',
          salaryMin: 18,
          salaryMax: 25,
          salaryCurrency: 'VND (Millions)',
        },
        {
          batchRef,
          source: 'itviec',
          jobId: 'i-1',
          jobRole: 'ai_engineer',
          locations: ['Hà Nội'],
          jobSkills: ['Python'],
          seniorityLevel: 'senior',
          workMode: 'remote',
          salaryStatus: 'disclosed',
          salaryMin: 25,
          salaryMax: 40,
          salaryCurrency: 'VND (Millions)',
        },
        {
          batchRef,
          source: 'itviec',
          jobId: 'i-2',
          jobRole: 'ai_engineer',
          locations: ['Others'],
          jobSkills: ['Others'],
          seniorityLevel: 'middle',
          workMode: 'hybrid',
          salaryStatus: 'negotiable',
          salaryMin: null,
          salaryMax: null,
          salaryCurrency: 'VND (Millions)',
        },
      ],
    });
    await prisma.activeBatch.create({
      data: { id: 1, batchRef },
    });
  }

  it('chặn 401 SESSION_REQUIRED khi chưa đăng nhập trên cả hai API dữ liệu (KT-03)', async () => {
    const dashRes = await request(app.getHttpServer())
      .get('/api/v1/dashboard')
      .expect(401);
    expect(dashRes.body.code).toBe('SESSION_REQUIRED');
    expect(dashRes.headers['cache-control']).toBe('no-store');
    const rankRes = await request(app.getHttpServer())
      .get('/api/v1/role-rankings?batchRef=b-test-1')
      .expect(401);
    expect(rankRes.body.code).toBe('SESSION_REQUIRED');
    expect(rankRes.headers['cache-control']).toBe('no-store');
  });

  it('trả 503 BATCH_NOT_READY khi chưa có đợt dữ liệu hiện hành', async () => {
    const agent = await loginAgent();
    const res = await agent.get('/api/v1/dashboard').expect(503);
    expect(res.body.code).toBe('BATCH_NOT_READY');
  });

  it('mở /dashboard trả đúng batch, overview, catalogs và ranking cùng phiên bản', async () => {
    await seedSampleBatch('b-test-1');
    const agent = await loginAgent();
    const res = await agent.get('/api/v1/dashboard').expect(200);
    expect(res.body.batch).toEqual({
      batchRef: 'b-test-1',
      batchDate: '2026-08-23',
    });
    expect(res.body.overview).toEqual({
      totalJobs: 5,
      topcvCount: 3,
      itviecCount: 2,
      disclosedCount: 3,
      negotiableCount: 2,
    });
    expect(res.body.ranking.batchRef).toBe('b-test-1');
    expect(res.body.ranking.totalJobs).toBe(5);
    expect(res.body.ranking.totalRoles).toBe(3);
    expect(res.body.catalogs.sources).toHaveLength(2);
    expect(res.body.catalogs.roles).toHaveLength(3);
    expect(
      res.body.catalogs.locations.map((item: { label: string }) => item.label),
    ).toContain('Khác');
    expect(
      res.body.catalogs.skills.map((item: { label: string }) => item.label),
    ).toContain('Khác');
  });

  it('lọc /role-rankings theo source không làm thay đổi 3 thẻ tổng quan (KT-05)', async () => {
    await seedSampleBatch('b-test-1');
    const agent = await loginAgent();
    const topcvRes = await agent
      .get('/api/v1/role-rankings?batchRef=b-test-1&source=topcv')
      .expect(200);
    expect(topcvRes.body.totalJobs).toBe(3);
    expect(topcvRes.body.rankings[0]).toEqual({
      role: 'business_analyst',
      roleName: 'Business Analyst',
      topcvCount: 2,
      itviecCount: 0,
      totalCount: 2,
    });
    const itviecRes = await agent
      .get('/api/v1/role-rankings?batchRef=b-test-1&source=itviec')
      .expect(200);
    expect(itviecRes.body.totalJobs).toBe(2);
    expect(itviecRes.body.rankings[0]).toEqual({
      role: 'ai_engineer',
      roleName: 'AI Engineer',
      topcvCount: 0,
      itviecCount: 2,
      totalCount: 2,
    });
    const dashAfter = await agent.get('/api/v1/dashboard').expect(200);
    expect(dashAfter.body.overview.totalJobs).toBe(5);
  });

  it('từ chối batchRef cũ (409), source sai hoặc khóa query lạ (400)', async () => {
    await seedSampleBatch('b-test-1');
    const agent = await loginAgent();
    const changedRes = await agent
      .get('/api/v1/role-rankings?batchRef=b-cu')
      .expect(409);
    expect(changedRes.body.code).toBe('BATCH_CHANGED');
    const badSourceRes = await agent
      .get('/api/v1/role-rankings?batchRef=b-test-1&source=linkedin')
      .expect(400);
    expect(badSourceRes.body.code).toBe('INVALID_FILTER');
    expect(badSourceRes.body.field).toBe('source');
    const unknownKeyRes = await agent
      .get('/api/v1/role-rankings?batchRef=b-test-1&foo=bar')
      .expect(400);
    expect(unknownKeyRes.body.code).toBe('INVALID_FILTER');
    expect(unknownKeyRes.body.field).toBe('foo');
    const dashUnknownRes = await agent
      .get('/api/v1/dashboard?extra=1')
      .expect(400);
    expect(dashUnknownRes.body.code).toBe('INVALID_FILTER');
    expect(dashUnknownRes.body.field).toBe('extra');
  });
});
