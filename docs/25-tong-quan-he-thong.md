# Tổng quan hệ thống Quản lý Ký túc xá (QLKTX)

| Thông tin | Nội dung |
|---|---|
| Học phần | IT3180 – Nhập môn Công nghệ phần mềm |
| Nhóm | 10 · 8 thành viên |
| Sản phẩm | Hệ thống Quản lý Ký túc xá (QLKTX) |
| Công nghệ | Node.js 24 · Express 4 · React 18 · Vite 6 · SQLite · ExcelJS |
| Phiên bản tài liệu | 1.0 – 14/12/2026 |
| Mốc dữ liệu | Source hiện tại + `origin/main` (155 commit) |
| Mục đích | **Một file duy nhất** tóm tắt toàn bộ hệ thống: bài toán, phạm vi, kiến trúc, dữ liệu, nghiệp vụ, bảo mật, giao diện, API, kiểm thử, triển khai, kết quả và phân công |

> Tài liệu này là bản tổng hợp. Mỗi mục đều trỏ về file gốc để đọc chi tiết, tránh phải mở 25 tài liệu còn lại.

**Muốn biết gì thì đọc mục nào**

| Câu hỏi | Mục | Tài liệu gốc |
|---|---|---|
| Hệ thống giải quyết bài toán gì, làm tới đâu? | 1–2 | `docs/01`, `docs/02`, `docs/03`, `docs/04` |
| Kiến trúc, công nghệ, API? | 3, 8 | `docs/06` |
| Có những bảng dữ liệu nào? | 4 | `docs/05`, `docs/12` |
| Nghiệp vụ xếp chỗ, hợp đồng, phí, nhượng chỗ? | 5 | `docs/11`, `docs/12`, `docs/13` |
| Bảo mật làm tới đâu? | 6 | `docs/06`, `docs/24` |
| Giao diện có những trang nào? | 7 | `docs/07` |
| Kiểm thử thế nào, còn bug không? | 9 | `docs/08`, `docs/21` |
| Chạy và triển khai ra sao? | 10 | `docs/23` |
| Kết quả, hạn chế, bài học? | 11–13 | `docs/15`, `docs/24` |
| Ai làm gì? | 14 | `docs/18`, `docs/24` |
| Bản trình bày và lời thoại? | 15 | `docs/slides/`, `docs/25` |

---

## 1. Bài toán & mục tiêu

Công tác quản lý ký túc xá trước đây dựa trên Excel rời rạc và trao đổi miệng:

- Xếp chỗ thủ công → dễ trùng giường, khó kiểm tra sức chứa và giới tính tòa.
- Hợp đồng, hóa đơn điện nước tính tay → sai số, khó đối soát.
- Công nợ không gắn với hợp đồng → khó thu, khó xử lý khi trả phòng.
- Nhượng chỗ trao đổi ngoài hệ thống → không có lịch sử, dễ tranh chấp.
- Cuối kỳ tổng hợp báo cáo thủ công, không có số liệu tức thời.
- Đầu năm phải cấp tài khoản cho hàng nghìn sinh viên.

**Mục tiêu của sản phẩm**

1. Số hóa toàn bộ vòng đời nội trú trên một web app: đăng ký ở → duyệt → hợp đồng → hóa đơn → nhượng chỗ/trả phòng.
2. Phục vụ 3 vai trò: **Sinh viên – Quản lý KTX – Admin**, phân quyền ở cả API và giao diện.
3. Tự động hóa xếp chỗ, tính phí, duyệt nhượng chỗ; chống trùng bằng transaction và ràng buộc CSDL.
4. Báo cáo tức thời bằng dashboard và xuất Excel 6 sheet.
5. Cấp tài khoản hàng loạt từ Excel, buộc đổi mật khẩu lần đầu.

**Phạm vi đã chốt:** 19 use case, 20 PBI, 75 endpoint, 15 trang giao diện, 14 bảng dữ liệu.

**Ngoài phạm vi (ghi rõ để không hiểu nhầm là đã làm):** thanh toán online qua ngân hàng/ví, ứng dụng di động native, IoT đọc điện nước, tích hợp LMS/cổng sinh viên, điểm danh bằng thẻ/khuôn mặt, đa ngôn ngữ, BI dashboard nâng cao.

---

## 2. Chức năng & phạm vi theo sprint

### 2.1. Ba vai trò

