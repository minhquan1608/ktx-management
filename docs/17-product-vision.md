# Product Vision – Hệ thống Quản lý Ký túc xá (QLKTX)

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) |
| Mã dự án | IT3180 – Nhóm 10 |
| Khách hàng | Cô Phạm Hiền – Quản lý Ký túc xá |
| Người lập | Hà Văn Hùng (BA), Phạm Mạnh Hùng (PM) |
| Phiên bản | 1.0 – 14/12/2026 |
| Trạng thái | Đã chốt với khách hàng, dùng làm cơ sở cho Product Backlog và Scope Statement |

## 1. Tuyên bố tầm nhìn

> Đối với **cán bộ quản lý Ký túc xá và sinh viên nội trú** đang phải xử lý hồ sơ, xếp phòng và thu phí bằng Excel cùng sổ giấy,
> **QLKTX** là một **ứng dụng web quản trị nội trú tập trung** giúp số hóa toàn bộ vòng đời từ đăng ký ở, xếp giường, hợp đồng, hóa đơn đến nhượng chỗ.
> Khác với cách làm thủ công hiện nay, hệ thống **kiểm tra trùng chỗ và công nợ ngay khi thao tác**, **tự động sinh tài khoản an toàn từ Excel** và **cho phép sinh viên tự phục vụ** các thao tác thường gặp.
> Nhờ đó, mỗi đầu kỳ nhà trường **giảm thời gian xếp chỗ từ 1–2 tuần xuống còn vài ngày**, đồng thời giảm sai sót và tăng tính minh bạch.

## 2. Elevator pitch

Ký túc xá của Trường tiếp nhận hàng nghìn sinh viên mỗi năm nhưng vẫn quản lý bằng Excel rời rạc: mỗi đầu kỳ mất 1–2 tuần nhập liệu, dễ xếp trùng giường, khó tra cứu công nợ và gần như không có kênh tự phục vụ cho sinh viên. **QLKTX** gom toàn bộ dữ liệu tòa nhà – phòng – giường – hồ sơ – hợp đồng – hóa đơn vào một ứng dụng web duy nhất, có phân quyền ba vai trò, kiểm soát nghiệp vụ bằng transaction và xuất báo cáo Excel. Nhóm 10 xây dựng hệ thống trong 4 sprint (27/10 – 21/12/2026) và đã đưa vào vận hành thử nghiệm với dữ liệu mẫu 3 tòa nhà, 8 phòng, 36 giường.

## 3. Vấn đề & cơ hội

### 3.1. Vấn đề hiện tại

| Vấn đề | Hệ quả | Mức độ |
|---|---|---|
| Hồ sơ sinh viên và sổ xếp phòng nằm rải rác trong nhiều file Excel | Khó đối chiếu, dễ lệch dữ liệu giữa các bộ phận | Cao |
| Xếp chỗ thủ công, không có ràng buộc tự động | Xếp trùng giường, xếp vào phòng đã đầy hoặc đang bảo trì | Cao |
| Chưa có kênh tự phục vụ cho sinh viên | Sinh viên phải hỏi trực tiếp; cán bộ trả lời lặp lại | Trung bình |
| Hóa đơn và công nợ tính tay | Sai số tiền điện/nước, chậm đối soát | Cao |
| Nhượng chỗ phát sinh ngoài quy trình | Không kiểm soát điều kiện, không có lịch sử | Trung bình |
| Cấp tài khoản hàng loạt bằng tay | Mất thời gian, mật khẩu yếu hoặc dùng chung | Cao |

### 3.2. Cơ hội

- Chuẩn hóa dữ liệu nội trú thành một nguồn sự thật duy nhất.
- Giảm thời gian xử lý đăng ký và xếp chỗ xuống còn vài ngày mỗi đầu kỳ.
- Tự động hóa kiểm tra điều kiện nghiệp vụ (trùng giường, phòng đầy, công nợ, giới tính tòa nhà).
- Cung cấp báo cáo tức thời cho Ban quản lý KTX.
- Tạo nền tảng để mở rộng sang thanh toán trực tuyến, thông báo Zalo/Email ở giai đoạn sau.

