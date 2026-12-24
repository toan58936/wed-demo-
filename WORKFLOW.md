# Quy trình Xây dựng Hệ thống Phần mềm từ Con số 0

Tài liệu này định nghĩa vòng đời chuẩn để thiết kế, xây dựng và vận hành một hệ thống phần mềm từ con số 0. Quy trình này **độc lập với công nghệ** và được cấu trúc chặt chẽ theo mô hình **Đầu vào $\to$ Thực thi $\to$ Đầu ra $\to$ Cổng kiểm duyệt** để cả con người và hệ thống tự động đều có thể phối hợp triển khai nhất quán theo từng bước.

---

## Nguyên tắc vận hành quy trình

1. **Làm việc theo trạng thái (State-driven):** Không chuyển sang giai đoạn tiếp theo khi chưa hoàn thành các *Đầu ra bắt buộc* và vượt qua *Cổng kiểm duyệt* của giai đoạn hiện tại.
2. **Tách biệt Quyết định và Thực thi:** Các quyết định khó đảo ngược (phạm vi, mô hình dữ liệu, ranh giới hệ thống, chấp nhận rủi ro) phải được chốt rõ bằng văn bản trước khi triển khai mã nguồn.
3. **Vòng lặp có kiểm soát:** Cổng kiểm duyệt không biến quy trình thành thác nước. Nếu phát hiện giả định sai ở giai đoạn sau, quy trình cho phép quay lui về giai đoạn tương ứng để cập nhật tài liệu trước khi làm tiếp.
4. **Giảm rủi ro lớn nhất trước:** Ưu tiên kiểm chứng các giả định kỹ thuật hoặc nghiệp vụ có độ bất định cao nhất ngay từ đầu.

---

## Tổng quan Vòng đời (7 Giai đoạn)

```mermaid
flowchart LR
  P0[0. Khám phá] --> P1[1. Yêu cầu & Phạm vi]
  P1 --> P2[2. Kiến trúc & Rủi ro]
  P2 --> P3[3. Bộ khung xuyên suốt]
  P3 --> P4[4. Lặp theo Lát cắt dọc]
  P4 --> P5[5. Sẵn sàng phát hành]
  P5 --> P6[6. Vận hành & Tiến hóa]
  P4 -. phát hiện mới .-> P1
  P6 -. nhu cầu mới / gỡ bỏ .-> P0
```

---

## Giai đoạn 0. Khám phá & Định hình Vấn đề

**Mục tiêu:** Xác nhận bài toán có thực sự cần giải quyết bằng phần mềm hay không và định nghĩa rõ tiêu chuẩn thành công.

**Đầu vào:** Ý tưởng ban đầu, bối cảnh nghiệp vụ hoặc nhu cầu từ người dùng.

**Các bước thực hiện:**
1. Mô tả vấn đề cốt lõi: ai đang gặp khó khăn, trong tình huống nào, cách xử lý hiện tại và tổn thất đo lường được.
2. Đánh giá các phương án thay thế không cần xây dựng phần mềm mới (thay đổi quy trình, dùng công cụ có sẵn).
3. Liệt kê các ràng buộc cứng: thời gian, ngân sách, nhân lực, pháp lý và quy định bảo vệ dữ liệu.
4. Xác định **Chỉ số thành công** (đo lường được sau khi ra mắt) và **Tiêu chí dừng** (điều kiện để hủy bỏ hoặc chuyển hướng dự án).

**Đầu ra bắt buộc:** Bản tóm tắt vấn đề (*Problem Brief*).

**Cổng kiểm duyệt (Gate 0):**
- [ ] Đã chứng minh được tổn thất thực tế nếu không giải quyết vấn đề.
- [ ] Đã chốt được chỉ số thành công định lượng và tiêu chí dừng.

---

## Giai đoạn 1. Phân tích Yêu cầu & Phạm vi

**Mục tiêu:** Đồng nhất hoàn toàn cách hiểu về chức năng, giới hạn hệ thống và ngôn ngữ nghiệp vụ trước khi thiết kế.

