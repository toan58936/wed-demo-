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