## 4. Người dùng mục tiêu

| Nhóm người dùng | Nhu cầu chính | Giá trị nhận được |
|---|---|---|
| **Sinh viên nội trú** | Xem phòng trống, gửi/hủy đơn, xem hợp đồng – hóa đơn, gửi yêu cầu sửa chữa, đăng tin nhượng chỗ | Tự phục vụ 24/7, biết rõ trạng thái hồ sơ và công nợ |
| **Quản lý KTX** | Quản lý tòa nhà/phòng/giường, duyệt đơn, lập hợp đồng, chốt phí, duyệt nhượng chỗ, xem dashboard | Giảm thao tác tay, kiểm soát nghiệp vụ chặt chẽ |
| **Admin** | Quản lý tài khoản, phân quyền, cấu hình hệ thống | Một nơi quản trị người dùng và bảo mật |
| **Ban quản lý / Khách hàng** | Theo dõi tình trạng sử dụng, công nợ, báo cáo | Báo cáo Excel và số liệu dashboard kịp thời |

## 5. Giá trị khác biệt

1. **Kiểm soát nghiệp vụ ngay tại tầng dữ liệu:** unique index `students(bed_id)`, transaction `BEGIN IMMEDIATE`, kiểm tra sức chứa và trạng thái phòng trước khi gán giường.
2. **Tự phục vụ cho sinh viên:** không chỉ là công cụ nhập liệu cho cán bộ; sinh viên tự gửi đơn, xem hóa đơn, đăng tin nhượng chỗ.
3. **Nhập tài khoản hàng loạt an toàn:** đọc Excel có kiểm tra định dạng, giới hạn 1.000 dòng/5 MB, chặn công thức/macro, sinh mật khẩu 12 ký tự ngẫu nhiên và bắt buộc đổi lần đầu.
4. **Truy vết đầy đủ:** lịch sử hợp đồng (`contract_events`), trạng thái đơn/yêu cầu, người duyệt và thời điểm duyệt.
5. **Triển khai nhẹ:** Node.js + SQLite, không cần cài đặt CSDL riêng, phù hợp nguồn lực của nhà trường.

## 6. Mục tiêu SMART

| Mã | Mục tiêu | Đo lường | Thời hạn | Kết quả |
|---|---|---|---|---|
| G-01 | Số hóa 100% luồng đăng ký ở cơ bản | Sinh viên gửi đơn, quản lý duyệt và gán giường trên hệ thống | Sprint 1 – 09/11/2026 | Đạt |
| G-02 | Quản lý vòng đời hợp đồng và hóa đơn | Gia hạn/trả phòng/chuyển phòng; tính đúng tiền phòng, điện, nước | Sprint 2 – 23/11/2026 | Đạt |
| G-03 | Cho phép nhượng chỗ có kiểm soát | Đăng tin, gửi yêu cầu, duyệt trong transaction, thông báo hai bên | Sprint 3 – 07/12/2026 | Đạt |
| G-04 | Tự động hóa cấp tài khoản từ Excel | Nhập 1.000 dòng trong < 30 giây, bắt buộc đổi mật khẩu lần đầu | Bổ sung 3.5 – 10/12/2026 | Đạt (15,5 giây) |
| G-05 | Kiểm thử và bàn giao | ≥ 90% test tự động pass, 0 bug Critical/Major, đủ tài liệu | Sprint 3 Review – 13/12/2026 | Đạt (17/17) |
| G-06 | UAT và chuyển giao | Khách hàng nghiệm thu, có hướng dẫn sử dụng và bộ demo | Sprint 4 – 21/12/2026 | Đang thực hiện |

## 7. Phạm vi tầm nhìn

