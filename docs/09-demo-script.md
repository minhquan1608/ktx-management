# Kịch bản demo Sprint 3

| Thông tin | Nội dung |
|---|---|
| Buổi báo cáo | Sprint 3 Review – 13/12/2026 |
| Thời lượng demo | 12–14 phút (phần trình diễn), 5 phút Q&A |
| Người trình bày | Phạm Mạnh Hùng (PM) |
| Người thao tác | Trần Xuân Trọng (nghiệp vụ nhượng chỗ – hợp đồng) |
| Người hỗ trợ | Hà Văn Hùng (nghiệp vụ), Phan Phạm Tuấn Anh (kỹ thuật) |
| Môi trường | Laptop + Chrome, API `localhost:4000`, UI `localhost:5173` |
| Slide | `docs/slides/sprint3.html` · bản PPTX `docs/slides/Sprint 3 Review - He thong Quan ly Ky tuc xa.pptx` |

## 1. Chuẩn bị trước demo (checklist 15 phút)

| # | Việc cần làm | Lệnh / thao tác | ✅ |
|---|---|---|---|
| 1 | Cài dependencies | `npm install` | ☐ |
| 2 | Tạo lại dữ liệu mẫu sạch | `npm run seed` | ☐ |
| 3 | Chạy hệ thống | `npm run dev` | ☐ |
| 4 | Mở sẵn 3 tab: giao diện, API health, slide | `localhost:5173`, `localhost:4000/api/health`, `docs/slides/sprint3.html` | ☐ |
| 5 | Kiểm tra đăng nhập 3 tài khoản | admin / quanly / sv01 | ☐ |
| 6 | Kiểm tra dữ liệu Sprint 3 | 1 tin đang mở (B101), 1 yêu cầu nhận chỗ chờ duyệt | ☐ |
| 7 | Kiểm tra nút **Xuất Excel** tải được file | Dashboard quản lý | ☐ |
| 8 | Chuẩn bị file Excel 4 dòng: 2 hợp lệ, 1 trùng `SV001`, 1 email sai | Lưu ở Desktop | ☐ |
| 9 | Tắt thông báo hệ điều hành, chỉnh cỡ chữ trình duyệt 100% | — | ☐ |
| 10 | Chuẩn bị phương án dự phòng | Video quay sẵn luồng demo + ảnh chụp màn hình | ☐ |

**Tài khoản demo**

| Vai trò | Username | Password | Ghi chú |
|---|---|---|---|
| Quản trị viên | `admin` | `Admin@123` | Toàn quyền + quản lý người dùng |
| Quản lý KTX | `quanly` | `QuanLy@123` | Duyệt tin đăng và yêu cầu nhận chỗ |
| Sinh viên | `sv02` | `SinhVien@123` | Đang ở B101 · G1, có tin nhượng chỗ đang mở |
| Sinh viên | `sv04` | `SinhVien@123` | Chưa có giường, đã gửi yêu cầu nhận chỗ B101 |
| Sinh viên | `sv05` | `SinhVien@123` | Chưa có giường, dùng để đăng tin mới |

> **Lưu ý:** `npm run seed` xóa toàn bộ dữ liệu thêm tay. Chạy seed **trước** khi mở trình duyệt, sau đó không seed lại giữa buổi demo.

## 2. Cấu trúc phần trình bày

| Thời lượng | Nội dung | Người phụ trách |
|---|---|---|
| 1 phút | Mở đầu: mục tiêu Sprint 3, phạm vi, kết quả 4 hạng mục gốc + 1 bổ sung | PM |
| 1,5 phút | Nhắc lại nền tảng Sprint 1–2 và kiến trúc dùng chung | PM |
| 2 phút | Sinh viên đăng tin nhượng chỗ công khai | Nghiệp vụ |
| 2 phút | Sinh viên khác tìm tin và gửi yêu cầu nhận chỗ | Nghiệp vụ |
| 2,5 phút | Quản lý duyệt: tự cập nhật giường, hợp đồng, đóng tin | Nghiệp vụ |
| 1,5 phút | Thông báo cá nhân hai chiều & Dashboard Sprint 3 | Kỹ thuật |
| 2 phút | Nhập tài khoản từ Excel & đổi mật khẩu bắt buộc | Kỹ thuật |
| 1 phút | Kiểm thử, bài học, hướng phát triển | PM |
| 5 phút | Q&A | Cả nhóm |

## 3. Kịch bản chi tiết từng bước

