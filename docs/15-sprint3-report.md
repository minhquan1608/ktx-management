# Báo cáo Sprint 3

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – Nhóm 10 |
| Sprint | Sprint 3 – Tin đăng nhượng chỗ công khai & thông báo hai chiều |
| Thời gian | 24/11/2026 – 07/12/2026 (14 ngày) |
| Sprint Goal | Sinh viên đăng tin nhượng chỗ công khai, sinh viên khác gửi yêu cầu nhận chỗ, quản lý duyệt và hệ thống tự cập nhật hợp đồng/giường, thông báo cho hai bên |
| Người báo cáo | Phạm Mạnh Hùng (PM) |
| Buổi review | 08/12/2026 |
| Kết quả | **Hoàn thành 4/4 hạng mục backlog · 19/19 story point ước lượng** |

## 1. Tóm tắt điều hành

Sprint 3 hoàn thành toàn bộ phạm vi theo Scope Statement: bổ sung **tin đăng nhượng chỗ công khai** và
**yêu cầu nhận chỗ** phía trên luồng nhượng chỗ trực tiếp của Sprint 2. Sinh viên đang nội trú có thể
đăng tin kèm mô tả và thời hạn; sinh viên chưa có chỗ tìm kiếm, xem chi tiết và gửi yêu cầu; quản lý
KTX duyệt trong một transaction, hệ thống tự kết thúc hợp đồng cũ, gán giường, tạo hợp đồng mới, đóng
tin và từ chối các yêu cầu còn lại. Thông báo cá nhân được gửi cho cả người nhượng và người nhận.

Bộ kiểm thử tích hợp tăng từ 12 lên **13/13 pass**; checklist giao diện **41/41 pass**; frontend build
thành công. Nhóm cũng xử lý 3 lỗi phát sinh trong sprint, trong đó 1 lỗi Critical ở bước migration CSDL.

## 2. Kết quả theo từng hạng mục

| WBS | Hạng mục | SP | Kết quả | Bằng chứng |
|---|---|---|---|---|
| 3.1 | Sinh viên đăng tin nhượng chỗ | 3 | ✅ Done | `transfer_listings`, `routes/listings.js`, tab “Tin nhượng chỗ” |
| 3.2 | Tìm kiếm & gửi yêu cầu nhận chỗ | 3 | ✅ Done | `transfer_requests`, bộ lọc từ khóa/tòa nhà, modal gửi yêu cầu |
| 3.3 | Quản lý duyệt, tự cập nhật hợp đồng/giường, lưu lịch sử | 5 | ✅ Done | `transferService.js`, Test 12, `contract_events` |
| 3.4 | Kiểm soát nghiệp vụ & thông báo hai bên | 5 | ✅ Done | Unique index, kiểm tra hạn/điều kiện, `notify.js`, `notifications.student_id` |
| 3.5 | Kiểm thử, sửa lỗi & báo cáo Sprint 3 | 3 | ✅ Done | `integration.test.js` 13/13, `docs/08`, báo cáo này, slide |
| | **Tổng** | **19** | **100%** | |

> PB-16 được tách thành 3.1 (đăng tin) và 3.2 (gửi yêu cầu nhận chỗ) để theo dõi tiến độ chi tiết.
> Story point được nhóm ước lượng tại Sprint Planning ngày 24/11/2026 (backlog gốc ghi TBD cho PB-16…PB-19).

## 3. Chỉ số Sprint

| Chỉ số | Kế hoạch | Thực tế |
|---|---|---|
| Story point hoàn thành | 19 | 19 (100%) |
| Hạng mục hoàn thành | 4 | 4 (100%) |
| Test tích hợp | ≥ 13 | 13/13 pass |
| Checklist giao diện | 41 | 41/41 pass |
| Bug Critical/Major mở | 0 | 0 |
| Bảng CSDL mới | 2 | 2 (`transfer_listings`, `transfer_requests`) + mở rộng `notifications` |
| API mới | 9 endpoint | 9 endpoint `/api/listings…` |
| Build frontend | Thành công | Thành công (320,40 kB JS, 19,24 kB CSS) |

## 4. Chức năng đã hoàn thành

