# Ma trận truy vết (Traceability Matrix) – QLKTX

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – IT3180, Nhóm 10 |
| Người lập | Hà Văn Hùng (BA), Phạm Mạnh Hùng (PM) |
| Phiên bản | 1.0 – 14/12/2026 |
| Phạm vi | 23 PBI · 19 Use Case · 75 endpoint · 15 trang UI · 18 test |
| Mục đích | Chứng minh mỗi yêu cầu/PBI đều có thiết kế, API/UI và kiểm thử tương ứng; phát hiện phần tử mồ côi |

## 1. Phương pháp

Chuỗi truy vết được kiểm tra theo hai chiều:

```
Yêu cầu (FR/AC) → PBI → Use Case → API endpoint / UI page → Test case / Checklist
        ↑                                                              ↓
        └──────────────────────  Reverse trace  ←─────────────────────┘
```

Nguồn đối chiếu:

- Yêu cầu chức năng: `docs/01` mục 3 (FR-01…FR-12, NFR-01…06, BR-01…08).
- PBI & acceptance criteria: `docs/02`.
- Use case: `docs/04` (UC01…UC19).
- API: `docs/06`, `server/src/routes/*.js` (75 endpoint).
- UI: `client/src/App.jsx`, `client/src/pages/*.jsx` (15 trang).
- Test: `server/test/*.js` (18 ca), `docs/08`, `docs/21`.

## 2. Ma trận PBI → Thiết kế → API/UI → Kiểm thử

