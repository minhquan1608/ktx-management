# Báo cáo bổ sung Sprint 3 – Nhập tài khoản từ Excel & đổi mật khẩu

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – Nhóm 10 |
| Sprint | Sprint 3 – Hạng mục bổ sung 3.5: nhập tài khoản sinh viên từ Excel & đổi mật khẩu |
| Thời gian | 08/12/2026 – 10/12/2026 (bổ sung sau Sprint Review 08/12) |
| Buổi review | Sprint 3 Review – 13/12/2026 |
| Sprint Goal | Quản lý nhập hàng loạt hồ sơ + tài khoản sinh viên từ Excel; mọi người dùng đổi được mật khẩu, tài khoản cấp lần đầu bắt buộc đổi trước khi dùng hệ thống |
| Kết quả | **Hoàn thành toàn bộ phạm vi · 17/17 test tích hợp pass · test hiệu năng 1000 dòng đạt 15,5 giây** |

## 1. Tóm tắt điều hành

Phần bổ sung của Sprint 3 gồm hai năng lực vận hành còn thiếu:

1. **Nhập sinh viên từ Excel** – quản lý KTX tải file mẫu, điền danh sách, hệ thống kiểm tra từng dòng,
   tạo hồ sơ và tài khoản sinh viên (tên đăng nhập = MSSV) với mật khẩu ngẫu nhiên an toàn, rồi tự động
   trả về file kết quả chứa mật khẩu một lần.
2. **Đổi mật khẩu & buộc đổi lần đầu** – mọi vai trò có màn hình đổi mật khẩu; tài khoản vừa được cấp
   (`must_change_password = 1`) bị chặn ở cả backend lẫn frontend cho tới khi đổi xong.

Kết quả kiểm thử: **17/17 test tích hợp pass** (4 test mới cho nhập Excel/đổi mật khẩu), **1 test hiệu năng
1000 dòng pass với 15,50 giây** (mục tiêu < 30 giây), frontend build thành công. Luồng giao diện được kiểm
tra thực tế trên trình duyệt: tải file mẫu, nhập file 4 dòng (2 thành công, 1 bỏ qua, 1 lỗi), tự tải file
kết quả, đăng nhập tài khoản mới, bị chuyển tới màn hình đổi mật khẩu, đổi mật khẩu và đăng nhập lại.

## 2. Kết quả theo từng hạng mục

| Hạng mục | Kết quả | Bằng chứng |
|---|---|---|
| Nhập sinh viên từ Excel (template, upload, tiến trình, thống kê) | ✅ Done | `studentImport.js`, `routes/students.js`, modal trong `Students.jsx` |
| Kiểm tra dữ liệu từng dòng, không dừng cả file | ✅ Done | Test 15, 17; sheet `Lỗi` trong file kết quả |
| Sinh mật khẩu an toàn, chỉ lưu hash, không lưu plaintext | ✅ Done | `crypto.randomBytes`, `hashPasswordAsync`, kiểm tra CSDL |
| Tài khoản mới: role student, buộc đổi mật khẩu lần đầu | ✅ Done | Test 15, 16; `must_change_password = 1` |
| Đổi mật khẩu cho mọi vai trò | ✅ Done | `POST /api/auth/change-password`, `ChangePassword.jsx` |
| Vô hiệu hóa phiên cũ sau khi đổi mật khẩu | ✅ Done | `users.token_version`, claim `tv` trong JWT, Test 16 |
| Chặn truy cập khi chưa đổi mật khẩu | ✅ Done | `middleware.js` trả 403 `PASSWORD_CHANGE_REQUIRED` |
| Kiểm thử & báo cáo | ✅ Done | 17 test tích hợp + test hiệu năng + báo cáo này |

## 3. Chỉ số phần bổ sung

| Chỉ số | Kế hoạch | Thực tế |
|---|---|---|
| Test tích hợp | ≥ 17 | 17/17 pass (1 test hiệu năng tách riêng, opt-in) |
| Thời gian nhập 1000 dòng | < 30 giây | **15,50 giây** |
| API mới | 3 | `GET /api/students/import/template`, `POST /api/students/import`, `POST /api/auth/change-password` |
| Cột CSDL mới | 2 | `users.must_change_password`, `users.token_version` |
| Thư viện mới | 0 | Tái sử dụng `exceljs@4.4.0`, `node:crypto` |
| Build frontend | Thành công | Thành công (330,06 kB JS, 20,94 kB CSS) |

