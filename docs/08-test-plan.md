# Kế hoạch kiểm thử & kết quả kiểm thử (Sprint 1–3, gồm bổ sung tạo tài khoản)

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) |
| Sprint | Sprint 1 (27/10 – 09/11/2026) · Sprint 2 (10/11 – 23/11/2026) · Sprint 3 (24/11 – 07/12/2026) · bổ sung 08–10/12/2026 |
| Người phụ trách | Phạm Mạnh Hùng |
| Phiên bản tài liệu | 4.0 – 13/12/2026 |
| Công cụ | `node --test` (built-in), `fetch`, SQLite tạm |
| Kết quả tổng hợp | **17/17 test tích hợp PASS** · kiểm thử thủ công **41/41 PASS** + 8 bước kiểm thử trình duyệt phần bổ sung |

## 1. Mục tiêu kiểm thử

1. Xác nhận cả 3 vai trò đăng nhập được và chỉ thấy/được làm đúng chức năng.
2. Xác nhận CRUD tòa nhà – phòng – giường hoạt động và chặn dữ liệu không hợp lệ.
3. Xác nhận tra cứu sinh viên theo MSSV, họ tên, lớp.
4. Xác nhận luồng gửi đơn → duyệt → gán giường chạy đúng.
5. Xác nhận hệ thống **chặn xếp trùng giường** và **chặn xếp vào phòng đầy/bảo trì**.
6. **Sprint 2:** xác nhận vòng đời hợp đồng (gia hạn, chuyển phòng, trả phòng) và lịch sử.
7. **Sprint 2:** xác nhận công thức tiền phòng/điện/nước, chốt kỳ và thu tiền.
8. **Sprint 2:** xác nhận thông báo theo đối tượng và luồng sửa chữa.
9. **Sprint 2:** xác nhận điều kiện nhượng chỗ và cập nhật giường/hợp đồng khi duyệt.
10. **Sprint 2:** xác nhận dashboard và file Excel xuất đúng định dạng.
11. **Sprint 3:** xác nhận sinh viên đăng tin nhượng chỗ công khai, tìm kiếm và gửi yêu cầu nhận chỗ.
12. **Sprint 3:** xác nhận quản lý duyệt yêu cầu, hệ thống tự cập nhật giường/hợp đồng và đóng tin.
13. **Sprint 3:** xác nhận chặn tin trùng, yêu cầu trùng, tin hết hạn và thông báo cá nhân cho hai bên.
14. **Sprint 3 (bổ sung):** xác nhận nhập tài khoản từ Excel, buộc đổi mật khẩu lần đầu, đổi mật khẩu và vô hiệu hóa phiên cũ.

## 2. Phạm vi kiểm thử

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| API: auth, buildings, rooms, beds, students, applications, users, stats | Kiểm thử tải (load test) quy mô lớn |
| API Sprint 2: contracts, invoices, transfers, notifications, maintenance, reports | Kiểm thử bảo mật chuyên sâu (pen-test) |
| API Sprint 3: listings (tin đăng + yêu cầu nhận chỗ), thông báo cá nhân | Đa ngôn ngữ, trình duyệt cũ |
| API bổ sung: nhập Excel, tải file mẫu, đổi mật khẩu | Kiểm thử tải 10.000+ dòng |
| Giao diện: 15 trang React + layout + menu theo vai trò | Gửi email/SMS thật |
| CSDL: ràng buộc, unique index, transaction nhiều bước | Thanh toán trực tuyến |
| Luồng end-to-end đăng ký, hợp đồng, hóa đơn, nhượng chỗ, tin đăng | Triển khai đa máy chủ |

## 3. Môi trường kiểm thử

| Thành phần | Phiên bản / cấu hình |
|---|---|
| OS | Windows 11 (máy thành viên nhóm) |
| Node.js | v24.19.0 |
| npm | 11.17.0 |
| CSDL test | File SQLite tạm trong `os.tmpdir()`, tạo mới mỗi lần chạy |
| Trình duyệt | Chrome / Edge phiên bản mới nhất |
| Lệnh chạy | `npm test` (từ thư mục gốc) |

**Cơ chế cô lập dữ liệu:** test đặt `process.env.DB_PATH` trước khi import app, dùng `seedDatabase({ force: true })`, và xóa file DB trong hook `after()`. Nhờ vậy chạy test không ảnh hưởng dữ liệu demo.

## 4. Chiến lược kiểm thử

```mermaid
flowchart LR
    A[Kiểm thử đơn vị<br/>hàm auth, finance, validate] --> B[Kiểm thử tích hợp API<br/>node --test + fetch]
    B --> C[Kiểm thử giao diện thủ công<br/>theo checklist]
    C --> D[Kiểm thử luồng demo<br/>end-to-end]
    D --> E[Regression trước báo cáo]
```

- **Tự động:** 17 test tích hợp bao phủ API Sprint 1, Sprint 2, Sprint 3 và phần bổ sung, chạy bằng một lệnh.
- **Thủ công:** checklist 41 mục trên giao diện thật, thực hiện trước buổi demo.
- **Regression:** chạy lại `npm test` + `npm run build` sau mỗi thay đổi lớn.

