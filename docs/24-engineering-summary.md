# Tổng hợp nhiệm vụ kỹ thuật & đóng góp nhóm

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – IT3180, Nhóm 10 |
| Người lập | Phạm Mạnh Hùng (PM), Phan Phạm Tuấn Anh (Kiến trúc) |
| Phiên bản | 1.0 – 14/12/2026 |
| Mốc dữ liệu | Source hiện tại + `origin/main` (85 commit, 14/12/2026) |
| Mục đích | Tổng hợp định lượng toàn bộ đầu việc kỹ thuật để đối chiếu checklist và báo cáo |

## 1. Thống kê tổng quan

| Hạng mục | Số lượng | Ghi chú |
|---|---|---|
| Endpoint REST | **75** | 15 route module + health check |
| Trang giao diện | **15** | 14 trang nghiệp vụ + Login |
| Component dùng chung | 5 | Layout, ProtectedRoute, Toast, icons, ui |
| Bảng CSDL | **14** | SQLite, `schema.sql` + migration |
| Index | 29 | Trong `schema.sql`, cộng index tạo trong `migrateSchema()` |
| DTO serializer | 14 | `serializers.js` |
| Module nghiệp vụ | 5 | contracts, finance, notify, studentImport, transferService |
| Dòng mã backend | 5.481 | 29 tệp trong `server/src` |
| Dòng mã frontend | 8.321 | 24 tệp trong `client/src` |
| Dòng mã test | 1.458 | 3 tệp trong `server/test` |
| Dòng tài liệu | 6.124 | 24 tệp `docs/*.md` |
| Test case | **18** | 17 chạy mặc định + 1 hiệu năng opt-in |
| Tài liệu Markdown | **24** | `docs/01` → `docs/24` |
| Story point Sprint 1–3 | **89** | 34 + 31 + 24 |
| PBI hoàn thành Sprint 1–3 | **20/20** | 8 + 7 + 5 |
| Commit trên `origin/main` | **85** | Tính đến 14/12/2026 |
| Build production | 330,06 kB JS · 20,94 kB CSS | gzip: 86,76 kB · 4,96 kB |
| Thời gian test | 4,17 giây | `npm test` ngày 14/12/2026 |

## 2. Backend API (75 endpoint)

| Module | Số endpoint | Endpoint chính |
|---|---|---|
| Auth | 3 | `POST /login`, `GET /me`, `POST /change-password` |
| Buildings | 5 | `GET/POST /`, `GET/PUT/DELETE /:id` |
| Rooms | 5 | `GET/POST /`, `GET/PUT/DELETE /:id`, `?available=true` |
| Beds | 4 | `GET/POST /`, `PUT/DELETE /:id` |
| Students | 7 | CRUD, `?q=`, `GET /import/template`, `POST /import` |
| Applications | 6 | `GET/POST /`, `GET /:id`, `approve`, `reject`, `cancel` |
| Users | 5 | `GET/POST /`, `PUT/DELETE /:id`, `reset-password` |
| Stats | 1 | `GET /` |
| Contracts | 7 | CRUD, `renew`, `terminate`, `change-room`, `history` |
| Invoices | 7 | CRUD, `generate`, `pay`, `summary` |
| Notifications | 5 | CRUD + cập nhật |
| Maintenance | 4 | `GET/POST /`, `GET/PUT /:id` |
| Transfers | 6 | `GET/POST /`, `approve`, `reject`, `cancel` |
| Listings | 9 | Tin đăng + yêu cầu nhận chỗ + duyệt/từ chối/hủy |
| Reports | 1 | `GET /excel` (6 sheet) |
| **Cộng** | **75** | |

**Đặc điểm kỹ thuật**

