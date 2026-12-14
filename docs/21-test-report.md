# Báo cáo kiểm thử & bằng chứng – Hệ thống Quản lý Ký túc xá

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – IT3180, Nhóm 10 |
| Người phụ trách | Phạm Mạnh Hùng (PM / Kiểm thử) |
| Phiên bản | 1.0 – 14/12/2026 |
| Phạm vi | Sprint 1, Sprint 2, Sprint 3 và bổ sung 3.5 |
| Kế hoạch gốc | [08-test-plan.md](08-test-plan.md) |
| Kết quả tổng hợp | **17/17 test tích hợp PASS** · **1 test hiệu năng PASS** · **41/41 checklist UI PASS** · **0 bug Critical/Major mở** |

Tài liệu này là **báo cáo thực thi kiểm thử** (test execution report) kèm **bằng chứng**, **báo cáo lỗi** và **checklist hồi quy** – các đầu mục còn thiếu so với checklist. Kế hoạch, phạm vi và ánh xạ Acceptance Criteria → Test case vẫn nằm tại `docs/08`.

## 1. Tóm tắt điều hành

| Chỉ số | Kết quả | Ngưỡng | Đánh giá |
|---|---|---|---|
| Test tự động | 17 pass / 0 fail / 1 skip (opt-in) | ≥ 90% pass | ✅ Đạt |
| Test hiệu năng nhập 1.000 dòng | 13,10 giây (lần chạy 14/12); 15,50 giây (10/12) | < 30 giây | ✅ Đạt |
| Checklist giao diện thủ công | 41/41 | 100% | ✅ Đạt |
| Kịch bản demo end-to-end | 4 nhóm (Sprint 1, 2, 3, bổ sung) | 100% | ✅ Đạt |
| Bug Critical/Major mở | 0 | 0 | ✅ Đạt |
| Build production | Thành công, 330,06 kB JS (gzip 86,76 kB) | Không lỗi | ✅ Đạt |
| Thời gian chạy toàn bộ test | 4,17 giây | < 60 giây | ✅ Đạt |

**Kết luận:** Hệ thống đạt tiêu chí thoát của Sprint 1–3. Sprint 4 tiếp tục UAT với khách hàng và rà soát bảo mật theo `docs/18` mục 5.

## 2. Phạm vi & môi trường

| Thành phần | Cấu hình |
|---|---|
| Hệ điều hành | Windows 11 (máy thành viên nhóm) |
| Node.js | v24.19.0 |
| npm | 11.17.0 |
| CSDL test | File SQLite tạm trong `os.tmpdir()`, tạo mới mỗi lần chạy |
| Trình duyệt | Chrome / Edge bản mới nhất |
| Lệnh chạy | `npm test` (từ thư mục gốc) |
| Test hiệu năng | `$env:RUN_IMPORT_PERF="1"; node --test server/test/import-perf.test.js` |
| Cô lập dữ liệu | Đặt `process.env.DB_PATH` trước khi import app; xóa file sau khi chạy |

## 3. Kết quả kiểm thử tự động

**Lệnh:** `npm test`
**Thời điểm:** 14/12/2026
**Kết quả:** `tests 18 · pass 17 · fail 0 · skipped 1 · duration 4.169 s`