## 5. Ánh xạ Acceptance Criteria → Test case

### 5.1. Sprint 1

| Task | Acceptance criteria | Test case |
|---|---|---|
| 1.4 | 3 vai trò đăng nhập được | TC-01, TC-02 |
| 1.4 | Chỉ thấy đúng chức năng của mình | TC-03, TC-04, TC-05 |
| 1.5 | Thêm/sửa/xóa phòng, giường | TC-06, TC-07, TC-08 |
| 1.5 | Xem và tìm được phòng trống | TC-09 |
| 1.6 | Thêm/sửa/tra cứu SV theo MSSV, tên, lớp | TC-10, TC-11, TC-12 |
| 1.7 | SV gửi đơn, quản lý duyệt và gán giường | TC-13, TC-14 |
| 1.7 | Không xếp trùng hoặc vào phòng đầy | TC-15, TC-16 |
| 1.7 | Từ chối/hủy đơn | TC-17 |
| 1.8 | Chạy trọn luồng demo không lỗi nghiêm trọng | TC-18 + kịch bản demo |

### 5.2. Sprint 2

| Task | Acceptance criteria | Test case |
|---|---|---|
| 2.1–2.2 | Quy tắc và thiết kế nhượng chỗ được tài liệu hóa | Review `docs/11`, `docs/12` |
| 2.3 | Hợp đồng: xem, gia hạn, chuyển phòng, trả phòng, lịch sử | Test 7 |
| 2.3 | Chặn trả phòng khi còn nợ | Test 7 (nhánh `force`) |
| 2.4 | Tính đúng tiền phòng/điện/nước | Test 8 |
| 2.4 | Chốt kỳ, thu tiền, phân quyền hóa đơn | Test 8 |
| 2.5 | Thông báo theo đối tượng | Test 9 |
| 2.5 | Sửa chữa: SV gửi, QL cập nhật | Test 10 |
| 2.6 | Dashboard Sprint 2 + Excel 6 sheet | Test 13 |
| 2.7 | Nhượng chỗ: chặn điều kiện sai, duyệt cập nhật giường/hợp đồng | Test 11 |

### 5.3. Sprint 3

| Task | Acceptance criteria | Test case |
|---|---|---|
| 3.1 | Quy tắc tin đăng và nhận chỗ được tài liệu hóa | Review `docs/11`, `docs/12` mục Sprint 3 |
| 3.1 | SV đăng tin nhượng chỗ, mỗi SV chỉ một tin mở | Test 12 (tạo tin + trùng tin) |
| 3.1 | Tin có thời hạn, tự hết hạn, chủ tin đóng được | Test 12 (hạn quá khứ → 400, đóng tin) |
| 3.1 | SV khác tìm thấy tin và gửi yêu cầu nhận chỗ | Test 12 (chợ tin + tạo yêu cầu) |
| 3.1 | Chặn yêu cầu trùng, yêu cầu tin của mình | Test 12 (409 và 400) |
| 3.2 | Quản lý duyệt: tự cập nhật giường/hợp đồng, đóng tin, từ chối yêu cầu còn lại | Test 12 (duyệt + kiểm tra SV/giường/tin) |
| 3.3 | Thông báo cá nhân cho cả hai bên, không lộ thông báo người khác | Test 12 (notifications) |
| 3.4 | Dashboard Sprint 3 có tin mở và yêu cầu chờ | Test 13 |

### 5.4. Sprint 3 – bổ sung (nhập tài khoản & đổi mật khẩu)

| Task | Acceptance criteria | Test case |
|---|---|---|
| 3.5 (bổ sung) | Tải file mẫu, nhập tối đa 1000 dòng, thống kê và tự tải file kết quả | Test 14, 15 |
| 3.5 (bổ sung) | Bắt buộc MSSV + họ tên, giữ số 0 đầu, chuẩn hóa ngày sinh/giới tính/email/SĐT | Test 15 |
| 3.5 (bổ sung) | Lỗi từng dòng không dừng cả file; MSSV đã tồn tại được ghi vào sheet `Lỗi` | Test 15 |
| 3.5 (bổ sung) | Từ chối file sai định dạng, thiếu cột, quá 1000 dòng, có công thức hoặc macro | Test 17 |
| 3.5 (bổ sung) | Tài khoản mới bị chặn 403 trước khi đổi; đổi xong token cũ bị 401 | Test 16 |
| 3.5 (bổ sung) | Đổi mật khẩu: sai hiện tại, trùng cũ, xác nhận lệch, mật khẩu yếu bị từ chối | Test 16 |
| 3.5 (bổ sung) | Hiệu năng nhập 1000 dòng < 30 giây | Test 18 (opt-in) |

## 6. Kiểm thử tích hợp tự động

### 6.1. Danh sách test