- Xác thực Bearer token HS256 tự cài đặt, không phụ thuộc thư viện JWT ngoài.
- Mật khẩu băm scrypt, salt 16 byte, so sánh `timingSafeEqual`.
- Phân quyền 3 vai trò ở cả middleware và giao diện.
- 10+ thao tác nhiều bước chạy trong `transaction()` (`BEGIN IMMEDIATE`).
- Upload Excel dùng `express.raw` riêng cho route import, giới hạn 5 MB.
- 14 DTO loại bỏ `password_hash`, chuẩn hóa tên trường và định dạng.

## 3. Frontend (15 trang)

| Nhóm | Trang |
|---|---|
| Công khai | `Login.jsx` |
| Chung | `Dashboard.jsx`, `Notifications.jsx`, `ChangePassword.jsx` |
| Sinh viên | `AvailableRooms.jsx`, `Applications.jsx`, `Profile.jsx`, `Contracts.jsx`, `Invoices.jsx`, `Transfers.jsx`, `Maintenance.jsx` |
| Quản lý / Admin | `Buildings.jsx`, `Rooms.jsx`, `Students.jsx`, `Users.jsx` |

**Thành phần dùng chung**

- `Layout.jsx`: sidebar, header, menu theo vai trò.
- `ProtectedRoute.jsx` + `RequireRole`: chặn route trái quyền.
- `AuthContext.jsx`: lưu user/student, lắng nghe `auth:logout` và `auth:password-change-required`.
- `Toast.jsx`: thông báo thành công/lỗi.
- `ui.jsx`, `icons.jsx`: component trình bày.

## 4. Cơ sở dữ liệu (14 bảng)

| Nhóm | Bảng |
|---|---|
| Cơ sở vật chất | `buildings`, `rooms`, `beds` |
| Người dùng | `students`, `users` |
| Đăng ký & hợp đồng | `applications`, `contracts`, `contract_events` |
| Nhượng chỗ | `bed_transfers`, `transfer_listings`, `transfer_requests` |
| Tài chính | `invoices` |
| Truyền thông & sự cố | `notifications`, `maintenance_requests` |

**Ràng buộc quan trọng**

- `students.mssv` UNIQUE.
- `students.bed_id` UNIQUE → mỗi giường tối đa một sinh viên.
- `contracts.contract_code` UNIQUE (partial index).
- `PRAGMA foreign_keys = ON`, `journal_mode = WAL`.
- Migration thêm cột Sprint 2/3 mà không mất dữ liệu: `must_change_password`, `token_version`, thông tin hóa đơn, audience thông báo…

## 5. Bảo mật

| Hạng mục | Cách làm |
|---|---|
| Mật khẩu | scrypt + salt ngẫu nhiên, không lưu plaintext |
| Token | HS256, có `iat`, `exp`, `token_version` |
| Vô hiệu phiên | Tăng `token_version` khi đổi/đặt lại mật khẩu |
| Buộc đổi lần đầu | `must_change_password`, chặn mọi API trừ `/auth/me`, `/auth/change-password` |
| Phân quyền | `authenticate` + `authorize(...roles)` |
| Upload Excel | Chặn sai định dạng, macro, công thức, quá 5 MB/1.000 dòng |
| SQL injection | Dùng prepared statement (`db.prepare`) |
| CORS | Giới hạn `CLIENT_ORIGIN` |
| File nhạy cảm | Không commit `docs/excel/tai_khoan_*.xlsx` |

## 6. Nhập/xuất Excel

| Chức năng | Chi tiết |
|---|---|
| File mẫu | 10 cột: STT, MSSV, họ tên, giới tính, ngày sinh, lớp, khoa, SĐT, email, địa chỉ |
| Giới hạn | 1.000 dòng, 5 MB, chỉ `.xlsx` |
| Kiểm tra | ZIP signature, macro `vbaProject.bin`, công thức ở mọi sheet, header bắt buộc |
| Làm sạch dữ liệu | Chuẩn hóa header, giữ số 0 đầu của MSSV, parse ngày/serial |
| Tạo tài khoản | Username = MSSV, mật khẩu 12 ký tự (bỏ ký tự dễ nhầm), băm scrypt |
| Kết quả | File `.xlsx` gồm sheet `Tài khoản` và `Lỗi` |
| Hiệu năng | 13,10 giây cho 1.000 dòng (14/12); 15,50 giây (10/12) |
| Xuất báo cáo | 6 sheet Excel từ `GET /api/reports/excel` |