### Bước 1 – Mở đầu (1 phút)

**Lời thoại gợi ý:**

> “Kính thưa cô và cả lớp, nhóm 10 báo cáo Sprint 3 – sprint phát triển cuối của Hệ thống Quản lý Ký túc xá. Sprint 1 xử lý hồ sơ và xếp chỗ, Sprint 2 khép kín hợp đồng – hóa đơn – nhượng chỗ trực tiếp. Sprint 3 giải quyết bài toán thực tế nhất: sinh viên muốn nhượng chỗ nhưng không quen ai, cần một nơi công khai để đăng tin, tìm người nhận và được quản lý KTX duyệt an toàn.”

**Slide:** 1 → 3 (mục tiêu, phạm vi, kết quả 4 hạng mục gốc + 1 bổ sung).

### Bước 2 – Nền tảng Sprint 1–2 (1,5 phút)

1. Đăng nhập **quanly / QuanLy@123**.
2. Dashboard: chỉ nhanh các thẻ **Tỷ lệ lấp đầy**, **Hợp đồng hiệu lực**, **Hóa đơn chưa thu**, **Tổng công nợ**.
3. Nói: “Sprint 3 không làm lại nền tảng. Tin đăng và yêu cầu nhận chỗ được gắn lên đúng hợp đồng, giường, hóa đơn và luồng duyệt nhượng chỗ đã có từ Sprint 2.”

**Kỳ vọng:** Dashboard tải đúng số liệu, không lỗi console.

### Bước 3 – Sinh viên đăng tin nhượng chỗ (2 phút)

1. Đăng nhập **sv02 / SinhVien@123** (đang ở B101 · G1, đã có tin mở từ seed).
2. Menu **Nhượng chỗ** → tab **Tin nhượng chỗ**:
   - Chỉ ra tin “Nhượng chỗ B101 · giường G1” đang mở, còn vài ngày.
   - Nút **Đăng tin nhượng chỗ** bị khóa vì mỗi sinh viên chỉ được một tin mở.
3. Mở **Chi tiết** tin: thấy mô tả, phòng/giường, tòa nhà, giới tính tòa và danh sách yêu cầu nhận chỗ.
4. (Tùy chọn) Đóng tin → các yêu cầu đang chờ tự chuyển **Từ chối**.
5. Nói: “Tin có thời hạn tối đa 90 ngày, tự hết hạn. Chủ tin đóng được bất cứ lúc nào; hệ thống không để tồn tại hai tin mở của cùng một sinh viên.”

**Thông điệp:** “Tin đăng là lớp công khai, nhưng vẫn ràng buộc chặt với hợp đồng và giường thật của người đăng.”

### Bước 4 – Sinh viên khác tìm tin và gửi yêu cầu (2 phút)

1. Đăng xuất, đăng nhập **sv04 / SinhVien@123** (chưa có giường, cùng tòa nữ).
2. Menu **Nhượng chỗ**:
   - Thấy tin B101 trên “chợ” cùng trạng thái **Yêu cầu của bạn: Chờ duyệt** (dữ liệu seed).
   - Bấm **Hủy yêu cầu** → xác nhận; thẻ tin trở lại nút **Gửi yêu cầu**.
   - Bấm **Gửi yêu cầu**, nhập lời nhắn ngắn → toast thành công, badge **Yêu cầu nhận chỗ** trở lại 1.
3. Đăng nhập **sv05 / SinhVien@123** (nam), mở tin B101:
   - Bấm **Gửi yêu cầu** → hệ thống chặn vì tòa B chỉ dành cho nữ.
4. Nói: “Sinh viên chỉ thấy tin còn hiệu lực và tin của mình; không gửi được yêu cầu vào tin của chính mình. Điều kiện giới tính, chỗ ở và công nợ được kiểm tra ngay khi gửi.”

**Kỳ vọng:** badge đếm yêu cầu chờ tăng, thông điệp chặn đúng lý do, không lỗi console.

### Bước 5 – Quản lý duyệt yêu cầu nhận chỗ (2,5 phút)

> Đây là phần trọng tâm của Sprint 3.

1. Đăng nhập **quanly / QuanLy@123** → **Nhượng chỗ** → tab **Yêu cầu nhận chỗ**.
2. Chỉ ra hàng chờ: tin đăng, người nhận, lời nhắn, trạng thái.
3. Bấm **Duyệt** yêu cầu của **SV004**:
   - Modal hiện tin đăng, người nhận, lời nhắn và cảnh báo nghiệp vụ.
   - Nhập ghi chú “Đã kiểm tra công nợ và điều kiện.”
   - Bấm **Duyệt và chuyển chỗ**.