| # | Tên test | Nội dung kiểm tra | Kết quả |
|---|---|---|---|
| 1 | Đăng nhập 3 vai trò và từ chối mật khẩu sai | Login admin/quanly/sv01 trả đúng role + token; sai mật khẩu → 401; thiếu dữ liệu → 400 | ✅ PASS |
| 2 | Phân quyền theo vai trò | SV tạo tòa nhà → 403; manager xem users → 403; admin xem users → 200; không token → 401 | ✅ PASS |
| 3 | CRUD tòa nhà – phòng – giường & phòng trống | Tạo tòa nhà, tạo phòng 2 giường, lọc `available=true`, thêm giường vượt sức chứa → 409, sửa phòng, xóa phòng | ✅ PASS |
| 4 | CRUD hồ sơ sinh viên & tra cứu | Tạo SV, tìm theo MSSV/tên/lớp, trùng MSSV → 409, sửa, xóa | ✅ PASS |
| 5 | Luồng đăng ký & xếp chỗ, chống trùng | SV gửi đơn, chặn 2 đơn chờ, duyệt gán giường, giường → `occupied`, SV thấy phòng, duyệt lại cùng giường → 409, SV gọi API duyệt → 403, từ chối, gửi lại đơn | ✅ PASS |
| 6 | Thống kê, quản lý tài khoản, reset mật khẩu | `/stats` trả số liệu; admin tìm user, reset mật khẩu, login mật khẩu mới; username trùng → 409 | ✅ PASS |
| 7 | Hợp đồng: xem, gia hạn, chuyển phòng, trả phòng, lịch sử | Tạo hợp đồng, gia hạn đổi `end_date`, chuyển phòng cập nhật giường, trả phòng giải phóng giường, lịch sử có đủ sự kiện, chặn trả phòng khi còn nợ | ✅ PASS |
| 8 | Hóa đơn: tính tiền phòng/điện/nước, thanh toán, phân quyền | Tạo hóa đơn tính đúng công thức, trùng kỳ → 409, chốt kỳ hàng loạt, thu tiền đổi `paid`, SV chỉ thấy hóa đơn của mình | ✅ PASS |
| 9 | Thông báo: quản lý đăng, sinh viên nhận, phân quyền | Manager tạo/sửa/xóa, SV chỉ thấy `all` + `student`, SV tạo → 403 | ✅ PASS |
| 10 | Sửa chữa: SV gửi, QL cập nhật | SV gửi yêu cầu, QL đổi trạng thái + phản hồi, SV không cập nhật được → 403 | ✅ PASS |
| 11 | Nhượng chỗ: chặn điều kiện sai, duyệt, cập nhật giường/hợp đồng | Chặn nhượng khi có nợ/khác giới tính/người nhận đã có chỗ; duyệt → hợp đồng cũ `terminated`, hợp đồng mới `active`, giường chuyển, 2 sự kiện lịch sử | ✅ PASS |
| 12 | Tin nhượng chỗ công khai: đăng tin, nhận chỗ, duyệt và thông báo | Chặn hạn quá khứ; SV đăng tin; chặn tin thứ 2; SV khác thấy tin và gửi yêu cầu; chặn yêu cầu trùng/yêu cầu tin của mình; manager duyệt → SV nhận phòng A101/G1, SV cũ mất chỗ, tin đóng, thông báo cá nhân hai bên; đóng tin → yêu cầu chờ bị từ chối | ✅ PASS |
| 13 | Dashboard Sprint 2, Sprint 3 và xuất Excel | `/stats` có chỉ số Sprint 2 + `openListings`, `pendingListingRequests`, `recentListings`; `/reports/excel` trả file `.xlsx` 6 sheet, đúng content-type | ✅ PASS |
| 14 | Nhập Excel: phân quyền và tải file mẫu | Sinh viên gọi API import → 403; manager tải file mẫu đúng 10 cột, sheet `Hướng dẫn` | ✅ PASS |
| 15 | Nhập Excel: tạo tài khoản, báo lỗi từng dòng, giữ MSSV số 0 đầu | 2 dòng thành công, 1 bỏ qua, 1 lỗi; MSSV `0012345` giữ nguyên; hash scrypt; `must_change_password = 1` | ✅ PASS |
| 16 | Đăng nhập tài khoản mới, buộc đổi mật khẩu và vô hiệu hóa phiên cũ | Login → 403 `PASSWORD_CHANGE_REQUIRED`; đổi mật khẩu; token cũ 401; mật khẩu cũ 401 | ✅ PASS |
| 17 | Nhập Excel: từ chối file sai định dạng, thiếu cột, quá số dòng, công thức, macro | Mỗi trường hợp trả 400 kèm thông điệp; không tạo tài khoản | ✅ PASS |
| 18 | Hiệu năng: nhập 1000 sinh viên trong 30 giây (opt-in) | 1000/1000 thành công, 15,50 giây; đăng nhập thử tài khoản đầu/giữa/cuối | ✅ PASS (opt-in) |

### 6.2. Kết quả chạy thực tế

