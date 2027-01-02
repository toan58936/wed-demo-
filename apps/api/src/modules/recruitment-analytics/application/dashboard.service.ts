import {
  BadRequestException,
  ConflictException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  PgRankingReader,
  type ActiveBatchInfo,
  type BatchOverview,
  type DashboardCatalogs,
  type JobSource,
  type RoleRankingResult,
} from '../infrastructure/pg-ranking-reader.js';

export interface DashboardResponse {
  batch: ActiveBatchInfo;
  overview: BatchOverview;
  catalogs: DashboardCatalogs;
  ranking: RoleRankingResult;
}

export interface RoleRankingsQuery {
  batchRef?: unknown;
  source?: unknown;
}

const VALID_SOURCES = new Set<JobSource>(['all', 'topcv', 'itviec']);

@Injectable()
export class DashboardService {
  constructor(private readonly reader: PgRankingReader) {}

  private async requireActiveBatch(): Promise<ActiveBatchInfo> {
    const batch = await this.reader.getActiveBatch();
    if (!batch) {
      throw new ServiceUnavailableException({
        code: 'BATCH_NOT_READY',
        message: 'Chưa có đợt dữ liệu hợp lệ để hiển thị.',
      });
    }
    return batch;
  }

  private parseSource(rawSource: unknown): JobSource {
    if (rawSource === undefined) {
      return 'all';
    }
    if (
      typeof rawSource !== 'string' ||
      !VALID_SOURCES.has(rawSource as JobSource)
    ) {
      throw new BadRequestException({
        code: 'INVALID_FILTER',
        field: 'source',
        message: 'Nguồn tuyển dụng không hợp lệ.',
      });
    }
    return rawSource as JobSource;
  }

  async openDashboard(): Promise<DashboardResponse> {
    const batch = await this.requireActiveBatch();
    const [overview, catalogs, ranking] = await Promise.all([
      this.reader.getOverview(batch.batchRef),
      this.reader.getCatalogs(batch.batchRef),
      this.reader.getRoleRankings({
        batchRef: batch.batchRef,
        source: 'all',
      }),
    ]);
    return { batch, overview, catalogs, ranking };
  }

  async getRoleRankings(query: RoleRankingsQuery): Promise<RoleRankingResult> {
    const batch = await this.requireActiveBatch();
    if (
      typeof query.batchRef !== 'string' ||
      query.batchRef.trim().length === 0
    ) {
      throw new BadRequestException({
        code: 'INVALID_FILTER',
        field: 'batchRef',
        message: 'Thiếu mã đợt dữ liệu (batchRef).',
      });
    }
    if (query.batchRef !== batch.batchRef) {
      throw new ConflictException({
        code: 'BATCH_CHANGED',
        message: 'Dữ liệu đã được cập nhật đợt mới. Vui lòng tải lại trang.',
      });
    }
    const source = this.parseSource(query.source);
    return this.reader.getRoleRankings({
      batchRef: batch.batchRef,
      source,
    });
  }
}