4. Kiểm chứng ngay trên màn hình:
   - Yêu cầu rời hàng chờ, chuyển **Đã duyệt**.
   - Tin B101 chuyển **Đã đóng**; yêu cầu khác còn chờ (nếu có) bị **Từ chối**.
   - Hợp đồng của SV002 kết thúc, SV004 nhận B101 · G1.
5. Đăng nhập **sv04** → Dashboard: thẻ phòng hiện **B101 · G1**.
6. Đăng nhập **sv02** → Hợp đồng: hợp đồng cũ **Đã kết thúc**, có sự kiện `transferred_out`.
7. Nói: “Toàn bộ chạy trong một transaction: kiểm tra điều kiện → tạo yêu cầu nhượng chỗ → kết thúc hợp đồng cũ → gán giường → tạo hợp đồng mới → đóng tin → từ chối yêu cầu còn lại → gửi thông báo. Có lỗi là rollback toàn bộ.”

### Bước 6 – Thông báo cá nhân & Dashboard Sprint 3 (1,5 phút)

1. Đang ở **sv02**, mở **Thông báo**:
   - Thấy thông báo cá nhân “Yêu cầu nhận chỗ đã được duyệt…”.
2. Đăng nhập **sv04**, mở **Thông báo**:
   - Thấy thông báo “Bạn đã nhận chỗ tại B101…”.
   - Chỉ ra sinh viên không thấy thông báo cá nhân của người khác.
3. Đăng nhập **quanly** → Dashboard:
   - Thẻ **Tin nhượng chỗ đang mở**, **Yêu cầu nhận chỗ chờ** cập nhật đúng.
   - Bảng **Tin nhượng chỗ gần đây** hiển thị trạng thái và số yêu cầu chờ.
4. Nói: “Sprint 3 bổ sung `notifications.student_id` để gửi thông báo đúng người, không còn phát chung cho toàn bộ sinh viên.”

### Bước 7 – Nhập tài khoản từ Excel & đổi mật khẩu (2 phút)

**Slide:** 12 → 13 (nhập tài khoản sinh viên từ Excel, đổi mật khẩu & buộc đổi lần đầu).

1. Đăng nhập **quanly / QuanLy@123** → **Sinh viên** → **Tải file mẫu**: chỉ ra file mẫu 10 cột và sheet Hướng dẫn.
2. Bấm **Nhập từ Excel**, chọn file 4 dòng đã chuẩn bị:
   - Hệ thống báo 2 thành công, 1 bỏ qua (`SV001` đã tồn tại), 1 lỗi (email sai) và tự tải file kết quả.
   - Mở file: sheet **Tài khoản** có MSSV `0012345` giữ số 0 đầu; sheet **Lỗi** ghi rõ lý do.
3. Nói: “Mỗi dòng là một transaction; lỗi một dòng không làm hỏng cả file. Mật khẩu 12 ký tự sinh ngẫu nhiên, chỉ lưu hash scrypt; file kết quả chứa mật khẩu một lần nên có cảnh báo bảo mật.”
4. Đăng xuất, đăng nhập tài khoản vừa cấp → bị chuyển tới **Đổi mật khẩu**; thử mở trang khác thấy bị chặn 403.
5. Đổi mật khẩu (xác nhận sai bị chặn), đổi thành công → quay về đăng nhập; mật khẩu cũ bị từ chối, mật khẩu mới vào được.
6. Nói: “Cờ `must_change_password` và `token_version` bảo vệ tài khoản cấp hàng loạt; đổi mật khẩu xong phiên cũ bị vô hiệu hóa.”

**Kỳ vọng:** thống kê nhập đúng, file kết quả tự tải, MSSV giữ số 0, buộc đổi mật khẩu hoạt động.

### Bước 8 – Kiểm thử & kết luận (1 phút)

1. Chuyển sang terminal: chạy `npm test`.
2. Chỉ ra kết quả **17/17 pass** (gồm 4 test nhập Excel/đổi mật khẩu).
3. Tóm tắt: “Sprint 3 hoàn thành 4 hạng mục gốc + 1 hạng mục bổ sung, 17/17 test tích hợp, 41/41 checklist giao diện, 0 bug Critical/Major.”
4. Nêu hướng phát triển: email/Zalo, thông báo thời gian thực, cổng thanh toán, chia tiền phòng theo ngày.

