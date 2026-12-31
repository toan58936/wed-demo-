import 'reflect-metadata';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import connectPgSimple from 'connect-pg-simple';
import session from 'express-session';
import pg from 'pg';
import { AppModule } from './app.module.js';
import {
  SESSION_COOKIE_NAME,
  SESSION_IDLE_TIMEOUT_MS,
} from './modules/identity/infrastructure/session.types.js';

const PgStore = connectPgSimple(session);

export async function createApp() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const pool = new pg.Pool({
    connectionString: config.getOrThrow<string>('DATABASE_URL'),
  });

  app.use(
    session({
      store: new PgStore({
        pool,
        tableName: 'session',
      }),
      name: SESSION_COOKIE_NAME,
      secret: config.getOrThrow<string>('SESSION_SECRET'),
      resave: false,
      saveUninitialized: false,
      rolling: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false,
        maxAge: SESSION_IDLE_TIMEOUT_MS,
      },
    }),
  );

  app.setGlobalPrefix('api/v1');

  const originalClose = app.close.bind(app);
  app.close = async () => {
    await originalClose();
    await pool.end();
  };

  return app;
}
