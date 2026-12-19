# 🏠 QLKTX – Hệ thống Quản lý Ký túc xá

> Đồ án môn **Nhập môn Công nghệ Phần mềm (IT3180)** – Nhóm 10
> ✅ Sprint 1: Nền tảng & luồng đăng ký ở cơ bản (27/10 – 09/11/2026)
> ✅ Sprint 2: Hợp đồng, phí & hoàn thiện nghiệp vụ (10/11 – 23/11/2026)
> ✅ Sprint 3: Tin đăng nhượng chỗ công khai, thông báo hai chiều & tạo tài khoản từ Excel (24/11 – 10/12/2026)
> ⏳ Bàn giao: UAT, tài liệu & demo (08/12 – 21/12/2026)

Ứng dụng web quản lý ký túc xá phục vụ 3 vai trò **Sinh viên – Quản lý KTX – Admin**: quản lý tòa nhà/phòng/giường, hồ sơ sinh viên nội trú, luồng đăng ký ở – duyệt – gán giường, vòng đời hợp đồng, hóa đơn tiền phòng/điện/nước, nhượng chỗ trực tiếp, tin đăng nhượng chỗ công khai, thông báo, yêu cầu sửa chữa, nhập tài khoản từ Excel, đổi mật khẩu và báo cáo Excel.

---

## 📌 Tính năng Sprint 1

| Nhóm | Chức năng |
|---|---|
| 🔐 Đăng nhập & phân quyền | Đăng nhập 3 vai trò, token HS256, menu và API theo quyền |
| 🏢 Tòa nhà | Thêm/sửa/xóa, giới tính, số tầng, số phòng |
| 🛏️ Phòng & giường | CRUD phòng, tự sinh giường, đổi trạng thái trống/bảo trì, lọc phòng trống |
| 🎓 Sinh viên | Thêm/sửa/xóa hồ sơ, tra cứu theo MSSV / họ tên / lớp |
| 📝 Đăng ký ở | SV xem phòng trống, gửi/hủy đơn; quản lý duyệt/từ chối và gán giường |
| 🛡️ Chống xếp trùng | Transaction `BEGIN IMMEDIATE` + unique index trên `students(bed_id)` |
| 👥 Người dùng (admin) | Tạo tài khoản, phân vai trò, liên kết hồ sơ SV, đặt lại mật khẩu |
| 📊 Dashboard | Thống kê tòa nhà, phòng, giường, SV nội trú, đơn chờ, tỷ lệ lấp đầy |

---

## 🆕 Tính năng Sprint 2

| Nhóm | Chức năng |
|---|---|
| 📄 Hợp đồng nội trú | Tạo tự động khi duyệt đơn; gia hạn, chuyển phòng, trả phòng; lưu toàn bộ lịch sử |
| 💰 Hóa đơn & phí | Tính tiền phòng + điện + nước theo kỳ; chốt kỳ hàng loạt; ghi nhận thanh toán; theo dõi công nợ |
| 🔁 Nhượng chỗ | Chốt quy tắc nghiệp vụ, máy trạng thái, kiểm tra điều kiện, duyệt trong transaction |
| 📢 Thông báo | Đăng tin theo đối tượng (tất cả / sinh viên / quản lý), ghim thông báo quan trọng |
| 🔧 Sửa chữa | Sinh viên gửi yêu cầu, quản lý cập nhật trạng thái và phản hồi |
| 📊 Dashboard & Excel | Thẻ thống kê Sprint 2, bảng gần đây, xuất Excel 6 sheet |
| 🧪 Kiểm thử | 12 test tích hợp bao phủ cả 4 nhóm chức năng mới |

---

## 🆕 Tính năng Sprint 3

