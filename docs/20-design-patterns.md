# Design Patterns – Hệ thống Quản lý Ký túc xá

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – IT3180, Nhóm 10 |
| Người lập | Phan Phạm Tuấn Anh (Kiến trúc & CSDL), Phạm Mạnh Hùng (PM) |
| Phiên bản | 1.0 – 14/12/2026 |
| Phạm vi | Backend Node.js/Express, frontend React, tầng dữ liệu SQLite |
| Mục đích | Ghi lại các mẫu thiết kế **thực sự có trong mã nguồn**, kèm vị trí và lý do; nêu rõ mẫu không áp dụng và nợ kỹ thuật |

> Nguyên tắc: chỉ ghi nhận mẫu **đã kiểm chứng trong code**, không liệt kê cho đủ. Mỗi mục đều có đường dẫn tệp để người đọc đối chiếu.

## 1. Bảng tổng hợp

| # | Mẫu thiết kế | Nhóm | Áp dụng | Vị trí chính |
|---|---|---|---|---|
| 1 | Layered Architecture (3 lớp) | Kiến trúc | ✅ | `server/src`, `client/src` |
| 2 | MVC-style separation | Kiến trúc | ✅ | `routes/*` (Controller), `serializers.js` (Model/DTO), `client/src/pages` (View) |
| 3 | Singleton (module scope) | Creational | ✅ | `server/src/db.js` export `db` |
| 4 | Repository / Data Mapper (một phần) | Persistence | ✅ | `db.prepare(...)`, `serializers.js` |
| 5 | Middleware Chain / Chain of Responsibility | Behavioral | ✅ | `app.js`, `middleware.js` |
| 6 | Strategy | Behavioral | ✅ | `authorize(...roles)`, `calculateInvoice(...)` |
| 7 | Facade | Structural | ✅ | `transferService.js`, `contracts.js` |
| 8 | Transaction Script + Template Method | Behavioral | ✅ | `transaction(fn)` trong `db.js` |
| 9 | Factory Method (hàm khởi tạo) | Creational | ✅ | `errors.js`, `*DTO()`, `generatePassword()` |
| 10 | Observer / Publish–Subscribe | Behavioral | ✅ (frontend) | `window.dispatchEvent('auth:logout')`, `AuthContext` |
| 11 | Adapter | Structural | ✅ | `studentImport.js` (ExcelJS), `api.js` (fetch) |
| 12 | Provider / Context + Custom Hook | React | ✅ | `AuthContext.jsx`, `Toast.jsx` |
| 13 | Protected Route (guard) | React | ✅ | `ProtectedRoute.jsx`, `RequireRole` |
| 14 | Dependency Injection (tham số hóa) | Architectural | ✅ (nhẹ) | `calculateInvoice({ electricityPrice, waterPrice })` |

## 2. Layered Architecture – kiến trúc 3 lớp

**Mục đích:** tách giao diện, nghiệp vụ và dữ liệu để dễ thay đổi và kiểm thử.

```
Trình bày (React)        : client/src/pages, components, api.js
Ứng dụng (Express)       : routes/*.js, middleware.js, serializers.js
Nghiệp vụ (Domain)       : contracts.js, transferService.js, finance.js,
                           notify.js, studentImport.js, auth.js
Dữ liệu (SQLite)         : db.js, schema.sql, migrateSchema()
```

**Quy tắc đã áp dụng**

- Route không tự tính tiền; gọi `finance.calculateInvoice()`.
- Route không tự viết logic nhượng chỗ; gọi `transferService`.
- Route không trả thẳng row CSDL; đi qua `*DTO()` để chuẩn hóa tên trường và định dạng.
- Frontend không truy cập CSDL; mọi thao tác qua `api()`.

**Bằng chứng:** `docs/06-kien-truc.md` mục 1; `server/src/app.js`; `client/src/api.js`.

## 3. MVC-style separation