| PBI | Hạng mục | Sprint | Yêu cầu / AC | Use Case | API chính | UI | Kiểm thử | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| PB-01 | Khảo sát & chốt Product Backlog | 1 | FR-01…12 (đầu vào) | — | — | — | Review tài liệu `docs/01`, `docs/02`, `docs/03` | ✅ Done |
| PB-02 | Thiết kế CSDL & kiến trúc, dựng repo | 1 | NFR-05, NFR-06 | — | — | — | Review `docs/04`, `docs/05`, `docs/06`, `schema.sql` | ✅ Done |
| PB-03 | Wireframe & giao diện chung | 1 | NFR-01 | — | — | `Layout.jsx`, `ProtectedRoute.jsx`, `docs/07` | Checklist UI Sprint 1 | ✅ Done |
| PB-04 | Đăng nhập & phân quyền | 1 | FR-01, NFR-02, NFR-03 | UC01 | `POST /api/auth/login`, `GET /api/auth/me` | `Login.jsx`, `Layout.jsx` | Test 1, 2 | ✅ Done |
| PB-05 | Quản lý tòa nhà – phòng – giường | 1 | FR-02, FR-03, FR-04, FR-05, BR-07 | UC02–UC04, UC06 | `/api/buildings`, `/api/rooms`, `/api/beds` | `Buildings.jsx`, `Rooms.jsx`, `AvailableRooms.jsx` | Test 3 | ✅ Done |
| PB-06 | Quản lý hồ sơ sinh viên | 1 | FR-06, BR-01 | UC05 | `/api/students` (CRUD + `?q=`) | `Students.jsx` | Test 4 | ✅ Done |
| PB-07 | Đăng ký ở & xếp chỗ | 1 | FR-07…FR-10, BR-02…BR-06, BR-08 | UC07–UC10 | `/api/applications`, `/api/applications/:id/approve\|reject\|cancel` | `Applications.jsx`, `AvailableRooms.jsx` | Test 5 | ✅ Done |
| PB-08 | Kiểm thử, demo & slide Sprint 1 | 1 | DoD | — | — | Slide Sprint 1 | Test 1–6, `docs/08`, `docs/09` | ✅ Done |
| PB-09 | Chốt quy tắc nhượng chỗ | 2 | AC nhượng chỗ | UC17–UC19 (đầu vào) | — | — | Review `docs/11` | ✅ Done |
| PB-10 | Thiết kế module nhượng chỗ | 2 | AC nhượng chỗ | UC17–UC19 | — | — | Review `docs/12` | ✅ Done |
| PB-11 | Hợp đồng nội trú | 2 | AC hợp đồng | UC13 | `/api/contracts`, `/:id/renew\|terminate\|change-room`, `/:id/history` | `Contracts.jsx` | Test 7 | ✅ Done |
| PB-12 | Tính phí & hóa đơn | 2 | AC hóa đơn | UC14 | `/api/invoices`, `/generate`, `/:id/pay`, `/summary` | `Invoices.jsx` | Test 8 | ✅ Done |
| PB-13 | Thông báo & yêu cầu sửa chữa | 2 | AC thông báo/sửa chữa | UC15, UC16 | `/api/notifications`, `/api/maintenance` | `Notifications.jsx`, `Maintenance.jsx` | Test 9, 10 | ✅ Done |
| PB-14 | Dashboard & xuất Excel | 2 | AC báo cáo | UC12 | `GET /api/stats`, `GET /api/reports/excel` | `Dashboard.jsx` | Test 13 | ✅ Done |
| PB-15 | Kiểm thử, sửa lỗi Sprint 2 | 2 | DoD | — | — | — | Test 7–13 | ✅ Done |
| PB-16 | Đăng tin nhượng chỗ & gửi yêu cầu nhận chỗ | 3 | AC tin đăng | UC17, UC18 | `GET/POST /api/listings`, `POST /:id/close`, `POST /:id/requests` | `Transfers.jsx` | Test 12 | ✅ Done |
| PB-17 | Duyệt, cập nhật hợp đồng/giường, lưu lịch sử | 3 | AC duyệt nhượng chỗ | UC19 | `POST /api/listings/:id/requests/:requestId/approve`, `/api/transfers/:id/approve` | `Transfers.jsx` | Test 11, 12 | ✅ Done |
| PB-18 | Kiểm soát nghiệp vụ & thông báo hai bên | 3 | AC điều kiện + thông báo | UC19 | `POST /:id/requests/:requestId/reject\|cancel`, `/api/notifications` | `Transfers.jsx`, `Notifications.jsx` | Test 11, 12 | ✅ Done |
| PB-19 | Kiểm thử, báo cáo Sprint 3 | 3 | DoD | — | — | — | Test 11–17, `docs/15` | ✅ Done |
| PB-23 | Nhập tài khoản từ Excel & đổi mật khẩu | 3 (bổ sung) | AC nhập Excel + đổi mật khẩu | UC11 (mở rộng), UC01 | `GET /api/students/import/template`, `POST /api/students/import`, `POST /api/auth/change-password` | `Students.jsx`, `ChangePassword.jsx` | Test 14–18 | ✅ Done |
| PB-20 | UAT với khách hàng | 4 | AC nghiệm thu | Tất cả | Toàn bộ API | Toàn bộ UI | Kịch bản UAT Sprint 4 | 🔄 In Progress |
| PB-21 | Tài liệu hướng dẫn & báo cáo dự án | 4 | AC tài liệu | — | — | — | `docs/23`, báo cáo tổng kết | ⏳ Not Started |
| PB-22 | Demo & bảo vệ cuối kỳ | 4 | AC demo | — | — | Slide + video | `docs/09` | ⏳ Not Started |

## 3. Ma trận Use Case → PBI → Test

| UC | Tên | PBI | Test |
|---|---|---|---|
| UC01 | Đăng nhập | PB-04, PB-23 | Test 1, 2, 14, 16 |
| UC02 | Quản lý tòa nhà | PB-05 | Test 3 |
| UC03 | Quản lý phòng | PB-05 | Test 3 |
| UC04 | Quản lý giường | PB-05 | Test 3 |
| UC05 | Quản lý hồ sơ sinh viên | PB-06, PB-23 | Test 4, 15 |
| UC06 | Xem/tìm phòng trống | PB-05, PB-07 | Test 3, 5 |
| UC07 | Gửi đơn đăng ký ở | PB-07 | Test 5 |
| UC08 | Duyệt đơn & gán giường | PB-07 | Test 5 |
| UC09 | Từ chối đơn | PB-07 | Test 5 |
| UC10 | Hủy đơn | PB-07 | Test 5 |
| UC11 | Quản lý tài khoản người dùng | PB-23 (mở rộng) | Test 6, 14–17 |
| UC12 | Xem thống kê | PB-14 | Test 13 |
| UC13 | Quản lý hợp đồng nội trú | PB-11 | Test 7 |
| UC14 | Tính phí & hóa đơn | PB-12 | Test 8 |
| UC15 | Gửi/nhận thông báo | PB-13 | Test 9 |
| UC16 | Gửi yêu cầu sửa chữa | PB-13 | Test 10 |
| UC17 | Đăng tin nhượng chỗ | PB-16 | Test 12 |
| UC18 | Gửi yêu cầu nhận chỗ | PB-16 | Test 12 |
| UC19 | Duyệt nhượng chỗ | PB-17, PB-18 | Test 11, 12 |