## 4. Chức năng đã hoàn thành

### 4.1. Nhập sinh viên từ Excel

- Nút **Tải file mẫu** và **Nhập từ Excel** trong trang Quản lý hồ sơ sinh viên.
- File mẫu gồm sheet `Danh sách sinh viên` (đúng 10 cột theo thứ tự yêu cầu, 2 dòng ví dụ, định dạng Text
  cho cột số thứ tự / mssv / sđt) và sheet `Hướng dẫn`.
- Chỉ nhận file `.xlsx`; kiểm tra chữ ký ZIP `PK`, chặn file giả, file rỗng, file chứa `vbaProject.bin`
  (macro) và mọi ô có công thức.
- Header so khớp không phân biệt hoa/thường, tự trim và gộp khoảng trắng; thiếu cột bắt buộc thì từ chối
  toàn bộ file và nêu rõ tên cột thiếu.
- Giới hạn 5 MB và 1000 dòng dữ liệu, thông báo lỗi rõ ràng.
- Bỏ qua dòng hoàn toàn trống; MSSV và SĐT đọc dạng text để giữ số 0 đầu.
- Giới tính nhận Nam/Nữ (không phân biệt hoa/thường); ngày sinh nhận ô Date của Excel, serial number,
  `dd/mm/yyyy` hoặc `yyyy-mm-dd`.
- Kiểm tra từng dòng: thiếu MSSV/họ tên, email sai, SĐT sai, ngày sinh không hợp lệ, giới tính không hợp lệ,
  MSSV trùng trong file, MSSV đã tồn tại.
- MSSV đã có hồ sơ nhưng chưa có tài khoản → chỉ tạo tài khoản, **không ghi đè hồ sơ**.
- Mỗi dòng được lưu trong một transaction riêng (hồ sơ + tài khoản); lỗi một dòng không làm hỏng các dòng khác.
- Kết quả trả về: thống kê tổng / thành công / bỏ qua / lỗi, thời gian xử lý, danh sách lỗi và file `.xlsx`
  base64 để trình duyệt tự tải xuống.
- File kết quả: sheet `Tài khoản` với đúng 5 cột `số thứ tự | mssv | họ và tên | tài khoản | mật khẩu`,
  chỉ chứa dòng thành công, giữ số thứ tự gốc; sheet `Lỗi` (`số dòng | mssv | lý do`) khi có lỗi hoặc dòng
  bị bỏ qua. Header in đậm, nền màu, đóng băng dòng đầu; cột mssv/tài khoản/mật khẩu định dạng Text.
- Tên file: `tai_khoan_sinh_vien_YYYYMMDD_HHmm.xlsx`.
- Chống Excel/CSV injection: giá trị bắt đầu bằng `= + - @` (hoặc tab/CR) được thêm tiền tố `'` và định dạng Text.
- Mật khẩu: 12 ký tự, có chữ hoa, chữ thường, chữ số; loại bỏ ký tự dễ nhầm `0 O 1 l I`; sinh bằng
  `crypto.randomBytes` (không dùng `Math.random`), băm song song bằng scrypt async.
- Không ghi log mật khẩu, không lưu file kết quả trên server; plaintext chỉ tồn tại trong bộ nhớ và file trả về.

### 4.2. Đổi mật khẩu

- Màn hình **Đổi mật khẩu** trong menu TÀI KHOẢN cho cả admin, quản lý và sinh viên.
- Kiểm tra: mật khẩu hiện tại đúng, mật khẩu mới ≠ mật khẩu cũ, xác nhận khớp, tối thiểu 8 ký tự và có cả
  chữ cái lẫn chữ số; thông báo lỗi tiếng Việt cụ thể.
- Băm bằng đúng thuật toán scrypt hiện có; cập nhật `password_hash`, đặt `must_change_password = 0`.
- Tăng `token_version` để vô hiệu hóa toàn bộ JWT cũ; người dùng được đưa về trang đăng nhập kèm thông báo
  “Đổi mật khẩu thành công. Vui lòng đăng nhập lại bằng mật khẩu mới.”
- Sau khi đổi, mật khẩu cũ không còn đăng nhập được; token cũ trả 401.

### 4.3. Buộc đổi mật khẩu lần đầu

- `users.must_change_password = 1` cho mọi tài khoản do nhập Excel tạo.
- Backend: middleware `authenticate` chặn mọi API trừ `/api/auth/me` và `/api/auth/change-password`,
  trả `403` với `details.code = PASSWORD_CHANGE_REQUIRED`.