| Vai trò | Quyền chính |
|---|---|
| **Sinh viên** | Xem phòng trống, gửi/hủy đơn đăng ký, xem hợp đồng – hóa đơn – thông báo của mình, đăng tin nhượng chỗ, gửi yêu cầu nhận chỗ, gửi yêu cầu sửa chữa, đổi mật khẩu |
| **Quản lý KTX** | Quản lý tòa/phòng/giường, hồ sơ sinh viên, duyệt đơn & gán giường, hợp đồng, hóa đơn, duyệt nhượng chỗ, thông báo, sửa chữa, dashboard, xuất Excel |
| **Admin** | Toàn quyền nghiệp vụ + quản lý tài khoản người dùng, đặt lại mật khẩu |

### 2.2. 19 use case

| Nhóm | Use case |
|---|---|
| Nền tảng | UC01 Đăng nhập · UC02 Tòa nhà · UC03 Phòng · UC04 Giường · UC05 Hồ sơ sinh viên · UC11 Quản lý tài khoản |
| Đăng ký ở | UC06 Xem/tìm phòng trống · UC07 Gửi đơn · UC08 Duyệt & gán giường · UC09 Từ chối · UC10 Hủy đơn |
| Tài chính & vận hành | UC12 Thống kê · UC13 Hợp đồng · UC14 Tính phí & hóa đơn · UC15 Thông báo · UC16 Sửa chữa |
| Nhượng chỗ | UC17 Đăng tin · UC18 Gửi yêu cầu nhận chỗ · UC19 Duyệt nhượng chỗ |

### 2.3. Phân bổ 20 PBI / 89 story point

| Sprint | Thời gian | Hạng mục | SP | Nội dung chính |
|---|---|---:|---:|---|
| **Sprint 1** | 27/10 – 09/11/2026 | 8 | 34 | Khảo sát, backlog, use case, ERD 14 bảng, wireframe, đăng nhập & phân quyền, tòa – phòng – giường, hồ sơ sinh viên, đăng ký ở cơ bản |
| **Sprint 2** | 10/11 – 23/11/2026 | 7 | 31 | Chốt 15 quy tắc nhượng chỗ, module nhượng chỗ, hợp đồng, hóa đơn, thông báo, sửa chữa, dashboard + Excel |
| **Sprint 3** | 24/11 – 10/12/2026 | 5 | 24 | Tin đăng nhượng chỗ công khai, duyệt trong transaction, thông báo hai chiều, nhập tài khoản từ Excel, buộc đổi mật khẩu |
| **Cộng** | | **20** | **89** | **20/20 PBI Done (100%)** |

Ba hạng mục PB-20…PB-22 (UAT, tài liệu, demo) thuộc **giai đoạn bàn giao 08–21/12/2026**, nằm ngoài 89 SP phát triển.

---

## 3. Kiến trúc & công nghệ

### 3.1. Kiến trúc 3 lớp

```
Trình duyệt
  React 18 + React Router 6 + Vite 6
  15 trang · 5 component dùng chung · AuthContext + ProtectedRoute
        │  HTTP/JSON · Authorization: Bearer <token>
        ▼
Tầng ứng dụng (Express 4 trên Node.js 24)
  routes/*.js (15 module) → middleware → service → serializers
  auth.js: scrypt + token HS256 · errors.js: HttpError
  transaction(fn): BEGIN IMMEDIATE
        │  SQL đồng bộ (node:sqlite – DatabaseSync)
        ▼
Tầng dữ liệu (SQLite)
  server/data/ktx.db · schema.sql · seed.js · WAL · foreign_keys ON
```

**Đặc điểm**

- Monorepo npm workspaces (`server/`, `client/`), tách frontend/backend qua REST.
- Backend **stateless**: phiên nằm trong token, client lưu `localStorage`.
- SQLite nhúng: không cần cài máy chủ CSDL, clone là chạy, backup bằng copy file.
- Dev: Vite cổng **5173** proxy `/api` sang Express cổng **4000**. Production: Express phục vụ luôn `client/dist` trên cổng 4000.
- Kiến trúc phân lớp + MVC-style: route là controller, `serializers.js` là DTO/model, React là view; nghiệp vụ nằm trong `contracts.js`, `finance.js`, `transferService.js`, `notify.js`, `studentImport.js`.

### 3.2. Công nghệ & lý do chọn

| Thành phần | Công nghệ | Lý do |
|---|---|---|
| Runtime | Node.js 24 | Có sẵn `node:sqlite`, không cần native module |
| Backend | Express 4 | Đơn giản, dễ đọc với nhóm |
| CSDL | SQLite (`DatabaseSync`) | Không cài đặt, file đơn, dễ backup |
| Frontend | React 18 + Vite 6 | Build nhanh, HMR, JSX rõ ràng |
| Định tuyến | React Router 6 | Route lồng nhau + guard theo vai trò |
| Xác thực | scrypt + HMAC-SHA256 tự cài | Không phụ thuộc thư viện JWT ngoài |
| Excel | ExcelJS | Workbook nhiều sheet, định dạng tiền tệ |
| Kiểm thử | `node --test` + `fetch` | Tích hợp sẵn, không cần framework ngoài |