## 7. Kiểm thử

| Loại | Số lượng | Kết quả |
|---|---|---|
| Test tích hợp | 13 | 13/13 pass |
| Test nhập Excel & đổi mật khẩu | 4 | 4/4 pass |
| Test hiệu năng | 1 | pass khi `RUN_IMPORT_PERF=1` |
| Checklist giao diện | 41 | 41/41 pass |
| Bước demo E2E | 35 | 35/35 pass |
| Bug đã sửa | 11 | 1 Critical, 4 Major, 6 Minor |
| Bug mở | 0 | — |

Chi tiết: [21-test-report.md](21-test-report.md).

## 8. Tài liệu (24 tệp)

| Nhóm | Tệp |
|---|---|
| Khởi đầu | `01` biên bản phỏng vấn · `02` Product Backlog · `03` Scope Statement |
| Thiết kế | `04` Use Case · `05` ERD · `06` Kiến trúc & API · `07` Wireframe |
| Kiểm thử & demo | `08` Test plan · `09` Demo script · `21` Test report |
| Báo cáo Sprint | `10` Sprint 1 · `14` Sprint 2 · `15` Sprint 3 · `16` bổ sung 3.5 |
| Nghiệp vụ | `11` Quy tắc nhượng chỗ · `12` Thiết kế nhượng chỗ · `13` Quy tắc tính phí |
| Bổ sung checklist | `17` Product Vision · `18` Sprint Backlog · `19` UML · `20` Design Patterns · `22` Traceability · `23` Deployment · `24` Tổng hợp kỹ thuật |
| Slide | `docs/slides/*.pptx`, `*.html` |

## 9. Phân công & đóng góp

### 9.1. Vai trò và story point theo WBS

| Thành viên | Vai trò | WBS chính | SP (S1–S3) | Commit `origin/main` |
|---|---|---|---|---|
| Phạm Mạnh Hùng | PM / Kiểm thử | 1.8, 2.6, 3.4, 4.1 | 11 | 5 |
| Hà Văn Hùng | BA | 1.1, 2.1, 4.3 | 5 | 7 |
| Phan Phạm Tuấn Anh | Kiến trúc & CSDL | 1.2, 2.2, 4.2 | 8 | 16 |
| Ngô Đức Thắng | UI/UX | 1.3, 2.5 | 10 | 5 |
| Lê Vĩnh Quốc | Fullstack | 1.4, 2.3, 3.1 | 16 | 13 |
| Nguyễn Trọng Đăng | Backend | 1.5 (+2.7.1 slide) | 5 | 18 |
| Đặng Minh Cường | Backend | 1.6, 2.4, 3.3 | 16 | 13 |
| Trần Xuân Trọng | Backend | 1.7, 2.7, 3.2 | 13 | 8 |
| Cả nhóm | Bổ sung 3.5 | 3.5 | 5 | — |
| **Cộng** | | | **89** | **85** |

> Ghi chú: 2.7.1 (4 SP) là hạng mục con chuẩn bị slide, không cộng trùng vào tổng 31 SP Sprint 2. Cột commit là số commit non-merge/merge trên `origin/main` theo email tác giả, tính đến 14/12/2026.

### 9.2. Đóng góp trọng tâm

