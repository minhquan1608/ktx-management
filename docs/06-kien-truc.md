# Kiến trúc hệ thống & đặc tả API

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) |
| Phiên bản | 1.1 – Sprint 2 |
| Người lập | Phan Phạm Tuấn Anh (Kiến trúc & CSDL) |
| Công nghệ | Node.js 24 + Express 4 + React 18 (Vite 6) + SQLite (`node:sqlite`) + ExcelJS |

## 1. Kiến trúc tổng thể (3 lớp)

```
┌──────────────────────────────────────────────────────────────┐
│                    TRÌNH DUYỆT (Browser)                     │
│  React 18 + React Router 6 + Vite                            │
│  Trang: Đăng nhập, Dashboard, Tòa nhà, Phòng, SV, Đơn, Users,       │
│         Hợp đồng, Hóa đơn, Nhượng chỗ, Thông báo, Sửa chữa         │
└───────────────────────────┬──────────────────────────────────┘
                            │ HTTP/JSON (fetch)
                            │ Authorization: Bearer <token>
┌───────────────────────────▼──────────────────────────────────┐
│                   TẦNG ỨNG DỤNG (Express)                    │
│  app.js → routes/*.js → middleware.js → serializers.js        │
│  auth.js (scrypt + token HS256), errors.js (HttpError)        │
│  transaction() bọc thao tác xếp chỗ                           │
└───────────────────────────┬──────────────────────────────────┘
                            │ SQL đồng bộ (DatabaseSync)
┌───────────────────────────▼──────────────────────────────────┐
│                     TẦNG DỮ LIỆU (SQLite)                    │
│  server/data/ktx.db · schema.sql · seed.js                   │
└──────────────────────────────────────────────────────────────┘
```

**Đặc điểm kiến trúc**

- **Tách frontend/backend** rõ ràng, giao tiếp qua REST API JSON.
- **Monorepo npm workspaces**: `server/` và `client/` dùng chung `package.json` gốc.
- **Stateless backend**: mọi trạng thái phiên nằm trong token; token lưu ở `localStorage` phía client.
- **SQLite nhúng**: không cần cài máy chủ CSDL, cả nhóm clone là chạy được.
- **Transaction `BEGIN IMMEDIATE`** cho nghiệp vụ duyệt đơn để chống xếp trùng giường.

## 2. Cấu trúc thư mục

```
ktx-management/
├── package.json              # npm workspaces + script dev/seed/test/build
├── README.md
├── docs/                     # tài liệu Sprint 1 (01 → 10), Sprint 2 (11 → 14), wireframes, slides
├── server/
│   ├── package.json
│   ├── data/ktx.db           # CSDL SQLite (sinh tự động, không commit)
│   ├── src/
│   │   ├── index.js          # khởi động server + seed lần đầu
│   │   ├── app.js            # khởi tạo Express, mount routes, error handler
│   │   ├── config.js         # PORT, DB_PATH, JWT_SECRET, đơn giá điện/nước, phí nhượng
│   │   ├── db.js             # DatabaseSync + initSchema + transaction
│   │   ├── schema.sql        # toàn bộ schema CSDL
│   │   ├── auth.js           # hashPassword, verifyPassword, signToken, verifyToken
│   │   ├── middleware.js     # authenticate, authorize(...roles)
│   │   ├── errors.js         # HttpError + helper 400/401/403/404/409
│   │   ├── serializers.js    # chuyển row snake_case → DTO camelCase
│   │   ├── contracts.js      # createContract, logContractEvent, addMonths, today
│   │   ├── finance.js        # calculateInvoice, currentPeriod, roundMoney
│   │   ├── transferService.js# điều kiện + duyệt nhượng chỗ dùng chung
│   │   ├── notify.js         # tạo thông báo chung/cá nhân
│   │   ├── seed.js           # dữ liệu mẫu + tài khoản demo
│   │   └── routes/
│   │       ├── auth.js         # /api/auth
│   │       ├── buildings.js    # /api/buildings
│   │       ├── rooms.js        # /api/rooms
│   │       ├── beds.js         # /api/beds
│   │       ├── students.js     # /api/students
│   │       ├── applications.js # /api/applications
│   │       ├── contracts.js    # /api/contracts
│   │       ├── invoices.js     # /api/invoices
│   │       ├── transfers.js    # /api/transfers
│   │       ├── listings.js     # /api/listings (Sprint 3)
│   │       ├── notifications.js# /api/notifications
│   │       ├── maintenance.js  # /api/maintenance
│   │       ├── reports.js      # /api/reports
│   │       ├── users.js        # /api/users
│   │       └── stats.js        # /api/stats
│   └── test/integration.test.js
└── client/
    ├── index.html
    ├── vite.config.js        # proxy /api → localhost:4000
    └── src/
        ├── main.jsx
        ├── App.jsx           # định tuyến + RequireRole
        ├── api.js            # fetch wrapper + hàm format
        ├── styles.css        # design system dùng chung
        ├── auth/AuthContext.jsx
        ├── components/
        │   ├── Layout.jsx    # layout + sidebar + menu theo vai trò
        │   ├── ProtectedRoute.jsx
        │   ├── Toast.jsx
        │   ├── icons.jsx     # bộ icon SVG dùng chung
        │   └── ui.jsx        # PageHeader, Badge, Modal, Field, StatCard...
        └── pages/
            ├── Login.jsx
            ├── Dashboard.jsx
            ├── Buildings.jsx
            ├── Rooms.jsx
            ├── Students.jsx
            ├── Applications.jsx
            ├── Contracts.jsx      # Sprint 2
            ├── Invoices.jsx       # Sprint 2
            ├── Transfers.jsx      # Sprint 2 + 3 (tin đăng, yêu cầu nhận chỗ, nhượng trực tiếp)
            ├── Notifications.jsx  # Sprint 2
            ├── Maintenance.jsx    # Sprint 2
            ├── AvailableRooms.jsx
            ├── Profile.jsx
            └── Users.jsx
```