### 3.3. Cấu trúc thư mục rút gọn

```
ktx-management/
├── package.json          # workspaces + dev / seed / test / build
├── server/src/
│   ├── app.js            # Express, mount routes, phục vụ client/dist
│   ├── db.js             # DatabaseSync + initSchema + transaction
│   ├── schema.sql        # 14 bảng, 29 index
│   ├── auth.js           # scrypt, sign/verify token
│   ├── middleware.js     # authenticate, authorize
│   ├── serializers.js    # 14 DTO
│   ├── contracts.js · finance.js · transferService.js · notify.js · studentImport.js
│   └── routes/           # 15 module API
├── client/src/
│   ├── App.jsx · api.js · styles.css
│   ├── auth/AuthContext.jsx
│   ├── components/       # Layout, ProtectedRoute, Toast, ui, icons
│   └── pages/            # 15 trang
├── server/test/          # 3 tệp test
├── docs/                 # 26 tài liệu + wireframes + slides
├── Dockerfile · docker-compose.yml · .github/workflows/ci.yml
└── README.md
```

---

## 4. Mô hình dữ liệu (14 bảng)

| Nhóm | Bảng | Vai trò |
|---|---|---|
| Cơ sở vật chất | `buildings` | Tòa nhà: mã, tên, giới tính (nam/nữ/mixed), số tầng, trạng thái |
| | `rooms` | Phòng thuộc tòa: số phòng, sức chứa, giá/tháng, trạng thái |
| | `beds` | Giường trong phòng: trống / đang ở / bảo trì |
| Người dùng | `students` | MSSV (UNIQUE), họ tên, giới tính, ngày sinh, lớp, khoa, liên hệ, `bed_id` (UNIQUE) |
| | `users` | Tài khoản: username, `password_hash`, vai trò, `token_version`, `must_change_password` |
| Đăng ký & hợp đồng | `applications` | Đơn đăng ký: nguyện vọng tòa/phòng, trạng thái, người duyệt |
| | `contracts` | Hợp đồng nội trú: mã (UNIQUE), sinh viên, giường, thời hạn, trạng thái |
| | `contract_events` | Lịch sử: `created`, `renewed`, `room_changed`, `terminated`, `transferred_out`, `transferred_in` |
| Nhượng chỗ | `bed_transfers` | Yêu cầu nhượng trực tiếp: from/to, trạng thái, phí, người duyệt |
| | `transfer_listings` | Tin đăng công khai: giường, thời hạn (`expires_at`), trạng thái open/closed/expired |
| | `transfer_requests` | Yêu cầu nhận chỗ từ tin đăng: người gửi, trạng thái, ghi chú |
| Tài chính | `invoices` | Hóa đơn theo kỳ: tiền phòng, chỉ số & đơn giá điện/nước, tổng, unpaid/paid |
| Truyền thông & sự cố | `notifications` | Thông báo: đối tượng all/student/manager, ghim, đã đọc |
| | `maintenance_requests` | Sửa chữa: phòng, mô tả, trạng thái pending/in_progress/done |

**Ràng buộc & toàn vẹn**

- `students.mssv` UNIQUE; `students.bed_id` UNIQUE → mỗi giường tối đa một sinh viên.
- `contracts.contract_code` UNIQUE (partial index); `invoices` UNIQUE(`contract_id`, `period`).
- `PRAGMA foreign_keys = ON`, `journal_mode = WAL`; 29 index.
- Migration thêm cột qua các sprint mà không mất dữ liệu: `must_change_password`, `token_version`, cột hóa đơn, `audience` thông báo…
- Xóa tòa/phòng/giường bị chặn khi còn sinh viên hoặc hợp đồng liên quan.

---

## 5. Nghiệp vụ cốt lõi

### 5.1. Đăng ký ở & xếp chỗ

1. Sinh viên xem phòng trống theo tòa, sức chứa, giá.
2. Gửi đơn kèm nguyện vọng; có thể hủy khi còn chờ.
3. Quản lý duyệt và **gán giường cụ thể**; hệ thống chặn trùng giường, phòng đầy, phòng bảo trì/đóng.
4. Từ chối kèm lý do; sinh viên xem được lý do.
5. Duyệt đơn → tự động tạo hợp đồng và ghi `contract_events`.

### 5.2. Hợp đồng

- Tạo khi đơn được duyệt; thời hạn mặc định 12 tháng.
- Nghiệp vụ: **gia hạn**, **chuyển phòng**, **trả phòng/chấm dứt**.
- Mọi thao tác ghi một sự kiện vào `contract_events` để đối soát.
- Mỗi giường chỉ có một hợp đồng đang hiệu lực tại một thời điểm.

