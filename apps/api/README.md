# API · Xác thực và thống kê tuyển dụng

[Ứng dụng](../README.md) · [Dữ liệu đầu vào](../../data/README.md) · [Kiểm thử](../../tests/README.md)

V1 dùng một backend NestJS viết bằng TypeScript. Hai module chạy trong cùng ứng dụng và có trách nhiệm riêng.

| Module dự kiến | Nghiệp vụ |
|---|---|
| `src/modules/identity/` | Cấp và xác minh lời mời, đăng ký, đăng nhập, kiểm tra và thu hồi phiên. |
| `src/modules/recruitment-analytics/` | Công bố đợt, trả tổng quan, danh mục bộ lọc và xếp hạng. |

## Phân lớp qua một ví dụ

Trong `recruitment-analytics`, tin công khai lương 15–20 triệu phải khớp bộ lọc 20–30 triệu vì hai khoảng cùng chứa 20.

| Lớp | Phần việc |
|---|---|
| Domain | Kiểm tra hai khoảng có giao nhau, tính cả điểm chạm. Có thể thử bằng dữ liệu nhỏ, độc lập với NestJS và PostgreSQL. |
| Application | Ca sử dụng `GetRoleRankings` nhận mã đợt và bộ lọc, gọi giao diện đọc dữ liệu `RankingReader`. |
| Infrastructure | Triển khai `RankingReader` với PostgreSQL. Kiểm tra truy vấn cho cùng kết quả với quy tắc miền. |
| Presentation | Controller đọc tham số HTTP và trả JSON. Guard yêu cầu phiên hợp lệ trước khi cho phép đọc. |

Chỉ tạo thư mục và tệp khi có mã thực tế. Đặt schema và migration trong `prisma/`. Lệnh mời và nạp dữ liệu trong `src/cli/` gọi lại các ca sử dụng của module tương ứng.

## Hai API đọc cần kiểm thử trước

| Yêu cầu dự kiến | Kết quả mong đợi |
|---|---|
| `GET /api/v1/dashboard` | Trả thông tin đợt, tổng quan, danh mục và bảng xếp hạng ban đầu. |
| `GET /api/v1/role-rankings?batchRef=b1&source=itviec` | Chỉ tính các tin ITviec của đợt được chỉ định. Thay `b1` bằng mã API trả về. |

Thiếu phiên hợp lệ, cả hai API trả `401`. Bộ lọc hợp lệ nhưng không có tin phù hợp trả `200` và danh sách rỗng. Trong một đợt, mỗi cặp `(source, job_id)` chỉ đóng góp một lượt dù tin có nhiều địa điểm hay kỹ năng.