## 3. Công nghệ & lý do chọn

| Thành phần | Công nghệ | Lý do |
|---|---|---|
| Runtime | Node.js 24 | Có sẵn `node:sqlite`, không cần native module |
| Web framework | Express 4 | Đơn giản, quen thuộc, dễ đọc với nhóm |
| CSDL | SQLite (`node:sqlite` – `DatabaseSync`) | Không cài đặt, file đơn, dễ backup |
| Frontend | React 18 + Vite 6 | Build nhanh, HMR, JSX rõ ràng |
| Định tuyến | React Router 6 | Route lồng nhau + bảo vệ theo vai trò |
| Xác thực | scrypt + HMAC-SHA256 token | Không phụ thuộc thư viện ngoài, đủ an toàn cho đồ án |
| Kiểm thử | `node --test` + `fetch` | Tích hợp sẵn, không cần framework ngoài |
| Xuất Excel | ExcelJS | Tạo workbook nhiều sheet, định dạng tiền tệ, không cần Office |

## 4. Luồng xác thực & phân quyền

```mermaid
sequenceDiagram
    participant U as Người dùng
    participant C as React Client
    participant A as Express API
    participant D as SQLite

    U->>C: Nhập username/password
    C->>A: POST /api/auth/login
    A->>D: SELECT * FROM users WHERE username=?
    D-->>A: user (password_hash scrypt)
    A->>A: verifyPassword() + signToken(HS256)
    A-->>C: { token, user, student? }
    C->>C: localStorage.setItem('ktx_token')
    C->>A: GET /api/... (Authorization: Bearer token)
    A->>A: authenticate() → verifyToken + nạp lại user
    A->>A: authorize(roles...) → kiểm tra quyền
    A-->>C: Dữ liệu JSON hoặc 401/403
```

**Quy tắc bảo mật**

1. Mật khẩu băm bằng `scrypt` với salt 16 byte, lưu dạng `salt:hash`.
2. Token HS256 tự cài đặt: `header.payload.signature`, có `iat`/`exp` (mặc định 12 giờ).
3. `authenticate` nạp lại user từ CSDL mỗi request → khóa tài khoản có hiệu lực ngay.
4. Sai đăng nhập trả cùng một thông điệp, không phân biệt tài khoản có tồn tại.
5. Client tự xóa token và điều hướng về `/login` khi nhận 401.
6. `RequireRole` ở client chỉ là lớp UX; quyền thực thi nằm ở `authorize` phía server.

