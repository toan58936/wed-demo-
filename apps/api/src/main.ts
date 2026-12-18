import { createApp } from './create-app.js';

async function bootstrap() {
  const app = await createApp();

  await app.listen(3000, '127.0.0.1');

  console.log(`Web Job Data API đang chạy tại ${await app.getUrl()}`);
}

await bootstrap();