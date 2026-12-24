import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { resolve } from 'node:path';
import { PrismaService } from './common/prisma.service.js';
import { HealthController } from './health.controller.js';
import { validateEnv } from './config/env.validation.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: resolve(import.meta.dirname, '../../../.env'),
      validate: validateEnv,
    }),
  ],
  controllers: [HealthController],
  providers: [PrismaService],
})
export class AppModule {}