| Thành phần MVC | Trong dự án | Ghi chú |
|---|---|---|
| Model | `server/src/schema.sql`, `db.js`, `serializers.js` | Dữ liệu + DTO; không dùng ORM |
| View | `client/src/pages/*.jsx`, `components/*` | React SPA, render phía client |
| Controller | `server/src/routes/*.js` | Nhận request, kiểm tra đầu vào, gọi service, trả JSON |

Đây là **MVC phía server kết hợp SPA**: server trả JSON thay vì HTML; React đảm nhận View. Cách tách này giữ được lợi ích của MVC (phân tách trách nhiệm) mà không cần template engine.

## 4. Singleton – một kết nối CSDL cho toàn tiến trình

`server/src/db.js`:

```js
export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');
```

- ES module chỉ được đánh giá **một lần** trong một tiến trình Node, nên mọi route dùng chung đúng một `DatabaseSync`.
- Không dùng `getInstance()` thủ công; Singleton đến từ **module cache** – đơn giản hơn và tránh lỗi khởi tạo nhiều kết nối.
- Hệ quả: test phải đặt `process.env.DB_PATH` **trước khi import app** để mỗi bộ test có file CSDL riêng.

**Đánh giá:** phù hợp với SQLite (một file, một tiến trình). Nếu chuyển sang PostgreSQL/MySQL nên thay bằng connection pool.

## 5. Repository / Data Mapper (một phần)

Dự án **không dùng ORM**, nhưng áp dụng tinh thần Repository/Data Mapper ở mức vừa phải:

- Truy vấn SQL tập trung trong route/service, dùng `db.prepare(...).get/all/run`.
- `serializers.js` gồm 14 hàm `userDTO`, `buildingDTO`, `roomDTO`, `bedDTO`, `studentDTO`, `applicationDTO`, `contractDTO`, `contractEventDTO`, `invoiceDTO`, `notificationDTO`, `maintenanceDTO`, `transferDTO`, `transferListingDTO`, `transferRequestDTO` – chuyển row CSDL thành DTO an toàn (bỏ `password_hash`, đổi tên trường, thêm trường tính toán).
- `contracts.js` đóng gói việc sinh mã hợp đồng, ghi `contract_events`, tìm hợp đồng hiệu lực.

**Hạn chế đã biết:** một số route vẫn gọi SQL trực tiếp (đặc biệt `listings.js`), chưa có interface Repository đầy đủ. Đây là nợ kỹ thuật được ghi ở mục 15.

## 6. Middleware Chain / Chain of Responsibility

Luồng xử lý một request:

```
cors → express.json → authenticate → authorize(role) → route handler → error handler
```

- `authenticate` kiểm tra Bearer token, nạp lại user từ CSDL, so khớp `token_version`, chặn tài khoản buộc đổi mật khẩu.
- `authorize('manager', 'admin')` trả về middleware tiếp theo; nếu sai vai trò trả 403.
- `app.js` đăng ký error handler cuối chuỗi, chuyển `HttpError` thành JSON thống nhất.

**Bằng chứng:** `server/src/middleware.js`, `server/src/app.js`, `server/src/errors.js`.

## 7. Strategy

Ba biến thể Strategy trong dự án:

1. **Phân quyền theo vai trò:** `authorize(...roles)` là một **tham số hóa chiến lược** – cùng một middleware, mỗi route truyền danh sách vai trò được phép.
   ```js
   router.post('/:id/approve', authorize('manager', 'admin'), handler);
   router.post('/', authorize('student'), handler);
   ```
2. **Tính phí linh hoạt:** `calculateInvoice({ electricityPrice, waterPrice, ... })` nhận đơn giá qua tham số. Test truyền đơn giá cố định để không phụ thuộc biến môi trường; production lấy từ `config.js`.
3. **Chọn DTO theo loại tài nguyên:** mỗi resource có hàm serialize riêng, route chọn hàm tương ứng thay vì một hàm `if/else` khổng lồ.

