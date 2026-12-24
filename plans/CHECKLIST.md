# Checklist triển khai Web V1

Căn cứ: [WORKFLOW.md](../WORKFLOW.md) (giai đoạn 3 → 5) và đặc tả `docs/Web-V1-Dashboard-Data-IT.html` bản 1.1 (mốc M0 → M5, mục 7.5). Đặc tả là căn cứ cố định. Khi có điểm lệch thì sửa mã cho khớp đặc tả, không sửa đặc tả.

Ký hiệu: `[x]` đạt, có bằng chứng · `[~]` đang làm hoặc mới đạt một phần · `[ ]` chưa làm.
Chỉ đánh dấu `[x]` khi đã ghi bằng chứng (lệnh đã chạy, kết quả, ngày).

---

## Quyết định cần chốt trước khi triển khai

- [x] **QD-01 · Test framework:** đã chuyển từ `node:test` sang Vitest (`vitest` 5.1.2 + `unplugin-swc` + `@swc/core`) để khớp đặc tả §4.3. Bằng chứng: `npm run check` đạt ngày 21/12/2026 (`test/health.test.ts` pass 1/1).
- [x] **QD-02 · Dữ liệu mẫu:** đã gộp `data/processed/jobs_topcv.parquet` và `jobs_itviec.parquet` thành `data/jobs_2026-08-23.parquet` bằng `data/merge_sample.py` (nằm ngoài mã Web). Bằng chứng: 543 tin (`topcv`: 360, `itviec`: 183), `batch_date=2026-08-23` kiểu ngày (`date32`), 15 cột (12 bắt buộc + 3 tham khảo), bỏ `description_raw`/`url`; `git check-ignore` xác nhận cả hai tệp đều bị `.gitignore` bỏ qua.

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
- [ ] **M0.4 · Khởi tạo `apps/web`**
  - Vite + React (JSX), proxy `/api` → `127.0.0.1:3000`, trang gọi `/api/v1/health`.
  - Đạt khi: `npm run dev` mở cả Web và API, trang hiển thị trạng thái từ API.
- [ ] **M0.5 · Unit test quy tắc lương đầu tiên**
  - Hàm miền `salary-range` gồm các ca 15–20 giao 20–30 (giữ tin) và 10–19,9 (loại). Chạy theo QD-01.
- [ ] **M0.6 · Tái lập môi trường**
  - `.nvmrc` (24), `.editorconfig`, README ghi phiên bản và lệnh đã chạy được.
  - Đạt khi: dựng lại từ một bản clone sạch chỉ theo README.

**Gate 3:** [ ] Hệ thống khởi chạy trên môi trường sạch theo README · [ ] `npm run check` đạt sau mỗi thay đổi (bản local thay cho CI/CD, vì CI/CD nằm ngoài phạm vi V1)

---

## Giai đoạn 4 · Lát cắt dọc

Mỗi lát cắt phải đạt Definition of Done của WORKFLOW: tiêu chí nghiệm thu, test cho luồng thành công và luồng lỗi, check đạt, migration chạy được từ trạng thái trống, log không lộ dữ liệu nhạy cảm.

### M1 · Dữ liệu (KT-01, AC-36, AC-43, AC-45)
- [ ] Schema `data_batch`, `active_batch`, `job_posting` với khóa chính (batch_ref, source, job_id), CHECK cho lương.
- [ ] CLI `npm run data:import -- <file>`: hyparquet + Zod, kiểm tra toàn tệp, ghi trong một giao dịch, chuyển con trỏ đợt ở bước cuối.
- [ ] Đạt khi: báo đúng 543/360/183. Tệp lỗi (trùng mã, lẫn ngày, đảo cận lương) bị từ chối và đợt cũ vẫn đọc được.

### M2 · Tài khoản (KT-02 → KT-04, AC-01 → AC-08, AC-38 → AC-40, AC-44)
- [ ] CLI `npm run invite -- <email>`: mã 32 byte, chỉ lưu giá trị băm, hạn 24 giờ.
- [ ] Đăng ký trong giao dịch, Argon2id, mật khẩu 15–128 ký tự.
- [ ] Đăng nhập, phiên lưu ở PostgreSQL (30 phút không thao tác), Guard, CSRF, giới hạn tần suất (429), đăng xuất.
- [ ] Đạt khi: API dữ liệu trả 401 khi không có phiên. Hai lần đăng ký đồng thời chỉ một lần thành công.

### M3 · Luồng Web đầu tiên (KT-05, AC-09 → AC-14)
- [ ] `GET /dashboard` và `GET /role-rankings` lọc theo nguồn, tách 4 lớp: domain, application, infrastructure, presentation.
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