**Đầu vào:** Bản tóm tắt vấn đề (Giai đoạn 0).

**Các bước thực hiện:**
1. Xác định toàn bộ tác nhân (người dùng, quản trị viên, hệ thống bên ngoài) và ma trận phân quyền của từng bên.
2. Lập bản đồ hành trình người dùng và cắt gọn phạm vi cho phiên bản đầu tiên (MVP).
3. Định nghĩa rõ **Ngoài phạm vi (Non-Goals)** — danh sách các tính năng cố tình không thực hiện trong phiên bản này.
4. Viết tiêu chí nghiệm thu cho từng yêu cầu theo cấu trúc *Cho trước (Given) $\dots$ Khi (When) $\dots$ Thì (Then) $\dots$*, bao gồm cả luồng chính, luồng biên và luồng lỗi.
5. Định lượng **Yêu cầu phi chức năng (NFRs)**: độ trễ mục tiêu, lưu lượng dự kiến, độ sẵn sàng, lượng dữ liệu chấp nhận mất tối đa (RPO) và thời gian phục hồi tối đa (RTO).
6. Xây dựng **Bảng thuật ngữ nghiệp vụ (Ubiquitous Language)** để sử dụng thống nhất trong tài liệu, dữ liệu và mã nguồn.
7. Phân loại độ ưu tiên yêu cầu (Bắt buộc / Nên có / Có thể có / Không làm) và ước lượng nỗ lực theo khoảng kèm các giả định.

**Đầu ra bắt buộc:** Tài liệu Yêu cầu & Tiêu chí nghiệm thu, Bảng NFRs, Bảng thuật ngữ nghiệp vụ.

**Cổng kiểm duyệt (Gate 1):**
- [ ] Mọi yêu cầu bắt buộc đều có tiêu chí nghiệm thu kiểm chứng được.
- [ ] Đã chốt danh sách Ngoài phạm vi (Non-Goals) và các ngưỡng NFRs bằng con số.

---

## Giai đoạn 2. Kiến trúc, Dữ liệu & Quản trị Rủi ro

**Mục tiêu:** Chốt các quyết định khó đảo ngược và triệt tiêu các rủi ro kỹ thuật lớn nhất trước khi viết mã hàng loạt.

**Đầu vào:** Tài liệu Yêu cầu, NFRs và Bảng thuật ngữ (Giai đoạn 1).

**Các bước thực hiện:**
1. **Mô hình hóa ranh giới hệ thống:** Xác định các thành phần chính (giao diện người dùng, dịch vụ xử lý, tác vụ nền, kho dữ liệu, dịch vụ bên ngoài) và giao thức kết nối giữa chúng.
2. **Thiết kế mô hình dữ liệu:** Xác định thực thể, mối quan hệ, các ràng buộc toàn vẹn bắt buộc tại tầng lưu trữ và ranh giới giao dịch (Transaction).
3. **Định nghĩa hợp đồng giao tiếp (Contract-First):** Mô tả cấu trúc đầu vào, đầu ra, định dạng lỗi thống nhất, phân trang và chiến lược quản lý phiên bản (Versioning) cho các giao diện lập trình.
4. **Thiết kế tính tương thích ngược:** Quy định nguyên tắc thay đổi dữ liệu và giao tiếp sao cho phiên bản cũ và phiên bản mới có thể vận hành song song mà không gây gián đoạn.
5. **Mô hình hóa mối đe dọa (Threat Modeling):** Xác định các ranh giới tin cậy và phân tích nguy cơ bảo mật (giả mạo, can thiệp dữ liệu, lộ lọt thông tin, leo thang đặc quyền, từ chối dịch vụ).
6. **Lập sổ rủi ro & Thử nghiệm ngắn (Spike):** Xác định rủi ro kỹ thuật lớn nhất, thực hiện thử nghiệm giới hạn thời gian để kiểm chứng tính khả thi, sau đó loại bỏ mã thử nghiệm.
7. **Ghi nhận quyết định kiến trúc:** Tổng hợp thiết kế vào Tài liệu thiết kế (*Design Doc*) và ghi lại các quyết định đánh đổi quan trọng vào Hồ sơ quyết định kiến trúc (*ADR*).