## 4. Ma trận ngược: Test → PBI

| Test | Nội dung | PBI được bảo vệ |
|---|---|---|
| 1 | Đăng nhập 3 vai trò | PB-04 |
| 2 | Phân quyền | PB-04, PB-23 |
| 3 | CRUD tòa nhà – phòng – giường | PB-05 |
| 4 | CRUD hồ sơ sinh viên | PB-06 |
| 5 | Đăng ký ở & xếp chỗ | PB-07 |
| 6 | Thống kê, tài khoản, reset mật khẩu | PB-14, PB-23 |
| 7 | Hợp đồng | PB-11 |
| 8 | Hóa đơn | PB-12 |
| 9 | Thông báo | PB-13 |
| 10 | Sửa chữa | PB-13 |
| 11 | Nhượng chỗ trực tiếp | PB-17, PB-18 |
| 12 | Tin nhượng chỗ công khai | PB-16, PB-17, PB-18 |
| 13 | Dashboard & Excel | PB-14 |
| 14 | Nhập Excel: quyền & file mẫu | PB-23 |
| 15 | Nhập Excel: tạo tài khoản, lỗi từng dòng | PB-23 |
| 16 | Buộc đổi mật khẩu & vô hiệu phiên | PB-23 |
| 17 | Chặn file Excel không hợp lệ | PB-23 |
| 18 | Hiệu năng 1.000 dòng | PB-23 |

## 5. Bao phủ theo yêu cầu chức năng

| Yêu cầu | Nội dung | PBI | API/UI | Test | Trạng thái |
|---|---|---|---|---|---|
| FR-01 | Đăng nhập, phân quyền 3 vai trò | PB-04 | `/auth/login`, `/auth/me`; `Login.jsx` | 1, 2 | ✅ |
| FR-02 | Quản lý tòa nhà | PB-05 | `/buildings`; `Buildings.jsx` | 3 | ✅ |
| FR-03 | Quản lý phòng | PB-05 | `/rooms`; `Rooms.jsx` | 3 | ✅ |
| FR-04 | Quản lý giường | PB-05 | `/beds`; `Rooms.jsx` | 3 | ✅ |
| FR-05 | Xem/tìm phòng trống | PB-05, PB-07 | `/rooms?available=true`; `AvailableRooms.jsx` | 3, 5 | ✅ |
| FR-06 | Quản lý hồ sơ sinh viên | PB-06 | `/students`; `Students.jsx` | 4 | ✅ |
| FR-07 | Gửi đơn đăng ký ở | PB-07 | `POST /applications`; `Applications.jsx` | 5 | ✅ |
| FR-08 | Duyệt đơn & gán giường | PB-07 | `POST /applications/:id/approve` | 5 | ✅ |
| FR-09 | Từ chối/hủy đơn | PB-07 | `POST /applications/:id/reject\|cancel` | 5 | ✅ |
| FR-10 | Chặn xếp trùng/đầy/bảo trì | PB-07 | Unique index + transaction | 5 | ✅ |
| FR-11 | Dashboard thống kê | PB-14 | `GET /stats`; `Dashboard.jsx` | 13 | ✅ |
| FR-12 | Quản lý tài khoản | PB-23 | `/users`, `/students/import`; `Users.jsx` | 6, 14–17 | ✅ |
| NFR-01 | Giao diện tiếng Việt, responsive | PB-03 | Layout + CSS | Checklist UI | ✅ |
| NFR-02 | Mật khẩu băm scrypt | PB-04, PB-23 | `auth.js` | 1, 16 | ✅ |
| NFR-03 | Phân quyền API + UI | PB-04 | `middleware.js`, `RequireRole` | 1, 2 | ✅ |
| NFR-04 | Phản hồi < 1 giây (dữ liệu mẫu) | Tất cả | API local | Test 1–17 | ✅ |
| NFR-05 | SQLite, sao lưu bằng copy file | PB-02 | `server/data/ktx.db` | Test 7–13 | ✅ |
| NFR-06 | Tách FE/BE, README | PB-02 | `client/`, `server/`, `README.md` | Review | ✅ |
| BR-01 | MSSV duy nhất | PB-06, PB-23 | Unique index `students.mssv` | 4, 15 | ✅ |
| BR-02 | Mỗi giường tối đa 1 sinh viên | PB-07 | Unique index `students(bed_id)` | 5 | ✅ |
| BR-03 | Mỗi SV tối đa 1 đơn chờ | PB-07 | Kiểm tra `pending` | 5 | ✅ |
| BR-04 | Không duyệt vào giường đang ở/bảo trì | PB-07 | Kiểm tra `beds.status` | 5 | ✅ |
| BR-05 | Không duyệt vào phòng bảo trì/đầy | PB-07 | Kiểm tra `rooms.status`, sức chứa | 5 | ✅ |
| BR-06 | SV đã có chỗ không gửi thêm đơn | PB-07 | Kiểm tra `students.bed_id` | 5 | ✅ |
| BR-07 | Không xóa tòa nhà/phòng/giường đang có người | PB-05 | Kiểm tra ràng buộc | 3 | ✅ |
| BR-08 | Chỉ quản lý/admin duyệt đơn | PB-04, PB-07 | `authorize('manager','admin')` | 2, 5 | ✅ |

