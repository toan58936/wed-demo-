import { test } from 'node:test';
import request from 'supertest';
import { createApp } from '../dist/create-app.js';

test('GET /api/v1/health trả về 200 và JSON đúng', async (t) => {
  const app = await createApp();

  t.after(() => app.close());

  await app.init();

  await request(app.getHttpServer())
    .get('/api/v1/health')
    .expect(200)
    .expect('Content-Type', /^application\/json\b/i)
    .expect({ status: 'ok' });
});