### 7.1. Trong phạm vi (v1.0)

- Quản lý tòa nhà, phòng, giường và trạng thái chỗ ở.
- Hồ sơ sinh viên nội trú, tra cứu theo MSSV/tên/lớp.
- Đăng ký ở, duyệt đơn, gán giường, chống trùng.
- Hợp đồng nội trú: tạo, gia hạn, chuyển phòng, trả phòng, lịch sử.
- Hóa đơn tiền phòng + điện + nước, chốt kỳ, thanh toán, công nợ.
- Thông báo theo đối tượng và theo cá nhân.
- Yêu cầu sửa chữa và phản hồi của quản lý.
- Nhượng chỗ trực tiếp và tin nhượng chỗ công khai.
- Dashboard, báo cáo Excel nhiều sheet.
- Quản lý người dùng, nhập tài khoản từ Excel, đổi mật khẩu.

### 7.2. Ngoài phạm vi (v1.0)

- Thanh toán trực tuyến (VNPay, Momo, ngân hàng).
- Gửi email/SMS/Zalo thật (hiện chỉ thông báo trong hệ thống).
- Ứng dụng di động native.
- Tích hợp VNeID, cổng dữ liệu quốc gia.
- Quản lý tài sản, điện nước theo đồng hồ thông minh.
- Đa ngôn ngữ và đa cơ sở (multi-tenant).

## 8. Thước đo thành công

| Chỉ số | Mục tiêu | Cách đo | Kết quả hiện tại |
|---|---|---|---|
| Thời gian xếp chỗ đầu kỳ | Giảm ≥ 50% so với 1–2 tuần | So sánh trước/sau khi dùng hệ thống | Quy trình thao tác còn vài phút/lượt duyệt |
| Tỷ lệ xếp trùng giường | 0 | Kiểm tra unique index + test 5 | 0 |
| Tỷ lệ test tự động pass | ≥ 90% | `npm test` | 17/17 pass (94,4% gồm 1 test hiệu năng opt-in) |
| Thời gian nhập 1.000 tài khoản | < 30 giây | Test 18 với `RUN_IMPORT_PERF=1` | 15,5 giây |
| Số bug Critical/Major mở | 0 | Bug log docs/08, docs/21 | 0 |
| Mức độ hài lòng của khách hàng | ≥ 4/5 | Biên bản UAT Sprint 4 | Chờ UAT |
| Tỷ lệ PBI hoàn thành | 100% PBI Sprint 1–3 | docs/22 | 20/20 PBI Sprint 1–3 Done |

## 9. Kịch bản tầm nhìn (Vision Scenarios)

Các kịch bản dưới đây mô tả trải nghiệm mong muốn, được dùng để kiểm tra một tính năng có phục vụ tầm nhìn hay không.