## 6. Bao phủ theo endpoint (nhóm chức năng)

| Nhóm API | Số endpoint | PBI | Test |
|---|---|---|---|
| Auth | 3 | PB-04, PB-23 | 1, 2, 16 |
| Buildings | 5 | PB-05 | 3 |
| Rooms | 5 | PB-05 | 3 |
| Beds | 4 | PB-05 | 3 |
| Students | 7 | PB-06, PB-23 | 4, 14–17 |
| Applications | 6 | PB-07 | 5 |
| Users | 5 | PB-23 | 6, 14 |
| Stats | 1 | PB-14 | 13 |
| Contracts | 7 | PB-11 | 7 |
| Invoices | 7 | PB-12 | 8 |
| Notifications | 5 | PB-13 | 9 |
| Maintenance | 4 | PB-13 | 10 |
| Transfers | 6 | PB-17, PB-18 | 11 |
| Listings | 9 | PB-16–PB-18 | 12 |
| Reports | 1 | PB-14 | 13 |
| **Cộng** | **75** | | |

## 7. Chỉ số bao phủ

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| PBI Sprint 1–3 hoàn thành | **20/20** | 8 + 7 + 5; PB-20…22 thuộc Sprint 4 |
| PBI Sprint 4 | 0/3 | Đang thực hiện UAT/tài liệu/demo |
| Use Case có PBI tương ứng | 19/19 | UC01–UC19 |
| Endpoint có PBI | 75/75 | Theo bảng mục 6 |
| Trang UI có PBI | 15/15 | 14 trang nghiệp vụ + Login |
| PBI có test tự động | 15/20 | 5 PBI phân tích/thiết kế (PB-01, 02, 03, 09, 10) kiểm chứng bằng review tài liệu |
| Test có PBI ngược | 18/18 | Bảng mục 4 |

## 8. Khoảng trống & hành động

| Khoảng trống | Ảnh hưởng | Hành động |
|---|---|---|
| 5 PBI phân tích/thiết kế không có test tự động | Thấp | Đã có review tài liệu; chấp nhận |
| Chưa có test frontend tự động | Trung bình | Checklist UI 41 mục; cân nhắc Playwright Sprint 4 |
| PB-20…22 chưa hoàn thành | Theo kế hoạch | Sprint 4 (08–21/12/2026) |
| Nhập Excel và đổi mật khẩu chưa có UC riêng | Thấp | Ghi rõ là mở rộng của UC11/UC01 |

## 9. Liên kết

- Yêu cầu: [01-bien-ban-phong-van.md](01-bien-ban-phong-van.md) mục 3
- Product Backlog: [02-product-backlog.md](02-product-backlog.md)
- Use Case: [04-use-case.md](04-use-case.md)
- API & kiến trúc: [06-kien-truc.md](06-kien-truc.md)
- Kiểm thử: [08-test-plan.md](08-test-plan.md) · [21-test-report.md](21-test-report.md)
- Sprint Backlog: [18-sprint-backlog.md](18-sprint-backlog.md)
