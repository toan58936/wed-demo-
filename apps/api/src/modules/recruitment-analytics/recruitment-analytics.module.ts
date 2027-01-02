import { Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module.js';
import { DashboardService } from './application/dashboard.service.js';
import { PgRankingReader } from './infrastructure/pg-ranking-reader.js';
import { DashboardController } from './presentation/dashboard.controller.js';

@Module({
  imports: [IdentityModule],
  controllers: [DashboardController],
  providers: [DashboardService, PgRankingReader],
})
export class RecruitmentAnalyticsModule {}