| Nhóm | Chức năng |
|---|---|
| 📣 Tin đăng nhượng chỗ | SV đang nội trú đăng tin công khai, mô tả, thời hạn tối đa 90 ngày, tự hết hạn |
| 🔎 Chợ chỗ ở | SV chưa có chỗ tìm tin theo từ khóa/tòa nhà, xem chi tiết, gửi yêu cầu nhận chỗ |
| ✅ Duyệt yêu cầu nhận chỗ | Quản lý duyệt trong transaction: tự kết thúc HĐ cũ, gán giường, tạo HĐ mới, đóng tin |
| 🔔 Thông báo cá nhân | Gửi thông báo đúng người nhận/người nhượng; SV không thấy thông báo của người khác |
| 📊 Dashboard Sprint 3 | Thẻ tin đang mở, yêu cầu chờ, bảng tin nhượng chỗ gần đây |
| 📥 Nhập sinh viên từ Excel | Tải file mẫu, nhập tối đa 1000 dòng/5 MB, kiểm tra từng dòng, tự tải file kết quả |
| 🔑 Tài khoản hàng loạt | Tạo hồ sơ + tài khoản sinh viên (username = MSSV), mật khẩu ngẫu nhiên an toàn, bắt buộc đổi lần đầu |
| 🔒 Đổi mật khẩu | Đổi mật khẩu cho mọi vai trò, kiểm tra mật khẩu hiện tại, vô hiệu hóa phiên cũ, buộc đăng nhập lại |
| 🧪 Kiểm thử | 17 test tích hợp + 1 test hiệu năng 1000 dòng (chạy khi bật `RUN_IMPORT_PERF=1`) |

> Nhập tài khoản từ Excel và đổi mật khẩu là hạng mục bổ sung 3.5 (5 SP) của Sprint 3, hoàn thành sau Sprint Review 08/12.

---

## 🧰 Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Backend | Node.js 24 · Express 4 |
| Frontend | React 18 · React Router 6 · Vite 6 |
| CSDL | SQLite (`node:sqlite` – không cần native module) |
| Xác thực | scrypt + token HMAC-SHA256 tự cài đặt |
| Xuất Excel | ExcelJS (workbook nhiều sheet, định dạng tiền tệ) |
| Kiểm thử | `node --test` + `fetch` |

> **Yêu cầu:** Node.js **>= 22.5** (cần `node:sqlite`). Khuyến nghị Node 24 LTS. npm >= 10.

---

## 🚀 Cài đặt & chạy

```bash
# 1. Clone dự án về máy và di chuyển vào thư mục gốc
git clone https://github.com/trantuan321/ktx-management.git
cd ktx-management

# 2. Cài dependencies
npm install

# 3. Tạo dữ liệu mẫu (tùy chọn – server tự seed ở lần chạy đầu)
npm run seed

# 4. Chạy đồng thời API + giao diện
npm run dev

| Thành phần | URL |
|---|---|
| Giao diện | http://localhost:5173 |
| API | http://localhost:4000/api |
| Health check | http://localhost:4000/api/health |

### Các lệnh khác

```bash
npm test        # Chạy 17 test tích hợp + 1 test hiệu năng opt-in (node --test)
npm run build   # Build frontend production vào client/dist
npm start       # Chạy API + phục vụ client/dist tại http://localhost:4000

# Test hiệu năng nhập 1000 dòng (PowerShell)
$env:RUN_IMPORT_PERF="1"; node --test server/test/import-perf.test.js