- Frontend: `AuthContext` nhận mã lỗi, `ProtectedRoute` chuyển hướng tới `/doi-mat-khau`; đăng nhập tài khoản
  bắt buộc đổi cũng vào thẳng màn hình này.
- Sau khi đổi thành công, mọi trang hoạt động bình thường.

## 5. Thiết kế & quyết định kỹ thuật

| Quyết định | Lý do |
|---|---|
| Tái sử dụng `exceljs` | Đã có sẵn trong server, hỗ trợ đọc/ghi, định dạng Text và kiểm tra công thức |
| Upload bằng `express.raw` + header `X-File-Name` | Tránh thêm `multer`; giới hạn 5 MB ngay ở body parser |
| Trả file kết quả dạng base64 trong JSON | Không tạo file tạm trên server, không cần endpoint tải riêng, không lưu plaintext |
| `hashPasswordAsync` dùng scrypt cùng tham số | Giữ tương thích hash cũ, tận dụng threadpool để băm song song |
| `users.token_version` | JWT là stateless; tăng version là cách đơn giản để vô hiệu hóa phiên cũ |
| Giữ nguyên MSSV (chỉ trim) | Yêu cầu tên đăng nhập = MSSV nguyên bản, kể cả số 0 đầu |
| Dòng bị bỏ qua ghi vào sheet `Lỗi` | Người dùng cần biết lý do; cột `lý do` phân biệt “đã tồn tại” với lỗi dữ liệu |
| Migration bằng `addColumn` trong `db.js` | CSDL demo hiện có được nâng cấp tại chỗ, không cần xóa dữ liệu |

### Migration CSDL

- CSDL mới: `schema.sql` đã có 2 cột `must_change_password` (mặc định 0) và `token_version` (mặc định 0).
- CSDL cũ: `db.js` tự thêm cột khi khởi động (`ALTER TABLE ... ADD COLUMN` nếu thiếu).
- Sau khi nâng cấp, token cũ không có claim `tv` sẽ không hợp lệ → người dùng cần đăng nhập lại một lần.
  Đây là hành vi có chủ đích để đảm bảo phiên cũ không vượt qua kiểm tra phiên bản.

## 6. Kiểm thử thực tế

### 6.1. Test tự động

```
npm test
✔ 14. Nhập Excel: phân quyền và tải file mẫu
✔ 15. Nhập Excel: tạo tài khoản, báo lỗi từng dòng, giữ MSSV số 0 đầu
✔ 16. Đăng nhập tài khoản mới, bắt buộc đổi mật khẩu và vô hiệu hóa phiên cũ
✔ 17. Nhập Excel: từ chối file sai định dạng, thiếu cột, quá số dòng, công thức, macro
✔ 1–13. Các test Sprint 1–3 (không hồi quy)
ℹ tests 18 · pass 17 · fail 0 · skipped 1 (test hiệu năng opt-in)
```

Test hiệu năng (bật riêng):

```
$env:RUN_IMPORT_PERF="1"; node --test server/test/import-perf.test.js
1000 dòng: 15501 ms (15.50 giây)
✔ 18. Hiệu năng: nhập 1000 sinh viên từ Excel trong khoảng 30 giây
```

Test 18 còn đăng nhập thử tài khoản đầu – giữa – cuối (`PERF0001`, `PERF0501`, `PERF1001`), xác nhận cả ba
đăng nhập được và đều có `mustChangePassword = true`; kiểm tra CSDL chỉ chứa hash và đúng 1000 tài khoản.

### 6.2. Kiểm thử giao diện thực tế

| Bước | Kết quả |
|---|---|
| Tải file mẫu | Nhận `mau_nhap_sinh_vien.xlsx` (8.516 bytes), đúng 10 cột header |
| Nhập file 4 dòng | 2 thành công, 1 bỏ qua (`SV001` đã tồn tại), 1 lỗi (`bad-email`); hiển thị đúng thống kê và bảng lỗi |
| File kết quả | Tự tải `tai_khoan_sinh_vien_20261210_2140.xlsx`; sheet `Tài khoản` 3 dòng, sheet `Lỗi` 3 dòng; MSSV `0012345` giữ nguyên số 0 |
| Cảnh báo bảo mật | Hiển thị đúng câu “File này chứa mật khẩu, hãy gửi cho sinh viên rồi xóa khỏi máy…” |
| Đăng nhập tài khoản bắt buộc đổi | Vào thẳng `/doi-mat-khau`; gọi `/api/students` trả 403 `PASSWORD_CHANGE_REQUIRED` |
| Đổi mật khẩu | Xác nhận sai bị chặn; đổi thành công quay về đăng nhập kèm thông báo |
| Sau khi đổi | Mật khẩu cũ bị từ chối; mật khẩu mới đăng nhập được, vào trang chủ bình thường |