| # | Test case | Tệp | Thời gian | Kết quả |
|---|---|---|---|---|
| 1 | Đăng nhập 3 vai trò và từ chối mật khẩu sai | `integration.test.js` | 210,3 ms | ✅ Pass |
| 2 | Phân quyền: chỉ thấy/được làm đúng chức năng của vai trò | `integration.test.js` | 34,5 ms | ✅ Pass |
| 3 | CRUD tòa nhà – phòng – giường và tìm phòng trống | `integration.test.js` | 60,5 ms | ✅ Pass |
| 4 | CRUD hồ sơ sinh viên và tra cứu theo MSSV / tên / lớp | `integration.test.js` | 53,3 ms | ✅ Pass |
| 5 | Luồng đăng ký ở & xếp chỗ: gửi đơn, duyệt, gán giường, chống trùng | `integration.test.js` | 445,4 ms | ✅ Pass |
| 6 | Thống kê, quản lý tài khoản và đặt lại mật khẩu | `integration.test.js` | 131,4 ms | ✅ Pass |
| 7 | Hợp đồng: xem, gia hạn, chuyển phòng, trả phòng và lưu lịch sử | `integration.test.js` | 197,4 ms | ✅ Pass |
| 8 | Hóa đơn: tính tiền phòng/điện/nước, thanh toán và phân quyền | `integration.test.js` | 48,2 ms | ✅ Pass |
| 9 | Thông báo: quản lý đăng, sinh viên nhận và phân quyền | `integration.test.js` | 73,2 ms | ✅ Pass |
| 10 | Yêu cầu sửa chữa: sinh viên gửi, quản lý cập nhật trạng thái | `integration.test.js` | 146,7 ms | ✅ Pass |
| 11 | Nhượng chỗ: chặn điều kiện sai, duyệt và cập nhật giường/hợp đồng | `integration.test.js` | 188,1 ms | ✅ Pass |
| 12 | Tin nhượng chỗ công khai: đăng tin, nhận chỗ, duyệt và thông báo | `integration.test.js` | 388,6 ms | ✅ Pass |
| 13 | Dashboard Sprint 2, Sprint 3 và xuất Excel | `integration.test.js` | 71,6 ms | ✅ Pass |
| 14 | Nhập Excel: phân quyền và tải file mẫu | `import-change-password.test.js` | 319,5 ms | ✅ Pass |
| 15 | Nhập Excel: tạo tài khoản, báo lỗi từng dòng, giữ MSSV số 0 đầu | `import-change-password.test.js` | 210,1 ms | ✅ Pass |
| 16 | Đăng nhập tài khoản mới, bắt buộc đổi mật khẩu và vô hiệu hóa phiên cũ | `import-change-password.test.js` | 772,7 ms | ✅ Pass |
| 17 | Nhập Excel: từ chối file sai định dạng, thiếu cột, quá số dòng, công thức, macro | `import-change-password.test.js` | 414,5 ms | ✅ Pass |
| 18 | Hiệu năng: nhập 1000 sinh viên từ Excel trong khoảng 30 giây | `import-perf.test.js` | 13.100 ms (opt-in) | ✅ Pass (khi bật) |

### 3.1. Test hiệu năng (bằng chứng riêng)

```
$env:RUN_IMPORT_PERF="1"; node --test server/test/import-perf.test.js

1000 dòng: 13100 ms (13.10 giây)
✔ 18. Hiệu năng: nhập 1000 sinh viên từ Excel trong khoảng 30 giây (14122.9292ms)
ℹ tests 1 · pass 1 · fail 0 · skipped 0
```

| Lần chạy | Thời gian nhập 1.000 dòng | Ghi chú |
|---|---|---|
| 10/12/2026 | 15,50 giây | Ghi trong `docs/15`, `docs/16` |
| 14/12/2026 | 13,10 giây | Chạy lại khi lập báo cáo này |

> Chênh lệch do cache/CPU; cả hai lần đều đạt ngưỡng < 30 giây.

## 4. Kết quả kiểm thử thủ công

### 4.1. Checklist giao diện (41 mục)

| Sprint | Số mục | Pass | Ghi chú |
|---|---|---|---|
| Sprint 1 | 15 | 15 | Đăng nhập, menu theo vai trò, CRUD, đơn đăng ký |
| Sprint 2 | 12 | 12 | Hợp đồng, hóa đơn, thông báo, sửa chữa, Excel |
| Sprint 3 | 14 | 14 | Tin nhượng chỗ, yêu cầu nhận chỗ, dashboard |
| **Cộng** | **41** | **41** | Chi tiết tại `docs/08` mục 7 |

### 4.2. Kịch bản demo end-to-end

| Nhóm | Số bước | Kết quả | Tài liệu |
|---|---|---|---|
| Sprint 1 – Đăng nhập → phòng/SV → đăng ký ở | 10 | ✅ | `docs/08` mục 8.1; `docs/09` |
| Sprint 2 – Hợp đồng → hóa đơn → thông báo → Excel | 10 | ✅ | `docs/08` mục 8.2 |
| Sprint 3 – Tin nhượng chỗ → yêu cầu → duyệt | 9 | ✅ | `docs/08` mục 8.3 |
| Bổ sung 3.5 – Nhập Excel → đổi mật khẩu | 6 | ✅ | `docs/08` mục 8.4 |
| **Cộng** | **35** | **35/35** | |

## 5. Báo cáo lỗi (Bug report)