### 5.3. Tính phí & hóa đơn

```
tiền phòng = giá phòng/tháng            (tính đủ tháng, không chia ngày)
tiền điện  = max(0, chỉ số cuối − đầu) × 3.500 đ/kWh
tiền nước  = max(0, chỉ số cuối − đầu) × 15.000 đ/m³
tổng       = tiền phòng + tiền điện + tiền nước
```

- Đơn giá đọc từ `ELECTRICITY_PRICE`, `WATER_PRICE`, `TRANSFER_FEE`; **lưu lại vào từng hóa đơn**, đổi giá sau này không tính lại hóa đơn cũ.
- Chốt kỳ hàng loạt: bỏ qua hợp đồng đã có hóa đơn kỳ đó (UNIQUE `contract_id + period`).
- `unpaid` được sửa chỉ số/tiền phòng và ghi nhận thu tiền; `paid` chỉ xem.
- Dashboard 12 chỉ tiêu + xuất Excel 6 sheet; công nợ gắn hợp đồng phục vụ trả phòng/nhượng chỗ.

### 5.4. Nhượng chỗ trực tiếp (15 quy tắc BR-T01…T15)

- Chỉ sinh viên **đang nội trú** (có giường + hợp đồng `active`) được nhượng.
- Người nhận phải `active`, **chưa có giường/hợp đồng**, **cùng giới tính tòa** (bỏ qua nếu `mixed`).
- Người nhượng **không còn nợ**; phòng không bảo trì/đóng; không tự nhượng cho mình.
- Mỗi cặp chỉ một yêu cầu chờ; chỉ quản lý duyệt mới đổi giường.
- Khi duyệt: kết thúc hợp đồng cũ + ghi `transferred_out`, tạo hợp đồng mới cho người nhận + ghi `transferred_in`, giữ **hạn còn lại** của hợp đồng cũ (hết hạn thì +12 tháng).
- Phí nhượng mặc định **0 đ**, lưu trên từng yêu cầu.
- Trạng thái: `pending → approved | rejected | cancelled`; thao tác khác trả 409.

### 5.5. Tin đăng nhượng chỗ công khai (Sprint 3, BR-L01…L12)

Luồng 6 bước: **đăng tin → tìm chỗ → gửi yêu cầu → quản lý duyệt → cập nhật hợp đồng → thông báo hai bên**.

- Mỗi sinh viên chỉ có **một tin mở**; tin có hạn tối đa **90 ngày**, quá hạn tự `expired`.
- Không gửi yêu cầu vào tin của chính mình; mỗi tin chỉ một yêu cầu chờ/người.
- Người gửi phải thỏa BR-T03…T05 (hoạt động, chưa có chỗ, cùng giới tính).
- **Duyệt trong một transaction**: kiểm tra lại toàn bộ điều kiện tại thời điểm duyệt → tạo yêu cầu nhượng tương ứng → chạy luồng BR-T08…T10 → đóng tin → từ chối các yêu cầu còn lại → gửi thông báo.
- Lỗi ở bất kỳ bước nào → rollback, không để dữ liệu nửa vời.

### 5.6. Thông báo & sửa chữa

- Thông báo theo đối tượng `all`, `student`, `manager`; có ghim, tìm kiếm, trạng thái đã đọc.
- Sinh viên chỉ thấy thông báo chung + thông báo cá nhân của mình.
- Duyệt/từ chối nhượng chỗ gửi thông báo cá nhân cho cả người nhượng và người nhận.
- Sửa chữa đi theo `pending → in_progress → done`, sinh viên gửi – quản lý cập nhật.

### 5.7. Nhập tài khoản từ Excel & mật khẩu

- File mẫu **10 cột**: STT, MSSV, họ tên, giới tính, ngày sinh, lớp, khoa, SĐT, email, địa chỉ.
- Giới hạn **5 MB / 1.000 dòng**, chỉ `.xlsx`; kiểm tra ZIP signature, macro `vbaProject.bin`, công thức ở mọi sheet, header bắt buộc.
- Giữ số 0 đầu của MSSV, chuẩn hóa ngày/serial, giới tính; lỗi từng dòng ghi vào sheet `Lỗi` mà không dừng cả file.
- Tạo tài khoản: username = MSSV, mật khẩu 12 ký tự bỏ ký tự dễ nhầm, băm scrypt; kết quả gồm sheet `Tài khoản` + `Lỗi`.
- Hiệu năng thực đo: **1.000 sinh viên trong 13,1 giây** (ngưỡng 30 giây).
- **Nhập nhiều lần thì cộng dồn**, không ghi đè: MSSV mới tạo thêm hồ sơ + tài khoản; MSSV đã có cả hồ sơ và tài khoản bị **bỏ qua** (ghi vào sheet `Lỗi`); MSSV đã có hồ sơ nhưng chưa có tài khoản thì chỉ tạo tài khoản. Giới hạn 1.000 dòng / 5 MB là **mỗi file**, không phải tổng số sinh viên.
- Chưa có hàng đợi hay rate limit: nhập đồng thời nhiều file lớn sẽ tranh CPU/RAM và làm chậm các request khác; nên nhập tuần tự từng file ≤ 1.000 dòng.
- Tài khoản mới có `must_change_password`: mọi API bị chặn trừ `/auth/me` và `/auth/change-password`; mật khẩu mới ≥ 8 ký tự và khác mật khẩu cũ; đổi xong tăng `token_version` để vô hiệu token cũ.

