# Sprint Backlog – Hệ thống Quản lý Ký túc xá

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – IT3180, Nhóm 10 |
| Nguồn kế hoạch | `Ke_hoach_du_an_Agile_QL_KTX-nhóm-10.xlsx` (sheet Agile Project Plan) |
| Người lập | Phạm Mạnh Hùng (PM) |
| Phiên bản | 1.0 – 14/12/2026 (chốt số liệu Sprint 1–3, Sprint 4 đang thực hiện) |
| Tổng story point đã hoàn thành | **89 SP** (Sprint 1: 34 · Sprint 2: 31 · Sprint 3: 24) |

Tài liệu này là **Sprint Backlog chính thức** của nhóm: liệt kê từng hạng mục WBS, người phụ trách, story point, thời gian, trạng thái và bằng chứng hoàn thành. Số liệu khớp với file kế hoạch Agile và các báo cáo Sprint `docs/10`, `docs/14`, `docs/15`, `docs/16`.

## 1. Quy ước

| Trường | Ý nghĩa |
|---|---|
| WBS | Mã công việc trong file kế hoạch Agile |
| SP | Story point theo dãy Fibonacci (1, 2, 3, 5, 8) |
| Trạng thái | `Not Started` · `In Progress` · `Complete` |
| Bằng chứng | Test tự động, tài liệu, file nguồn hoặc commit tương ứng |
| Done | Đạt Definition of Done tại `docs/02` mục 6 |

**Definition of Done áp dụng cho mọi hạng mục**

- [x] API + giao diện chạy đúng acceptance criteria.
- [x] Có test tích hợp hoặc checklist giao diện tương ứng.
- [x] Không còn bug Critical/Major.
- [x] Tài liệu/README được cập nhật.
- [x] Demo được trước nhóm.

## 2. Sprint 1 – Nền tảng & luồng đăng ký ở cơ bản

| Thông tin | Nội dung |
|---|---|
| Thời gian | 27/10 – 09/11/2026 (13 ngày) |
| Sprint Goal | Demo được luồng **Đăng nhập → quản lý phòng/sinh viên → đăng ký ở & xếp chỗ** |
| Tổng SP | **34 SP** |
| Kết quả | 8/8 hạng mục Complete, 100% SP |
| Báo cáo | [10-sprint1-report.md](10-sprint1-report.md) |

| WBS | Hạng mục | Loại | Người phụ trách | SP | Thời gian | Trạng thái | Bằng chứng |
|---|---|---|---|---|---|---|---|
| 1.1 | Khảo sát yêu cầu với cô quản lý KTX & chốt Product Backlog | Phân tích | Hà Văn Hùng | 3 | 27/10 – 30/10 | Complete | `docs/01`, `docs/02`, `docs/03` |
| 1.2 | Thiết kế CSDL & kiến trúc, dựng repo và khung dự án | Thiết kế | Phan Phạm Tuấn Anh | 5 | 28/10 – 03/11 | Complete | `docs/04`, `docs/05`, `docs/06`, `server/src/schema.sql` |
| 1.3 | Wireframe & giao diện chung (layout, menu theo vai trò) | Thiết kế | Ngô Đức Thắng | 5 | 29/10 – 04/11 | Complete | `docs/07`, `docs/wireframes/index.html` |
| 1.4 | Đăng nhập & phân quyền (Sinh viên / Quản lý / Admin) | Chức năng | Lê Vĩnh Quốc | 5 | 02/11 – 06/11 | Complete | Test 1, 2; `server/src/auth.js`, `middleware.js` |
| 1.5 | Quản lý tòa nhà – phòng – giường | Chức năng | Nguyễn Trọng Đăng | 5 | 03/11 – 06/11 | Complete | Test 3; `routes/buildings.js`, `rooms.js`, `beds.js` |
| 1.6 | Quản lý hồ sơ sinh viên nội trú | Chức năng | Đặng Minh Cường | 3 | 03/11 – 06/11 | Complete | Test 4; `routes/students.js` |
| 1.7 | Đăng ký ở KTX & xếp chỗ (mức cơ bản) | Chức năng | Trần Xuân Trọng | 5 | 04/11 – 08/11 | Complete | Test 5; `routes/applications.js` |
| 1.8 | Kiểm thử tích hợp, chuẩn bị demo & slide báo cáo Sprint 1 | Kiểm thử | Phạm Mạnh Hùng | 3 | 06/11 – 09/11 | Complete | Test 1–6, `docs/08`, `docs/09`, slide Sprint 1 |
| | **Tổng Sprint 1** | | | **34** | | **8/8 Done** | |

## 3. Sprint 2 – Hợp đồng, phí & chốt nghiệp vụ nhượng chỗ

| Thông tin | Nội dung |
|---|---|
| Thời gian | 10/11 – 23/11/2026 (13 ngày) |
| Sprint Goal | Quản lý vòng đời hợp đồng nội trú và phí; chốt luật nhượng chỗ với khách hàng |
| Tổng SP | **31 SP** |
| Kết quả | 7/7 hạng mục Complete, 100% SP |
| Báo cáo | [14-sprint2-report.md](14-sprint2-report.md) |

