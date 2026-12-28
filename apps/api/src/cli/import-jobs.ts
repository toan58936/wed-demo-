import { config } from 'dotenv';
import { createHash, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { asyncBufferFromFile, parquetReadObjects } from 'hyparquet';
import { PrismaClient } from '../generated/prisma/client.js';
import { validateJobBatchRows } from '../modules/recruitment-analytics/domain/job-batch-contract.js';

config({ path: resolve(import.meta.dirname, '../../../../.env') });

async function main() {
  const inputArg = process.argv[2];
  if (!inputArg) {
    throw new Error(
      'Thiếu đường dẫn tệp Parquet. Ví dụ: npm run data:import -- ./data/jobs_2026-08-23.parquet',
    );
  }

  const filePath = resolve(process.cwd(), inputArg);
  if (!existsSync(filePath)) {
    throw new Error(`Không tìm thấy tệp Parquet tại: ${filePath}`);
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('Thiếu biến môi trường DATABASE_URL trong .env.');
  }

  const fileBuffer = await readFile(filePath);
  const fileHash = createHash('sha256').update(fileBuffer).digest('hex');

  const parquetFile = await asyncBufferFromFile(filePath);
  const rawRows = await parquetReadObjects({ file: parquetFile });

  const batch = validateJobBatchRows(rawRows);
  const batchRef = `b-${batch.batchDate}-${randomUUID().slice(0, 8)}`;

  const adapter = new PrismaPg({ connectionString: databaseUrl });
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.$transaction(
      async (tx) => {
        await tx.dataBatch.create({
          data: {
            batchRef,
            batchDate: new Date(`${batch.batchDate}T00:00:00.000Z`),
            fileHash,
          },
        });

        await tx.jobPosting.createMany({
          data: batch.rows.map((row) => ({
            batchRef,
            source: row.source,
            jobId: row.jobId,
            jobRole: row.jobRole,
            locations: row.locations,
            jobSkills: row.jobSkills,
            seniorityLevel: row.seniorityLevel,
            workMode: row.workMode,
            salaryStatus: row.salaryStatus,
            salaryMin: row.salaryMin,
            salaryMax: row.salaryMax,
            salaryCurrency: row.salaryCurrency,
          })),
        });

        await tx.activeBatch.upsert({
          where: { id: 1 },
          create: { id: 1, batchRef },
          update: { batchRef },
        });
      },
      { maxWait: 10_000, timeout: 30_000 },
    );
  } finally {
    await prisma.$disconnect();
  }

  console.log(
    JSON.stringify(
      {
        status: 'published',
        batchRef,
        batchDate: batch.batchDate,
        totalJobs: batch.rows.length,
        topcvCount: batch.topcvCount,
        itviecCount: batch.itviecCount,
        fileHash,
      },
      null,
      2,
    ),
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Nạp dữ liệu thất bại: ${message}`);
  process.exitCode = 1;
});