---

## 6. Bảo mật & toàn vẹn dữ liệu

| Lớp | Cách làm |
|---|---|
| Mật khẩu | scrypt + salt ngẫu nhiên 16 byte, lưu `salt:hash`, so sánh `timingSafeEqual`, không lưu plaintext |
| Token | HS256 tự cài đặt, có `iat`, `exp` (mặc định 12 giờ), `token_version` |
| Vô hiệu phiên | Tăng `token_version` khi đổi/đặt lại mật khẩu; `authenticate` nạp lại user mỗi request |
| Phân quyền 2 lớp | API: `authenticate` + `authorize(...roles)`; UI: `ProtectedRoute` + `RequireRole` (chỉ là UX) |
| Cách ly dữ liệu | Sinh viên chỉ đọc hợp đồng/hóa đơn/thông báo của chính mình |
| Chống injection | Prepared statement (`db.prepare`) cho mọi truy vấn |
| Upload | Giới hạn 5 MB / 1.000 dòng, chặn file giả/macro/công thức |
| CORS | Giới hạn theo `CLIENT_ORIGIN` |
| Toàn vẹn nghiệp vụ | 10+ thao tác nhiều bước trong `transaction()` (`BEGIN IMMEDIATE`) + UNIQUE + khóa ngoại |
| Dữ liệu nhạy cảm | Không commit file kết quả chứa mật khẩu tạm; mật khẩu chỉ trả một lần |

---

## 7. Giao diện & trải nghiệm

- **15 trang**: Login; Dashboard, Notifications, ChangePassword; AvailableRooms, Applications, Profile, Contracts, Invoices, Transfers, Maintenance (sinh viên); Buildings, Rooms, Students, Users (quản lý/admin).
- **5 component dùng chung**: `Layout` (sidebar/header/menu theo vai trò), `ProtectedRoute`, `Toast`, `ui.jsx` (PageHeader, Badge, Modal, Field, StatCard…), `icons.jsx`.
- Menu thay đổi theo 3 vai trò; toàn bộ nhãn tiếng Việt.
- Design system thống nhất từ Sprint 1 đến Sprint 3: thẻ, bảng, badge, modal, toast; có trạng thái rỗng, đang tải, lỗi.
- Wireframe 11 màn hình + bản xem trực quan `docs/wireframes/index.html`.

---

## 8. API (75 endpoint)

Base URL: `http://localhost:4000/api`. Mọi endpoint trừ `/health`, `/auth/login` đều cần Bearer token.

| Module | Số endpoint | Endpoint chính |
|---|---:|---|
| Auth | 3 | `POST /login`, `GET /me`, `POST /change-password` |
| Buildings | 5 | CRUD |
| Rooms | 5 | CRUD + `?available=true` |
| Beds | 4 | `GET/POST /`, `PUT/DELETE /:id` |
| Students | 7 | CRUD, `?q=`, `GET /import/template`, `POST /import` |
| Applications | 6 | CRUD + `approve`, `reject`, `cancel` |
| Users | 5 | CRUD + `reset-password` |
| Stats | 1 | `GET /` (12 chỉ tiêu) |
| Contracts | 7 | CRUD + `renew`, `terminate`, `change-room`, `history` |
| Invoices | 7 | CRUD + `generate`, `pay`, `summary` |
| Notifications | 5 | CRUD + đánh dấu đã đọc |
| Maintenance | 4 | `GET/POST /`, `GET/PUT /:id` |
| Transfers | 6 | `GET/POST /`, `approve`, `reject`, `cancel` |
| Listings | 9 | Tin đăng + yêu cầu nhận chỗ + duyệt/từ chối/hủy |
| Reports | 1 | `GET /excel` (6 sheet) |
| **Cộng** | **75** | 15 route module + health check |

---

## 9. Kiểm thử & chất lượng