| Mã | Kịch bản | Tác nhân | Giá trị |
|---|---|---|---|
| VIS-01 | Sinh viên đăng nhập, thấy đúng menu và phòng/giường hiện tại của mình | Sinh viên | Cá nhân hóa |
| VIS-02 | Sinh viên tìm phòng còn trống theo tòa nhà và gửi đơn kèm nguyện vọng | Sinh viên | Tự phục vụ |
| VIS-03 | Quản lý duyệt đơn, chọn giường; hệ thống chặn ngay nếu giường đã có người | Quản lý | Chống sai sót |
| VIS-04 | Quản lý lập hợp đồng, gia hạn hoặc trả phòng; lịch sử được lưu lại | Quản lý | Truy vết |
| VIS-05 | Hệ thống tính tiền phòng + điện + nước theo chỉ số và đơn giá, xuất hóa đơn | Quản lý | Minh bạch chi phí |
| VIS-06 | Sinh viên xem hóa đơn và trạng thái thanh toán của mình | Sinh viên | Tự tra cứu |
| VIS-07 | Quản lý gửi thông báo toàn KTX hoặc riêng một sinh viên | Quản lý | Truyền thông |
| VIS-08 | Sinh viên gửi yêu cầu sửa chữa và theo dõi trạng thái xử lý | Sinh viên | Phản hồi nhanh |
| VIS-09 | Sinh viên đăng tin nhượng chỗ; sinh viên khác gửi yêu cầu nhận chỗ | Sinh viên | Kết nối nhu cầu |
| VIS-10 | Quản lý duyệt nhượng chỗ: kết thúc hợp đồng cũ, gán giường, tạo hợp đồng mới trong một transaction | Quản lý | Toàn vẹn dữ liệu |
| VIS-11 | Quản lý tải file mẫu, nhập 1.000 sinh viên và nhận file kết quả kèm mật khẩu tạm | Quản lý | Tự động hóa |
| VIS-12 | Sinh viên đăng nhập lần đầu bị buộc đổi mật khẩu trước khi dùng hệ thống | Sinh viên | Bảo mật |
| VIS-13 | Quản lý mở dashboard thấy số phòng trống, sinh viên nội trú, công nợ và tin nhượng chỗ | Quản lý | Ra quyết định |
| VIS-14 | Quản lý xuất báo cáo Excel nhiều sheet để gửi Ban giám hiệu | Quản lý | Báo cáo |
| VIS-15 | Admin khóa tài khoản hoặc đặt lại mật khẩu khi sinh viên quên | Admin | Quản trị |

## 10. Nguyên tắc thiết kế

1. **Đúng nghiệp vụ trước, đẹp sau:** mọi ràng buộc quan trọng phải nằm ở backend/CSDL, không chỉ ở giao diện.
2. **Một nguồn dữ liệu:** mọi màn hình đọc từ API, không lưu bản sao rời rạc.
3. **Thao tác nhiều bước phải nguyên tử:** duyệt đơn, duyệt nhượng chỗ, nhập Excel chạy trong transaction.
4. **Bảo mật mặc định:** mật khẩu băm scrypt, token HS256, phân quyền theo vai trò, buộc đổi mật khẩu lần đầu.
5. **Thông báo có ngữ cảnh:** gửi đúng người, đúng thời điểm, không spam toàn hệ thống.
6. **Dễ vận hành:** một lệnh `npm run dev` cho phát triển, một lệnh `npm start` cho bản build; SQLite không cần hạ tầng phức tạp.

## 11. Rủi ro tầm nhìn

| Rủi ro | Ảnh hưởng | Biện pháp |
|---|---|---|
| Khách hàng thay đổi quy tắc nhượng chỗ/phí giữa kỳ | Phải sửa nghiệp vụ muộn | Chốt quy tắc ở Sprint 2, tách cấu hình đơn giá qua biến môi trường |
| Dữ liệu Excel đầu vào không sạch | Nhập lỗi, mất thời gian đối soát | File mẫu chuẩn, kiểm tra từng dòng, trả file kết quả có sheet lỗi |
| Sinh viên quên mật khẩu | Không đăng nhập được | Admin đặt lại mật khẩu; buộc đổi lần đầu |
| Khối lượng dữ liệu tăng | Chậm dashboard | Đánh index, giới hạn 1.000 dòng/lần nhập, có test hiệu năng |
| Phụ thuộc Node.js bản mới (`node:sqlite`) | Khó chạy trên máy cũ | Ghi rõ yêu cầu Node ≥ 22.5 trong README |

## 12. Liên kết tài liệu

- Phỏng vấn khách hàng: [01-bien-ban-phong-van.md](01-bien-ban-phong-van.md)
- Phạm vi chi tiết: [03-scope-statement.md](03-scope-statement.md)
- Product Backlog & user story: [02-product-backlog.md](02-product-backlog.md)
- Ma trận truy vết: [22-traceability.md](22-traceability.md)
- Kiến trúc & API: [06-kien-truc.md](06-kien-truc.md)
