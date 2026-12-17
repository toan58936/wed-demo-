# Web · Dashboard tuyển dụng

[Ứng dụng](../README.md) · [API](../api/README.md) · [Ca kiểm thử](../../tests/README.md)

React, Vite và React Router phục vụ ba màn hình. HR và Data Analyst có cùng quyền đọc trong V1.

| Màn hình | Người dùng thực hiện | Kết quả mong đợi |
|---|---|---|
| Đăng ký nội bộ | Mở lời mời còn hiệu lực và tạo mật khẩu. | Thấy đúng email được mời. Tạo tài khoản thành công thì chuyển sang đăng nhập. |
| Đăng nhập | Nhập email và mật khẩu. | Mở dashboard sau khi API xác nhận phiên. |
| Dashboard | Xem toàn đợt, lọc tin, so sánh vị trí và đăng xuất. | Bảng xếp hạng phản ánh bộ lọc hiện tại. Đăng xuất xong thì trở về màn hình đăng nhập. |

## Bộ lọc và kết quả

Tám nhóm lọc gồm nguồn, vị trí, địa điểm, cấp bậc, hình thức làm việc, kỹ năng, trạng thái lương và khoảng lương. Có thể chọn nhiều vị trí. Khi đổi nguồn, giữ nguyên các điều kiện khác.

- Ba thẻ tổng quan luôn mô tả toàn đợt. Số tin phù hợp và các hàng xếp hạng thay đổi theo bộ lọc.
- **Lọc mẫu** chọn Business Analyst, AI Engineer, Data Analyst tại Hà Nội, công khai lương 20–30 triệu và tất cả nguồn.
- **Đặt lại** xóa điều kiện và lỗi nhập liệu, giữ nguyên đợt đang xem.
- Nếu người dùng chọn TopCV rồi chuyển ngay sang ITviec, bỏ qua phản hồi TopCV đến muộn.
- Chỉ hiển thị “0 tin phù hợp” khi truy vấn thành công và kết quả rỗng. Hiển thị thông báo riêng khi chưa có đợt, tải thất bại hoặc phiên hết hạn.

## Khi viết giao diện

Đặt định tuyến trong `src/app/`, ghép màn hình trong `src/pages/` và nhóm tính năng trong `src/features/`. Dùng `src/shared/` cho HTTP client và điều khiển tái sử dụng. Lấy số liệu từ API. Tệp Parquet và thông tin kết nối PostgreSQL nằm ngoài ứng dụng trình duyệt.
