# Web Job Data · Dashboard tuyển dụng Data/IT

Ứng dụng nội bộ giúp HR và Data Analyst trả lời hai câu hỏi. Vị trí nào có nhiều tin tuyển dụng nhất trong một đợt? Thứ hạng thay đổi ra sao khi chọn một nguồn, địa điểm hay khoảng lương?

**Trạng thái V1** — Kho mã đang ở bước khởi tạo. Các màn hình, API và bài kiểm thử dưới đây là mục tiêu triển khai.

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

Khi từng phần chạy được, bổ sung phiên bản công cụ, cách chuẩn bị cơ sở dữ liệu, lệnh khởi động và lệnh kiểm thử đã chạy thành công trên một bản sao mới của kho mã.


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
| Test File | name.test.mjs | health.test.mjs |

### Nguyên tắc chung

- Sử dụng tên thể hiện rõ trách nhiệm và ý nghĩa nghiệp vụ.
- Ưu tiên động từ khi đặt tên hàm thực hiện hành động.
- Sử dụng thuật ngữ nhất quán giữa các module.
- Hạn chế viết tắt gây khó hiểu.
- Chỉ tạo file và thư mục khi có nhu cầu triển khai thực tế.