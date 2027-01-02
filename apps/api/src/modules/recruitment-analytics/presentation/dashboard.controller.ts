import {
  BadRequestException,
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SessionAuthGuard } from '../../../access/session-auth.guard.js';
import { DashboardService } from '../application/dashboard.service.js';

const ALLOWED_DASHBOARD_KEYS = new Set<string>();
const ALLOWED_RANKING_KEYS = new Set<string>(['batchRef', 'source']);

function assertAllowedQueryKeys(
  query: Record<string, unknown>,
  allowedKeys: Set<string>,
): void {
  for (const key of Object.keys(query)) {
    if (!allowedKeys.has(key)) {
      throw new BadRequestException({
        code: 'INVALID_FILTER',
        field: key,
        message: `Tham số lọc không được hỗ trợ: ${key}.`,
      });
    }
  }
}

@Controller()
@UseGuards(SessionAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  openDashboard(@Query() query: Record<string, unknown>) {
    assertAllowedQueryKeys(query, ALLOWED_DASHBOARD_KEYS);
    return this.dashboardService.openDashboard();
  }

  @Get('role-rankings')
  getRoleRankings(@Query() query: Record<string, unknown>) {
    assertAllowedQueryKeys(query, ALLOWED_RANKING_KEYS);
    return this.dashboardService.getRoleRankings({
      batchRef: query.batchRef,
      source: query.source,
    });
  }
}
