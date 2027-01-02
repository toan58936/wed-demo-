# Checklist triển khai Web V1

Căn cứ: [WORKFLOW.md](../WORKFLOW.md) (giai đoạn 3 → 5) và đặc tả `docs/Web-V1-Dashboard-Data-IT.html` bản 1.1 (mốc M0 → M5, mục 7.5). Đặc tả là căn cứ cố định. Khi có điểm lệch thì sửa mã cho khớp đặc tả, không sửa đặc tả.

Ký hiệu: `[x]` đạt, có bằng chứng · `[~]` đang làm hoặc mới đạt một phần · `[ ]` chưa làm.
Chỉ đánh dấu `[x]` khi đã ghi bằng chứng (lệnh đã chạy, kết quả, ngày).

---

## Quyết định cần chốt trước khi triển khai

- [x] **QD-01 · Test framework:** đã chuyển từ `node:test` sang Vitest (`vitest` 5.1.2 + `unplugin-swc` + `@swc/core`) để khớp đặc tả §4.3. Bằng chứng: `npm run check` đạt ngày 21/12/2026 (`test/health.test.ts` pass 1/1).
- [x] **QD-02 · Dữ liệu mẫu:** đã gộp `data/processed/jobs_topcv.parquet` và `jobs_itviec.parquet` thành `data/jobs_2026-08-23.parquet` bằng `data/merge_sample.py` (nằm ngoài mã Web). Bằng chứng: 543 tin (`topcv`: 360, `itviec`: 183), `batch_date=2026-08-23` kiểu ngày (`date32`), 15 cột (12 bắt buộc + 3 tham khảo), bỏ `description_raw`/`url`; `git check-ignore` xác nhận cả hai tệp đều bị `.gitignore` bỏ qua.
- [x] **QD-03 · Độ dài mật khẩu tối thiểu (31/12/2026):** chủ dự án chốt hạ ngưỡng mật khẩu tạo mới từ `15–128` xuống `8–128` ký tự cho bản V1 cục bộ; đã đồng bộ mã nguồn (`identity-rules.ts`, `identity.service.ts`, `identity-rules.test.ts`, `RegisterPage.jsx`) và ghi chú trực tiếp trong đặc tả (`BR-16`, `KT-02`, `AC-03`, `D-04`).

---

## Giai đoạn 3 · Bộ khung chạy thông — Mốc M0

- [x] Git và Conventional Commits. Bằng chứng: 5 commit, `git log` ngày 21/12/2026.
- [x] npm Workspaces (`apps/api`, `apps/web`) và một `package-lock.json`.
- [x] NestJS và `GET /api/v1/health`, có test Supertest.
- [x] ESLint, Prettier, typecheck và script `npm run check`. Bằng chứng: chạy đạt ngày 21/12/2026, 1 test pass.
- [x] **M0.1 · Thống nhất cấu hình theo §7.3**
  - Chỉ còn một `.env` ở thư mục gốc: `DATABASE_URL`, `TEST_DATABASE_URL`, `SESSION_SECRET`, `WEB_ORIGIN`, `API_PORT` cùng các biến của Compose.
  - `.env.example` khớp với `.env` (dùng placeholder an toàn, không lộ secret). Đã xóa `apps/api/.env*`.
  - API cố định `127.0.0.1`, đọc `API_PORT`. `validateEnv` tách parse URL và kiểm tra protocol/origin, không in giá trị bí mật.
  - Bằng chứng (24/12/2026): `npm run check` đạt (Prettier, ESLint, `tsc --noEmit`, Vitest 2 file / 15 tests pass), API chạy tại `http://127.0.0.1:3000`, `apps/api/.env*` đã xóa và không có `.env` thật trong Git.
- [x] **M0.2 · PostgreSQL cục bộ**
  - Compose (`postgres:18`) + `docker/postgres/init-databases.sh` tạo DB dev (`jobs_dev`/`web_dev`) và DB test (`jobs_test`/`web_test`) cô lập quyền chéo. *(Chưa commit `compose.yaml`, `docker/postgres/init-databases.sh`, `.env.example` — để người dùng commit mốc M0.1–M0.2.)*
  - Bằng chứng (24/12/2026): `docker compose ps` báo `healthy` trên `127.0.0.1:5432`; `web_dev`→`jobs_dev` và `web_test`→`jobs_test` thành công; 2 chiều chéo bị từ chối (`permission denied`); dữ liệu `42` trong bảng tạm `_m02_check` còn nguyên sau `docker compose restart postgres` rồi đã `DROP TABLE`.