| Thành viên | Đóng góp chính |
|---|---|
| **Phạm Mạnh Hùng** | Điều phối 4 sprint; test plan, bug log, báo cáo Sprint 1–3; dashboard & xuất Excel; slide review; UAT Sprint 4 |
| **Hà Văn Hùng** | Phỏng vấn khách hàng, Product Backlog, Scope Statement; quy tắc nhượng chỗ; tài liệu hướng dẫn & báo cáo dự án |
| **Phan Phạm Tuấn Anh** | Use Case, ERD, schema 14 bảng, kiến trúc 3 lớp, API; bộ UML, design patterns, deployment guide; rà soát bảo mật |
| **Ngô Đức Thắng** | Wireframe, layout, design system; giao diện thông báo & sửa chữa; kiểm tra tính nhất quán UI |
| **Lê Vĩnh Quốc** | Đăng nhập & phân quyền, layout/dashboard; hợp đồng (gia hạn/trả phòng/chuyển phòng); tin nhượng chỗ công khai |
| **Nguyễn Trọng Đăng** | Quản lý tòa nhà – phòng – giường; slide Sprint 3; hỗ trợ demo và bàn giao |
| **Đặng Minh Cường** | Hồ sơ sinh viên; tính phí & hóa đơn; kiểm soát điều kiện nhượng chỗ và thông báo hai bên; nhập Excel |
| **Trần Xuân Trọng** | Đăng ký ở & xếp chỗ; duyệt nhượng chỗ trong transaction; kiểm thử tích hợp Sprint 2–3 |

## 10. Đối chiếu checklist

| # | Đầu mục checklist | Tài liệu/sản phẩm | Trạng thái |
|---|---|---|---|
| 1 | Product Vision | `docs/17-product-vision.md` | ✅ |
| 2 | Product Backlog | `docs/02-product-backlog.md` | ✅ |
| 3 | Sprint Backlogs | `docs/18-sprint-backlog.md` + Excel Agile | ✅ |
| 4 | User Stories | `docs/02` (23 user story) | ✅ |
| 5 | Prototype / Wireframe | `docs/07` + `docs/wireframes/index.html` + 15 trang React | ✅ |
| 6 | UML Diagrams | `docs/19-uml-diagrams.md` (6 loại) | ✅ |
| 7 | Database ERD | `docs/05-erd.md` + `docs/12` | ✅ |
| 8 | Test | `docs/08`, `docs/21`, `server/test` | ✅ |
| 9 | Báo cáo kiểm thử | `docs/21` (execution, bug, evidence, regression) | ✅ |
| 10 | Design pattern | `docs/20-design-patterns.md` | ✅ |
| 11 | Increment cuối | Source + build + `docs/22`, `docs/23` + Docker/CI | ✅ |
| 12 | Hoàn thành theo PBI | `docs/22` mục 2 + `docs/02` | ✅ |
| 13 | Tổng hợp nhiệm vụ kỹ thuật | Tài liệu này | ✅ |
| 14 | Slide trình bày | `docs/slides/*` | ✅ |
| 15 | Video demo | Nhóm tự quay theo `docs/09` | ⏳ |

## 11. Hạn chế & hướng phát triển

| Hạn chế | Ảnh hưởng | Hướng xử lý |
|---|---|---|
| Chưa có link demo công khai | Khó truy cập từ xa | Deploy Docker lên VPS/cloud ở Sprint 4 |
| Chưa có test frontend tự động | Rủi ro hồi quy UI | Bổ sung Playwright/Vitest |
| Chưa có rate limiting | Nguy cơ brute-force | Thêm middleware giới hạn login/import |
| Chưa có logging tập trung | Khó truy vết sự cố | Thêm logger + request id |
| SQL trực tiếp trong một số route | Khó tái sử dụng | Tách repository khi mở rộng |
| Chưa tích hợp email/SMS thật | Thông báo chỉ trong hệ thống | Outbox + worker ở phiên bản sau |
| SQLite một tiến trình | Khó scale ngang | Chuyển PostgreSQL khi cần |

## 12. Liên kết

- [17-product-vision.md](17-product-vision.md)
- [18-sprint-backlog.md](18-sprint-backlog.md)
- [19-uml-diagrams.md](19-uml-diagrams.md)
- [20-design-patterns.md](20-design-patterns.md)
- [21-test-report.md](21-test-report.md)
- [22-traceability.md](22-traceability.md)
- [23-deployment.md](23-deployment.md)