**Đầu ra bắt buộc:** Sơ đồ kiến trúc, Mô hình dữ liệu, Hợp đồng giao tiếp, Tài liệu thiết kế (*Design Doc*), các bản ghi *ADR* và Sổ rủi ro.

**Cổng kiểm duyệt (Gate 2):**
- [ ] Rủi ro kỹ thuật lớn nhất đã được kiểm chứng thực tế.
- [ ] Mô hình dữ liệu, hợp đồng giao tiếp và các quyết định khó đảo ngược đã được rà soát và phê duyệt.

---

## Giai đoạn 3. Dựng Bộ khung Xuyên suốt (Walking Skeleton)

**Mục tiêu:** Xây dựng phiên bản tối thiểu nhưng chạy thông suốt từ đầu đến cuối và triển khai tự động được lên môi trường thử nghiệm để loại bỏ sớm rủi ro hạ tầng.

**Đầu vào:** Tài liệu thiết kế và Mô hình dữ liệu (Giai đoạn 2).

**Các bước thực hiện:**
1. Thiết lập hệ thống quản lý phiên bản mã nguồn, tài liệu hướng dẫn khởi chạy và quy ước cộng tác (nhánh ngắn hạn, quy chuẩn ghi nhận thay đổi).
2. Thiết lập môi trường phát triển cô lập và cơ chế khóa phiên bản thư viện để đảm bảo khả năng tái lập chính xác trên mọi máy.
3. Tổ chức cấu trúc thư mục mã nguồn theo module nghiệp vụ.
4. Tách biệt cấu hình khỏi mã nguồn, cung cấp tệp cấu hình mẫu an toàn và cơ chế tự kiểm tra cấu hình ngay lúc khởi động (dừng ngay nếu thiếu hoặc sai kiểu).
5. Thiết lập quy trình kiểm tra chất lượng tự động (định dạng mã, phân tích tĩnh, kiểm tra kiểu, quét lộ thông tin nhạy cảm, chạy kiểm thử tự động) kích hoạt trên mọi thay đổi mã nguồn.
6. Khởi tạo cơ chế quản lý thay đổi lược đồ dữ liệu có phiên bản (Migration) đầu tiên.
7. Tích hợp sẵn cơ chế ghi nhật ký có cấu trúc, mã truy vết yêu cầu xuyên suốt, điểm kiểm tra sức khỏe dịch vụ và cơ chế bật/tắt tính năng từ xa.
8. Dựng một luồng mỏng nhất đi từ giao diện $\to$ tầng xử lý $\to$ kho dữ liệu thật, sau đó thiết lập kịch bản triển khai tự động và kịch bản quay lui (Rollback) lên môi trường thử nghiệm.

**Đầu ra bắt buộc:** Kho mã nguồn chuẩn hóa, Quy trình tích hợp/triển khai tự động, Bản chạy tối thiểu trên môi trường thử nghiệm.

**Cổng kiểm duyệt (Gate 3):**
- [ ] Có thể khởi chạy toàn bộ hệ thống trên một môi trường sạch chỉ bằng hướng dẫn có sẵn.
- [ ] Một thay đổi mã nguồn tự động vượt qua kiểm tra chất lượng và triển khai thành công lên môi trường thử nghiệm.

---

## Giai đoạn 4. Phát triển Lặp theo Lát cắt dọc (Vertical Slicing)

**Mục tiêu:** Triển khai từng hành trình nghiệp vụ hoàn chỉnh (ưu tiên giá trị cao và rủi ro cao trước), luôn giữ hệ thống ở trạng thái sẵn sàng phát hành.

**Đầu vào:** Bộ khung xuyên suốt (Giai đoạn 3) và danh sách yêu cầu ưu tiên (Giai đoạn 1).

**Vòng lặp chuẩn cho mỗi lát cắt:**
```text
Chọn 1 yêu cầu → Chốt chi tiết tiêu chí & hợp đồng → Tạo Migration & Test quy tắc lõi
→ Triển khai Backend & Giao diện song song → Tích hợp → Rà soát mã → Gộp nhánh → Triển khai thử nghiệm
```