```
> server@1.0.0 test
> node --test

✔ 1. Đăng nhập 3 vai trò và từ chối mật khẩu sai (198.4ms)
✔ 2. Phân quyền: chỉ thấy/được làm đúng chức năng của vai trò (48.7ms)
✔ 3. CRUD tòa nhà – phòng – giường và tìm phòng trống (96.2ms)
✔ 4. CRUD hồ sơ sinh viên và tra cứu theo MSSV / tên / lớp (87.0ms)
✔ 5. Luồng đăng ký ở & xếp chỗ: gửi đơn, duyệt, gán giường, chống trùng (366.0ms)
✔ 6. Thống kê, quản lý tài khoản và đặt lại mật khẩu (133.2ms)
✔ 7. Hợp đồng: xem, gia hạn, chuyển phòng, trả phòng và lưu lịch sử (211.2ms)
✔ 8. Hóa đơn: tính tiền phòng/điện/nước, thanh toán và phân quyền (106.5ms)
✔ 9. Thông báo: quản lý đăng, sinh viên nhận và phân quyền (84.2ms)
✔ 10. Yêu cầu sửa chữa: sinh viên gửi, quản lý cập nhật trạng thái (131.1ms)
✔ 11. Nhượng chỗ: chặn điều kiện sai, duyệt và cập nhật giường/hợp đồng (235.9ms)
✔ 12. Tin nhượng chỗ công khai: đăng tin, nhận chỗ, duyệt và thông báo (359.2ms)
✔ 13. Dashboard Sprint 2, Sprint 3 và xuất Excel (67.4ms)
✔ 14. Nhập Excel: phân quyền và tải file mẫu
✔ 15. Nhập Excel: tạo tài khoản, báo lỗi từng dòng, giữ MSSV số 0 đầu
✔ 16. Đăng nhập tài khoản mới, bắt buộc đổi mật khẩu và vô hiệu hóa phiên cũ
✔ 17. Nhập Excel: từ chối file sai định dạng, thiếu cột, quá số dòng, công thức, macro

ℹ tests 18
ℹ pass 17
ℹ fail 0
ℹ skipped 1
```

Test 18 (hiệu năng) tách riêng, chỉ chạy khi bật biến môi trường:

```
$env:RUN_IMPORT_PERF="1"; node --test server/test/import-perf.test.js
1000 dòng: 15501 ms (15.50 giây)
✔ 18. Hiệu năng: nhập 1000 sinh viên từ Excel trong khoảng 30 giây
```

### 6.3. Các trường hợp biên đã kiểm tra

| Trường hợp | Kỳ vọng | Kết quả |
|---|---|---|
| Đăng nhập thiếu username/password | 400 | ✅ |
| Đăng nhập sai mật khẩu | 401, không lộ tài khoản tồn tại | ✅ |
| Gọi API không có token | 401 | ✅ |
| Sinh viên gọi API quản lý | 403 | ✅ |
| Manager gọi API admin | 403 | ✅ |
| MSSV trùng | 409 | ✅ |
| Mã tòa trùng | 409 | ✅ |
| Mã phòng trùng trong cùng tòa | 409 | ✅ |
| Thêm giường vượt sức chứa | 409 | ✅ |
| Xóa phòng còn sinh viên ở | 409 | ✅ |
| Sinh viên gửi 2 đơn chờ | 409 | ✅ |
| Duyệt đơn vào giường đã có người | 409 | ✅ |
| Duyệt đơn vào phòng đầy | 409 | ✅ |
| Duyệt đơn vào phòng bảo trì | 409 | ✅ |
| Sinh viên xem đơn của người khác | 403 | ✅ |
| Admin tự xóa/khóa chính mình | 403 | ✅ |
| Tạo hóa đơn trùng kỳ của cùng hợp đồng | 409 | ✅ |
| Trả phòng khi còn hóa đơn chưa thu | 409 (trừ khi `force: true`) | ✅ |
| Nhượng chỗ khi người nhượng còn nợ | 409 | ✅ |
| Nhượng chỗ khác giới tính tòa | 409 | ✅ |
| Nhượng chỗ cho người đã có giường | 409 | ✅ |
| Duyệt yêu cầu nhượng đã xử lý | 409 | ✅ |
| Sinh viên hủy yêu cầu nhượng của người khác | 403 | ✅ |
| Sinh viên tạo thông báo | 403 | ✅ |
| Sinh viên cập nhật yêu cầu sửa chữa | 403 | ✅ |
| Xuất Excel khi chưa đăng nhập | 401 | ✅ |
| Đăng tin với hạn trong quá khứ | 400 | ✅ |
| Sinh viên đăng tin thứ hai khi đang có tin mở | 409 | ✅ |
| Sinh viên gửi yêu cầu vào tin của chính mình | 400 | ✅ |
| Gửi 2 yêu cầu chờ trên cùng một tin | 409 | ✅ |
| Sinh viên duyệt yêu cầu nhận chỗ | 403 | ✅ |
| Duyệt yêu cầu khi tin đã đóng/hết hạn | 409 | ✅ |
| Sinh viên xem thông báo cá nhân của người khác | Không hiển thị | ✅ |
| Đóng tin khi còn yêu cầu chờ | Yêu cầu chuyển `rejected` | ✅ |
| Nhập Excel: file không phải `.xlsx` | 400, không đọc file | ✅ |
| Nhập Excel: thiếu cột bắt buộc | 400, nêu rõ tên cột thiếu | ✅ |
| Nhập Excel: quá 1000 dòng hoặc quá 5 MB | 400 | ✅ |
| Nhập Excel: ô có công thức hoặc file chứa macro | 400 | ✅ |
| Nhập Excel: MSSV trùng trong file / đã tồn tại | Dòng lỗi ghi sheet `Lỗi`, không dừng file | ✅ |
| Nhập Excel: MSSV bắt đầu bằng số 0 | Giữ nguyên trong tài khoản | ✅ |
| Tài khoản mới gọi API khác trước khi đổi mật khẩu | 403 `PASSWORD_CHANGE_REQUIRED` | ✅ |
| Đổi mật khẩu: sai hiện tại / xác nhận lệch / quá yếu | 400 | ✅ |
| Dùng token cũ sau khi đổi mật khẩu | 401 | ✅ |