| Mã | Sprint | Mô tả | Mức độ | Xử lý | Trạng thái |
|---|---|---|---|---|---|
| BUG-001 | 1 | `node --test test/` không tìm thấy module trên Node 24 | Major | Đổi script sang `node --test` | ✅ Đã sửa |
| BUG-002 | 1 | Seed dùng chuỗi `datetime('now', '-6 days')` làm giá trị cột | Major | Thêm `daysAgo()` tính trong JS | ✅ Đã sửa |
| BUG-003 | 1 | Import `formatMoney` thừa gây cảnh báo lint | Minor | Xóa import | ✅ Đã sửa |
| BUG-004 | 2 | Nút thao tác bảng Hợp đồng bị cắt ở màn hình ~936px | Major | Thêm `table-wrap tight`, nút xếp dọc | ✅ Đã sửa |
| BUG-005 | 2 | Bảng Hóa đơn 9 cột tràn ngang | Minor | Gộp cột chi tiết phí | ✅ Đã sửa |
| BUG-006 | 2 | Số bản ghi hiện “0” khi đang tải | Minor | Chỉ hiện khi `loading = false` | ✅ Đã sửa |
| BUG-007 | 2 | Mã hợp đồng dài bị xuống dòng | Minor | `white-space: nowrap` cho `.mono` | ✅ Đã sửa |
| BUG-008 | 2 | Excel xuất thiếu sheet Sửa chữa | Major | Bổ sung sheet, kiểm tra content-type | ✅ Đã sửa |
| BUG-009 | 3 | Index `ix_notifications_student` tạo trước khi migration thêm cột | Critical | Bỏ index khỏi schema, tạo sau migration | ✅ Đã sửa |
| BUG-010 | 3 | Badge tab “Yêu cầu nhận chỗ” đếm cả yêu cầu đã xử lý | Minor | Chỉ đếm `pending` | ✅ Đã sửa |
| BUG-011 | 3 | Nút “Đăng tin nhượng chỗ” vẫn bật khi đã có tin mở | Minor | Khóa nút + tooltip lý do | ✅ Đã sửa |
| — | 3.5 | Không phát sinh bug Critical/Major; lỗi biên đều bị chặn | — | Test 17 bao phủ | ✅ |

**Tổng hợp:** 11 bug đã sửa (1 Critical, 4 Major, 6 Minor), 0 bug mở.

## 6. Bằng chứng (Evidence)

### 6.1. Lệnh tái tạo

| Bằng chứng | Lệnh | Kết quả mong đợi |
|---|---|---|
| Test tích hợp | `npm test` | 17 pass, 1 skip, 0 fail |
| Test hiệu năng | `$env:RUN_IMPORT_PERF="1"; node --test server/test/import-perf.test.js` | 1 pass, < 30 giây |
| Build production | `npm run build` | `client/dist` có JS/CSS, không lỗi |
| Seed dữ liệu | `npm run seed` | 3 tòa nhà, 8 phòng, 36 giường, 6 sinh viên |
| Chạy hệ thống | `npm run dev` | UI :5173, API :4000 |

### 6.2. Mã băm tệp bằng chứng (SHA-256)

| Tệp | Kích thước | SHA-256 |
|---|---|---|
| `docs/excel/danh_sach_1000_sinh_vien_test.xlsx` | 80.292 B | `a2fcb0be859af51812629ef9d48d8f38df9e237ba29ceae4e9639d46e4c7e6e2` |
| `docs/excel/mau_nhap_sinh_vien.xlsx` | 8.516 B | `80fea74fab66352b2c49e2faec42938c9fed6e51f1abbf108f060d2f309cc0bb` |
| `docs/excel/input.xlsx` | 8.980 B | `e7c4d89f5e5227f99f5783852beefe4e3c6f1ee8f83fa868cfd35dc06f51c5d2` |
| `docs/excel/output.xlsx` | 8.912 B | `7a1032ab46df222ad77f36ee6efc9d74608eba025354722bf3eb1feb32892227` |
| `docs/excel/tai_khoan_sinh_vien_20261210_2151.xlsx` | 55.568 B | `48f93570b1023cb0a933e50651ca67d1b41fc4d619ce07488496b31e42221bcb` |
| `client/dist/assets/index-CQCBwbxv.js` | 330.058 B | `0c447f864b27627a63450e5d065a6d0f59fd1f198a7dc8be1c405d6ec5b04b83` |
| `client/dist/assets/index-BZBSTl-v.css` | 20.939 B | `cb42bd50ba3ea77f6e4bcbf3d3558077202dd84c5cffefb3b9171e7ef53ca9c1` |

> ⚠️ `docs/excel/tai_khoan_sinh_vien_*.xlsx` chứa **mật khẩu tạm dạng plaintext** phục vụ demo. Không đưa tệp này lên git/GitHub; chỉ lưu cục bộ và xóa sau khi bàn giao.

### 6.3. Bằng chứng theo sprint

| Sprint | Test tự động | Thủ công | Bug | Tài liệu |
|---|---|---|---|---|
| Sprint 1 | Test 1–6 | 15 checklist + 10 bước E2E | BUG-001..003 | `docs/10` |
| Sprint 2 | Test 7–13 | 12 checklist + 10 bước E2E | BUG-004..008 | `docs/14` |
| Sprint 3 | Test 12–13 (mở rộng) | 14 checklist + 9 bước E2E | BUG-009..011 | `docs/15` |
| Bổ sung 3.5 | Test 14–18 | 8 bước trình duyệt (6 bước chính + 2 kiểm tra phụ) | Không | `docs/16` |

## 7. Checklist hồi quy (Regression checklist)

Chạy lại trước mỗi buổi demo/bàn giao. Đánh dấu ✅ khi pass.

