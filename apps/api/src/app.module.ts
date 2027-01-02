import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { resolve } from 'node:path';
import { PrismaModule } from './common/prisma.module.js';
import { validateEnv } from './config/env.validation.js';
import { HealthController } from './health.controller.js';
import { IdentityModule } from './modules/identity/identity.module.js';
import { RecruitmentAnalyticsModule } from './modules/recruitment-analytics/recruitment-analytics.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolve(import.meta.dirname, '../../../.env'),
      validate: validateEnv,
    }),
    PrismaModule,
    IdentityModule,
    RecruitmentAnalyticsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
