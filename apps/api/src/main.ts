import { ConfigService } from '@nestjs/config';
import { createApp } from './create-app.js';

const API_HOST = '127.0.0.1';

async function bootstrap() {
  const app = await createApp();
  const config = app.get(ConfigService);

  const port = config.getOrThrow<number>('API_PORT');

  await app.listen(port, API_HOST);

  console.log(`Web Job Data API đang chạy tại http://${API_HOST}:${port}`);
}

await bootstrap();