| WBS | Hạng mục | Loại | Người phụ trách | SP | Thời gian | Trạng thái | Bằng chứng |
|---|---|---|---|---|---|---|---|
| 2.1 | Chốt quy tắc nghiệp vụ nhượng chỗ với cô quản lý KTX | Phân tích | Hà Văn Hùng | 2 | 10/11 – 13/11 | Complete | `docs/11`, `docs/12` |
| 2.2 | Thiết kế chi tiết module nhượng chỗ (luồng trạng thái, ERD bổ sung) | Thiết kế | Phan Phạm Tuấn Anh | 3 | 11/11 – 16/11 | Complete | `docs/12` mục 2–5 |
| 2.3 | Hợp đồng nội trú: gia hạn, trả phòng, chuyển phòng | Chức năng | Lê Vĩnh Quốc | 5 | 12/11 – 19/11 | Complete | Test 7; `routes/contracts.js`, `contracts.js` |
| 2.4 | Tính phí & hóa đơn (tiền phòng, điện, nước) | Chức năng | Đặng Minh Cường | 8 | 12/11 – 20/11 | Complete | Test 8; `finance.js`, `routes/invoices.js` |
| 2.5 | Thông báo & yêu cầu sửa chữa | Chức năng | Ngô Đức Thắng | 5 | 16/11 – 20/11 | Complete | Test 9, 10; `notify.js`, `routes/notifications.js`, `maintenance.js` |
| 2.6 | Dashboard thống kê & xuất Excel cho quản lý | Chức năng | Phạm Mạnh Hùng | 5 | 17/11 – 21/11 | Complete | Test 13; `routes/stats.js`, `reports.js` |
| 2.7 | Kiểm thử, sửa lỗi | Kiểm thử | Trần Xuân Trọng | 3 | 21/11 – 23/11 | Complete | Test 7–13, bug log `docs/08` mục 9.2 |
| 2.7.1 | Chuẩn bị slide báo cáo Sprint 3 | Kiểm thử | Nguyễn Trọng Đăng | 4 | 21/11 – 23/11 | Complete | Deck Sprint 3 (15 slide) |
| | **Tổng Sprint 2** | | | **31** | | **7/7 Done** | |

> Ghi chú: WBS 2.7.1 là **hạng mục con** của 2.7 (chuẩn bị slide), được theo dõi riêng trong file kế hoạch nhưng **không cộng trùng** vào tổng 31 SP của Sprint 2.

## 4. Sprint 3 – Nhượng chỗ công khai, thông báo hai chiều & tạo tài khoản từ Excel

| Thông tin | Nội dung |
|---|---|
| Thời gian | 24/11 – 07/12/2026; bổ sung 08–10/12/2026 |
| Sprint Goal | Sinh viên tự đăng tin nhượng chỗ và nhận chỗ; quản lý duyệt trong transaction; tự động cấp tài khoản từ Excel |
| Tổng SP | **24 SP** (19 SP kế hoạch + 5 SP bổ sung) |
| Kết quả | 5/5 hạng mục Complete, 100% SP |
| Báo cáo | [15-sprint3-report.md](15-sprint3-report.md) · [16-sprint3-bo-sung.md](16-sprint3-bo-sung.md) |
| Nghiệm thu | Sprint 3 Review 13/12/2026 |

| WBS | Hạng mục | Loại | Người phụ trách | SP | Thời gian | Trạng thái | Bằng chứng |
|---|---|---|---|---|---|---|---|
| 3.1 | Đăng tin nhượng chỗ & gửi yêu cầu nhận chỗ | Chức năng | Lê Vĩnh Quốc | 6 | 24/11 – 01/12 | Complete | Test 12; `routes/listings.js` |
| 3.2 | Quản lý duyệt, tự động cập nhật hợp đồng/giường, lưu lịch sử | Chức năng | Trần Xuân Trọng | 5 | 27/11 – 04/12 | Complete | Test 11, 12; `transferService.js` |
| 3.3 | Kiểm soát nghiệp vụ & thông báo cho hai bên | Chức năng | Đặng Minh Cường | 5 | 01/12 – 06/12 | Complete | `docs/11`, `notify.js`, cột `notifications.student_id` |
| 3.4 | Kiểm thử, báo cáo Sprint 3 | Kiểm thử | Phạm Mạnh Hùng | 3 | 05/12 – 07/12 | Complete | 17/17 test, 41 checklist UI, `docs/15`, slide |
| 3.5 | Nhập tài khoản sinh viên từ Excel & đổi mật khẩu (bổ sung) | Chức năng | Cả nhóm | 5 | 08/12 – 10/12 | Complete | Test 14–18; `studentImport.js`, `routes/auth.js`, `services` |
| | **Tổng Sprint 3** | | | **24** | | **5/5 Done** | |