## 4. Câu hỏi thường gặp & trả lời gợi ý

| Câu hỏi | Trả lời gợi ý |
|---|---|
| Vì sao cần tin đăng khi đã có nhượng chỗ trực tiếp? | Luồng trực tiếp yêu cầu người nhượng biết trước người nhận; tin đăng công khai giúp sinh viên không quen biết vẫn tìm được chỗ. |
| Nếu nhiều sinh viên cùng gửi yêu cầu một tin? | Tất cả ở trạng thái `pending`; quản lý duyệt một yêu cầu, các yêu cầu còn lại tự động bị từ chối và tin đóng. |
| Người nhận không đủ điều kiện thì sao? | Khi gửi và khi duyệt đều kiểm tra: tài khoản hoạt động, chưa có giường/hợp đồng, cùng giới tính tòa, không nợ. Vi phạm trả 409 và không đổi dữ liệu. |
| Tin hết hạn xử lý thế nào? | Hạn tối đa 90 ngày; khi hết hạn hệ thống tự chuyển `expired`, yêu cầu chờ bị từ chối, không cho gửi yêu cầu mới. |
| Thông báo cá nhân có lộ cho người khác không? | Không. Sinh viên chỉ thấy thông báo chung và thông báo có `student_id` của mình; API lọc ở tầng server. |
| Đơn giá điện/nước lấy ở đâu? | Biến môi trường `ELECTRICITY_PRICE`, `WATER_PRICE`; đơn giá được chụp lại vào từng hóa đơn. |
| Có chia tiền phòng theo ngày không? | Chưa — tính đủ tháng theo `rooms.price_per_month`; chia ngày là đề xuất sau Sprint 3. |
| Vì sao dùng ExcelJS? | Tạo workbook trực tiếp trên server, định dạng ô/tiền tệ, không cần Office trên máy chủ. |
| Mật khẩu sinh ra khi nhập Excel lưu ở đâu? | Chỉ trong file kết quả tải về một lần; server chỉ lưu hash scrypt, không ghi log mật khẩu. |
| Vì sao buộc đổi mật khẩu lần đầu? | Mật khẩu ban đầu phải chuyển qua file; buộc đổi giúp giảm rủi ro lộ và tăng `token_version` để vô hiệu hóa phiên cũ. |

## 5. Phương án dự phòng

| Tình huống | Cách xử lý |
|---|---|
| API không khởi động | Chạy lại `npm run dev`; kiểm tra cổng 4000 bằng `/api/health` |
| Dữ liệu demo bị lệch sau nhiều lần thử | `npm run seed` rồi tải lại trang (chỉ làm trước khi vào phần trình bày) |
| Lỗi mạng/localhost | Chuyển sang video quay sẵn luồng demo |
| Trình chiếu lỗi | Mở `docs/slides/sprint3.html` bằng Chrome; PPTX là bản dự phòng |
| Hết thời gian | Bỏ bước 2 và bước 7, giữ bước 3–4–5 là trọng tâm |
| Câu hỏi ngoài phạm vi | Ghi nhận vào Product Backlog, hẹn trả lời sau |

## 6. Phân công trong buổi demo

| Thành viên | Nhiệm vụ |
|---|---|
| Phạm Mạnh Hùng | Dẫn chương trình, bấm slide, demo nhập Excel & đổi mật khẩu, trả lời câu hỏi chung |
| Trần Xuân Trọng | Thao tác đăng tin, gửi yêu cầu, duyệt nhượng chỗ |
| Hà Văn Hùng | Giải thích nghiệp vụ, quy tắc nhận chỗ và công nợ |
| Phan Phạm Tuấn Anh | Hỗ trợ kỹ thuật, xuất Excel, xử lý sự cố môi trường |
| Ngô Đức Thắng | Giải thích thiết kế dữ liệu/ERD nếu được hỏi |
| Các thành viên còn lại | Ghi biên bản, ghi nhận câu hỏi/góp ý |

## 7. Sau buổi demo

- [ ] Ghi lại toàn bộ câu hỏi và góp ý của giảng viên/khách hàng.
- [ ] Chốt các câu hỏi mở về nhượng chỗ trong `docs/11` và đơn giá trong `docs/13`.
- [ ] Cập nhật Product Backlog và kế hoạch bảo trì sau Sprint 3.
- [ ] Lưu biên bản Sprint Review vào `docs/`.