| Loại | Số lượng | Kết quả |
|---|---:|---|
| Test tích hợp tự động | 17 | 17/17 pass, 0 fail (1 test hiệu năng opt-in riêng) |
| Test hiệu năng nhập Excel | 1 | 1.000 dòng trong 13,10 giây (< 30 giây) |
| Checklist giao diện | 41 | 41/41 pass |
| Kịch bản demo end-to-end | 35 | 35/35 bước pass |
| Bug đã sửa | 11 | 1 Critical, 4 Major, 6 Minor |
| Bug Critical/Major mở | 0 | — |
| Thời gian chạy `npm test` | | 4,17 giây |

**Phạm vi đã kiểm:** 3 vai trò với mã 401/403 đúng ma trận quyền; CRUD và ràng buộc dữ liệu; transaction nhiều bước có rollback; nhập Excel 1.000 dòng; các lỗi file (sai định dạng, thiếu cột, macro, công thức); build production.

**Bug Critical duy nhất (BUG-009):** index `ix_notifications_student` được tạo trước khi migration thêm cột → bài học: migration phải chạy trước index và mọi câu lệnh phụ thuộc cột mới.

Bằng chứng chi tiết (log, SHA-256, checklist hồi quy): `docs/21-test-report.md`.

---

## 10. Triển khai & vận hành

### 10.1. Chạy local

```bash
npm install
npm run seed     # tùy chọn, server tự seed lần đầu
npm run dev      # giao diện 5173 + API 4000
```

### 10.2. Production không Docker

```bash
npm ci
npm run build    # tạo client/dist
npm start        # Express phục vụ API + giao diện tại http://localhost:4000
```

### 10.3. Docker & CI

```bash
docker compose up -d --build   # http://localhost:4000, healthcheck /api/health
docker compose logs -f app
docker compose down            # giữ volume dữ liệu
```

- `Dockerfile` multi-stage, `docker-compose.yml` mount volume `/data` cho SQLite, healthcheck gọi `/api/health`.
- GitHub Actions (`.github/workflows/ci.yml`): `npm ci` → `npm test` (17 pass, 1 skip) → `npm run build`.
- **Sao lưu**: `PRAGMA wal_checkpoint(TRUNCATE)` rồi copy `ktx.db`; phục hồi bằng cách copy file backup vào `DB_PATH` và khởi động lại.
- Docker chưa cài trên máy phát triển nên image chưa được chạy thử thực tế; cấu hình đã sẵn sàng.

### 10.4. Biến môi trường

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | `4000` | Cổng API |
| `DB_PATH` | `server/data/ktx.db` | File SQLite |
| `JWT_SECRET` | `ktx-dev-secret-change-me` | Khóa ký token (phải đổi khi dùng thật) |
| `TOKEN_TTL_SECONDS` | `43200` | Hạn token 12 giờ |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS |
| `ELECTRICITY_PRICE` | `3500` | đ/kWh |
| `WATER_PRICE` | `15000` | đ/m³ |
| `TRANSFER_FEE` | `0` | đ/lần nhượng |

Server không đọc `.env`; đặt biến trực tiếp trong shell.

---

## 11. Kết quả đạt được

| Chỉ số | Giá trị |
|---|---|
| Sprint hoàn thành | 3 sprint, **89/89 SP** |
| PBI hoàn thành | **20/20** (8 + 7 + 5) |
| Endpoint REST | **75** (15 route module) |
| Trang giao diện | **15** + 5 component dùng chung |
| Bảng dữ liệu | **14**, 29 index, 14 DTO |
| Dòng mã | 5.481 backend (29 tệp) · 8.321 frontend (24 tệp) · 1.458 test (3 tệp) |
| Kiểm thử | 17/17 pass · 41/41 checklist UI · 35/35 bước demo · 0 bug Critical/Major mở |
| Hiệu năng nhập Excel | 1.000 dòng trong 13,1 giây |
| Build production | 330,06 kB JS · 20,94 kB CSS (gzip 86,76 kB · 4,96 kB) |
| Commit trên `origin/main` | **155** (121 non-merge + 34 merge) |
| Tài liệu | **26** tệp Markdown trong `docs/` |

**Sản phẩm bàn giao:** source server + client chạy được bản build production; CSDL 14 bảng kèm dữ liệu demo và tài khoản mẫu; 26 tài liệu phân tích – thiết kế – kiểm thử – triển khai; ma trận truy vết PBI → UC → API/UI → test; Dockerfile, docker-compose, GitHub Actions CI; bộ slide Sprint 1–3, báo cáo BTL 18 slide, kịch bản thuyết trình và video demo 08:08 (`ktx.mp4`, 573,8 MB – file local, chưa đưa lên GitHub).