# Docker (tùy chọn) – xem docs/23-deployment.md
docker compose up -d --build   # http://localhost:4000
```

### Biến môi trường (tùy chọn)

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | `4000` | Cổng API |
| `DB_PATH` | `server/data/ktx.db` | Đường dẫn file SQLite |
| `JWT_SECRET` | `ktx-dev-secret-change-me` | Khóa ký token |
| `TOKEN_TTL_SECONDS` | `43200` | Hạn token (12 giờ) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Origin cho CORS |
| `ELECTRICITY_PRICE` | `3500` | Đơn giá điện (đ/kWh) |
| `WATER_PRICE` | `15000` | Đơn giá nước (đ/m³) |
| `TRANSFER_FEE` | `0` | Phí nhượng chỗ (đ/lần) |

> Server **không tự đọc file `.env`** (không dùng `dotenv`). Đặt biến môi trường trực tiếp trong shell, ví dụ PowerShell:
> `$env:ELECTRICITY_PRICE="3800"; npm run dev`

---

## 👤 Tài khoản demo

🌐 **Bản demo trực tuyến (Render):** https://ktx-management-c4c7.onrender.com/login

> Lần truy cập đầu tiên có thể chờ 30–60 giây do dịch vụ free tier khởi động lại; sau đó dùng tài khoản bên dưới để đăng nhập.

| Vai trò | Username | Password | Ghi chú |
|---|---|---|---|
| Quản trị viên | `admin` | `Admin@123` | Toàn quyền + quản lý người dùng |
| Quản lý KTX | `quanly` | `QuanLy@123` | Nghiệp vụ chính |
| Sinh viên | `sv01` | `SinhVien@123` | Đã có phòng A101 · G1, có hợp đồng + hóa đơn |
| Sinh viên | `sv02` … `sv06` | `SinhVien@123` | Một số đã có phòng/đơn chờ/yêu cầu nhượng |

> Dữ liệu mẫu: 3 tòa nhà, 8 phòng, 36 giường, 6 sinh viên, 6 đơn đăng ký, **4 hợp đồng + lịch sử,
> 8 hóa đơn, 3 thông báo, 3 yêu cầu sửa chữa, 2 yêu cầu nhượng chỗ** (1 chờ duyệt, 1 bị từ chối),
> **1 tin nhượng chỗ đang mở + 1 yêu cầu nhận chỗ chờ duyệt**.

---

## 📁 Cấu trúc repo

```
ktx-management/
├── package.json            # npm workspaces + script gốc
├── server/                 # Express API + SQLite
│   ├── src/
│   │   ├── index.js        # khởi động server
│   │   ├── app.js          # Express app + mount routes
│   │   ├── config.js       # PORT, DB_PATH, đơn giá điện/nước
│   │   ├── schema.sql      # schema CSDL (14 bảng)
│   │   ├── seed.js         # dữ liệu mẫu
│   │   ├── auth.js         # hash mật khẩu + token
│   │   ├── middleware.js   # authenticate / authorize
│   │   ├── contracts.js    # tạo hợp đồng + ghi lịch sử
│   │   ├── finance.js      # công thức tính hóa đơn
│   │   ├── transferService.js # điều kiện + duyệt nhượng chỗ dùng chung
│   │   ├── notify.js       # tạo thông báo chung/cá nhân
│   │   ├── studentImport.js # đọc/kiểm tra Excel + tạo tài khoản hàng loạt
│   │   └── routes/         # auth, buildings, rooms, beds, students,
│   │                       # applications, contracts, invoices, transfers,
│   │                       # listings, notifications, maintenance, reports,
│   │                       # users, stats
│   └── test/               # integration + import-change-password + import-perf
├── client/                 # React + Vite
│   └── src/
│       ├── components/     # Layout, ProtectedRoute, Toast, icons, ui
│       ├── pages/          # 15 màn hình
│       ├── auth/           # AuthContext
│       └── api.js          # fetch wrapper
└── docs/                   # 01–16 theo sprint, 17–24 bổ sung theo checklist
```

---

## 📚 Tài liệu

| # | Tài liệu | Nội dung |
|---|---|---|
| 1 | [Biên bản phỏng vấn](docs/01-bien-ban-phong-van.md) | Bộ câu hỏi + câu trả lời, yêu cầu chức năng/phi chức năng |
| 2 | [Product Backlog v1](docs/02-product-backlog.md) | 8 hạng mục Sprint 1 (34 SP), 7 hạng mục Sprint 2 (31 SP), 5 hạng mục Sprint 3 (24 SP), DoR/DoD |
| 3 | [Scope Statement](docs/03-scope-statement.md) | Phạm vi, mốc thời gian, rủi ro |
| 4 | [Use Case](docs/04-use-case.md) | Tác nhân, UC01–UC19, đặc tả chi tiết |
| 5 | [ERD](docs/05-erd.md) | Sơ đồ ERD 14 bảng, từ điển dữ liệu, quy tắc toàn vẹn |
| 6 | [Kiến trúc & API](docs/06-kien-truc.md) | Kiến trúc 3 lớp, danh sách API, phân quyền |
| 7 | [Wireframe](docs/07-wireframe.md) | 11 wireframe + [bản xem trực quan](docs/wireframes/index.html) |
| 8 | [Kế hoạch kiểm thử](docs/08-test-plan.md) | Test case, kết quả, bug log |
| 9 | [Kịch bản demo](docs/09-demo-script.md) | Kịch bản demo, tài khoản, phương án dự phòng |
| 10 | [Báo cáo Sprint 1](docs/10-sprint1-report.md) | Kết quả, chỉ số, bài học, kế hoạch Sprint 2 |
| 11 | [Quy tắc nhượng chỗ](docs/11-quy-tac-nhuong-cho.md) | 15 quy tắc nghiệp vụ, ma trận kiểm tra, câu hỏi mở |
| 12 | [Thiết kế module nhượng chỗ](docs/12-thiet-ke-nhuong-cho.md) | Máy trạng thái, ERD bổ sung, API, luồng transaction |
| 13 | [Quy tắc tính phí & hóa đơn](docs/13-quy-tac-tinh-phi.md) | Công thức, đơn giá, chốt kỳ, công nợ |
| 14 | [Báo cáo Sprint 2](docs/14-sprint2-report.md) | Kết quả, chỉ số, bài học, kế hoạch Sprint 3 |
| 15 | [Báo cáo Sprint 3](docs/15-sprint3-report.md) | Kết quả, chỉ số, bài học, hướng phát triển |
| 16 | [Báo cáo bổ sung Sprint 3](docs/16-sprint3-bo-sung.md) | Nhập tài khoản từ Excel, đổi mật khẩu, kiểm thử và quyết định kỹ thuật |
| 17 | [Product Vision](docs/17-product-vision.md) | Tuyên bố tầm nhìn, elevator pitch, mục tiêu SMART, 15 kịch bản tầm nhìn |
| 18 | [Sprint Backlog](docs/18-sprint-backlog.md) | WBS, người phụ trách, story point, trạng thái 3 sprint, burn-up |
| 19 | [UML Diagrams](docs/19-uml-diagrams.md) | 6 loại biểu đồ: Use Case, Activity, Class, Sequence, Component, Deployment |
| 20 | [Design Patterns](docs/20-design-patterns.md) | Mẫu thiết kế thực tế trong code + nợ kỹ thuật |
| 21 | [Báo cáo kiểm thử & bằng chứng](docs/21-test-report.md) | Kết quả chạy test, bug report, SHA-256 bằng chứng, checklist hồi quy |
| 22 | [Ma trận truy vết](docs/22-traceability.md) | PBI → Use Case → API/UI → Test, bao phủ 75 endpoint |
| 23 | [Deployment Guide](docs/23-deployment.md) | Cài đặt local, build production, Docker, CI, sao lưu – phục hồi |
| 24 | [Tổng hợp nhiệm vụ kỹ thuật](docs/24-engineering-summary.md) | Thống kê định lượng, phân công, đóng góp nhóm |
| 25 | [Tổng quan hệ thống](docs/25-tong-quan-he-thong.md) | **Một file duy nhất**: bài toán, kiến trúc, dữ liệu, nghiệp vụ, bảo mật, API, kiểm thử, triển khai, kết quả |
| — | [Slide Sprint 1](docs/slides/Sprint%201%20Review%20-%20H%E1%BB%87%20th%E1%BB%91ng%20Qu%E1%BA%A3n%20l%C3%BD%20K%C3%BD%20t%C3%BAc%20x%C3%A1.pptx) · [Slide Sprint 2](docs/slides/Sprint%202%20Review%20-%20He%20thong%20Quan%20ly%20Ky%20tuc%20xa.pptx) · [Slide Sprint 3](docs/slides/Sprint%203%20Review%20-%20He%20thong%20Quan%20ly%20Ky%20tuc%20xa.pptx) | Bộ slide HTML, điều hướng bằng ← → |

> Mở file HTML trực tiếp bằng trình duyệt (không cần server).

---

## 🔌 Tóm tắt API

| Nhóm | Endpoint chính |
|---|---|
| Auth | `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/change-password` |
| Tòa nhà | `GET/POST /api/buildings`, `PUT/DELETE /api/buildings/:id` |
| Phòng | `GET/POST /api/rooms`, `GET/PUT/DELETE /api/rooms/:id`, `?available=true` |
| Giường | `GET/POST /api/beds`, `PUT/DELETE /api/beds/:id` |
| Sinh viên | `GET/POST /api/students`, `GET/PUT/DELETE /api/students/:id`, `?q=`, `GET /api/students/import/template`, `POST /api/students/import` |
| Đơn đăng ký | `POST/GET /api/applications`, `POST /api/applications/:id/approve\|reject\|cancel` |
| Hợp đồng | `GET/POST /api/contracts`, `POST /api/contracts/:id/renew\|terminate\|change-room` |
| Hóa đơn | `GET/POST /api/invoices`, `POST /api/invoices/generate`, `GET /api/invoices/summary` |
| Nhượng chỗ | `GET/POST /api/transfers`, `POST /api/transfers/:id/approve\|reject\|cancel` |
| Tin nhượng chỗ | `GET/POST /api/listings`, `POST /api/listings/:id/close` |
| Yêu cầu nhận chỗ | `GET /api/listings/requests`, `POST /api/listings/:id/requests`, `POST /api/listings/:id/requests/:requestId/approve\|reject\|cancel` |
| Thông báo | `GET/POST /api/notifications`, `PUT/DELETE /api/notifications/:id` |
| Sửa chữa | `GET/POST /api/maintenance`, `PUT /api/maintenance/:id` |
| Báo cáo | `GET /api/reports/excel` |
| Người dùng | `GET/POST /api/users`, `PUT/DELETE /api/users/:id`, `POST /api/users/:id/reset-password` |
| Thống kê | `GET /api/stats` |

Chi tiết đầy đủ tại [docs/06-kien-truc.md](docs/06-kien-truc.md).

---

## ✅ Kiểm thử

```bash
npm test
```

Kết quả mong đợi:

```
✔ 1. Đăng nhập 3 vai trò và từ chối mật khẩu sai
✔ 2. Phân quyền: chỉ thấy/được làm đúng chức năng của vai trò
✔ 3. CRUD tòa nhà - phòng - giường và tìm phòng trống
✔ 4. CRUD hồ sơ sinh viên và tra cứu theo MSSV / tên / lớp
✔ 5. Luồng đăng ký ở & xếp chỗ: gửi đơn, duyệt, gán giường, chống trùng
✔ 6. Thống kê, quản lý tài khoản và đặt lại mật khẩu
✔ 7. Hợp đồng: xem, gia hạn, chuyển phòng, trả phòng và lưu lịch sử
✔ 8. Hóa đơn: tính tiền phòng/điện/nước, thanh toán và phân quyền
✔ 9. Thông báo: quản lý đăng, sinh viên nhận và phân quyền
✔ 10. Yêu cầu sửa chữa: sinh viên gửi, quản lý cập nhật trạng thái
✔ 11. Nhượng chỗ: chặn điều kiện sai, duyệt và cập nhật giường/hợp đồng
✔ 12. Tin nhượng chỗ công khai: đăng tin, nhận chỗ, duyệt và thông báo
✔ 13. Dashboard Sprint 2, Sprint 3 và xuất Excel
✔ 14. Nhập Excel: phân quyền và tải file mẫu
✔ 15. Nhập Excel: tạo tài khoản, báo lỗi từng dòng, giữ MSSV số 0 đầu
✔ 16. Đăng nhập tài khoản mới, bắt buộc đổi mật khẩu và vô hiệu hóa phiên cũ
✔ 17. Nhập Excel: từ chối file sai định dạng, thiếu cột, quá số dòng, công thức, macro

