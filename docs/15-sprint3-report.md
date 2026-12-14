# Báo cáo Sprint 3

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – Nhóm 10 |
| Sprint | Sprint 3 – Tin đăng nhượng chỗ công khai, thông báo hai chiều & tạo tài khoản hàng loạt |
| Thời gian | 24/11/2026 – 07/12/2026 (14 ngày) · phần bổ sung hoàn thành 10/12/2026 |
| Sprint Goal | Sinh viên đăng tin nhượng chỗ công khai, sinh viên khác gửi yêu cầu nhận chỗ, quản lý duyệt và hệ thống tự cập nhật hợp đồng/giường, thông báo cho hai bên; quản lý nhập hàng loạt tài khoản sinh viên từ Excel |
| Người báo cáo | Phạm Mạnh Hùng (PM) |
| Buổi review | 13/12/2026 |
| Kết quả | **Hoàn thành 4/4 hạng mục gốc + 1 hạng mục bổ sung · 24/24 story point** |

## 1. Tóm tắt điều hành

Sprint 3 hoàn thành toàn bộ phạm vi theo Scope Statement: bổ sung **tin đăng nhượng chỗ công khai** và
**yêu cầu nhận chỗ** phía trên luồng nhượng chỗ trực tiếp của Sprint 2. Sinh viên đang nội trú có thể
đăng tin kèm mô tả và thời hạn; sinh viên chưa có chỗ tìm kiếm, xem chi tiết và gửi yêu cầu; quản lý
KTX duyệt trong một transaction, hệ thống tự kết thúc hợp đồng cũ, gán giường, tạo hợp đồng mới, đóng
tin và từ chối các yêu cầu còn lại. Thông báo cá nhân được gửi cho cả người nhượng và người nhận.

Phần bổ sung 3.5 (5 SP) hoàn thiện năng lực vận hành: quản lý nhập hàng loạt hồ sơ và tài khoản sinh
viên từ Excel (tối đa 1000 dòng), hệ thống sinh mật khẩu ngẫu nhiên an toàn và buộc đổi ở lần đăng nhập
đầu; mọi vai trò có màn hình đổi mật khẩu, phiên cũ bị vô hiệu hóa sau khi đổi. Chi tiết tại
[báo cáo bổ sung Sprint 3](16-sprint3-bo-sung.md).

Bộ kiểm thử tích hợp tăng từ 12 lên **17/17 pass** (gồm 4 test cho nhập Excel và đổi mật khẩu); checklist giao diện **41/41 pass**; frontend build
thành công. Nhóm cũng xử lý 3 lỗi phát sinh trong sprint, trong đó 1 lỗi Critical ở bước migration CSDL.

## 2. Kết quả theo từng hạng mục

| WBS | Hạng mục | SP | Kết quả | Bằng chứng |
|---|---|---|---|---|
| 3.1 | Đăng tin nhượng chỗ & gửi yêu cầu nhận chỗ | 6 | ✅ Done | `transfer_listings`, `transfer_requests`, `routes/listings.js`, tab “Tin nhượng chỗ” |
| 3.2 | Quản lý duyệt, tự cập nhật hợp đồng/giường, lưu lịch sử | 5 | ✅ Done | `transferService.js`, Test 12, `contract_events` |
| 3.3 | Kiểm soát nghiệp vụ & thông báo hai bên | 5 | ✅ Done | Unique index, kiểm tra hạn/điều kiện, `notify.js`, `notifications.student_id` |
| 3.4 | Kiểm thử, sửa lỗi & báo cáo Sprint 3 | 3 | ✅ Done | `integration.test.js` 13 test gốc + 4 test bổ sung (17/17), `docs/08`, báo cáo này, slide |
| 3.5 | Bổ sung: nhập tài khoản từ Excel & đổi mật khẩu | 5 | ✅ Done | `studentImport.js`, `ChangePassword.jsx`, Test 14–17, [báo cáo bổ sung](16-sprint3-bo-sung.md) |
| | **Tổng** | **24** | **100%** | |