### 6.3. Kiểm tra bảo mật dữ liệu

- `password_hash` có dạng `salt:hash`, không chứa mật khẩu gốc; truy vấn `NOT LIKE '%:%'` trả 0 dòng.
- Log server/test chỉ in thời gian xử lý, không in mật khẩu hay nội dung file kết quả.
- Sau kiểm thử, chạy lại `npm run seed` để đưa CSDL demo về trạng thái sạch.

## 7. Danh sách file thay đổi

**Backend**

- `server/src/studentImport.js` (mới) – đọc/kiểm tra Excel, sinh & băm mật khẩu, ghi transaction, tạo file kết quả và file mẫu.
- `server/src/routes/students.js` – 2 endpoint import/template, giới hạn quyền manager/admin.
- `server/src/routes/auth.js` – claim `tv`, endpoint đổi mật khẩu.
- `server/src/middleware.js` – kiểm tra `token_version`, chặn khi buộc đổi mật khẩu.
- `server/src/auth.js` – `hashPasswordAsync`.
- `server/src/schema.sql`, `server/src/db.js` – 2 cột mới + migration.
- `server/src/serializers.js` – trả `mustChangePassword`.
- `server/src/app.js` – thông báo lỗi khi file quá 5 MB.
- `server/test/import-change-password.test.js`, `server/test/import-perf.test.js` (mới).

**Frontend**

- `client/src/pages/Students.jsx` – nút tải mẫu, modal nhập Excel, tiến trình, thống kê, bảng lỗi, tự tải kết quả.
- `client/src/pages/ChangePassword.jsx` (mới) – màn hình đổi mật khẩu.
- `client/src/pages/Login.jsx` – thông báo sau đổi mật khẩu, điều hướng khi bắt buộc đổi.
- `client/src/api.js`, `client/src/auth/AuthContext.jsx`, `client/src/components/ProtectedRoute.jsx`, `client/src/App.jsx`, `client/src/components/Layout.jsx` – nhận diện mã lỗi, route và menu.
- `client/src/components/Toast.jsx`, `client/src/components/icons.jsx`, `client/src/styles.css` – toast cảnh báo, icon và giao diện mới.

**Tài liệu**

- `README.md`, `docs/15-sprint3-report.md`, `docs/16-sprint3-bo-sung.md`.

## 8. Cách chạy & kiểm thử

```powershell
# Cài đặt (nếu chưa)
npm install

# Chạy dev (API 4000 + web 5173)
npm run dev

# Test tích hợp
npm test

# Test hiệu năng 1000 dòng (tùy chọn)
$env:RUN_IMPORT_PERF="1"; node --test server/test/import-perf.test.js

# Build frontend
npm run build
```

Không cần migration thủ công: server tự thêm 2 cột khi khởi động. Người dùng hiện tại chỉ cần đăng nhập lại
một lần sau khi cập nhật.

## 9. Ghi chú & hạn chế

- Hệ thống chưa có bảng audit log nên chưa ghi log “ai nhập, khi nào, file nào” theo yêu cầu điều kiện; khi bổ
  sung audit log có thể gắn vào `processStudentImport`.
- Mật khẩu gốc chỉ tồn tại trong bộ nhớ trong thời gian xử lý và trong file kết quả người dùng tải về; server
  không lưu file.
- Giới hạn 5 MB / 1000 dòng là cấu hình cố định trong `studentImport.js`; có thể nâng nếu cần nhưng cần đo lại
  thời gian băm scrypt.
- Dòng “bỏ qua” (MSSV đã tồn tại) được ghi vào sheet `Lỗi` để người nhập biết lý do, không tính là lỗi dữ liệu.
- File kết quả chứa mật khẩu dạng plaintext theo yêu cầu; cần nhắc người dùng gửi và xóa file sau khi dùng.
- Kế hoạch Agile Excel đã cập nhật hạng mục 3.5 (5 SP) thuộc Sprint 3, Sprint 3 nâng lên 24 SP.