- [x] **M0.3 · Prisma và migration đầu tiên**
  - Cài `prisma@7.10.1`, `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `pg`, `dotenv`; tạo `apps/api/prisma.config.ts`, `apps/api/prisma/schema.prisma` (`data_batch`), `apps/api/src/common/prisma.service.ts`; thêm script `db:migrate` ở gốc và `apps/api`; bỏ qua `apps/api/src/generated/` trong Git/Prettier/ESLint.
  - Bằng chứng (24/12/2026): tạo & chạy migration `20261224053522_init_data_batch` trên `jobs_dev` (`\dt` xác nhận có `_prisma_migrations` và `data_batch` do `web_dev` sở hữu); `npm run check` đạt (2 file / 15 tests pass) và `npm run build -w apps/api` đạt; khi dừng Postgres, `GET /api/v1/health` trả `503 {"status":"error","database":"down"}`, bật lại trả `200 {"status":"ok","database":"up"}`.
- [x] **M0.4 · Khởi tạo `apps/web`**
  - [x] **M0.4.1** Cài `react@^19.3.1`, `react-dom@^19.3.1`, `vite@^8.4.6`, `@vitejs/plugin-react@^6.4.0` trong `apps/web`; thêm `"type": "module"` và script `dev`/`build`/`preview`. Bằng chứng (27/12/2026): `docker compose ps` báo `healthy`, `npm run check` đạt (2 file / 15 tests pass).
  - [x] **M0.4.2** `apps/web/vite.config.js` (host/port `127.0.0.1:5173`, `strictPort`, proxy `/api` → `http://127.0.0.1:3000`). Bằng chứng (27/12/2026): đã đối chiếu tệp thật và `node --check apps/web/vite.config.js` thoát không lỗi.
  - [x] **M0.4.3** `apps/web/index.html` và `apps/web/src/main.jsx`. Bằng chứng (27/12/2026): đã đối chiếu nội dung 2 tệp thật và `Test-Path` trả `True`, `True`.
  - [x] **M0.4.4** `apps/web/src/App.jsx` gọi `GET /api/v1/health`, hiển thị 3 trạng thái (đang tải, OK, lỗi). Bằng chứng (27/12/2026): đã đối chiếu tệp thật và `npm run build -w apps/web` đạt (`15 modules transformed`, `built in 921ms`).
  - [x] **M0.4.5** `package.json` gốc (`concurrently@^10.1.0`, `dev`, `build`, mở rộng `lint`/`format`) và `eslint.config.mjs`. Bằng chứng (27/12/2026): `npm run check` đạt (Prettier, ESLint cả API + Web, `tsc --noEmit`, Vitest 2 file / 15 tests pass); `npm run build` đạt (API + Web); kiểm chứng HTTP qua proxy `http://127.0.0.1:5173` (200 DB up → 503 DB down → 200 DB recovered); người dùng xác nhận trên trình duyệt hiển thị đúng `API: ok` và `PostgreSQL: up`.
- [x] **M0.5 · Unit test quy tắc lương đầu tiên**
  - Hàm miền thuần `apps/api/src/modules/recruitment-analytics/domain/salary-range.ts` + `salary-range.test.ts` (không import NestJS/Prisma), phủ đủ 7 ca biên bảng quyết định §3.3, trạng thái `all`/`disclosed`/`negotiable`, cận đơn `L`/`U`, và lỗi `L > U` / `negotiable` kèm số.
  - Bằng chứng (27/12/2026): `npm run check` đạt (Prettier, ESLint API+Web, `tsc --noEmit`, Vitest **3 file / 28 tests pass**, riêng `salary-range.test.ts` 13/13 pass trong 21ms).
- [x] **M0.6 · Tái lập môi trường**
  - Đã tạo `.nvmrc` (`24`), `.editorconfig` (`utf-8`, `lf`, `*.sh` ép `lf`), cập nhật `README.md` với bảng phiên bản công cụ đã kiểm chứng và hướng dẫn dựng lại từ kho sạch. *(Chưa chạy thử trên một bản clone sạch riêng biệt vì thay đổi M0.1–M0.6 chưa commit.)*