> PB-16 gộp “đăng tin” và “gửi yêu cầu nhận chỗ” vào hạng mục 3.1 (6 SP) để khớp kế hoạch Agile.
> Hạng mục 3.5 là phần bổ sung sau Sprint Planning, tương ứng dòng 3.5 trong file kế hoạch Agile.
> Story point được nhóm ước lượng tại Sprint Planning ngày 24/11/2026; phần bổ sung ước lượng 5 SP khi nhận yêu cầu.

## 3. Chỉ số Sprint

| Chỉ số | Kế hoạch | Thực tế |
|---|---|---|
| Story point hoàn thành | 24 | 24 (100%) |
| Hạng mục hoàn thành | 5 | 5 (4 gốc + 1 bổ sung) |
| Test tích hợp | ≥ 17 | 17/17 pass (1 test hiệu năng tách riêng, opt-in) |
| Checklist giao diện | 41 | 41/41 pass + 8 bước kiểm thử trình duyệt phần bổ sung |
| Bug Critical/Major mở | 0 | 0 |
| Bảng CSDL mới | 2 | 2 (`transfer_listings`, `transfer_requests`) + mở rộng `notifications` và 2 cột `users` |
| API mới | 12 endpoint | 9 endpoint `/api/listings…` + 2 endpoint nhập Excel + 1 endpoint đổi mật khẩu |
| Build frontend | Thành công | Thành công (330,06 kB JS, 20,94 kB CSS) |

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

### 4.6. Nhập tài khoản từ Excel & đổi mật khẩu (bổ sung)

- Trang Sinh viên có **Tải file mẫu** và **Nhập từ Excel**: tối đa 1000 dòng / 5 MB, chỉ nhận `.xlsx`,
  chặn file giả, macro và công thức; kiểm tra từng dòng và trả file kết quả gồm sheet `Tài khoản`
  (mật khẩu dùng một lần) và sheet `Lỗi`.
- Mỗi dòng được xử lý trong một transaction: tạo hồ sơ + tài khoản (username = MSSV), giữ số 0 đầu,
  không ghi đè hồ sơ cũ; mật khẩu 12 ký tự sinh bằng `crypto.randomBytes`, chỉ lưu hash scrypt.
- Tài khoản cấp qua Excel có `must_change_password = 1`; backend trả 403 `PASSWORD_CHANGE_REQUIRED`
  cho mọi API trừ `/auth/me` và `/auth/change-password`, frontend chuyển tới `/doi-mat-khau`.
- Màn hình **Đổi mật khẩu** cho cả 3 vai trò; kiểm tra mật khẩu hiện tại, độ mạnh và xác nhận; tăng
  `token_version` để vô hiệu hóa token cũ.
- Hiệu năng: nhập 1000 dòng trong **15,50 giây**; CSDL chỉ lưu hash.

## 5. Thiết kế & kỹ thuật

### 5.1. CSDL

- `transfer_listings`: tin đăng gắn sinh viên, hợp đồng, phòng, giường; trạng thái `open/closed/expired/cancelled`.
- `transfer_requests`: yêu cầu nhận chỗ gắn tin, người gửi, người duyệt, `transfer_id` sau khi duyệt.
- Unique index: một tin `open` / sinh viên; một yêu cầu `pending` / tin + người gửi.
- `notifications.student_id`: người nhận cá nhân, có index riêng.
- `users.must_change_password`: buộc đổi mật khẩu ở lần đăng nhập đầu; `users.token_version`: vô hiệu hóa JWT cũ sau khi đổi.

### 5.2. Tái sử dụng nghiệp vụ

Toàn bộ kiểm tra điều kiện và cập nhật giường/hợp đồng được đưa vào `server/src/transferService.js`:

- `assertEligible` / `assertRecipientEligible`: kiểm tra người nhượng, người nhận, công nợ, giới tính.
- `insertTransfer`, `applyApproval`, `applyRejection`: dùng chung cho luồng trực tiếp và luồng tin đăng.
- Nhờ vậy Sprint 3 không nhân bản logic, tránh lệch quy tắc giữa hai luồng.