## 5. Ma trận phân quyền

| Chức năng | Sinh viên | Quản lý KTX | Admin |
|---|:---:|:---:|:---:|
| Đăng nhập / xem thông tin bản thân | ✅ | ✅ | ✅ |
| Xem tòa nhà, phòng, giường | ✅ (chỉ đọc) | ✅ | ✅ |
| Thêm/sửa/xóa tòa nhà, phòng, giường | ❌ | ✅ | ✅ |
| Xem/tìm phòng trống | ✅ | ✅ | ✅ |
| Quản lý hồ sơ sinh viên | ❌ | ✅ | ✅ |
| Xem hồ sơ của chính mình | ✅ | — | — |
| Gửi/hủy đơn đăng ký | ✅ | ❌ | ❌ |
| Duyệt/từ chối đơn, gán giường | ❌ | ✅ | ✅ |
| Xem đơn của mình | ✅ | — | — |
| Xem tất cả đơn | ❌ | ✅ | ✅ |
| Dashboard thống kê | ❌ | ✅ | ✅ |
| Quản lý tài khoản người dùng | ❌ | ❌ | ✅ |
| Xem hợp đồng của mình / tất cả | ✅ của mình | ✅ tất cả | ✅ tất cả |
| Gia hạn, chuyển phòng, trả phòng | ❌ | ✅ | ✅ |
| Xem hóa đơn của mình / tất cả | ✅ của mình | ✅ tất cả | ✅ tất cả |
| Tạo/chốt kỳ/thu tiền hóa đơn | ❌ | ✅ | ✅ |
| Tạo yêu cầu nhượng chỗ | ✅ (từ chính mình) | ✅ | ✅ |
| Duyệt/từ chối nhượng chỗ | ❌ | ✅ | ✅ |
| Hủy yêu cầu nhượng chỗ của mình | ✅ | — | — |
| Đăng/sửa/xóa thông báo | ❌ | ✅ | ✅ |
| Xem thông báo theo đối tượng | ✅ | ✅ | ✅ |
| Gửi yêu cầu sửa chữa | ✅ | ❌ | ❌ |
| Cập nhật trạng thái sửa chữa | ❌ | ✅ | ✅ |
| Xuất Excel báo cáo | ❌ | ✅ | ✅ |

## 6. Danh sách API

Base URL: `http://localhost:4000/api`. Mọi endpoint (trừ `/health`, `/auth/login`) yêu cầu `Authorization: Bearer <token>`.

### 6.1. Hệ thống & xác thực

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/health` | Công khai | Kiểm tra API sống |
| POST | `/auth/login` | Công khai | Đăng nhập, trả token + user (+ student nếu là SV) |
| GET | `/auth/me` | Đã đăng nhập | Thông tin người dùng hiện tại |

### 6.2. Tòa nhà

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/buildings` | Đã đăng nhập | Danh sách tòa nhà kèm số phòng |
| GET | `/buildings/:id` | Đã đăng nhập | Chi tiết tòa nhà |
| POST | `/buildings` | manager, admin | Thêm tòa nhà |
| PUT | `/buildings/:id` | manager, admin | Cập nhật tòa nhà |
| DELETE | `/buildings/:id` | manager, admin | Xóa (chặn nếu còn giường đang ở) |

### 6.3. Phòng

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/rooms` | Đã đăng nhập | Danh sách phòng; hỗ trợ `buildingId`, `status`, `q`, `available=true` |
| GET | `/rooms/:id` | Đã đăng nhập | Chi tiết phòng + danh sách giường |
| POST | `/rooms` | manager, admin | Thêm phòng (tự tạo giường theo `bedCount`) |
| PUT | `/rooms/:id` | manager, admin | Cập nhật phòng |
| DELETE | `/rooms/:id` | manager, admin | Xóa phòng (chặn nếu còn người ở) |

### 6.4. Giường

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/beds` | Đã đăng nhập | Danh sách giường; lọc `roomId`, `status` |
| POST | `/beds` | manager, admin | Thêm giường (chặn vượt sức chứa) |
| PUT | `/beds/:id` | manager, admin | Đổi mã/trạng thái (không tự đặt `occupied`) |
| DELETE | `/beds/:id` | manager, admin | Xóa giường (chặn nếu đang có người) |