**Quy tắc thực thi bắt buộc:**
- **Phát triển an toàn:** Các thay đổi được chia nhỏ, gộp thường xuyên vào nhánh chính; phần chưa hoàn thiện được ẩn sau cơ chế bật/tắt tính năng.
- **Chiến lược kiểm thử phân tầng:** Dùng phân tích tĩnh bắt lỗi cú pháp/kiểu; dùng kiểm thử đơn vị cho quy tắc nghiệp vụ phức tạp; tập trung kiểm thử tích hợp cho giao tiếp dữ liệu/API; dùng kiểm thử đầu cuối cho các hành trình sống còn.
- **Bảo mật & Chịu lỗi:** Mọi kiểm tra phân quyền phải thực thi tại máy chủ trên từng tài nguyên. Các thao tác tạo/cập nhật quan trọng phải có cơ chế chống trùng lặp (Idempotency) và giới hạn thời gian chờ (Timeout).
- **Trạng thái giao diện:** Mọi màn hình phải xử lý đầy đủ các trạng thái: đang tải, dữ liệu rỗng, lỗi kết nối, không có quyền và thành công.
- **Kỷ luật lỗi & Nợ kỹ thuật:** Khi có lỗi, viết kiểm thử tái hiện lỗi trước rồi mới sửa. Mọi khoản nợ kỹ thuật phải được ghi nhận rõ lý do và kế hoạch xử lý.

**Định nghĩa "Hoàn thành" cho mỗi lát cắt (Definition of Done):**
- [ ] Đáp ứng đủ tiêu chí nghiệm thu, có kiểm thử tự động cho cả luồng thành công và luồng lỗi.
- [ ] Vượt qua rà soát mã nguồn và toàn bộ quy trình kiểm tra tự động.
- [ ] Bản nâng cấp dữ liệu chạy thành công từ trạng thái trống và từ phiên bản liền trước.
- [ ] Nhật ký hệ thống đủ để điều tra nhưng không làm lộ dữ liệu nhạy cảm.
- [ ] Đã xác minh hoạt động trên môi trường thử nghiệm.

**Cổng kiểm duyệt (Gate 4):**
- [ ] Toàn bộ các lát cắt thuộc phạm vi phiên bản đầu tiên đã đạt Định nghĩa "Hoàn thành".

---

## Giai đoạn 5. Gia cố & Sẵn sàng Phát hành

**Mục tiêu:** Kiểm chứng hệ thống dưới điều kiện tải thực tế, bảo mật, sự cố hạ tầng và đảm bảo khả năng phát hành/quay lui an toàn.

**Đầu vào:** Hệ thống hoàn thiện các lát cắt (Giai đoạn 4) và bảng NFRs (Giai đoạn 1).

**Các bước thực hiện:**
1. **Đối chiếu truy vết:** Xác nhận 100% yêu cầu bắt buộc đều có bằng chứng kiểm thử tương ứng.
2. **Kiểm thử hiệu năng & chịu tải:** Giả lập tải theo đúng ngưỡng NFRs ở Giai đoạn 1 để phát hiện và xử lý các điểm nghẽn tài nguyên hoặc truy vấn dữ liệu.
3. **Rà soát bảo mật tổng thể:** Kiểm tra toàn diện các lỗ hổng phổ biến, cấu hình phân quyền, bảo mật chuỗi cung ứng thư viện và khả năng tiếp cận người dùng.
4. **Diễn tập phục hồi dữ liệu:** Thực hiện sao lưu và khôi phục dữ liệu thật trên môi trường cách ly, đo thời gian thực tế đối chiếu với RTO/RPO.
5. **Chuẩn bị vận hành:** Hoàn thiện sổ tay xử lý sự cố (*Runbook*), phân công trách nhiệm trực và chốt ngưỡng kích hoạt quay lui.
6. **Phát hành có kiểm soát:** Đóng gói bản phát hành bất biến, thực hiện nâng cấp dữ liệu tương thích ngược và phát hành từng phần (tăng dần tỷ lệ người dùng) kèm theo dõi sát các chỉ số sức khỏe.

