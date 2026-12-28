-- CreateTable
CREATE TABLE "active_batch" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "batch_ref" TEXT NOT NULL,

    CONSTRAINT "active_batch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_posting" (
    "batch_ref" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "job_id" TEXT NOT NULL,
    "job_role" TEXT NOT NULL,
    "locations" TEXT[],
    "job_skills" TEXT[],
    "seniority_level" TEXT NOT NULL,
    "work_mode" TEXT NOT NULL,
    "salary_status" TEXT NOT NULL,
    "salary_min" DECIMAL,
    "salary_max" DECIMAL,
    "salary_currency" TEXT NOT NULL,

    CONSTRAINT "job_posting_pkey" PRIMARY KEY ("batch_ref","source","job_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "active_batch_batch_ref_key" ON "active_batch"("batch_ref");

-- AddForeignKey
ALTER TABLE "active_batch" ADD CONSTRAINT "active_batch_batch_ref_fkey" FOREIGN KEY ("batch_ref") REFERENCES "data_batch"("batch_ref") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_posting" ADD CONSTRAINT "job_posting_batch_ref_fkey" FOREIGN KEY ("batch_ref") REFERENCES "data_batch"("batch_ref") ON DELETE CASCADE ON UPDATE CASCADE;

-- Ràng buộc toàn vẹn theo đặc tả §5.1 & §5.2
ALTER TABLE "active_batch"
  ADD CONSTRAINT "active_batch_singleton_check" CHECK ("id" = 1);

ALTER TABLE "job_posting"
  ADD CONSTRAINT "job_posting_source_check"
    CHECK ("source" IN ('topcv', 'itviec')),
  ADD CONSTRAINT "job_posting_work_mode_check"
    CHECK ("work_mode" IN ('onsite', 'hybrid', 'remote')),
  ADD CONSTRAINT "job_posting_salary_currency_check"
    CHECK ("salary_currency" = 'VND (Millions)'),
  ADD CONSTRAINT "job_posting_salary_status_check"
    CHECK ("salary_status" IN ('disclosed', 'negotiable')),
  ADD CONSTRAINT "job_posting_salary_pair_check"
    CHECK (
      (
        "salary_status" = 'disclosed'
        AND "salary_min" IS NOT NULL
        AND "salary_max" IS NOT NULL
        AND "salary_min" >= 0
        AND "salary_min" <= "salary_max"
      )
      OR (
        "salary_status" = 'negotiable'
        AND "salary_min" IS NULL
        AND "salary_max" IS NULL
      )
    );