# Điểm tiếp tục

**Cập nhật:** 28/12/2026
**Giai đoạn:** Giai đoạn 4 · Lát cắt dọc — **M1 hoàn thành**, chuyển sang **M2 · Tài khoản & Phiên**
**Chế độ:** Learning Mode. Mỗi lượt đúng 1 bước có kiểm chứng.
**Căn cứ cố định:** `docs/Web-V1-Dashboard-Data-IT.html` bản 1.1. Không sửa đặc tả. Có điểm lệch thì sửa mã.

## Đã xong, có bằng chứng
- **M0 (Walking Skeleton — Giai đoạn 3):** đã commit (`27a0923`, `c1cdd37`, ...), `npm run check` & `npm run build` đạt, trình duyệt xác nhận `API: ok`, `PostgreSQL: up`.
- **M1 (Dữ liệu — KT-01):**
  - **M1.1:** `schema.prisma` thêm `ActiveBatch`, `JobPosting`; áp dụng migration `20261227165729_add_active_batch_and_job_posting` kèm 6 ràng buộc `CHECK`.
  - **M1.2:** cài `hyparquet@^1.35.3` + `zod@^4.6.7`; spike đọc Parquet thật; `job-batch-contract.ts` + unit test (7/7); `apps/api/src/cli/import-jobs.ts`.
  - **M1.3:** thêm script `"data:import"` vào `package.json` gốc; sửa timeout `$transaction` (`30_000 ms`); công bố `b-2026-08-23-44d2ea79` (**543 / 360 / 183**, `disclosed`: 213, `negotiable`: 330, 12 vị trí). Bằng chứng (28/12/2026): cả 3 ca vi phạm `CHECK` bị PostgreSQL chặn đúng constraint, đợt hiện hành vẫn nguyên 543 tin, `npm run check` đạt (**4 file / 35 tests pass**).

## Chưa commit
`package.json`, `package-lock.json`, `apps/api/package.json`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261227165729_add_active_batch_and_job_posting/migration.sql`, `apps/api/src/cli/import-jobs.ts`, `apps/api/src/modules/recruitment-analytics/domain/job-batch-contract.ts`, `apps/api/src/modules/recruitment-analytics/domain/job-batch-contract.test.ts`, `plans/CHECKLIST.md`, `plans/CURRENT.md`. *(Không commit `prompt.txt`.)*

## Trở ngại
Không có.

## Hành động tiếp theo (duy nhất)
Bắt đầu **M2 · Tài khoản & Phiên — Bước M2.1**: mở rộng `apps/api/prisma/schema.prisma` thêm bảng `invitation`, `app_user` và `session` theo đặc tả §5.2 rồi tạo migration.
