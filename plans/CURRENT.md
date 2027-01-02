# Điểm tiếp tục

**Cập nhật:** 31/12/2026
**Giai đoạn:** Giai đoạn 4 · Lát cắt dọc — **M3 · Luồng Web đầu tiên (lọc nguồn — KT-05)** *(M2 hoàn tất giao diện & backend xác thực; chốt nốt kiểm `401` trên 2 API dữ liệu khi xong M3)*
**Chế độ:** Learning Mode (tối đa 1 tệp / 1 cụm lệnh có kiểm chứng; hỏi kiến thức trước khi dạy).
**Căn cứ cố định:** `docs/Web-V1-Dashboard-Data-IT.html` bản 1.1. Không sửa đặc tả. Có điểm lệch thì sửa mã.

## Đã xong, có bằng chứng
- **M0 (Walking Skeleton — Giai đoạn 3):** đã commit, `npm run check` & `npm run build` đạt, trình duyệt xác nhận `API: ok`, `PostgreSQL: up`.
- **M1 (Dữ liệu — KT-01):** `data_batch`/`active_batch`/`job_posting` kèm 6 `CHECK`, `job-batch-contract.ts` + unit test, `import-jobs.ts`, nạp thật `b-2026-08-23-44d2ea79` (**543 / 360 / 183**).
- **M2.1 (Schema & migration Identity):** `20261229095503_add_identity_tables` (`invitation`, `app_user`, `session`).
- **M2.2 (Luật miền & CLI `invite`):** `identity-rules.ts` + unit test (8/8), `apps/api/src/cli/invite.ts`, script `"invite"`.
- **M2.3 (Backend Identity & Bảo mật):**
  - `session.types.ts`, `create-app.ts` (`express-session` + `connect-pg-simple`), `identity.service.ts` (Argon2id + `$transaction` + `P2002`), `auth-rate-limiter.ts`, `auth.controller.ts` (5 route `/api/v1/auth/*`, CSRF, `429` + `Retry-After`), `session-auth.guard.ts`, `prisma.module.ts`, `identity.module.ts`, `app.module.ts`.
  - Migrate DB thử cô lập `jobs_test` (`prisma migrate deploy` — 7 bảng, owner `web_test`).
  - Bằng chứng (31/12/2026): `npm run check` đạt (**6 file / 48 tests pass**, trong đó `auth.test.ts` pass 5/5 trên `jobs_test`).
- **M2.4 (Giao diện `SCR-01` & `SCR-02`, trọn vòng trình duyệt):**
  - Cài `react-router@^8.5.5`; tạo `api-client.js`, `RegisterPage.jsx`, `LoginPage.jsx`; cập nhật `App.jsx` (`BrowserRouter`, Protected Route, Đăng xuất kèm `X-CSRF-Token`, che dữ liệu khi lỗi mạng).
  - Áp dụng **QD-03** (hạ mật khẩu tối thiểu `15 → 8` ký tự, đồng bộ 4 tệp mã/test và ghi chú trong đặc tả `BR-16`, `KT-02`, `AC-03`, `D-04`).
  - Bằng chứng (31/12/2026): `npm run build` đạt (`474ms`), `test/auth.test.ts` 5/5, ảnh chụp trình duyệt xác nhận trọn vòng `/register#token=...` (`reviewer@example.test`, chặn mật khẩu ngắn) → đăng ký → `/login` → `/dashboard` → **Đăng xuất** về `/login`.

- **M3 · Bước 1 (`infrastructure/pg-ranking-reader.ts`):** tạo `PgRankingReader` (SQL tham số `Prisma.sql`, `getActiveBatch`, `getOverview`, `getCatalogs`, `getRoleRankings`) và `formatCodeLabel`. Bằng chứng (02/01/2027): đã đối chiếu tệp thật, `npm run typecheck -w apps/api` đạt không lỗi.
- **M3 · Bước 2 (`application/dashboard.service.ts`):** tạo `DashboardService` với 2 use-case `openDashboard` và `getRoleRankings` (kiểm `503 BATCH_NOT_READY`, `400 INVALID_FILTER`, `409 BATCH_CHANGED`). Bằng chứng (02/01/2027): đã đối chiếu tệp thật, `npm run typecheck -w apps/api` đạt không lỗi.
- **M3 · Bước 3 (`presentation/dashboard.controller.ts`):** tạo `DashboardController` với 2 route `GET /api/v1/dashboard` và `GET /api/v1/role-rankings`, bảo vệ cả class bằng `@UseGuards(SessionAuthGuard)` và kiểm allow-list query keys. Bằng chứng (02/01/2027): đã đối chiếu tệp thật, `npm run typecheck -w apps/api` đạt không lỗi.
- **M3 · Bước 4 (`recruitment-analytics.module.ts`):** đóng gói `IdentityModule`, `DashboardController`, `DashboardService`, `PgRankingReader`. Bằng chứng (02/01/2027): đã đối chiếu tệp thật, `npm run typecheck -w apps/api` đạt không lỗi.
- **M3 · Bước 5 (`app.module.ts`):** gắn `RecruitmentAnalyticsModule` vào gốc ứng dụng. Bằng chứng (02/01/2027): đã đối chiếu tệp thật, `npm run check` đạt (**6 file / 48 tests pass**), log NestJS xác nhận `Mapped {/api/v1/dashboard, GET}` và `Mapped {/api/v1/role-rankings, GET}`.
- **M3 · Bước 6 (`apps/api/vitest.config.ts`):** thêm `fileParallelism: false` để các tệp integration test trên `jobs_test` chạy tuần tự, không xóa chéo bảng. Bằng chứng (02/01/2027): `npm run typecheck -w apps/api; npm test -w apps/api` đạt (**6 file / 48 tests pass**).
- **M3 · Bước 7 (`apps/api/test/dashboard.test.ts`):** kiểm thử tích hợp 2 API dữ liệu (`401 SESSION_REQUIRED` + `no-store`, `503 BATCH_NOT_READY`, `200 /dashboard`, lọc `source` giữ nguyên 3 thẻ, `409 BATCH_CHANGED`, `400 INVALID_FILTER`). Bằng chứng (02/01/2027): `npm run check` đạt (**7 file / 53 tests pass**). Chốt `[x]` **M2** và backend **M3**.

## Chưa commit
Các thay đổi của `AGENTS.md`, 4 tệp mới của `recruitment-analytics`, `app.module.ts`, `vitest.config.ts`, `test/dashboard.test.ts`, `plans/CHECKLIST.md`, `plans/CURRENT.md`. *(Không dùng `git add .`, bỏ qua `prompt.txt`.)*

## Trở ngại
Không có.

## Hành động tiếp theo (duy nhất)
Bắt đầu giao diện **M3 · Frontend `SCR-03` (`/dashboard`)**: cài `@tanstack/react-query` vào `apps/web` (hoặc xác nhận cách quản lý dữ liệu server trước khi tạo `DashboardPage.jsx` với 3 thẻ tổng quan `543/360/183`, chọn nguồn và bảng xếp hạng).