---

## 12. Hạn chế & hướng phát triển

| Hạn chế | Ảnh hưởng | Hướng xử lý |
|---|---|---|
| Chưa có link demo công khai (chạy local) | Khó truy cập từ xa | Deploy Docker lên VPS/cloud + HTTPS |
| Chưa có test frontend tự động | Rủi ro hồi quy UI | Bổ sung Playwright/Vitest |
| Chưa có rate limiting cho login/import | Nguy cơ brute-force | Middleware giới hạn tần suất |
| Chưa có logging tập trung, audit log đầy đủ | Khó truy vết sự cố | Logger + request id + audit log |
| SQLite chỉ phù hợp một tiến trình | Khó scale ngang | Chuyển PostgreSQL khi cần |
| Thông báo chỉ trong hệ thống | Người dùng ít online dễ bỏ lỡ | Tích hợp email/SMS qua outbox + worker |
| Một số route còn viết SQL trực tiếp | Khó tái sử dụng | Tách repository đầy đủ |
| Giới hạn 1.000 dòng/lần nhập | File lớn phải tách | Job nền hoặc streaming |

**Ba việc ưu tiên tiếp theo:** (1) deploy công khai có tên miền + HTTPS; (2) test giao diện tự động; (3) rate limiting, audit log và backup định kỳ. Sau đó mới tính PostgreSQL và email/SMS.

---

## 13. Bài học kinh nghiệm

**Kỹ thuật**

1. Migration phải chạy **trước** index và mọi câu lệnh phụ thuộc cột mới (nguyên nhân bug Critical duy nhất).
2. Khi duyệt phải **kiểm tra lại điều kiện ngay trong transaction**, vì dữ liệu có thể đổi giữa lúc tạo và lúc duyệt.
3. Lưu **bối cảnh tại thời điểm phát sinh** (đơn giá, phí, giường) để hóa đơn/lịch sử không bị tính lại sai.
4. Dùng ràng buộc CSDL (UNIQUE, FK) làm chốt chặn cuối, không chỉ tin vào kiểm tra ở tầng ứng dụng.
5. Tách nghiệp vụ khỏi route (facade/service) giúp luồng nhượng chỗ gọn và dễ test.
6. Băm scrypt và xử lý theo lô giúp nhập 1.000 tài khoản chỉ còn 13 giây.

**Quy trình**

1. Tài liệu hóa quy tắc nghiệp vụ **trước khi code** (15 quy tắc nhượng chỗ, 12 quy tắc tin đăng).
2. Chốt giả định với khách hàng để tránh làm lại (phí nhượng, thời hạn hợp đồng, cùng giới tính).
3. Chia việc theo **luồng nghiệp vụ** thay vì theo tầng.
4. Demo cuối mỗi sprint để phát hiện lệch sớm.
5. Đo hiệu năng bằng test riêng, có ngưỡng cụ thể thay vì cảm tính.
6. Giữ checklist hồi quy và bug log để không tái phát lỗi cũ.

---

## 14. Phân công nhóm

| Thành viên | Vai trò | WBS chính | SP | Commit | Đóng góp trọng tâm |
|---|---|---|---:|---:|---|
| Phạm Mạnh Hùng | PM / Kiểm thử | 1.8, 2.6, 3.4, 4.1 | 11 | 6 | Điều phối 3 sprint; test plan, bug log, báo cáo sprint; dashboard & Excel; slide; UAT |
| Hà Văn Hùng | BA | 1.1, 2.1, 4.3 | 5 | 7 | Phỏng vấn, Product Backlog, Scope; quy tắc nhượng chỗ; tài liệu & báo cáo |
| Phan Phạm Tuấn Anh | Kiến trúc & CSDL | 1.2, 2.2, 4.2 | 8 | 25 | Use Case, ERD, schema 14 bảng, kiến trúc, API, UML, patterns, deployment, bảo mật |
| Ngô Đức Thắng | UI/UX | 1.3, 2.5 | 10 | 5 | Wireframe, layout, design system; giao diện thông báo & sửa chữa |
| Lê Vĩnh Quốc | Fullstack | 1.4, 2.3, 3.1 | 16 | 19 | Đăng nhập & phân quyền; hợp đồng; tin nhượng chỗ công khai |
| Nguyễn Trọng Đăng | Backend | 1.5 (+2.7.1) | 5 | 24 | Tòa – phòng – giường; slide Sprint 3; hỗ trợ demo |
| Đặng Minh Cường | Backend | 1.6, 2.4, 3.3 | 16 | 22 | Hồ sơ sinh viên; tính phí & hóa đơn; điều kiện nhượng chỗ; nhập Excel |
| Trần Xuân Trọng | Backend | 1.7, 2.7, 3.2 | 13 | 13 | Đăng ký ở & xếp chỗ; duyệt nhượng chỗ trong transaction; test tích hợp |
| **Cộng** | | | **89** | **155** | |