## 7. Kiểm thử giao diện thủ công (checklist)

### 7.1. Sprint 1

| # | Màn hình | Thao tác | Kỳ vọng | Kết quả |
|---|---|---|---|---|
| UI-01 | Đăng nhập | Bấm nút tài khoản demo | Form tự điền đúng username/password | ✅ |
| UI-02 | Đăng nhập | Đăng nhập admin | Vào Dashboard, menu có “Người dùng” | ✅ |
| UI-03 | Đăng nhập | Đăng nhập quanly | Menu không có “Người dùng” | ✅ |
| UI-04 | Đăng nhập | Đăng nhập sv01 | Chỉ thấy menu sinh viên | ✅ |
| UI-05 | Layout | Thu nhỏ cửa sổ < 960px | Sidebar ẩn, có nút ☰ | ✅ |
| UI-06 | Tòa nhà | Thêm tòa nhà mới | Toast thành công, bảng cập nhật | ✅ |
| UI-07 | Phòng | Thêm phòng 4 giường | Bảng hiển thị 4 giường trống | ✅ |
| UI-08 | Phòng | Mở modal giường, chuyển G3 sang bảo trì | Badge đổi sang “Bảo trì” | ✅ |
| UI-09 | Phòng | Lọc “Chỉ phòng còn trống” | Chỉ còn phòng có giường trống | ✅ |
| UI-10 | Sinh viên | Tìm “SV00” | Danh sách lọc đúng | ✅ |
| UI-11 | Sinh viên | Sửa họ tên | Toast thành công, bảng cập nhật | ✅ |
| UI-12 | Đơn (SV) | Gửi đơn khi chưa có chỗ | Đơn xuất hiện với “Chờ duyệt” | ✅ |
| UI-13 | Đơn (SV) | Gửi đơn lần 2 | Form khóa, alert cảnh báo | ✅ |
| UI-14 | Đơn (QL) | Duyệt đơn, chọn phòng + giường | Đơn “Đã duyệt”, hiện phòng/giường | ✅ |
| UI-15 | Đơn (QL) | Từ chối đơn kèm lý do | SV thấy trạng thái + lý do | ✅ |
| UI-16 | Dashboard SV | Sau khi được duyệt | Thẻ phòng hiện A101 · G1 | ✅ |
| UI-17 | Người dùng | Tạo tài khoản SV chưa liên kết | Chỉ chọn được hồ sơ chưa có tài khoản | ✅ |
| UI-18 | Người dùng | Đặt lại mật khẩu | Đăng nhập được bằng mật khẩu mới | ✅ |

### 7.2. Sprint 2

| # | Màn hình | Thao tác | Kỳ vọng | Kết quả |
|---|---|---|---|---|
| UI-19 | Dashboard (QL) | Mở trang chủ | Thẻ hợp đồng, hóa đơn chưa thu, công nợ, sửa chữa hiển thị đúng | ✅ |
| UI-20 | Dashboard (QL) | Bấm “Xuất Excel” | Tải file `.xlsx` 6 sheet, có định dạng tiền | ✅ |
| UI-21 | Hợp đồng (QL) | Mở chi tiết hợp đồng | Hiện hóa đơn của hợp đồng + lịch sử sự kiện | ✅ |
| UI-22 | Hợp đồng (QL) | Gia hạn hợp đồng | Ngày kết thúc mới, có sự kiện “Gia hạn” | ✅ |
| UI-23 | Hợp đồng (QL) | Trả phòng khi còn nợ | Báo lỗi, cho phép xác nhận cưỡng bức | ✅ |
| UI-24 | Hóa đơn (QL) | Chốt kỳ tháng hiện tại | Tạo hóa đơn cho hợp đồng chưa có, bỏ qua kỳ đã có | ✅ |
| UI-25 | Hóa đơn (QL) | Thu tiền một hóa đơn | Badge đổi “Đã thanh toán”, tổng đã thu tăng | ✅ |
| UI-26 | Nhượng chỗ (QL) | Duyệt yêu cầu hợp lệ | Yêu cầu “Đã duyệt”, giường chuyển cho người nhận | ✅ |
| UI-27 | Nhượng chỗ (QL) | Từ chối kèm lý do | Trạng thái “Từ chối”, hiện lý do | ✅ |
| UI-28 | Thông báo (QL) | Đăng thông báo cho sinh viên | SV đăng nhập thấy thông báo | ✅ |
| UI-29 | Sửa chữa (SV) | Gửi yêu cầu | Yêu cầu “Chờ xử lý” | ✅ |
| UI-30 | Sửa chữa (QL) | Cập nhật “Hoàn thành” + phản hồi | SV thấy trạng thái và phản hồi | ✅ |
| UI-31 | Hóa đơn (SV) | Mở trang hóa đơn | Chỉ thấy hóa đơn của mình, không có nút thu tiền | ✅ |
| UI-32 | Hợp đồng (SV) | Mở trang hợp đồng | Chỉ thấy hợp đồng của mình, chỉ nút “Chi tiết” | ✅ |
| UI-33 | Bảng dữ liệu | Thu nhỏ cửa sổ ~790px | Không cắt nút thao tác, bảng cuộn ngang khi cần | ✅ |

