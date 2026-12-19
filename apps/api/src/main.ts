import { ConfigService } from '@nestjs/config';
import { createApp } from './create-app.js';

async function bootstrap() {
  const app = await createApp();
  const config = app.get(ConfigService);

  const host = config.getOrThrow<string>('HOST');
  const port = config.getOrThrow<number>('PORT');

  await app.listen(port, host);

  console.log(`Web Job Data API đang chạy tại ${await app.getUrl()}`);
}

await bootstrap();
