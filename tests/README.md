# Kiểm thử Web V1

[Trang chính](../README.md) · [Giao diện](../apps/web/README.md) · [API](../apps/api/README.md) · [Dữ liệu](../data/README.md)

Đây là kế hoạch kiểm thử. Các số dưới đây là kết quả mong đợi cho đợt 23/08/2026. Khi triển khai, lấy kết quả thực tế từ hệ thống để so sánh.

## Lần kiểm tra đầu tiên trên trình duyệt

Đăng nhập với tài khoản nội bộ hợp lệ sau khi nạp đợt mẫu. Thực hiện lần lượt các thao tác trong bảng. Mỗi hàng kế thừa bộ lọc của hàng trước.

| Thao tác | TopCV sau lọc | ITviec sau lọc | Tổng sau lọc | Vị trí đứng đầu |
|---|---:|---:|---:|---|
| Mở dashboard | 360 | 183 | 543 | Business Analyst · 171 |
| Nhấn Lọc mẫu | 64 | 10 | 74 | Business Analyst · 39 |
| Chọn thêm ITviec | 0 | 10 | 10 | AI Engineer · 6 |
| Nhấn Đặt lại | 360 | 183 | 543 | Business Analyst · 171 |
| Chọn riêng ITviec từ mặc định | 0 | 183 | 183 | AI Engineer · 53 |

Ba thẻ tổng quan vẫn hiện **543 / 360 / 183** trong cả năm bước. Nếu bước thứ ba cho 183 tin, kiểm tra xem thao tác đổi nguồn có làm mất các điều kiện đã chọn hay không.

## Đặt bài kiểm thử ở đâu?

| Mức kiểm thử | Vị trí dự kiến | Ca thử đầu tiên |
|---|---|---|
| Đơn vị | Cạnh quy tắc nghiệp vụ trong API | Lương 15–20 khớp 20–30, lương 15–19 thì không. |
| Thành phần | Cạnh thành phần React | Chọn Thỏa thuận sẽ xóa và khóa hai ô số lương. |
| Tích hợp | `apps/api/test/` | Hai API đọc từ chối phiên thiếu. Một tin nhiều kỹ năng vẫn chỉ được đếm một lần. |
| Xuyên suốt | `tests/e2e/` | Chạy hành trình trong bảng, đăng xuất và kiểm tra không thể mở lại dữ liệu bằng nút Quay lại. |

Dùng cơ sở dữ liệu thử riêng. Đặt dữ liệu giả dùng chung trong `tests/fixtures/`. Tạo thêm ca nạp tệp trùng mã trong cùng nguồn và kiểm tra đợt cũ vẫn truy vấn được.