## 8. Facade

`server/src/transferService.js` là facade tiêu biểu:

| Hàm public | Che giấu phía sau |
|---|---|
| `assertEligible(from, to)` | Kiểm tra trạng thái sinh viên, hợp đồng, công nợ, giới tính tòa nhà, yêu cầu trùng |
| `createTransfer(...)` | Validate + insert `bed_transfers` |
| `applyApproval(...)` | Kết thúc hợp đồng cũ, ghi lịch sử, đổi giường, tạo hợp đồng mới, cập nhật yêu cầu, gửi 2 thông báo |
| `applyRejection(...)` | Cập nhật trạng thái + thông báo |

Nhờ facade, route `transfers.js`/`listings.js` chỉ cần gọi một hàm và bọc `transaction(...)`, không lặp lại 8–10 câu SQL.

`contracts.js` cũng là facade nhỏ: `createContract`, `logContractEvent`, `getActiveContractByStudent`, `addMonths`.

## 9. Transaction Script + Template Method

`db.js` cung cấp **template method** cho giao dịch:

```js
export function transaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    try { db.exec('ROLLBACK'); } catch {}
    throw error;
  }
}
```

Các **transaction script** sử dụng nó: duyệt đơn (`applications.js`), duyệt nhượng chỗ (`transfers.js`, `listings.js`), tạo hợp đồng (`contracts.js`), chốt hóa đơn (`invoices.js`), nhập Excel (`studentImport.js`), seed (`seed.js`).

**Lợi ích:** đảm bảo nguyên tử khi thao tác nhiều bảng; `BEGIN IMMEDIATE` khóa ghi sớm, tránh race condition khi hai quản lý duyệt cùng lúc.

## 10. Factory Method (hàm khởi tạo)

- `errors.js`: `badRequest()`, `unauthorized()`, `forbidden()`, `notFound()`, `conflict()` – factory tạo `HttpError` với status/message chuẩn.
- `serializers.js`: mỗi `*DTO(row)` là factory tạo object thuần từ row.
- `studentImport.js`: `generatePassword()` tạo mật khẩu 12 ký tự, đảm bảo có chữ hoa, chữ thường, số; loại ký tự dễ nhầm (`I`, `O`, `l`, `0`, `1`).
- `contracts.js`: `nextContractCode()` sinh mã `HD-YYYY-NNNN` không trùng.

## 11. Observer / Publish–Subscribe

### 11.1. Frontend – có áp dụng

`client/src/api.js` phát sự kiện toàn cục khi phiên hết hạn hoặc cần đổi mật khẩu:

```js
window.dispatchEvent(new Event('auth:logout'));
window.dispatchEvent(new Event('auth:password-change-required'));
```

`AuthContext.jsx` đăng ký listener và tự cập nhật state:

```js
window.addEventListener('auth:logout', onLogout);
window.addEventListener('auth:password-change-required', onPasswordChangeRequired);
```

Đây là **Observer/Pub–Sub** thực sự: `api.js` không cần biết `AuthContext`, chỉ phát tín hiệu; component lắng nghe và phản ứng.

### 11.2. Backend – không dùng Observer

Thông báo được ghi **đồng bộ** trong cùng transaction bằng `createNotification()`, `notifyStudent()`, `notifyManager()`.

**Lý do:** cần đảm bảo tính nguyên tử – nếu tạo hợp đồng thất bại thì không được gửi thông báo "đã nhận chỗ". Nếu dùng event bất đồng bộ, thông báo có thể tồn tại dù giao dịch rollback.

**Khi nào nên chuyển sang Observer:** khi tích hợp email/SMS/Zalo thật, nên dùng outbox pattern + worker để tránh chặn request và đảm bảo retry.

## 12. Adapter