### 7.1. Nhóm A – Xác thực & phân quyền

- [ ] `admin` / `Admin@123` đăng nhập được, thấy menu Người dùng.
- [ ] `quanly` / `QuanLy@123` đăng nhập được, không thấy menu Người dùng.
- [ ] `sv01` / `SinhVien@123` đăng nhập được, chỉ thấy menu sinh viên.
- [ ] Sai mật khẩu trả 401, thông báo không tiết lộ tài khoản tồn tại.
- [ ] Token hết hạn/`token_version` cũ bị từ chối.
- [ ] Tài khoản `must_change_password=1` bị chặn API khác, chỉ vào được đổi mật khẩu.

### 7.2. Nhóm B – Nghiệp vụ Sprint 1

- [ ] CRUD tòa nhà, phòng, giường; mã không trùng.
- [ ] Không xóa giường đang có người ở.
- [ ] Tra cứu sinh viên theo MSSV/tên/lớp.
- [ ] Gửi đơn → duyệt → gán giường; chặn xếp trùng.
- [ ] Chặn duyệt vào phòng bảo trì/đầy.
- [ ] Hủy/từ chối đơn lưu lý do.

### 7.3. Nhóm C – Nghiệp vụ Sprint 2

- [ ] Tạo hợp đồng khi duyệt đơn; mã `HD-YYYY-NNNN`.
- [ ] Gia hạn, chuyển phòng, trả phòng cập nhật giường + lịch sử.
- [ ] Tính hóa đơn đúng công thức phòng + điện + nước.
- [ ] Chốt kỳ hàng loạt; thanh toán cập nhật `paid_at`.
- [ ] Thông báo đúng đối tượng (all/student/manager).
- [ ] Sinh viên gửi sửa chữa; quản lý cập nhật trạng thái.
- [ ] Xuất Excel 6 sheet, mở được.

### 7.4. Nhóm D – Nghiệp vụ Sprint 3 & bổ sung

- [ ] Sinh viên đăng tin nhượng chỗ; chặn tin trùng/đã có yêu cầu chờ.
- [ ] Sinh viên khác gửi yêu cầu nhận chỗ; chặn tự nhận chỗ mình.
- [ ] Quản lý duyệt: kết thúc HĐ cũ, gán giường, tạo HĐ mới, đóng tin.
- [ ] Thông báo cá nhân cho cả hai bên; người khác không thấy.
- [ ] Tải file mẫu 10 cột.
- [ ] Nhập Excel: tạo tài khoản, báo lỗi từng dòng, giữ MSSV `0` đầu.
- [ ] Chặn file sai định dạng/thiếu cột/quá 1.000 dòng/công thức/macro.
- [ ] Đăng nhập tài khoản mới → buộc đổi mật khẩu → phiên cũ bị vô hiệu.

## 8. Tiêu chí thoát (Exit criteria)

- [x] 100% test tích hợp pass (17/17).
- [x] Test hiệu năng 1.000 dòng pass (< 30 giây).
- [x] 41/41 checklist giao diện pass.
- [x] 35/35 bước demo end-to-end pass.
- [x] 0 bug Critical/Major mở.
- [x] Build production thành công.
- [x] Tài liệu kiểm thử, bug log, bằng chứng và checklist hồi quy đầy đủ.
- [ ] UAT với khách hàng (Sprint 4 – đang thực hiện).

## 9. Rủi ro còn lại

| Rủi ro | Mức độ | Biện pháp |
|---|---|---|
| Dữ liệu demo bị thay đổi sau nhiều lần thử | Trung bình | Chạy `npm run seed` trước demo |
| Test chưa bao phủ frontend tự động | Trung bình | Duy trì checklist hồi quy; cân nhắc Playwright ở Sprint 4 |
| Mật khẩu tạm trong file kết quả Excel | Cao | Không commit; hướng dẫn quản lý đổi mật khẩu ngay; xóa file sau bàn giao |
| Khác phiên bản Node giữa các máy | Thấp | Yêu cầu Node ≥ 22.5, khuyến nghị 24 LTS |
| Chưa có rate limiting cho login/import | Trung bình | Ghi nhận nợ kỹ thuật; xử lý ở Sprint 4 nếu còn thời gian |

## 10. Liên kết

- Kế hoạch kiểm thử: [08-test-plan.md](08-test-plan.md)
- Kịch bản demo: [09-demo-script.md](09-demo-script.md)
- Sprint Backlog: [18-sprint-backlog.md](18-sprint-backlog.md)
- Ma trận truy vết: [22-traceability.md](22-traceability.md)
- Báo cáo Sprint 3: [15-sprint3-report.md](15-sprint3-report.md) · [16-sprint3-bo-sung.md](16-sprint3-bo-sung.md)