### 4.1. Tin đăng nhượng chỗ

- Sinh viên đang nội trú đăng tin với tiêu đề, mô tả, thời hạn tối đa 90 ngày.
- Hệ thống tự chụp hợp đồng, phòng, giường tại thời điểm đăng.
- Mỗi sinh viên chỉ có một tin `open`; tin quá hạn tự chuyển `expired`.
- Chủ tin hoặc quản lý đóng tin; yêu cầu đang chờ tự chuyển `rejected`.
- Danh sách công khai cho sinh viên, đầy đủ cho quản lý; lọc theo từ khóa, tòa nhà, trạng thái.

### 4.2. Yêu cầu nhận chỗ

- Sinh viên chưa có chỗ gửi yêu cầu kèm lời nhắn tới tin đang mở.
- Chặn gửi yêu cầu vào tin của chính mình, chặn yêu cầu trùng khi còn `pending`.
- Kiểm tra điều kiện người nhận: tài khoản hoạt động, chưa có giường/hợp đồng hiệu lực, cùng giới tính tòa.
- Người gửi hủy yêu cầu khi còn `pending`; chủ tin và quản lý xem được danh sách yêu cầu.

### 4.3. Duyệt & cập nhật tự động

- Quản lý duyệt yêu cầu trong transaction `BEGIN IMMEDIATE`.
- Tái sử dụng `transferService` của Sprint 2: kiểm tra lại điều kiện, tạo `bed_transfers`, kết thúc hợp
  đồng cũ, giải phóng/gán giường, tạo hợp đồng mới, ghi `transferred_out` / `transferred_in`.
- Tin chuyển `closed`; các yêu cầu `pending` còn lại chuyển `rejected`.
- Từ chối yêu cầu kèm lý do; lịch sử hợp đồng giữ nguyên nguyên tắc chỉ thêm sự kiện.

### 4.4. Thông báo hai chiều

- Bổ sung `notifications.student_id` cho thông báo cá nhân.
- Gửi thông báo cho người nhận và người nhượng khi duyệt/từ chối/đóng tin.
- Sinh viên chỉ thấy thông báo chung và thông báo gắn đúng `student_id` của mình.
- Quản lý có thể tạo thông báo cá nhân cho một sinh viên khi cần.

### 4.5. Dashboard Sprint 3

- Thẻ **Tin nhượng chỗ đang mở**, **Yêu cầu nhận chỗ chờ**, **Yêu cầu đã duyệt**.
- Bảng **Tin nhượng chỗ gần đây**: người đăng, phòng/giường, hạn, số yêu cầu chờ, trạng thái.
- Nút truy cập nhanh tới hàng duyệt yêu cầu nhận chỗ.

## 5. Thiết kế & kỹ thuật

### 5.1. CSDL

- `transfer_listings`: tin đăng gắn sinh viên, hợp đồng, phòng, giường; trạng thái `open/closed/expired/cancelled`.
- `transfer_requests`: yêu cầu nhận chỗ gắn tin, người gửi, người duyệt, `transfer_id` sau khi duyệt.
- Unique index: một tin `open` / sinh viên; một yêu cầu `pending` / tin + người gửi.
- `notifications.student_id`: người nhận cá nhân, có index riêng.

### 5.2. Tái sử dụng nghiệp vụ

Toàn bộ kiểm tra điều kiện và cập nhật giường/hợp đồng được đưa vào `server/src/transferService.js`:

- `assertEligible` / `assertRecipientEligible`: kiểm tra người nhượng, người nhận, công nợ, giới tính.
- `insertTransfer`, `applyApproval`, `applyRejection`: dùng chung cho luồng trực tiếp và luồng tin đăng.
- Nhờ vậy Sprint 3 không nhân bản logic, tránh lệch quy tắc giữa hai luồng.

### 5.3. Thông báo

`server/src/notify.js` cung cấp `createNotification`, `notifyStudent`, `notifyManagers`. Khi có
`student_id`, `audience` được ép về `student`; API `/notifications` lọc theo quyền ở tầng server.

## 6. Kiểm thử & chất lượng

