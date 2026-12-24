import request from 'supertest';
import { afterAll, beforeAll, describe, it } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import { createApp } from '../src/create-app.js';

describe('GET /api/v1/health', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('trả về 200 và JSON đúng', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect('Content-Type', /^application\/json\b/i)
      .expect({ status: 'ok', database: 'up' });
  });
});