### 4.1. Chi tiết hạng mục bổ sung 3.5

| Hạng mục con | Kết quả | Bằng chứng |
|---|---|---|
| Tải file mẫu nhập sinh viên | `GET /api/students/import/template` trả `.xlsx` 10 cột | Test 14 |
| Nhập Excel tạo hồ sơ + tài khoản | Tối đa 1.000 dòng/5 MB; username = MSSV; mật khẩu 12 ký tự | Test 15 |
| Báo lỗi từng dòng & file kết quả | Sheet `Tài khoản` + `Lỗi`; giữ MSSV số 0 đầu | Test 15 |
| Chặn file không hợp lệ | Sai định dạng, thiếu cột, quá dòng, công thức, macro | Test 17 |
| Buộc đổi mật khẩu lần đầu | `must_change_password`; API khác trả 403 | Test 16 |
| Đổi mật khẩu & vô hiệu phiên cũ | `token_version` tăng, token cũ bị từ chối | Test 16 |
| Hiệu năng 1.000 dòng | 15,5 giây (< 30 giây) | Test 18 (opt-in) |

## 5. Sprint 4 – Hoàn thiện, UAT & bàn giao

| Thông tin | Nội dung |
|---|---|
| Thời gian | 08/12 – 21/12/2026 (13 ngày) |
| Sprint Goal | Khách hàng nghiệm thu, rà soát bảo mật, hoàn thiện tài liệu và demo bảo vệ |
| Tổng SP | **TBD** (ước lượng sau Sprint Planning 4) |
| Kết quả dự kiến | 4/4 hạng mục, báo cáo Sprint 4 ngày 22/12/2026 |

| WBS | Hạng mục | Loại | Người phụ trách | SP | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|
| 4.1 | UAT với cô quản lý KTX | Kiểm thử | Phạm Mạnh Hùng | TBD | In Progress | Kịch bản UAT lấy từ `docs/09` |
| 4.2 | Rà soát bảo mật | Kiểm thử | Phan Phạm Tuấn Anh | TBD | Not Started | Token, phân quyền, upload Excel, SQL injection |
| 4.3 | Tài liệu (hướng dẫn sử dụng, báo cáo dự án) | Tài liệu | Hà Văn Hùng | TBD | Not Started | `docs/23` là nền tảng |
| 4.4 | Chuẩn bị demo và bảo vệ cuối kỳ | Tài liệu | Nguyễn Trọng Đăng | TBD | Not Started | Slide + video demo (nhóm tự quay) |

## 6. Tổng hợp story point

| Sprint | Số hạng mục | Kế hoạch (SP) | Hoàn thành (SP) | Tỷ lệ | Thời gian |
|---|---|---|---|---|---|
| Sprint 1 | 8 | 34 | 34 | 100% | 27/10 – 09/11/2026 |
| Sprint 2 | 7 | 31 | 31 | 100% | 10/11 – 23/11/2026 |
| Sprint 3 | 5 | 24 | 24 | 100% | 24/11 – 10/12/2026 |
| **Cộng Sprint 1–3** | **20** | **89** | **89** | **100%** | |
| Sprint 4 | 4 | TBD | 0 | 0% | 08/12 – 21/12/2026 |

## 7. Theo dõi tiến độ (burn-up theo story point)

Số liệu dưới đây lấy từ trạng thái thực tế tại các mốc review, không phải burndown theo ngày (nhóm không lưu log daily).

| Mốc | Sprint 1 | Sprint 2 | Sprint 3 | Sprint 4 |
|---|---|---|---|---|
| Bắt đầu sprint | 0/34 | 0/31 | 0/24 | 0/TBD |
| Giữa sprint (ước tính) | 18/34 | 17/31 | 13/24 | — |
| Trước review | 34/34 | 31/31 | 19/24 | — |
| Sau phần bổ sung | — | — | 24/24 | — |
| Tại review | **34/34** | **31/31** | **24/24** | **In Progress** |

## 8. Task board tại 14/12/2026

| Trạng thái | Hạng mục |
|---|---|
| **Done** | Toàn bộ WBS 1.1–1.8, 2.1–2.7.1, 3.1–3.5; 20 PBI Sprint 1–3 |
| **In Progress** | 4.1 UAT với cô quản lý KTX |
| **To Do** | 4.2 Rà soát bảo mật; 4.3 Tài liệu hướng dẫn & báo cáo dự án; 4.4 Demo/bảo vệ |
| **Không làm trong v1.0** | Thanh toán online, email/SMS thật, app mobile, VNeID (xem `docs/03` mục 7.2) |

## 9. Liên kết

- Kế hoạch Agile Excel: `../Ke_hoach_du_an_Agile_QL_KTX-nhóm-10.xlsx`
- Product Backlog: [02-product-backlog.md](02-product-backlog.md)
- Ma trận truy vết PBI → API/UI → Test: [22-traceability.md](22-traceability.md)
- Báo cáo kiểm thử & bằng chứng: [21-test-report.md](21-test-report.md)