### 6.5. Sinh viên

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/students` | Đã đăng nhập | Danh sách; lọc `q` (MSSV/tên/lớp), `className`, `status`, `resident` |
| GET | `/students/:id` | Đã đăng nhập | Chi tiết hồ sơ |
| POST | `/students` | manager, admin | Thêm hồ sơ |
| PUT | `/students/:id` | manager, admin | Cập nhật hồ sơ |
| DELETE | `/students/:id` | manager, admin | Xóa (chặn nếu đang nội trú) |

### 6.6. Đơn đăng ký

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/applications` | student | Gửi đơn (tối đa 1 đơn `pending`) |
| GET | `/applications` | Đã đăng nhập | SV chỉ thấy đơn của mình; quản lý thấy tất cả; lọc `status`, `q` |
| GET | `/applications/:id` | Đã đăng nhập | Chi tiết (SV chỉ xem đơn của mình) |
| POST | `/applications/:id/approve` | manager, admin | Duyệt + gán giường (transaction) |
| POST | `/applications/:id/reject` | manager, admin | Từ chối kèm lý do |
| POST | `/applications/:id/cancel` | student | Hủy đơn đang chờ của mình |

### 6.7. Người dùng & thống kê

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/users` | admin | Danh sách tài khoản; lọc `role`, `q` |
| POST | `/users` | admin | Tạo tài khoản |
| PUT | `/users/:id` | admin | Cập nhật vai trò/hồ sơ liên kết/khóa |
| POST | `/users/:id/reset-password` | admin | Đặt lại mật khẩu |
| DELETE | `/users/:id` | admin | Xóa tài khoản (chặn tự xóa & admin cuối) |
| GET | `/stats` | manager, admin | Thống kê tổng quan + danh sách gần đây (đơn, hợp đồng, hóa đơn, sửa chữa) |

### 6.8. Hợp đồng (Sprint 2)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/contracts` | Đã đăng nhập | SV chỉ thấy hợp đồng của mình; lọc `status`, `q`, `expiringSoon` |
| GET | `/contracts/:id` | Đã đăng nhập | Chi tiết + hóa đơn + lịch sử |
| GET | `/contracts/:id/history` | Đã đăng nhập | Danh sách `contract_events` |
| POST | `/contracts` | manager, admin | Tạo hợp đồng thủ công |
| POST | `/contracts/:id/renew` | manager, admin | Gia hạn, cập nhật `end_date` |
| POST | `/contracts/:id/terminate` | manager, admin | Trả phòng; chặn khi còn nợ, hỗ trợ `force: true` |
| POST | `/contracts/:id/change-room` | manager, admin | Chuyển phòng/giường |

### 6.9. Hóa đơn (Sprint 2)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/invoices` | Đã đăng nhập | SV chỉ thấy hóa đơn của mình; lọc `period`, `status`, `q` |
| GET | `/invoices/summary` | Đã đăng nhập | Tổng số, chưa thu, tổng chưa thu, tổng đã thu |
| GET | `/invoices/:id` | Đã đăng nhập | Chi tiết hóa đơn |
| POST | `/invoices` | manager, admin | Tạo một hóa đơn cho hợp đồng |
| POST | `/invoices/generate` | manager, admin | Chốt kỳ cho mọi hợp đồng hiệu lực, bỏ qua kỳ đã có |
| PUT | `/invoices/:id` | manager, admin | Sửa chỉ số/tiền phòng/trạng thái |
| DELETE | `/invoices/:id` | manager, admin | Xóa hóa đơn chưa thu |

### 6.10. Nhượng chỗ (Sprint 2)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/transfers` | Đã đăng nhập | SV chỉ thấy yêu cầu liên quan đến mình; lọc `status` |
| GET | `/transfers/:id` | Đã đăng nhập | Chi tiết yêu cầu |
| POST | `/transfers` | student, manager, admin | Tạo yêu cầu (kiểm tra BR-T01…T07) |
| POST | `/transfers/:id/approve` | manager, admin | Duyệt trong transaction |
| POST | `/transfers/:id/reject` | manager, admin | Từ chối kèm lý do |
| POST | `/transfers/:id/cancel` | Chủ yêu cầu | Hủy khi còn `pending` |