**Gate 3:** [~] Đủ `.nvmrc`, `.editorconfig`, README (chờ commit + kiểm chứng trên bản clone sạch nếu cần) · [x] `npm run check` và `npm run build` đạt trên toàn kho (27/12/2026: 3 file / 28 tests pass)

---

## Giai đoạn 4 · Lát cắt dọc

Mỗi lát cắt phải đạt Definition of Done của WORKFLOW: tiêu chí nghiệm thu, test cho luồng thành công và luồng lỗi, check đạt, migration chạy được từ trạng thái trống, log không lộ dữ liệu nhạy cảm.

### M1 · Dữ liệu (KT-01, AC-36, AC-43, AC-45)
- [x] **M1.1 · Schema & migration `active_batch`, `job_posting`** — khóa chính kép `(batch_ref, source, job_id)`, `TEXT[]` cho `locations`/`job_skills`, `NUMERIC` cho lương, 6 ràng buộc `CHECK` trong PostgreSQL. Bằng chứng (28/12/2026): áp dụng `20261227165729_add_active_batch_and_job_posting` trên `jobs_dev`, `\d active_batch` và `\d job_posting` xác nhận đủ PK/FK/CHECK, `npm run check` đạt (3 file / 28 tests pass). *(Lưu ý: chưa chạy thử chèn dòng vi phạm `CHECK` thủ công — sẽ kiểm chứng tự động ở M1.3 khi test KT-01 trên `jobs_test`.)*
- [x] **M1.2 · CLI `import-jobs.ts`** — cài `hyparquet@^1.35.3` + `zod@^4.6.7`, spike đọc Parquet thật, viết `job-batch-contract.ts` + unit test (7/7), viết `apps/api/src/cli/import-jobs.ts` (SHA-256, `$transaction` tạo `data_batch` + `job_posting` + `upsert` `active_batch`). Bằng chứng (28/12/2026): `npm run check` đạt (**4 file / 35 tests pass**) và `npm run build -w apps/api` đạt.
- [x] **M1.3 · Gắn script `data:import` & kiểm chứng KT-01** — đã thêm `"data:import"` vào `package.json` gốc, sửa timeout `$transaction` (`30_000 ms`) trong `import-jobs.ts`. Bằng chứng (28/12/2026): công bố `b-2026-08-23-44d2ea79` khớp **`543 / 360 / 183`** (`disclosed`: `213`, `negotiable`: `330`, `12` vị trí); PostgreSQL tự chặn cả 3 ca vi phạm `CHECK` (`active_batch_singleton_check` và `job_posting_salary_pair_check`); đợt hiện hành vẫn nguyên `543` tin; `npm run check` đạt (**4 file / 35 tests pass**). *(Tích hợp thử tệp Parquet lỗi qua CLI sẽ bổ sung cùng test DB thử `jobs_test` khi làm kiểm thử tích hợp M5 / KT-01 đầy đủ.)*

