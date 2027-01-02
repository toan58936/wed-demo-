import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma.service.js';
import { Prisma } from '../../../generated/prisma/client.js';

export type JobSource = 'all' | 'topcv' | 'itviec';

export interface ActiveBatchInfo {
  batchRef: string;
  batchDate: string;
}

export interface BatchOverview {
  totalJobs: number;
  topcvCount: number;
  itviecCount: number;
  disclosedCount: number;
  negotiableCount: number;
}

export interface CatalogItem {
  value: string;
  label: string;
}

export interface DashboardCatalogs {
  sources: CatalogItem[];
  roles: CatalogItem[];
  locations: CatalogItem[];
  seniorityLevels: CatalogItem[];
  workModes: CatalogItem[];
  skills: CatalogItem[];
}

export interface RoleRankingRow {
  role: string;
  roleName: string;
  topcvCount: number;
  itviecCount: number;
  totalCount: number;
}

export interface RoleRankingResult {
  batchRef: string;
  totalJobs: number;
  totalRoles: number;
  rankings: RoleRankingRow[];
}

export interface RankingCriteria {
  batchRef: string;
  source?: JobSource;
}

const KNOWN_LABELS: Record<string, string> = {
  ai_engineer: 'AI Engineer',
  bi_analyst: 'BI Analyst',
  bi_developer: 'BI Developer',
  business_analyst: 'Business Analyst',
  data_analyst: 'Data Analyst',
  data_architect: 'Data Architect',
  data_engineer: 'Data Engineer',
  data_scientist: 'Data Scientist',
  database_administrator: 'Database Administrator',
  machine_learning_engineer: 'Machine Learning Engineer',
  ml_engineer: 'ML Engineer',
  mlops_engineer: 'MLOps Engineer',
  qa_qc: 'QA/QC',
  topcv: 'TopCV',
  itviec: 'ITviec',
  onsite: 'Tại văn phòng',
  hybrid: 'Hybrid',
  remote: 'Từ xa',
  Others: 'Khác',
};

const ACRONYMS = new Set(['ai', 'bi', 'db', 'dba', 'it', 'ml', 'qa', 'qc']);

export function formatCodeLabel(code: string): string {
  if (KNOWN_LABELS[code]) {
    return KNOWN_LABELS[code];
  }
  return code
    .split('_')
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) {
        return lower.toUpperCase();
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

@Injectable()
export class PgRankingReader {
  constructor(private readonly prisma: PrismaService) {}

  async getActiveBatch(): Promise<ActiveBatchInfo | null> {
    const rows = await this.prisma.$queryRaw<ActiveBatchInfo[]>(Prisma.sql`
      SELECT
        db.batch_ref AS "batchRef",
        db.batch_date::text AS "batchDate"
      FROM active_batch ab
      JOIN data_batch db ON db.batch_ref = ab.batch_ref
      WHERE ab.id = 1
      LIMIT 1
    `);
    return rows[0] ?? null;
  }

  async getOverview(batchRef: string): Promise<BatchOverview> {
    const rows = await this.prisma.$queryRaw<BatchOverview[]>(Prisma.sql`
      SELECT
        COUNT(*)::int AS "totalJobs",
        COUNT(*) FILTER (WHERE source = 'topcv')::int AS "topcvCount",
        COUNT(*) FILTER (WHERE source = 'itviec')::int AS "itviecCount",
        COUNT(*) FILTER (WHERE salary_status = 'disclosed')::int AS "disclosedCount",
        COUNT(*) FILTER (WHERE salary_status = 'negotiable')::int AS "negotiableCount"
      FROM job_posting
      WHERE batch_ref = ${batchRef}
    `);
    return (
      rows[0] ?? {
        totalJobs: 0,
        topcvCount: 0,
        itviecCount: 0,
        disclosedCount: 0,
        negotiableCount: 0,
      }
    );
  }

  async getCatalogs(batchRef: string): Promise<DashboardCatalogs> {
    const [roles, locations, seniorityLevels, workModes, skills] =
      await Promise.all([
        this.prisma.$queryRaw<{ value: string }[]>(Prisma.sql`
          SELECT DISTINCT job_role AS "value"
          FROM job_posting
          WHERE batch_ref = ${batchRef}
          ORDER BY job_role ASC
        `),
        this.prisma.$queryRaw<{ value: string }[]>(Prisma.sql`
          SELECT DISTINCT loc AS "value"
          FROM job_posting, UNNEST(locations) AS loc
          WHERE batch_ref = ${batchRef}
          ORDER BY loc ASC
        `),
        this.prisma.$queryRaw<{ value: string }[]>(Prisma.sql`
          SELECT DISTINCT seniority_level AS "value"
          FROM job_posting
          WHERE batch_ref = ${batchRef}
          ORDER BY seniority_level ASC
        `),
        this.prisma.$queryRaw<{ value: string }[]>(Prisma.sql`
          SELECT DISTINCT work_mode AS "value"
          FROM job_posting
          WHERE batch_ref = ${batchRef}
          ORDER BY work_mode ASC
        `),
        this.prisma.$queryRaw<{ value: string }[]>(Prisma.sql`
          SELECT DISTINCT skill AS "value"
          FROM job_posting, UNNEST(job_skills) AS skill
          WHERE batch_ref = ${batchRef}
          ORDER BY skill ASC
        `),
      ]);
    return {
      sources: [
        { value: 'topcv', label: 'TopCV' },
        { value: 'itviec', label: 'ITviec' },
      ],
      roles: roles.map((item) => ({
        value: item.value,
        label: formatCodeLabel(item.value),
      })),
      locations: locations.map((item) => ({
        value: item.value,
        label: item.value === 'Others' ? 'Khác' : item.value,
      })),
      seniorityLevels: seniorityLevels.map((item) => ({
        value: item.value,
        label: formatCodeLabel(item.value),
      })),
      workModes: workModes.map((item) => ({
        value: item.value,
        label: formatCodeLabel(item.value),
      })),
      skills: skills.map((item) => ({
        value: item.value,
        label: item.value === 'Others' ? 'Khác' : item.value,
      })),
    };
  }

  async getRoleRankings(criteria: RankingCriteria): Promise<RoleRankingResult> {
    const sourceFilter =
      criteria.source && criteria.source !== 'all'
        ? Prisma.sql`AND source = ${criteria.source}`
        : Prisma.empty;
    const rows = await this.prisma.$queryRaw<
      Array<{
        role: string;
        topcvCount: number;
        itviecCount: number;
        totalCount: number;
      }>
    >(Prisma.sql`
      SELECT
        job_role AS "role",
        COUNT(*) FILTER (WHERE source = 'topcv')::int AS "topcvCount",
        COUNT(*) FILTER (WHERE source = 'itviec')::int AS "itviecCount",
        COUNT(*)::int AS "totalCount"
      FROM job_posting
      WHERE batch_ref = ${criteria.batchRef}
      ${sourceFilter}
      GROUP BY job_role
      ORDER BY "totalCount" DESC, job_role ASC
    `);
    const rankings: RoleRankingRow[] = rows.map((row) => ({
      role: row.role,
      roleName: formatCodeLabel(row.role),
      topcvCount: row.topcvCount,
      itviecCount: row.itviecCount,
      totalCount: row.totalCount,
    }));
    const totalJobs = rankings.reduce((sum, row) => sum + row.totalCount, 0);
    return {
      batchRef: criteria.batchRef,
      totalJobs,
      totalRoles: rankings.length,
      rankings,
    };
  }
}