**Đầu ra bắt buộc:** Báo cáo kiểm thử hiệu năng & bảo mật, Biên bản diễn tập khôi phục, Sổ tay xử lý sự cố (*Runbook*), Phiên bản chạy trên môi trường thật.

**Cổng kiểm duyệt (Gate 5):**
- [ ] Đã diễn tập khôi phục dữ liệu thành công trên môi trường cách ly.
- [ ] Có quy trình quay lui rõ ràng và đã xác định chính xác ai sẽ nhận cảnh báo và làm gì đầu tiên khi xảy ra sự cố.

---

## Giai đoạn 6. Vận hành, Đo lường & Tiến hóa

**Mục tiêu:** Duy trì độ tin cậy dài hạn, học hỏi từ sự cố và tối ưu hóa sản phẩm dựa trên dữ liệu thực tế.

**Đầu vào:** Hệ thống đang vận hành (Giai đoạn 5) và Chỉ số thành công (Giai đoạn 0).

**Các bước thực hiện:**
1. **Giám sát 4 tín hiệu cốt lõi:** Theo dõi liên tục Độ trễ, Lưu lượng, Tỷ lệ lỗi và Mức độ bão hòa tài nguyên.
2. **Quản trị mục tiêu mức dịch vụ (SLO):** Chỉ thiết lập cảnh báo cho các bất thường ảnh hưởng đến trải nghiệm người dùng và đòi hỏi hành động xử lý ngay.
3. **Ứng phó sự cố & Rút kinh nghiệm:** Khi có sự cố, ưu tiên khôi phục dịch vụ trước rồi mới tìm nguyên nhân gốc. Lập báo cáo phân tích sự cố không đổ lỗi (*Blameless Postmortem*) kèm hành động phòng ngừa triệt để.
4. **Bảo trì định kỳ:** Cập nhật bản vá bảo mật, rà soát phân quyền, tối ưu chi phí hạ tầng, diễn tập khôi phục định kỳ và dọn dẹp các mã nguồn/cờ tính năng cũ.
5. **Đánh giá giá trị & Tiến hóa:** Đo lường lại Chỉ số thành công đã đặt ở Giai đoạn 0. Đưa các nhu cầu mở rộng quay lại Giai đoạn 0 và chủ động gỡ bỏ các tính năng không tạo ra giá trị.

**Đầu ra bắt buộc:** Bảng điều khiển giám sát, Báo cáo sự cố (*Postmortem*), Kế hoạch bảo trì định kỳ.

---

## Ma trận Việc xuyên suốt (Cross-cutting Concerns)

Các hoạt động sau không đứng riêng thành một giai đoạn mà chạy song song xuyên suốt vòng đời:

| Trụ cột | Giai đoạn 0–2 (Chuẩn bị) | Giai đoạn 3–4 (Xây dựng) | Giai đoạn 5–6 (Phát hành & Vận hành) |
| --- | --- | --- | --- |
| **Bảo mật** | Mô hình hóa mối đe dọa | Phân quyền máy chủ, quét mã tĩnh | Kiểm toán bảo mật, vá lỗi định kỳ |
| **Kiểm thử** | Tiêu chí nghiệm thu, NFRs | Kiểm thử tự động theo lát cắt | Kiểm thử tải, kiểm thử hồi quy |
| **Tài liệu** | Problem Brief, Design Doc, ADR | Hướng dẫn chạy, Hợp đồng giao tiếp | Runbook, Báo cáo Postmortem |
| **Quan sát** | Chọn chỉ số thành công & SLO | Nhật ký có cấu trúc, mã truy vết | Giám sát 4 tín hiệu, cảnh báo |
| **Dữ liệu** | Mô hình dữ liệu, ràng buộc | Quản lý phiên bản lược đồ | Diễn tập sao lưu và khôi phục |

---

## Ma trận Co giãn theo Quy mô

Quy trình giữ nguyên 7 giai đoạn nhưng điều chỉnh độ dày của đầu ra theo quy mô thực tế:

