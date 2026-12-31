# Điểm tiếp tục

**Cập nhật:** 31/12/2026
**Giai đoạn:** Giai đoạn 4 · Lát cắt dọc — **M2 · Tài khoản & Phiên** (`M2.1–M2.3` xong, chuyển sang **`M2.4 · Giao diện SCR-01 & SCR-02`**)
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

## Chưa commit
Các thay đổi của M1–M2.3 cùng `AGENTS.md`, `plans/CHECKLIST.md`, `plans/CURRENT.md`. *(Không dùng `git add .`, bỏ qua `prompt.txt`.)*

## Trở ngại
Không có.

## Hành động tiếp theo (duy nhất)
Bắt đầu **M2.4 · Bước 1**: cài `react-router` vào `apps/web` và cấu hình router cho `SCR-01` (`/register`), `SCR-02` (`/login`) và màn hình tạm `/dashboard` (sẽ thay bằng Dashboard thật ở M3).
