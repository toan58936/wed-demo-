import { z } from 'zod';

const nonEmptyText = z.string().trim().min(1);

function deduplicateStrings(items: string[]): string[] {
  return [...new Set(items)];
}

const jobRowSchema = z
  .object({
    batch_date: z.date().refine((value) => !Number.isNaN(value.getTime()), {
      message: 'batch_date không phải ngày hợp lệ.',
    }),
    source: z.enum(['topcv', 'itviec']),
    job_id: nonEmptyText,
    job_role: nonEmptyText,
    locations: z.array(nonEmptyText).min(1).transform(deduplicateStrings),
    job_skills: z.array(nonEmptyText).transform(deduplicateStrings),
    seniority_level: nonEmptyText,
    work_mode: z.enum(['onsite', 'hybrid', 'remote']),
    salary_status: z.enum(['disclosed', 'negotiable']),
    salary_min: z.number().finite().nonnegative().nullable(),
    salary_max: z.number().finite().nonnegative().nullable(),
    salary_currency: z.literal('VND (Millions)'),
  })
  .superRefine((row, ctx) => {
    if (row.salary_status === 'disclosed') {
      if (row.salary_min === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['salary_min'],
          message: 'Tin công khai lương phải có salary_min.',
        });
      }
      if (row.salary_max === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['salary_max'],
          message: 'Tin công khai lương phải có salary_max.',
        });
      }
      if (
        row.salary_min !== null &&
        row.salary_max !== null &&
        row.salary_min > row.salary_max
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['salary_min'],
          message: 'salary_min phải nhỏ hơn hoặc bằng salary_max.',
        });
      }
    } else if (row.salary_min !== null || row.salary_max !== null) {
      ctx.addIssue({
        code: 'custom',
        path: ['salary_status'],
        message:
          'Tin lương thỏa thuận phải có cả salary_min và salary_max bằng null.',
      });
    }
  });

export interface ValidatedJobPosting {
  source: 'topcv' | 'itviec';
  jobId: string;
  jobRole: string;
  locations: string[];
  jobSkills: string[];
  seniorityLevel: string;
  workMode: 'onsite' | 'hybrid' | 'remote';
  salaryStatus: 'disclosed' | 'negotiable';
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: 'VND (Millions)';
}

export interface ValidatedJobBatch {
  batchDate: string;
  rows: ValidatedJobPosting[];
  topcvCount: number;
  itviecCount: number;
}

export function validateJobBatchRows(rawRows: unknown[]): ValidatedJobBatch {
  if (rawRows.length === 0) {
    throw new Error('Tệp đợt dữ liệu rỗng, không thể công bố.');
  }
  let batchDate: string | null = null;
  let topcvCount = 0;
  let itviecCount = 0;
  const seenKeys = new Set<string>();
  const rows: ValidatedJobPosting[] = [];
  for (let index = 0; index < rawRows.length; index++) {
    const rowNumber = index + 1;
    const parsed = jobRowSchema.safeParse(rawRows[index]);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      const field = firstIssue.path.join('.') || 'row';
      throw new Error(
        `Dòng ${rowNumber}, trường "${field}": ${firstIssue.message}`,
      );
    }
    const row = parsed.data;
    const rowDate = row.batch_date.toISOString().slice(0, 10);
    if (batchDate === null) {
      batchDate = rowDate;
    } else if (rowDate !== batchDate) {
      throw new Error(
        `Dòng ${rowNumber}, trường "batch_date": lẫn ngày đợt (${rowDate} khác ${batchDate}).`,
      );
    }
    const compositeKey = `${row.source}::${row.job_id}`;
    if (seenKeys.has(compositeKey)) {
      throw new Error(
        `Dòng ${rowNumber}, trường "job_id": trùng cặp (${row.source}, ${row.job_id}).`,
      );
    }
    seenKeys.add(compositeKey);
    if (row.source === 'topcv') {
      topcvCount++;
    } else {
      itviecCount++;
    }
    rows.push({
      source: row.source,
      jobId: row.job_id,
      jobRole: row.job_role,
      locations: row.locations,
      jobSkills: row.job_skills,
      seniorityLevel: row.seniority_level,
      workMode: row.work_mode,
      salaryStatus: row.salary_status,
      salaryMin: row.salary_min,
      salaryMax: row.salary_max,
      salaryCurrency: row.salary_currency,
    });
  }
  return {
    batchDate: batchDate!,
    rows,
    topcvCount,
    itviecCount,
  };
}
