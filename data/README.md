# Dữ liệu đầu vào cục bộ

[Trang chính](../README.md) · [Lệnh nạp của API](../apps/api/README.md) · [Số liệu đối chiếu](../tests/README.md)

Dự án thu thập và xử lý dữ liệu cung cấp Parquet đã chuẩn hóa. Người vận hành đặt tệp tại `data/jobs_2026-08-23.parquet` khi chuẩn bị nạp đợt mẫu. Web đọc kết quả qua API sau khi dữ liệu đã được công bố trong PostgreSQL.

## Kiểm tra trước khi nạp

Chạy từ thư mục gốc trên PowerShell. Lệnh đầu kiểm tra quy tắc Git kể cả khi chưa có tệp. Lệnh thứ hai cần tệp thực tế.

```powershell
git check-ignore -v -- data/jobs_2026-08-23.parquet
Get-FileHash -Algorithm SHA256 -LiteralPath .\data\jobs_2026-08-23.parquet
```

SHA-256 của riêng mẫu ngày 23/08/2026 là `2ba49e6ed213161a5d96fa15e976b11c828bb7c8d1311844356b073f7ac7911c`. Khi so sánh mã này, có thể bỏ qua khác biệt chữ hoa và chữ thường.

## Hợp đồng đầu vào dự kiến

| Nhóm | Các cột bắt buộc |
|---|---|
| Đợt và định danh tin | `batch_date`, `source`, `job_id` |
| Vị trí và điều kiện | `job_role`, `locations`, `job_skills`, `seniority_level`, `work_mode` |
| Lương | `salary_status`, `salary_min`, `salary_max`, `salary_currency` |

- Mỗi tệp có một ngày đợt. Trong cùng nguồn, mỗi mã tin chỉ xuất hiện một lần. V1 nhận `topcv` và `itviec`.
- Đơn vị lương là triệu đồng. Tin công khai có hai cận hợp lệ. Tin thỏa thuận có cả hai cận bằng `null`.
- Nếu kiểm tra thất bại, từ chối cả đợt và giữ nguyên đợt đã công bố trước đó.

Trong thư mục này chỉ đưa `README.md` vào Git. Dữ liệu giả dùng chung cho kiểm thử sẽ đặt tại `tests/fixtures/`. HTML gốc, JSONL và chỉ mục RAG do các dự án riêng quản lý.
