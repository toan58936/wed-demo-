# Điểm tiếp tục

**Cập nhật:** 27/12/2026
**Giai đoạn:** Chuyển từ Giai đoạn 3 (M0 xong) sang **Giai đoạn 4 · Lát cắt dọc — Mốc M1 · Dữ liệu**
**Chế độ:** Learning Mode. Người dùng tự thao tác từng tệp một, AI hướng dẫn và kiểm chứng.
**Căn cứ cố định:** `docs/Web-V1-Dashboard-Data-IT.html` bản 1.1. Không sửa đặc tả. Có điểm lệch thì sửa mã.

## Đã xong, có bằng chứng
- **QD-01 (Vitest):** `vitest` 5.1.2 + `unplugin-swc` + `@swc/core`.
- **QD-02 (Dữ liệu mẫu):** `data/jobs_2026-08-23.parquet` (543 tin: 360 TopCV, 183 ITviec; `batch_date=2026-08-23` kiểu `date32`; 15 cột đúng §5.1).
- **M0.1 → M0.6 (Walking Skeleton — Giai đoạn 3):**
  - M0.1: `.env`/`.env.example` gốc, xóa `apps/api/.env*`, `env.validation.ts` + test.
  - M0.2: `compose.yaml` (`postgres:18`, `127.0.0.1:5432`) + `docker/postgres/init-databases.sh`, cô lập `jobs_dev`/`web_dev` và `jobs_test`/`web_test`, bền dữ liệu qua restart.
  - M0.3: `prisma@7.10.1`, `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `prisma.config.ts`, `schema.prisma` (`data_batch`), migration `20261224053522_init_data_batch`, `PrismaService`, `HealthController` (`200` khi DB chạy, `503` khi DB tắt).
  - M0.4: `apps/web` (`package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`), `package.json` gốc (`concurrently`, `dev`, `build`), `eslint.config.mjs`. Kiểm chứng cả HTTP proxy (`200 → 503 → 200`) và trên trình duyệt người dùng (`API: ok`, `PostgreSQL: up`).
  - M0.5: `apps/api/src/modules/recruitment-analytics/domain/salary-range.ts` + `salary-range.test.ts` (13/13 pass).
  - M0.6: `.nvmrc` (`24`), `.editorconfig` (UTF-8, LF), cập nhật `README.md`.
  - Bằng chứng gần nhất (27/12/2026): `npm run check` đạt (Prettier, ESLint API+Web, `tsc --noEmit`, Vitest **3 file / 28 tests pass**); `npm run build` đạt (API + Web).

## Giới hạn chưa xác minh
- Chưa chạy thử trên một bản clone sạch riêng biệt (toàn bộ thay đổi từ QD-01 đến M0.6 chưa commit).

## Chưa commit
Toàn bộ thay đổi từ QD-01 đến M0.6.

## Trở ngại
Không có.

## Hành động tiếp theo (duy nhất)
Bắt đầu **Giai đoạn 4 · M1 · Dữ liệu** — bước **M1.1**: mở rộng `apps/api/prisma/schema.prisma` thêm `active_batch` và `job_posting` (khóa chính `(batch_ref, source, job_id)`, `CHECK` ràng buộc cặp trạng thái và cận lương theo đặc tả §5.2) và chạy migration.