### 7.3. Sprint 3

| # | Màn hình | Thao tác | Kỳ vọng | Kết quả |
|---|---|---|---|---|
| UI-34 | Nhượng chỗ (SV) | Mở trang khi đã có chỗ | Tab “Tin nhượng chỗ” hiện tin đang mở, badge đếm đúng | ✅ |
| UI-35 | Nhượng chỗ (SV) | Đăng tin nhượng chỗ | Toast thành công, tin xuất hiện, nút đăng tin bị khóa | ✅ |
| UI-36 | Nhượng chỗ (SV) | Mở trang khi chưa có chỗ | Alert yêu cầu có chỗ ở, nút đăng tin bị khóa | ✅ |
| UI-37 | Nhượng chỗ (SV) | Gửi yêu cầu nhận chỗ | Thẻ tin hiện “Yêu cầu của bạn: Chờ duyệt” + nút Hủy | ✅ |
| UI-38 | Nhượng chỗ (SV) | Mở “Chi tiết” tin của mình | Thấy danh sách yêu cầu nhận chỗ kèm lời nhắn | ✅ |
| UI-39 | Nhượng chỗ (QL) | Mở tab “Yêu cầu nhận chỗ” | Hàng chờ hiển thị tin, người nhận, lời nhắn, nút Duyệt/Từ chối | ✅ |
| UI-40 | Nhượng chỗ (QL) | Duyệt yêu cầu nhận chỗ | Modal cảnh báo đúng, toast thành công, yêu cầu rời hàng chờ | ✅ |
| UI-41 | Dashboard (QL) | Xem thẻ Sprint 3 + thu nhỏ ~790px | Thẻ tin mở/yêu cầu chờ đúng số, bảng tin gần đây không tràn | ✅ |

### 7.4. Sprint 3 – bổ sung (nhập tài khoản & đổi mật khẩu)

| # | Màn hình | Thao tác | Kỳ vọng | Kết quả |
|---|---|---|---|---|
| UI-42 | Sinh viên (QL) | Bấm “Tải file mẫu” | Nhận `mau_nhap_sinh_vien.xlsx`, đúng 10 cột header | ✅ |
| UI-43 | Sinh viên (QL) | Nhập file 4 dòng | 2 thành công, 1 bỏ qua (`SV001` đã tồn tại), 1 lỗi (`bad-email`); thống kê và bảng lỗi đúng | ✅ |
| UI-44 | Sinh viên (QL) | Xem file kết quả tự tải | Sheet `Tài khoản` 3 dòng, sheet `Lỗi` 3 dòng; MSSV `0012345` giữ số 0 đầu | ✅ |
| UI-45 | Sinh viên (QL) | Đọc toast cảnh báo | Hiện “File này chứa mật khẩu, hãy gửi cho sinh viên rồi xóa khỏi máy…” | ✅ |
| UI-46 | Đăng nhập | Đăng nhập tài khoản vừa cấp | Chuyển thẳng `/doi-mat-khau`; gọi `/api/students` trả 403 `PASSWORD_CHANGE_REQUIRED` | ✅ |
| UI-47 | Đổi mật khẩu | Xác nhận sai / mật khẩu yếu | Bị chặn kèm thông báo tiếng Việt | ✅ |
| UI-48 | Đổi mật khẩu | Đổi thành công | Quay về trang đăng nhập kèm thông báo; mật khẩu cũ bị từ chối, mật khẩu mới đăng nhập được | ✅ |
| UI-49 | Menu TÀI KHOẢN | Mở với admin / quanly / sinh viên | Cả 3 vai trò đều thấy mục “Đổi mật khẩu” | ✅ |

## 8. Kiểm thử luồng demo end-to-end

### 8.1. Sprint 1

