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
import { SESSION_IDLE_TIMEOUT_MS } from '../src/modules/identity/infrastructure/session.types.js';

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

describe('Auth API (/api/v1/auth/*) trên jobs_test', () => {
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

  async function seedInvitation(
    email: string,
    expiresAt = new Date(Date.now() + INVITATION_TTL_MS),
  ) {
    const token = generateInvitationToken();
    await prisma.invitation.create({
      data: { email, tokenHash: hashInvitationToken(token), expiresAt },
    });
    return token;
  }

  it('xác minh lời mời nhiều lần không tiêu thụ thư; từ chối thư sai hoặc hết hạn (AC-02, AC-44)', async () => {
    const token = await seedInvitation('hr@example.test');
    await request(app.getHttpServer())
      .post('/api/v1/auth/invitations/verify')
      .send({ token })
      .expect(200)
      .expect({ email: 'hr@example.test' });
    await request(app.getHttpServer())
      .post('/api/v1/auth/invitations/verify')
      .send({ token })
      .expect(200)
      .expect({ email: 'hr@example.test' });
    const expiredToken = await seedInvitation(
      'old@example.test',
      new Date(Date.now() - 1000),
    );
    await request(app.getHttpServer())
      .post('/api/v1/auth/invitations/verify')
      .send({ token: expiredToken })
      .expect(403);
    await request(app.getHttpServer())
      .post('/api/v1/auth/invitations/verify')
      .send({ token: 'ma-sai-khong-ton-tai' })
      .expect(403);
  });

  it('đăng ký thành công đúng 1 lần; gửi đồng thời 2 lần chỉ 1 lần thành công (AC-01, AC-38)', async () => {
    const token = await seedInvitation('da@example.test');
    const payload = {
      token,
      email: 'DA@Example.TEST',
      password: 'mat khau du dai 15 ky tu',
    };
    const [first, second] = await Promise.all([
      request(app.getHttpServer()).post('/api/v1/auth/register').send(payload),
      request(app.getHttpServer()).post('/api/v1/auth/register').send(payload),
    ]);
    expect([first.status, second.status].sort()).toEqual([201, 403]);
    const userCount = await prisma.appUser.count({
      where: { email: 'da@example.test' },
    });
    expect(userCount).toBe(1);
  });

  it('đăng nhập sai trả 401; đăng nhập đúng cấp phiên, kiểm CSRF khi đăng xuất và thu hồi phiên (AC-04, AC-05, AC-07, KT-14)', async () => {
    const token = await seedInvitation('hr@example.test');
    const password = 'mat khau noi bo du 15 ky tu';
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ token, email: 'hr@example.test', password })
      .expect(201);
    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/api/v1/auth/login')
      .send({ email: 'hr@example.test', password: 'sai mat khau roi' })
      .expect(401);
    const loginRes = await agent
      .post('/api/v1/auth/login')
      .send({ email: 'hr@example.test', password })
      .expect(200);
    expect(loginRes.body.user.email).toBe('hr@example.test');
    expect(typeof loginRes.body.csrfToken).toBe('string');
    expect(typeof loginRes.body.expiresAt).toBe('string');
    const sessionRes = await agent.get('/api/v1/auth/session').expect(200);
    expect(sessionRes.body.user.email).toBe('hr@example.test');
    await agent.post('/api/v1/auth/logout').expect(403);
    await agent
      .post('/api/v1/auth/logout')
      .set('X-CSRF-Token', loginRes.body.csrfToken)
      .expect(204);
    const afterLogout = await agent.get('/api/v1/auth/session').expect(200);
    expect(afterLogout.body.user).toBeNull();
  });

  it('đăng nhập sai quá 5 lần bị chặn 429 kèm Retry-After (KT-03)', async () => {
    const token = await seedInvitation('limit@example.test');
    const password = 'mat khau dung du 15 ky tu';
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ token, email: 'limit@example.test', password })
      .expect(201);
    for (let attempt = 0; attempt < 5; attempt++) {
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'limit@example.test', password: 'sai mat khau' })
        .expect(401);
    }
    const blocked = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'limit@example.test', password })
      .expect(429);
    expect(blocked.body.code).toBe('RATE_LIMITED');
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('phiên còn hiệu lực ở 29m59s và hết hạn đúng ở 30m00s (KT-03, AC-08)', async () => {
    const token = await seedInvitation('idle@example.test');
    const password = 'mat khau noi bo du 15 ky tu';
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ token, email: 'idle@example.test', password })
      .expect(201);
    const activeAgent = request.agent(app.getHttpServer());
    await activeAgent
      .post('/api/v1/auth/login')
      .send({ email: 'idle@example.test', password })
      .expect(200);
    const expiredAgent = request.agent(app.getHttpServer());
    await expiredAgent
      .post('/api/v1/auth/login')
      .send({ email: 'idle@example.test', password })
      .expect(200);
    const sessions = await prisma.session.findMany({
      orderBy: { sid: 'asc' },
    });
    expect(sessions).toHaveLength(2);
    const now = Date.now();
    const activeData = sessions[0].sess as Record<string, unknown>;
    const expiredData = sessions[1].sess as Record<string, unknown>;
    await prisma.session.update({
      where: { sid: sessions[0].sid },
      data: {
        sess: {
          ...activeData,
          lastActivityAt: now - (SESSION_IDLE_TIMEOUT_MS - 10_000),
        } as object,
      },
    });
    await prisma.session.update({
      where: { sid: sessions[1].sid },
      data: {
        sess: {
          ...expiredData,
          lastActivityAt: now - SESSION_IDLE_TIMEOUT_MS,
        } as object,
      },
    });
    const check1 = await activeAgent.get('/api/v1/auth/session').expect(200);
    const check2 = await expiredAgent.get('/api/v1/auth/session').expect(200);
    const activeUsers = [check1.body.user, check2.body.user].filter(Boolean);
    expect(activeUsers).toHaveLength(1);
  });
});