Chi tiết WBS và story point từng hạng mục: `docs/18-sprint-backlog.md`, `docs/24-engineering-summary.md`.

---

## 15. Bản đồ tài liệu & lệnh nhanh

### 15.1. 26 tài liệu trong `docs/`

| # | Tài liệu | Nội dung |
|---|---|---|
| 01 | Biên bản phỏng vấn | Câu hỏi & trả lời, yêu cầu chức năng/phi chức năng |
| 02 | Product Backlog | 20 PBI, acceptance criteria, DoR/DoD, trạng thái |
| 03 | Scope Statement | Phạm vi, mốc thời gian, rủi ro, sản phẩm bàn giao |
| 04 | Use Case | 3 tác nhân, UC01–UC19, đặc tả chi tiết |
| 05 | ERD | Sơ đồ 14 bảng, từ điển dữ liệu, quy tắc toàn vẹn |
| 06 | Kiến trúc & API | Kiến trúc 3 lớp, 75 endpoint, ma trận phân quyền |
| 07 | Wireframe | 11 wireframe + bản xem trực quan |
| 08 | Kế hoạch kiểm thử | Test case, kết quả, bug log |
| 09 | Kịch bản demo | 35 bước demo, tài khoản, phương án dự phòng |
| 10 | Báo cáo Sprint 1 | Kết quả, chỉ số, bài học |
| 11 | Quy tắc nhượng chỗ | 15 quy tắc BR-T + 12 quy tắc tin đăng BR-L |
| 12 | Thiết kế nhượng chỗ | Máy trạng thái, ERD bổ sung, luồng transaction |
| 13 | Quy tắc tính phí | Công thức, đơn giá, chốt kỳ, công nợ |
| 14 | Báo cáo Sprint 2 | Kết quả, chỉ số, bài học |
| 15 | Báo cáo Sprint 3 | Kết quả, chỉ số, hướng phát triển |
| 16 | Bổ sung Sprint 3 | Nhập Excel, đổi mật khẩu, quyết định kỹ thuật |
| 17 | Product Vision | Tầm nhìn, elevator pitch, mục tiêu SMART, 15 kịch bản |
| 18 | Sprint Backlog | WBS, người phụ trách, story point, burn-up |
| 19 | UML Diagrams | 6 loại biểu đồ (Use Case, Activity, Class, Sequence, Component, Deployment) |
| 20 | Design Patterns | 14 mẫu có trong code + nợ kỹ thuật |
| 21 | Báo cáo kiểm thử | Kết quả, bug, SHA-256 bằng chứng, checklist hồi quy |
| 22 | Ma trận truy vết | PBI → UC → API/UI → Test, độ bao phủ 75 endpoint |
| 23 | Deployment Guide | Local, production, Docker, CI, backup – phục hồi |
| 24 | Tổng hợp kỹ thuật | Thống kê định lượng, phân công, đóng góp |
| 25 | Kịch bản thuyết trình | Phân vai, lời thoại 18 slide, Q&A dự phòng |
| 26 | **Tổng quan hệ thống** | **File này – bản tóm tắt duy nhất** |

### 15.2. Tài khoản demo

| Vai trò | Username | Password |
|---|---|---|
| Admin | `admin` | `Admin@123` |
| Quản lý KTX | `quanly` | `QuanLy@123` |
| Sinh viên | `sv01` … `sv06` | `SinhVien@123` |

### 15.3. Lệnh thường dùng

```bash
npm install        # cài dependencies
npm run seed       # dữ liệu mẫu
npm run dev        # API 4000 + giao diện 5173
npm test           # 17 test + 1 skip
npm run build      # build client/dist
npm start          # production tại cổng 4000
docker compose up -d --build
```

### 15.4. Bản trình bày

- `docs/slides/Báo cáo BTL.pptx` – 18 slide báo cáo tổng kết (theme HUST).
- `docs/slides/Sprint 1|2|3 Review*.pptx` – slide từng sprint.
- `docs/25-script-bao-cao-btl.md` – lời thoại, phân vai, timeline ~17 phút + Q&A.
- `docs/09-demo-script.md` – 35 bước demo; video demo `ktx-management/ktx.mp4` (08:08, 573,8 MB, chưa đưa lên GitHub).

---

*Tài liệu tổng hợp từ chính các file trong `docs/` và source code tại thời điểm 14/12/2026. Khi số liệu thay đổi, cập nhật file gốc tương ứng trước, sau đó cập nhật mục 11 của file này.*