| Loại | Kết quả |
|---|---|
| Test tích hợp | 13/13 pass (`npm test`, ~3,6 giây) |
| Checklist giao diện | 41/41 pass |
| Build production | Thành công |
| Kiểm thử thủ công | Đăng tin, gửi yêu cầu, duyệt, thông báo, dashboard trên Chrome |

**Bug đã xử lý trong sprint**

| Mã | Mô tả | Mức độ | Cách xử lý |
|---|---|---|---|
| BUG-009 | Index `ix_notifications_student` tạo trước migration cột `student_id` → seed lỗi | Critical | Chuyển index sang `db.js` sau migration |
| BUG-010 | Badge tab đếm cả yêu cầu đã xử lý | Minor | Chỉ đếm `pending` |
| BUG-011 | Nút đăng tin vẫn bật khi đã có tin mở hoặc yêu cầu trực tiếp chờ | Minor | Khóa nút + tooltip nêu lý do |

## 7. Bài học kinh nghiệm

1. **Migration phải chạy trước index/DML phụ thuộc cột mới.** Lỗi BUG-009 cho thấy thứ tự
   `schema.sql` → `addColumn` → `CREATE INDEX` cần được kiểm tra ở mọi môi trường, đặc biệt khi seed lại.
2. **Tách service dùng chung giúp mở rộng an toàn.** Việc rút logic nhượng chỗ khỏi route giúp Sprint 3
   thêm luồng mới mà không sửa lại nghiệp vụ cốt lõi.
3. **Thông báo cá nhân cần lọc ở server, không chỉ ẩn ở UI.** Test đã kiểm tra sinh viên không thấy
   thông báo của người khác qua API.
4. **Dữ liệu seed nên bao phủ trạng thái biên.** Thêm sẵn tin đang mở + yêu cầu chờ giúp demo và test
   nhanh hơn, nhưng phải chạy lại seed sau khi thử duyệt.

## 8. Rủi ro & đề xuất

| Rủi ro | Ảnh hưởng | Đề xuất |
|---|---|---|
| Quy tắc nhượng chỗ còn 7 câu hỏi mở | Có thể phải sửa điều kiện sau khi KTX xác nhận | Giữ logic tập trung trong `transferService`, dễ đổi |
| Tin đăng không được kiểm duyệt trước | Nội dung không phù hợp | Bổ sung duyệt tin trước khi hiển thị nếu KTX yêu cầu |
| Người nhận không đến nhận chỗ | Giường bị giữ | Thêm luồng hủy sau duyệt/trả phòng hợp đồng mới |
| Chưa có thông báo ngoài ứng dụng | SV bỏ lỡ thông báo | Tích hợp email/Zalo ở Sprint 4 |
| Chưa chia tiền phòng theo ngày | Chênh lệch kỳ chuyển tiếp | Bổ sung proration khi KTX chốt quy tắc |

## 9. Kế hoạch tiếp theo (Sprint 4)

- UAT với quản lý KTX, chốt 7 câu hỏi mở trong `docs/11` và đơn giá trong `docs/13`.
- Rà soát bảo mật, phân quyền, hiệu năng trước bàn giao.
- Hoàn thiện tài liệu hướng dẫn sử dụng và bộ slide bảo vệ.
- Cân nhắc bổ sung: duyệt tin trước khi đăng, thông báo email, chia tiền phòng theo ngày.

## 10. Tài liệu liên quan

- [Quy tắc nhượng chỗ](11-quy-tac-nhuong-cho.md)
- [Thiết kế module nhượng chỗ](12-thiet-ke-nhuong-cho.md)
- [ERD & từ điển dữ liệu](05-erd.md)
- [Kiến trúc & API](06-kien-truc.md)
- [Kế hoạch kiểm thử](08-test-plan.md)
- [Kịch bản demo Sprint 3](09-demo-script.md)
- [Slide Sprint 3 (HTML)](slides/sprint3.html)
- [Slide Sprint 3 (PPTX)](slides/Sprint%203%20Review%20-%20He%20thong%20Quan%20ly%20Ky%20tuc%20xa.pptx)
- [Báo cáo Sprint 2](14-sprint2-report.md)