tests 18 · pass 17 · fail 0 · skipped 1
```

Test hiệu năng 1000 dòng chạy riêng:

```powershell
$env:RUN_IMPORT_PERF="1"; node --test server/test/import-perf.test.js
```

Test dùng CSDL tạm trong thư mục hệ thống, không ảnh hưởng dữ liệu demo.

---

## 👥 Nhóm 10

| Thành viên | Vai trò |
|---|---|
| Phạm Mạnh Hùng | Project Manager · Kiểm thử |
| Hà Văn Hùng | BA |
| Phan Phạm Tuấn Anh | Kiến trúc & CSDL |
| Ngô Đức Thắng | UI/UX |
| Lê Vĩnh Quốc | Fullstack |
| Nguyễn Trọng Đăng | Backend |
| Đặng Minh Cường | Backend |
| Trần Xuân Trọng | Backend |

---

## 🗺️ Lộ trình

| Sprint | Thời gian | Nội dung |
|---|---|---|
| ✅ 1 | 27/10 – 09/11/2026 | Nền tảng, đăng nhập, quản lý phòng/SV, đăng ký & xếp chỗ |
| ✅ 2 | 10/11 – 23/11/2026 | Hợp đồng, phí & hóa đơn, nhượng chỗ, thông báo, dashboard & Excel |
| ✅ 3 | 24/11 – 10/12/2026 | Tin đăng nhượng chỗ công khai, yêu cầu nhận chỗ, thông báo hai chiều, nhập tài khoản từ Excel & đổi mật khẩu |
| ⏳ 4 | 08/12 – 21/12/2026 | UAT, tài liệu, bảo vệ cuối kỳ |
