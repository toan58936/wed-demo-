# Hai ứng dụng của Web V1

[Trang chính](../README.md) · [Giao diện](web/README.md) · [API](api/README.md)

Một kho mã quản lý hai ứng dụng. Mỗi ứng dụng sẽ có `package.json` riêng. npm Workspaces dùng chung `package-lock.json` ở thư mục gốc.

| Khi cần thay đổi | Nơi thực hiện |
|---|---|
| Bố cục, biểu mẫu, nhãn bộ lọc, biểu đồ | [apps/web](web/README.md) |
| Phiên đăng nhập, quy tắc lọc, cách đếm và truy vấn | [apps/api](api/README.md) |
| Cấp lời mời, nạp và công bố đợt dữ liệu | Công cụ dòng lệnh trong `apps/api/src/cli/` |
| Kiểm tra cả hành trình trên trình duyệt | [tests](../tests/README.md) |

## Ví dụ xuyên suốt · Chọn ITviec

1. Web mở dashboard và giữ mã đợt `batchRef` do API trả về.
2. Khi người dùng chọn ITviec, Web gửi mã đợt, `source=itviec` cùng những điều kiện đang áp dụng.
3. API kiểm tra phiên và bộ lọc, truy vấn PostgreSQL rồi trả bảng xếp hạng dạng JSON.
4. Web cập nhật bảng nếu phản hồi còn ứng với lựa chọn mới nhất. Ba thẻ tổng quan vẫn mô tả toàn đợt.

Nếu giao diện hiển thị sai số, xem yêu cầu và phản hồi HTTP trước. Bộ lọc gửi sai thuộc phần Web. Phản hồi sai với đầu vào đúng cần được kiểm tra ở API và dữ liệu.