| Hạng mục | Quy mô nhỏ / Thử nghiệm | Quy mô vừa / Có người dùng thật | Quy mô lớn / Hệ thống trọng yếu |
| --- | --- | --- | --- |
| **Yêu cầu** | Problem Brief 1 trang | Danh sách yêu cầu có tiêu chí & Non-Goals | Đặc tả chi tiết, ma trận truy vết đầy đủ |
| **Thiết kế** | Mô hình dữ liệu + vài ADR ngắn | Sơ đồ hệ thống + Design Doc rút gọn | Design Doc đầy đủ, rà soát đa chiều |
| **Kiểm thử** | Kiểm thử quy tắc nghiệp vụ lõi | Thêm kiểm thử tích hợp & E2E cốt lõi | Thêm kiểm thử tải & kiểm toán bảo mật |
| **Triển khai** | Kịch bản triển khai đơn giản | Tự động hóa CI/CD + môi trường thử | Phát hành từng phần + quay lui tự động |
| **Vận hành** | Nhật ký lỗi cơ bản | Cảnh báo lỗi + sao lưu tự động | SLO/SLI + trực sự cố + Runbook chuẩn |

---

## Phụ lục: 4 Biểu mẫu Đầu ra Cốt lõi

### 1. Bản tóm tắt vấn đề (Problem Brief — Giai đoạn 0)
```text
- Vấn đề: [Đối tượng] gặp [khó khăn] trong [tình huống], gây [tổn thất đo được].
- Phương án không dùng phần mềm: [Cách làm hiện tại và lý do chưa đáp ứng].
- Chỉ số thành công: [Mục tiêu định lượng cần đạt sau thời gian vận hành].
- Tiêu chí dừng: [Điều kiện cho thấy nên dừng hoặc đổi hướng].
- Ràng buộc cứng: [Thời gian, chi phí, nhân lực, pháp lý].
```

### 2. Tài liệu thiết kế (Design Doc — Giai đoạn 2)
```text
1. Bối cảnh & Bài toán
2. Mục tiêu (Goals) & Ngoài phạm vi (Non-Goals)
3. Kiến trúc đề xuất & Luồng dữ liệu chính
4. Mô hình dữ liệu & Hợp đồng giao tiếp
5. Các phương án thay thế đã cân nhắc & Lý do loại bỏ
6. Phân tích Rủi ro, Bảo mật, Chi phí & Vận hành
7. Các câu hỏi còn mở cần giải quyết
```

### 3. Hồ sơ quyết định kiến trúc (ADR — Giai đoạn 2)
```text
- Mã & Tiêu đề: [ADR-XXX: Tên quyết định]
- Trạng thái: [Đề xuất / Đã chấp nhận / Đã thay thế]
- Bối cảnh: [Vấn đề hoặc ràng buộc dẫn đến quyết định]
- Các phương án: [Liệt kê các lựa chọn đã xem xét]
- Quyết định: [Lựa chọn cuối cùng và lý do cốt lõi]
- Đánh đổi: [Lợi ích đạt được và chi phí/ràng buộc phải chấp nhận]
- Điều kiện xem xét lại: [Khi nào cần đánh giá lại quyết định này]
```

### 4. Danh mục Kiểm tra Sẵn sàng Phát hành (Release Checklist — Giai đoạn 5)
```text
- [ ] Mọi yêu cầu bắt buộc đều có bằng chứng kiểm thử đạt chuẩn.
- [ ] Thay đổi cấu trúc dữ liệu đảm bảo tương thích ngược với phiên bản đang chạy.
- [ ] Đã diễn tập khôi phục dữ liệu sao lưu thành công trên môi trường cách ly.
- [ ] Các kết nối ra ngoài đều có giới hạn thời gian chờ và cơ chế chống ghi trùng.
- [ ] Hệ thống giám sát 4 tín hiệu cốt lõi và cảnh báo sự cố đã hoạt động.
- [ ] Đã hoàn thiện Runbook và kịch bản quay lui khi vượt ngưỡng lỗi.
```