| Adapter | Bọc | Mục đích |
|---|---|---|
| `studentImport.js` | ExcelJS workbook/worksheet/cell | Chuyển API phức tạp của ExcelJS thành hàm đọc text/ngày/serial thống nhất |
| `db.js` | `node:sqlite` `DatabaseSync` | Chuẩn hóa prepare/get/all/run và transaction |
| `client/src/api.js` | `fetch` | Thêm token, xử lý lỗi, phát sự kiện phiên |
| `reports.js` | ExcelJS writer | Sinh file 6 sheet theo mẫu báo cáo |

## 13. Provider / Context + Custom Hook (React)

- `AuthContext.jsx`: `createContext`, `AuthProvider`, `useAuth()` – chia sẻ user/student/loading cho toàn ứng dụng, tránh prop drilling.
- `Toast.jsx`: `ToastProvider` + `useToast()` – hiển thị thông báo thành công/lỗi thống nhất.
- `ProtectedRoute.jsx` và `RequireRole`: guard route theo trạng thái đăng nhập và vai trò.

## 14. Dependency Injection (nhẹ)

Không dùng DI container, nhưng các hàm nghiệp vụ nhận **tham số cấu hình** thay vì đọc biến môi trường trực tiếp:

```js
calculateInvoice({ roomFee, electricityStart, electricityEnd, waterStart, waterEnd,
                   electricityPrice, waterPrice })
```

`config.js` là nơi duy nhất đọc `process.env`; nhờ đó test có thể truyền đơn giá cố định, production dùng giá trị cấu hình.

## 15. Mẫu không áp dụng & nợ kỹ thuật

| Mẫu / vấn đề | Trạng thái | Lý do / hướng cải thiện |
|---|---|---|
| Singleton class cổ điển (`getInstance`) | Không dùng | Module singleton đủ và an toàn hơn trong ES module |
| ORM / Active Record | Không dùng | SQLite + SQL thuần nhẹ, dễ kiểm soát; đổi sang ORM nếu lên PostgreSQL |
| Repository interface đầy đủ | Một phần | `listings.js` còn SQL trực tiếp; nên tách `listingRepository` |
| Observer backend (EventEmitter) | Không dùng | Ưu tiên nguyên tử; dùng outbox khi tích hợp email/SMS |
| DI container | Không dùng | Quy mô nhỏ; tham số hóa là đủ |
| Migration framework (Flyway/Knex) | Không dùng | `migrateSchema()` thủ công; cần phiên bản hóa khi có nhiều môi trường |
| Validation schema (Zod/Joi) | Không dùng | Validate thủ công trong route; nên tách khi số trường tăng |
| Logging tập trung | Chưa có | Chỉ `console.error`; nên thêm logger có request id |
| Rate limiting | Chưa có | Nên thêm cho `/auth/login` và `/students/import` |
| Test frontend tự động | Chưa có | Hiện kiểm thử UI thủ công 41 checklist; nên bổ sung Vitest/Playwright |

## 16. Đối chiếu checklist

| Mục checklist | Kết quả | Ghi chú |
|---|---|---|
| Singleton | ✅ 1 module DB dùng chung | `db.js`; không phải 67 bean như mẫu Java |
| MVC Architecture | ✅ 3 lớp + MVC-style | `docs/06`, `routes`, `pages` |
| Repository | ✅ một phần | `serializers.js`, SQL prepared; còn SQL trực tiếp trong route |
| Strategy | ✅ 3 biến thể | `authorize`, `calculateInvoice`, DTO theo resource |
| Observer | ✅ frontend | CustomEvent `auth:logout`, `auth:password-change-required`; backend đồng bộ có chủ đích |

## 17. Liên kết

- Kiến trúc & API: [06-kien-truc.md](06-kien-truc.md)
- UML (Class/Component/Sequence): [19-uml-diagrams.md](19-uml-diagrams.md)
- Kiểm thử: [21-test-report.md](21-test-report.md)
- Ma trận truy vết: [22-traceability.md](22-traceability.md)