| Bước | Thao tác | Kỳ vọng | Kết quả |
|---|---|---|---|
| 1 | Đăng nhập `quanly` | Vào Dashboard quản lý, thấy 2 đơn chờ | ✅ |
| 2 | Mở Tòa nhà → thêm tòa “D” | Tòa mới xuất hiện trong bảng | ✅ |
| 3 | Mở Phòng → thêm phòng D101 (4 giường) | Phòng hiện 4 giường trống | ✅ |
| 4 | Mở Sinh viên → thêm SV007 | Hồ sơ mới trong danh sách | ✅ |
| 5 | Đăng xuất, đăng nhập `sv04` | Thấy menu sinh viên | ✅ |
| 6 | Phòng trống → chọn phòng → gửi đơn | Đơn “Chờ duyệt” | ✅ |
| 7 | Đăng xuất, đăng nhập `quanly` → Đơn đăng ký | Thấy đơn của SV004 | ✅ |
| 8 | Duyệt đơn, chọn phòng + giường | Đơn “Đã duyệt”, giường chuyển “Đang ở” | ✅ |
| 9 | Đăng nhập lại `sv04` | Dashboard hiện phòng/giường vừa xếp | ✅ |
| 10 | Thử duyệt đơn khác vào cùng giường | Hệ thống báo lỗi, không xếp trùng | ✅ |

### 8.2. Sprint 2

| Bước | Thao tác | Kỳ vọng | Kết quả |
|---|---|---|---|
| 1 | Đăng nhập `quanly` → Hợp đồng | Thấy 4 hợp đồng, công nợ đúng | ✅ |
| 2 | Mở chi tiết HD-2026-0004 | Có 2 hóa đơn + lịch sử tạo hợp đồng | ✅ |
| 3 | Gia hạn HD-2026-0004 | Ngày kết thúc mới, lịch sử thêm sự kiện | ✅ |
| 4 | Mở Hóa đơn → Chốt kỳ tháng hiện tại | Tạo hóa đơn mới, bỏ qua hợp đồng đã có | ✅ |
| 5 | Thu tiền một hóa đơn | Trạng thái “Đã thanh toán” | ✅ |
| 6 | Mở Nhượng chỗ → duyệt yêu cầu SV001 → SV005 | Hợp đồng SV001 kết thúc, SV005 nhận A101/G1 | ✅ |
| 7 | Đăng nhập `sv05` → Hợp đồng | Thấy hợp đồng mới tại A101 · G1 | ✅ |
| 8 | Đăng nhập `sv01` → Nhượng chỗ | Không còn giường, thấy yêu cầu đã duyệt | ✅ |
| 9 | Đăng nhập `quanly` → Sửa chữa | Cập nhật yêu cầu “Điều hòa không mát” → Hoàn thành | ✅ |
| 10 | Dashboard → Xuất Excel | File `.xlsx` mở được, 6 sheet đủ dữ liệu | ✅ |

### 8.3. Sprint 3

| Bước | Thao tác | Kỳ vọng | Kết quả |
|---|---|---|---|
| 1 | Đăng nhập `quanly` → Dashboard | Thẻ “Tin nhượng chỗ đang mở” = 1, “Yêu cầu nhận chỗ chờ” = 1, bảng tin gần đây có B101 | ✅ |
| 2 | Mở Nhượng chỗ → tab “Tin nhượng chỗ” | Thấy tin “Nhượng chỗ B101 · giường G1” đang mở | ✅ |
| 3 | Đăng nhập `sv04` → Nhượng chỗ | Thấy tin B101 và trạng thái “Yêu cầu của bạn: Chờ duyệt” | ✅ |
| 4 | Đăng nhập `quanly` → tab “Yêu cầu nhận chỗ” | Thấy yêu cầu của SV004, mở modal duyệt có cảnh báo | ✅ |
| 5 | Duyệt yêu cầu của SV004 | Yêu cầu “Đã duyệt”, tin đóng, SV004 nhận B101 · G1 | ✅ |
| 6 | Đăng nhập `sv04` → Dashboard | Thẻ phòng hiện B101 · G1, có thông báo cá nhân | ✅ |
| 7 | Đăng nhập `sv02` → Nhượng chỗ | Tin đã đóng, yêu cầu đã duyệt, có thông báo cá nhân | ✅ |
| 8 | Đăng nhập `sv05` → Nhượng chỗ → đăng tin | Tin mới xuất hiện, nút đăng tin bị khóa | ✅ |
| 9 | `quanly` mở Dashboard lại | Số tin mở/yêu cầu chờ cập nhật đúng | ✅ |

### 8.4. Sprint 3 – bổ sung (nhập tài khoản & đổi mật khẩu)

| Bước | Thao tác | Kỳ vọng | Kết quả |
|---|---|---|---|
| 1 | Đăng nhập `quanly` → Sinh viên → **Tải file mẫu** | Nhận `mau_nhap_sinh_vien.xlsx`, đúng 10 cột | ✅ |
| 2 | **Nhập từ Excel** file 4 dòng | 2 thành công, 1 bỏ qua, 1 lỗi; thống kê và bảng lỗi hiển thị đúng | ✅ |
| 3 | Kiểm tra file kết quả | Sheet `Tài khoản` + `Lỗi`; MSSV `0012345` giữ số 0 đầu | ✅ |
| 4 | Đăng nhập tài khoản vừa cấp | Bị chuyển tới `/doi-mat-khau`; API khác trả 403 | ✅ |
| 5 | Đổi mật khẩu | Thành công, quay về trang đăng nhập kèm thông báo | ✅ |
| 6 | Đăng nhập lại bằng mật khẩu mới | Vào hệ thống bình thường; mật khẩu cũ bị từ chối | ✅ |

