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

## Chưa commit
Các thay đổi của M1–M2.4, `QD-03` trong `docs/Web-V1-Dashboard-Data-IT.html`, cùng `AGENTS.md`, `plans/CHECKLIST.md`, `plans/CURRENT.md`. *(Không dùng `git add .`, bỏ qua `prompt.txt`.)*

## Trở ngại
Không có.

## Hành động tiếp theo (duy nhất)
Bắt đầu **M3.1 · Tầng dữ liệu `recruitment-analytics`**: thiết kế & tạo `apps/api/src/modules/recruitment-analytics/infrastructure/pg-ranking-reader.ts` (truy vấn SQL có tham số đọc đợt hiện hành, 3 thẻ tổng quan cố định theo cả đợt `543/360/183`, và bảng xếp hạng vị trí lọc theo `source` — không lọc chéo vào 3 thẻ).