### 6.11. Tin đăng nhượng chỗ công khai (Sprint 3)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/listings` | Đã đăng nhập | SV thấy tin `open` còn hạn + tin của mình; lọc `q`, `buildingId`, `mine`; manager lọc `status` |
| GET | `/listings/:id` | Đã đăng nhập | Chi tiết tin kèm yêu cầu (chủ tin/manager thấy đầy đủ) |
| POST | `/listings` | student | Đăng tin; cần hợp đồng hiệu lực, không nợ, mỗi SV một tin mở, hạn ≤ 90 ngày |
| POST | `/listings/:id/close` | Chủ tin, manager, admin | Đóng tin, từ chối các yêu cầu đang chờ |
| GET | `/listings/requests` | Đã đăng nhập | Manager thấy toàn bộ; SV thấy yêu cầu mình gửi hoặc gửi tới tin của mình |
| POST | `/listings/:id/requests` | student | Gửi yêu cầu nhận chỗ; chặn tin của mình, trùng yêu cầu, không đủ điều kiện |
| POST | `/listings/:id/requests/:requestId/approve` | manager, admin | Duyệt: tạo nhượng chỗ, cập nhật giường/hợp đồng, đóng tin, từ chối yêu cầu còn lại |
| POST | `/listings/:id/requests/:requestId/reject` | manager, admin | Từ chối kèm lý do |
| POST | `/listings/:id/requests/:requestId/cancel` | Người gửi | Hủy yêu cầu khi còn `pending` |

### 6.12. Thông báo & sửa chữa (Sprint 2, mở rộng Sprint 3)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/notifications` | Đã đăng nhập | Lọc theo `audience` và quyền; tìm kiếm `q` |
| GET | `/notifications/:id` | Đã đăng nhập | Chi tiết |
| POST | `/notifications` | manager, admin | Đăng thông báo |
| PUT | `/notifications/:id` | manager, admin | Cập nhật/ghim |
| DELETE | `/notifications/:id` | manager, admin | Xóa |
| GET | `/maintenance` | Đã đăng nhập | SV chỉ thấy yêu cầu của mình; lọc `status`, `q` |
| GET | `/maintenance/:id` | Đã đăng nhập | Chi tiết |
| POST | `/maintenance` | student | Gửi yêu cầu sửa chữa |
| PUT | `/maintenance/:id` | manager, admin | Cập nhật trạng thái + phản hồi |

### 6.13. Báo cáo (Sprint 2)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/reports/excel` | manager, admin | Xuất workbook 6 sheet: Tổng quan, Hợp đồng, Hóa đơn, Sinh viên nội trú, Công nợ, Sửa chữa |

### 6.14. Định dạng lỗi

```json
{ "error": "Thông điệp tiếng Việt", "details": null }
```

| Mã | Ý nghĩa |
|---|---|
| 400 | Dữ liệu đầu vào không hợp lệ |
| 401 | Chưa đăng nhập / token hết hạn / sai mật khẩu |
| 403 | Không đủ quyền |
| 404 | Không tìm thấy dữ liệu |
| 409 | Xung đột nghiệp vụ (trùng MSSV, giường đã có người, phòng đầy…) |
| 500 | Lỗi máy chủ |

## 7. Thiết kế chống xếp trùng giường

```mermaid
sequenceDiagram
    participant M as Quản lý
    participant A as API
    participant D as SQLite

    M->>A: POST /applications/:id/approve { bedId }
    A->>D: BEGIN IMMEDIATE
    A->>D: SELECT application FOR CHECK
    alt Đơn không pending
        A-->>M: 409 Chỉ duyệt đơn đang chờ
    end
    A->>D: SELECT student, bed + occupied count
    alt Giường đã occupied / phòng đầy / phòng bảo trì
        A-->>M: 409 Không thể xếp chỗ
    end
    A->>D: UPDATE beds SET status='occupied'
    A->>D: UPDATE students SET bed_id=?
    A->>D: UPDATE applications SET status='approved', assigned_bed_id=?
    A->>D: COMMIT
    A-->>M: 200 application
```