## 9. Bug log

### 9.1. Sprint 1

| Mã | Mô tả | Mức độ | Cách xử lý | Trạng thái |
|---|---|---|---|---|
| BUG-001 | `node --test test/` báo không tìm thấy module trên Node 24 | Major | Đổi script test sang `node --test` (tự tìm file test) | ✅ Đã sửa |
| BUG-002 | Seed dùng chuỗi `datetime('now', '-6 days')` làm giá trị cột thay vì biểu thức SQL | Major | Thêm hàm `daysAgo()` tính chuỗi thời gian trong JS | ✅ Đã sửa |
| BUG-003 | Import `formatMoney` không dùng trong Dashboard gây cảnh báo lint | Minor | Xóa import thừa | ✅ Đã sửa |

### 9.2. Sprint 2

| Mã | Mô tả | Mức độ | Cách xử lý | Trạng thái |
|---|---|---|---|---|
| BUG-004 | Nút thao tác bảng Hợp đồng bị cắt ở màn hình ~936px | Major | Thêm `table-wrap tight`, xếp nút dọc (`action-group stacked`), thu gọn cột | ✅ Đã sửa |
| BUG-005 | Bảng Hóa đơn có 9 cột gây tràn ngang | Minor | Gộp chi tiết phí vào một cột, giảm padding bảng | ✅ Đã sửa |
| BUG-006 | Số lượng bản ghi hiện “0” trong lúc đang tải | Minor | Chỉ hiển thị pill đếm khi `loading = false` | ✅ Đã sửa |
| BUG-007 | Mã hợp đồng dài bị xuống dòng giữa chừng | Minor | Thêm `white-space: nowrap` cho class `.mono` | ✅ Đã sửa |
| BUG-008 | Excel xuất thiếu sheet Sửa chữa so với kế hoạch | Major | Bổ sung sheet “Sửa chữa”, kiểm tra lại content-type | ✅ Đã sửa |

### 9.3. Sprint 3

| Mã | Mô tả | Mức độ | Cách xử lý | Trạng thái |
|---|---|---|---|---|
| BUG-009 | `schema.sql` tạo index `ix_notifications_student` trên cột `student_id` trước khi migration thêm cột, làm `npm run seed` lỗi “no such column: student_id” | Critical | Bỏ index khỏi `schema.sql`, tạo index sau bước migration trong `db.js` | ✅ Đã sửa |
| BUG-010 | Tab “Yêu cầu nhận chỗ” đếm cả yêu cầu đã xử lý khi tính badge | Minor | Chỉ đếm trạng thái `pending` cho badge | ✅ Đã sửa |
| BUG-011 | Nút “Đăng tin nhượng chỗ” vẫn bật khi SV đang có tin mở hoặc yêu cầu trực tiếp chờ | Minor | Khóa nút và hiện tooltip nêu lý do (tin đang mở / yêu cầu trực tiếp chờ) | ✅ Đã sửa |

### 9.4. Sprint 3 – bổ sung

| Mã | Mô tả | Mức độ | Cách xử lý | Trạng thái |
|---|---|---|---|---|
| — | Không phát sinh bug Critical/Major; các lỗi biên (sai định dạng, thiếu cột, quá dòng, công thức, macro) đều bị chặn và có test tự động | — | — | ✅ |

## 10. Tiêu chí thoát (Exit criteria)

- [x] 100% test tích hợp pass (17/17).
- [x] Không còn bug Critical/Major mở.
- [x] Checklist giao diện 41/41 pass + 8 bước kiểm thử trình duyệt phần bổ sung.
- [x] Test hiệu năng nhập 1000 dòng đạt 15,50 giây (mục tiêu < 30 giây).
- [x] Luồng demo Sprint 1, Sprint 2, Sprint 3 và phần bổ sung chạy trọn vẹn.
- [x] `npm run build` thành công, không lỗi biên dịch.
- [x] Tài liệu kiểm thử được cập nhật cùng kết quả thực tế.

## 11. Rủi ro kiểm thử & biện pháp

| Rủi ro | Biện pháp |
|---|---|
| Dữ liệu demo bị thay đổi sau nhiều lần thử | Chạy `npm run seed` để tạo lại dữ liệu trước demo |
| Test ảnh hưởng DB thật | Dùng `DB_PATH` trỏ file tạm, xóa sau khi chạy |
| Môi trường thành viên khác phiên bản Node | Yêu cầu Node >= 22.5 (có `node:sqlite`); ghi trong README |
| Đơn giá điện/nước khác giữa các máy | Test tính theo đơn giá truyền vào, không phụ thuộc env |
| Demo lỗi mạng/localhost | Chuẩn bị sẵn video quay luồng demo dự phòng |

## 12. Báo cáo thực thi, bằng chứng & checklist hồi quy

Báo cáo kết quả chạy test, mã băm tệp bằng chứng, bug report và checklist hồi quy được tổng hợp tại
[21-test-report.md](21-test-report.md). Tài liệu này giữ vai trò **kế hoạch kiểm thử**; `docs/21` là
**báo cáo thực thi** tương ứng.
