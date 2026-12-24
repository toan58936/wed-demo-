-- CreateTable
CREATE TABLE "data_batch" (
    "batch_ref" TEXT NOT NULL,
    "batch_date" DATE NOT NULL,
    "file_hash" TEXT NOT NULL,
    "published_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "data_batch_pkey" PRIMARY KEY ("batch_ref")
);
