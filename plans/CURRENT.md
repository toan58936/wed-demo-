# Điểm tiếp tục

**Cập nhật:** 24/12/2026
**Giai đoạn:** 3 · Bộ khung chạy thông (mốc M0 của đặc tả)
**Chế độ:** Learning Mode. Người dùng tự thao tác, AI hướng dẫn từng bước.
**Căn cứ cố định:** `docs/Web-V1-Dashboard-Data-IT.html` bản 1.1. Không sửa đặc tả. Có điểm lệch thì sửa mã.

## Đã xong, có bằng chứng
- 5 commit đầu: khởi tạo cấu trúc, workspace, NestJS + health, kiểm tra env ban đầu, ESLint/Prettier.
- **QD-01 (Vitest):** `vitest` 5.1.2 + `unplugin-swc` + `@swc/core`.
- **QD-02 (Dữ liệu mẫu):** `data/jobs_2026-08-23.parquet` (543 tin: 360 TopCV, 183 ITviec; `batch_date=2026-08-23` kiểu `date32`; 15 cột đúng §5.1).
- **M0.1 (Cấu hình theo §7.3):** `.env` / `.env.example` gốc, xóa `apps/api/.env*`, `env.validation.ts` + `env.validation.test.ts`.
- **M0.2 (PostgreSQL cục bộ):** `compose.yaml` (`postgres:18`, `127.0.0.1:5432`) + `docker/postgres/init-databases.sh`, cô lập `jobs_dev`/`web_dev` và `jobs_test`/`web_test`, bền dữ liệu qua restart.
- **M0.3 (Prisma & migration đầu tiên):** `prisma@7.10.1`, `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `pg`, `dotenv`; `apps/api/prisma.config.ts`, `apps/api/prisma/schema.prisma`, migration `20261224053522_init_data_batch` (`data_batch` trên `jobs_dev`), `PrismaService`, `HealthController` kiểm DB. Bằng chứng (24/12/2026): `npm run check` đạt 15/15, `build` đạt, tắt Postgres trả `503`, bật lại trả `200`.

## Chưa commit
Toàn bộ thay đổi từ QD-01 đến M0.3 (`compose.yaml`, `docker/postgres/init-databases.sh`, `.env.example`, `AGENTS.md`, `WORKFLOW.md`, `plans/`, `docs/README.md`, `apps/api/prisma.config.ts`, `apps/api/prisma/`, `apps/api/src/common/prisma.service.ts`, `apps/api/vitest.config.ts`, `apps/api/test/health.test.ts`, `apps/api/src/config/env.validation.test.ts`, các tệp đã sửa ở gốc và `apps/api/`).

## Lệch so với đặc tả, sẽ xử lý tiếp trong M0
- `apps/web` chưa có mã (M0.4).
- Chưa có unit test quy tắc lương đầu tiên (M0.5).
- Chưa có `.nvmrc`, `.editorconfig` và README dựng lại từ kho sạch (M0.6).

## Trở ngại
Không có.

## Hành động tiếp theo (duy nhất)
Thực hiện **M0.4 · Khởi tạo `apps/web`** (Vite + React JSX, proxy `/api` → `http://127.0.0.1:3000`, trang hiển thị trạng thái từ `GET /api/v1/health`, và script `npm run dev` ở gốc chạy song song Web + API).