Ngoài transaction, CSDL còn có **unique index** `ux_students_bed` trên `students(bed_id)` — lớp bảo vệ cuối cùng ở mức dữ liệu.

## 8. Quy ước mã nguồn & Git

**Đặt tên**

- API/JSON dùng `camelCase`; cột CSDL dùng `snake_case`; chuyển đổi tại `serializers.js`.
- Route file theo danh từ số nhiều (`buildings.js`, `applications.js`).
- Component React đặt tên PascalCase, hook bắt đầu bằng `use`.

**Nhánh Git đề xuất**

| Nhánh | Mục đích |
|---|---|
| `main` | Nhánh ổn định, luôn build & test pass |
| `feature/1.4-auth` | Nhánh cho từng task WBS |
| `fix/<mô-tả>` | Sửa lỗi |

**Commit message:** `<loại>(<phạm vi>): <mô tả ngắn>` — ví dụ `feat(applications): chặn xếp trùng giường`.

## 9. Hướng dẫn chạy

```bash
# 1. Cài dependencies (từ thư mục gốc)
npm install

# 2. Tạo dữ liệu mẫu (tùy chọn – server tự seed lần đầu)
npm run seed

# 3. Chạy đồng thời API (4000) và giao diện (5173)
npm run dev

# 4. Kiểm thử tích hợp
npm test

# 5. Build frontend production
npm run build
```

| Thành phần | URL |
|---|---|
| Giao diện | http://localhost:5173 |
| API | http://localhost:4000/api |
| Health check | http://localhost:4000/api/health |

**Biến môi trường (tùy chọn)**

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | 4000 | Cổng API |
| `DB_PATH` | `server/data/ktx.db` | Đường dẫn file SQLite |
| `JWT_SECRET` | `ktx-dev-secret-change-me` | Khóa ký token |
| `TOKEN_TTL_SECONDS` | 43200 | Thời hạn token (12 giờ) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Origin cho CORS |
| `ELECTRICITY_PRICE` | 3500 | Đơn giá điện (đ/kWh) |
| `WATER_PRICE` | 15000 | Đơn giá nước (đ/m³) |
| `TRANSFER_FEE` | 0 | Phí nhượng chỗ (đ/lần) |

## 10. Nghiệp vụ nhiều bước (Sprint 2–3)

Các luồng dưới đây chạy trong transaction `BEGIN IMMEDIATE` để tránh dữ liệu nửa vời:

| Luồng | Bước chính | Tài liệu |
|---|---|---|
| Duyệt đơn đăng ký | gán giường → đổi `students.bed_id` → tạo hợp đồng → ghi `contract_events` | mục 7 |
| Duyệt nhượng chỗ | kết thúc hợp đồng cũ → giải phóng giường → gán giường mới → tạo hợp đồng mới → ghi 2 sự kiện | [12-thiet-ke-nhuong-cho](12-thiet-ke-nhuong-cho.md) |
| Duyệt yêu cầu nhận chỗ (Sprint 3) | kiểm tra điều kiện → tạo `bed_transfers` → chạy luồng duyệt nhượng chỗ → đóng tin → từ chối yêu cầu còn lại → thông báo hai bên | [12-thiet-ke-nhuong-cho](12-thiet-ke-nhuong-cho.md) |
| Chốt kỳ hóa đơn | lặp hợp đồng hiệu lực → bỏ qua kỳ đã có → tính tiền → chèn hóa đơn | [13-quy-tac-tinh-phi](13-quy-tac-tinh-phi.md) |
| Trả phòng | kiểm tra nợ → kết thúc hợp đồng → giải phóng giường → ghi sự kiện | [13-quy-tac-tinh-phi](13-quy-tac-tinh-phi.md) |

## 11. Hướng mở rộng (Sprint 4+)

- Gửi thông báo qua email/Zalo và đẩy thông báo thời gian thực (Sprint 3 đã có thông báo cá nhân trong ứng dụng).
- Chuyển sang PostgreSQL/MySQL bằng cách thay lớp `db.js`, giữ nguyên schema logic.
- Thêm refresh token, ghi log thao tác (audit log) cho mọi bảng.
- Xuất PDF, phân quyền theo tòa nhà, cổng thanh toán trực tuyến.