### M2 · Tài khoản (KT-02 → KT-04, AC-01 → AC-08, AC-38 → AC-40, AC-44)
- [x] **M2.1 · Schema & migration `invitation`, `app_user`, `session`** — khớp đặc tả §5.2 và lược đồ `connect-pg-simple`. Bằng chứng (29/12/2026): áp dụng `20261229095503_add_identity_tables` trên `jobs_dev`, `db:generate` (`7.10.1`), `\d` xác nhận đủ PK/UNIQUE/FK/index `IDX_session_expire`, `npm run check` đạt (**4 file / 35 tests pass**).
- [x] **M2.2 · Quy tắc miền Identity & CLI `npm run invite -- <email>`** — `identity-rules.ts` + unit test (8/8), `apps/api/src/cli/invite.ts`, script `"invite"` ở `package.json` gốc. Bằng chứng (29/12/2026): `npm run invite -- " HR@Example.TEST"` tự chuẩn hóa thành `hr@example.test`, bảng `invitation` chỉ lưu `token_hash` (64 hex, `used_at` trống, hạn 24h UTC), `npm run check` đạt (**5 file / 43 tests pass**).
- [x] **M2.3 · API xác thực, phiên & bảo mật** — `argon2@^0.45.3`, `express-session@^1.19.0`, `connect-pg-simple@^10.0.0`, `SessionAuthGuard`, `AuthRateLimiter` (`429`), `PrismaModule`, `IdentityModule`, 5 endpoint `/api/v1/auth/*`, migrate `jobs_test` và integration test `apps/api/test/auth.test.ts`. Bằng chứng (31/12/2026): `npm run check` đạt (**6 file / 48 tests pass**), gồm đăng ký đồng thời `[201, 403]`, thiếu CSRF `403`, đăng nhập sai > 5 lần `429` + `Retry-After`, biên phiên `29m59s` còn hạn vs `30m00s` hết hạn.
- [x] **M2.4 · Giao diện `SCR-01` (`/register`) và `SCR-02` (`/login`)** — xác minh lời mời, đăng ký, đăng nhập, đăng xuất. Bằng chứng (31/12/2026): `api-client.js`, `RegisterPage.jsx`, `LoginPage.jsx`, `App.jsx` (`BrowserRouter`, Protected Route, Đăng xuất kèm `X-CSRF-Token`); `npm run check` đạt (Prettier, ESLint API+Web, `tsc --noEmit`, 4 unit test + `health.test.ts`), `test/auth.test.ts` 5/5, `npm run build` đạt; trình duyệt xác nhận trọn vòng `/register#token=...` (`reviewer@example.test`, chặn mật khẩu ngắn) → đăng ký → `/login` → `/dashboard` → **Đăng xuất** về `/login`.
- [x] Đạt khi: API dữ liệu trả 401 khi không có phiên; hai lần đăng ký đồng thời chỉ một lần thành công (KT-02 → KT-04). Bằng chứng (02/01/2027): `test/auth.test.ts` (đăng ký đồng thời `[201, 403]`) và `test/dashboard.test.ts` (`401 SESSION_REQUIRED` + `Cache-Control: no-store` trên cả `/api/v1/dashboard` lẫn `/api/v1/role-rankings`).

### M3 · Luồng Web đầu tiên (KT-05, AC-09 → AC-14)
- [x] `GET /dashboard` và `GET /role-rankings` lọc theo nguồn, tách 4 lớp: domain, application, infrastructure, presentation. Bằng chứng (02/01/2027): `pg-ranking-reader.ts`, `dashboard.service.ts`, `dashboard.controller.ts`, `recruitment-analytics.module.ts`, `app.module.ts`, `vitest.config.ts` (`fileParallelism: false`), `test/dashboard.test.ts` 5/5; `npm run check` đạt (**7 file / 53 tests pass**).
- [ ] Màn hình SCR-01/02/03: 3 thẻ tổng quan, bảng xếp hạng, chọn nguồn.
- [ ] Đạt khi: Tất cả 543 (BA 171), TopCV 360 (BA 134), ITviec 183 (AI Engineer 53), 3 thẻ không đổi khi lọc.

### M4 · Dashboard đầy đủ (KT-06 → KT-10, AC-15 → AC-35, AC-41, AC-42, AC-46)
- [ ] 7 nhóm lọc còn lại, gỡ nhãn, Lọc mẫu, Đặt lại.
- [ ] Trạng thái: đang tải, rỗng, chưa có đợt, lỗi có nút thử lại, phản hồi cũ đến muộn, hết phiên.
- [ ] Đạt khi: tái hiện được 543 → 355 → 245 → 74 → 10 → 543 và khớp bảng D (§8.1).

**Gate 4:** [ ] M1 → M4 đều đạt Definition of Done

---

## Giai đoạn 5 · Sẵn sàng bàn giao bản local — Mốc M5

- [ ] KT-11 · Bàn phím, Chrome và Edge, 1366×768 và 390×844.
- [ ] KT-12 · Đổi đợt khi đang lọc, trả 409, đồng bộ lại nhãn.
- [ ] KT-13 · Đo 20 lần mở trang (≤ 2 s) và 20 lần lọc (≤ 500 ms).
- [ ] KT-14 · Rà soát cấu hình, cookie, CSRF, log không chứa bí mật.
- [ ] Playwright E2E: đăng nhập → lọc → đăng xuất.
- [ ] Biên bản nghiệm thu (§8.3) và dựng lại từ kho sạch.

**Gate 5 (bản local):** [ ] Đạt KT-01 → KT-14 và AC-01 → AC-46 · [ ] Lint, test, E2E, build đều đạt

---

## Giai đoạn 6 · Vận hành

Nằm ngoài phạm vi V1 theo đặc tả §1.2 (CI/CD, công bố lên máy chủ, giám sát tập trung).
