# Web Job Data · Dashboard tuyển dụng Data/IT

Ứng dụng nội bộ giúp HR và Data Analyst trả lời hai câu hỏi. Vị trí nào có nhiều tin tuyển dụng nhất trong một đợt? Thứ hạng thay đổi ra sao khi chọn một nguồn, địa điểm hay khoảng lương?

**Trạng thái V1** — Đã hoàn tất bộ khung xuyên suốt **M0 (Walking Skeleton)**: luồng `Web (:5173) → Vite Proxy (/api) → NestJS (:3000/api/v1/health) → PostgreSQL (:5432)` chạy thông, kiểm tra chất lượng và unit test miền lương đạt chuẩn. Các màn hình và API nghiệp vụ (M1 → M5) đang chờ triển khai theo [plans/CHECKLIST.md](plans/CHECKLIST.md).

## Phiên bản công cụ đã kiểm chứng

| Công cụ | Phiên bản |
|---|---|
| Node.js | `24.16.0` (khai báo `.nvmrc`: `24`, `engines`: `24.x`) |
| npm | `11.5.2` (Workspaces, một `package-lock.json` ở gốc) |
| PostgreSQL | `18` (Docker Compose, cổng `127.0.0.1:5432`) |
| NestJS | `^11.2.14` |
| Prisma / `@prisma/client` | `7.10.1` (`@prisma/adapter-pg` + `pg`) |
| React / Vite | `react ^19.3.1` / `vite ^8.4.6` |
| Vitest | `^5.1.2` (`unplugin-swc` + `@swc/core`) |

## Dựng lại từ kho mã sạch (Windows PowerShell)

### 1. Chuẩn bị cấu hình
Sao chép `.env.example` thành `.env` ở thư mục gốc và điền giá trị cục bộ:
```powershell
Copy-Item .env.example .env
```
Sinh `SESSION_SECRET` (≥ 32 ký tự ngẫu nhiên):
```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```
Điền mật khẩu cục bộ cho `POSTGRES_PASSWORD`, `DEV_DB_PASSWORD`, `TEST_DB_PASSWORD` và cập nhật đúng mật khẩu đó vào `DATABASE_URL` (`web_dev`) và `TEST_DATABASE_URL` (`web_test`).

### 2. Cài phụ thuộc và dựng PostgreSQL
```powershell
npm ci
docker compose up -d
docker compose ps
```
Đợi trạng thái `postgres` là `healthy`. Lần đầu tiên chạy với volume trống, [docker/postgres/init-databases.sh](docker/postgres/init-databases.sh) sẽ tự tạo 2 DB và 2 tài khoản cô lập (`jobs_dev`/`web_dev` và `jobs_test`/`web_test`).

### 3. Chạy migration đầu tiên và kiểm tra
```powershell
npm run db:migrate
npm run check
npm run build
```

### 4. Khởi động ứng dụng
```powershell
npm run dev
```
Mở `http://127.0.0.1:5173` — kỳ vọng thấy **API: ok** và **PostgreSQL: up**.

*(Ở các lần mở máy sau: chỉ cần bật Docker Desktop, chạy `docker compose start postgres` rồi chạy `npm run dev`.)*

## Các lệnh thường dùng

| Lệnh | Ý nghĩa |
|---|---|
| `npm run format` | Tự động định dạng mã bằng Prettier (API + Web) |
| `npm run check` | Kiểm tra tuần tự: Prettier → ESLint → `tsc --noEmit` → Vitest |
| `npm run build` | Đóng gói `apps/api` (`dist/`) và `apps/web` (`dist/`) |
| `npm run dev` | Chạy song song API (`127.0.0.1:3000`) và Web (`127.0.0.1:5173`) |
| `npm run db:migrate` | Chạy Prisma migration trên `jobs_dev` |

### Lỗi thường gặp
- **`HTTP 502` trên trình duyệt:** Vite chạy nhưng chưa gọi được API (`:3000`). Đảm bảo chạy `npm run dev` tại thư mục gốc và kiểm tra log `[api]`.
- **`HTTP 503` hoặc test `health.test.ts` fail:** API chạy nhưng chưa kết nối được PostgreSQL. Chạy `docker compose start postgres` và đợi `healthy`.
- **Lỗi `permission denied` khi kết nối DB chéo:** đúng thiết kế — `web_dev` chỉ vào `jobs_dev`, `web_test` chỉ vào `jobs_test`.

## Bắt đầu từ đâu?

| Đường dẫn | Nội dung |
|---|---|
| [apps](apps/README.md) | Cách Web và API phối hợp khi người dùng đổi bộ lọc. |
| [apps/web](apps/web/README.md) | Đăng ký theo lời mời, đăng nhập, dashboard và các trạng thái giao diện. |
| [apps/api](apps/api/README.md) | Xác thực, công bố đợt, lọc và xếp hạng. |
| [data](data/README.md) | Nơi đặt Parquet cục bộ và cách kiểm tra tệp mẫu. |
| [docs](docs/README.md) | Mục lục đặc tả và các quyết định cần ghi lại. |
| [tests](tests/README.md) | Vị trí đặt bài kiểm thử và kết quả dự kiến. |

## Phạm vi kỹ thuật

Một kho Git quản lý hai ứng dụng bằng npm Workspaces. Web dùng React và Vite. API dự kiến dùng NestJS, TypeScript và Prisma để truy cập PostgreSQL. Backend tổ chức theo Modular Monolith, áp dụng Clean Architecture bên trong từng module khi cần tách quy tắc nghiệp vụ khỏi HTTP và cơ sở dữ liệu.

Người vận hành nạp một tệp Parquet đã chuẩn hóa. Sau khi đăng nhập, người dùng xem số liệu từ API. Dự án thu thập và xử lý dữ liệu cùng dự án RAG phát triển độc lập.

## Mốc kiểm chứng đầu tiên

Đợt mẫu ngày 23/08/2026 có 543 tin, gồm 360 tin TopCV và 183 tin ITviec. Sau khi nạp, đối chiếu ba số này trước khi kiểm tra bộ lọc. Chỉ sử dụng chúng cho đợt mẫu.


## Naming Convention

Các thành phần trong mã nguồn Backend sử dụng tên tiếng Anh
và tuân thủ những quy ước sau.

| Thành phần | Quy ước | Ví dụ |
|---|---|---|
| Folder | kebab-case | recruitment-analytics |
| File | kebab-case | create-app.ts |
| NestJS File | name.role.ts | health.controller.ts |
| Variable | camelCase | totalJobs |
| Function | camelCase | getRoleRankings() |
| Class | PascalCase | HealthController |
| Interface | PascalCase | RankingReader |
| Type | PascalCase | JobSource |
| Boolean | is/has/can/should | isAuthenticated |
| Shared Constant | UPPER_SNAKE_CASE | MAX_LOGIN_ATTEMPTS |
| Environment Variable | UPPER_SNAKE_CASE | DATABASE_URL |
| API Endpoint | kebab-case | /api/v1/role-rankings |
| JSON Property | camelCase | totalJobs |
| Database Table | snake_case | job_postings |
| Database Column | snake_case | minimum_salary |
| Test File | name.test.ts | health.test.ts |

### Nguyên tắc chung

- Sử dụng tên thể hiện rõ trách nhiệm và ý nghĩa nghiệp vụ.
- Ưu tiên động từ khi đặt tên hàm thực hiện hành động.
- Sử dụng thuật ngữ nhất quán giữa các module.
- Hạn chế viết tắt gây khó hiểu.
- Chỉ tạo file và thư mục khi có nhu cầu triển khai thực tế.