### 5.3. Thông báo

`server/src/notify.js` cung cấp `createNotification`, `notifyStudent`, `notifyManagers`. Khi có
`student_id`, `audience` được ép về `student`; API `/notifications` lọc theo quyền ở tầng server.

### 5.4. Nhập Excel & đổi mật khẩu

`server/src/studentImport.js` đọc workbook bằng `exceljs`, kiểm tra chữ ký ZIP/header/công thức, xử lý
từng dòng trong transaction, sinh mật khẩu bằng `crypto.randomBytes` và băm song song bằng scrypt async.
`POST /auth/change-password` cập nhật hash, xóa cờ buộc đổi và tăng `token_version`; middleware so khớp
claim `tv` nên token cũ bị 401.

## 6. Kiểm thử & chất lượng

| Loại | Kết quả |
|---|---|
| Test tích hợp | 17/17 pass (`npm test`; 1 test hiệu năng opt-in) |
| Test hiệu năng | 1000 dòng trong 15,50 giây (mục tiêu < 30 giây) |
| Checklist giao diện | 41/41 pass + 8 bước kiểm thử trình duyệt phần bổ sung |
| Build production | Thành công (330,06 kB JS, 20,94 kB CSS) |
| Kiểm thử thủ công | Đăng tin, gửi yêu cầu, duyệt, thông báo, dashboard; nhập Excel 4 dòng (2 thành công, 1 bỏ qua, 1 lỗi); buộc đổi mật khẩu và đăng nhập lại |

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
5. **Nhập Excel theo từng dòng với transaction riêng.** Một dòng lỗi không làm hỏng cả file; băm scrypt
   song song giữ thời gian 1000 dòng ở 15,5 giây.
6. **Cấp tài khoản hàng loạt cần cơ chế buộc đổi mật khẩu.** Cờ `must_change_password` và `token_version`
   bảo vệ tài khoản khi mật khẩu ban đầu phải chuyển qua file kết quả.

## 8. Rủi ro & đề xuất

| Rủi ro | Ảnh hưởng | Đề xuất |
|---|---|---|
| Quy tắc nhượng chỗ còn 7 câu hỏi mở | Có thể phải sửa điều kiện sau khi KTX xác nhận | Giữ logic tập trung trong `transferService`, dễ đổi |
| Tin đăng không được kiểm duyệt trước | Nội dung không phù hợp | Bổ sung duyệt tin trước khi hiển thị nếu KTX yêu cầu |
| Người nhận không đến nhận chỗ | Giường bị giữ | Thêm luồng hủy sau duyệt/trả phòng hợp đồng mới |
| Chưa có thông báo ngoài ứng dụng | SV bỏ lỡ thông báo | Tích hợp email/Zalo sau Sprint 3 |
| Chưa chia tiền phòng theo ngày | Chênh lệch kỳ chuyển tiếp | Bổ sung proration khi KTX chốt quy tắc |
| File kết quả nhập Excel chứa mật khẩu plaintext | Lộ mật khẩu nếu gửi sai người | Toast cảnh báo, chỉ trả file một lần, không lưu trên server |
| Nhập 1000 dòng mất khoảng 15,5 giây | Chờ lâu nếu mở rộng giới hạn | Giữ giới hạn 5 MB/1000 dòng, hiển thị tiến trình, đo lại khi tăng |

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
- [Báo cáo bổ sung Sprint 3 – nhập tài khoản từ Excel & đổi mật khẩu](16-sprint3-bo-sung.md)
- [Slide Sprint 3 (HTML)](slides/sprint3.html)
- [Slide Sprint 3 (PPTX)](slides/Sprint%203%20Review%20-%20He%20thong%20Quan%20ly%20Ky%20tuc%20xa.pptx)
- [Báo cáo Sprint 2](14-sprint2-report.md)
