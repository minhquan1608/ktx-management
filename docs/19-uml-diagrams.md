# UML Diagrams – Hệ thống Quản lý Ký túc xá

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – IT3180, Nhóm 10 |
| Người lập | Phan Phạm Tuấn Anh (Kiến trúc & CSDL) |
| Phiên bản | 1.0 – 14/12/2026 |
| Công cụ | Mermaid (hiển thị trên GitHub, VS Code, Markdown preview) |
| Phạm vi | 6 loại biểu đồ UML: Use Case, Activity, Class, Sequence, Component, Deployment |

Tài liệu này bổ sung các biểu đồ UML còn thiếu so với checklist. Các sơ đồ Use Case và Sequence chi tiết đã có trong `docs/04`, `docs/06`, `docs/12`, `docs/13`; tài liệu này tổng hợp lại thành một bộ hoàn chỉnh và bổ sung **Class, Activity, Component, Deployment**.

## 1. Tổng hợp biểu đồ

| # | Loại | Mã | Nội dung | Tệp nguồn liên quan |
|---|---|---|---|---|
| 1 | Use Case | UCD-01 | Tổng quan tác nhân và use case theo sprint | `docs/04` mục 3 |
| 2 | Activity | AD-01 | Đăng nhập & buộc đổi mật khẩu lần đầu | `server/src/routes/auth.js`, `middleware.js` |
| 3 | Activity | AD-02 | Duyệt đơn đăng ký & gán giường | `server/src/routes/applications.js` |
| 4 | Activity | AD-03 | Nhập tài khoản sinh viên từ Excel | `server/src/studentImport.js` |
| 5 | Activity | AD-04 | Duyệt nhượng chỗ trong transaction | `server/src/transferService.js` |
| 6 | Class | CD-01 | Mô hình lớp miền nghiệp vụ & lớp dịch vụ | `server/src/schema.sql`, `server/src/*.js` |
| 7 | Sequence | SD-01 | Đăng nhập, cấp token và phân quyền | `auth.js`, `middleware.js` |
| 8 | Sequence | SD-02 | Duyệt đơn & gán giường | `routes/applications.js` |
| 9 | Sequence | SD-03 | Duyệt nhượng chỗ | `transferService.js` |
| 10 | Sequence | SD-04 | Nhập Excel & đổi mật khẩu lần đầu | `studentImport.js`, `routes/auth.js` |
| 11 | Sequence | SD-05 | Chốt kỳ & tính hóa đơn | `finance.js`, `routes/invoices.js` |
| 12 | Component | CPD-01 | Kiến trúc thành phần frontend – backend – CSDL | `client/src`, `server/src` |
| 13 | Deployment | DPD-01 | Môi trường phát triển local | `README.md` |
| 14 | Deployment | DPD-02 | Môi trường production Docker + CI | `Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml` |

---

## 2. Use Case Diagram (UCD-01)

```mermaid
flowchart LR
    SV(["Sinh viên"])
    QL(["Quản lý KTX"])
    AD(["Admin"])

    subgraph S1["Sprint 1 – Nền tảng & đăng ký ở"]
        UC01["UC01 Đăng nhập"]
        UC02["UC02 Quản lý tòa nhà"]
        UC03["UC03 Quản lý phòng"]
        UC04["UC04 Quản lý giường"]
        UC05["UC05 Quản lý hồ sơ sinh viên"]
        UC06["UC06 Xem/tìm phòng trống"]
        UC07["UC07 Gửi đơn đăng ký"]
        UC08["UC08 Duyệt đơn & gán giường"]
        UC09["UC09 Từ chối đơn"]
        UC10["UC10 Hủy đơn"]
        UC11["UC11 Quản lý tài khoản"]
        UC12["UC12 Xem thống kê"]
    end

    subgraph S2["Sprint 2 – Hợp đồng, phí, thông báo"]
        UC13["UC13 Quản lý hợp đồng"]
        UC14["UC14 Tính phí & hóa đơn"]
        UC15["UC15 Gửi/nhận thông báo"]
        UC16["UC16 Gửi yêu cầu sửa chữa"]
    end

    subgraph S3["Sprint 3 – Nhượng chỗ công khai"]
        UC17["UC17 Đăng tin nhượng chỗ"]
        UC18["UC18 Gửi yêu cầu nhận chỗ"]
        UC19["UC19 Duyệt nhượng chỗ"]
    end

    SV --> UC01
    QL --> UC01
    AD --> UC01

    SV --> UC06
    SV --> UC07
    SV --> UC10
    SV --> UC15
    SV --> UC16
    SV --> UC17
    SV --> UC18

    QL --> UC02
    QL --> UC03
    QL --> UC04
    QL --> UC05
    QL --> UC06
    QL --> UC08
    QL --> UC09
    QL --> UC12
    QL --> UC13
    QL --> UC14
    QL --> UC15
    QL --> UC16
    QL --> UC19

    AD --> UC02
    AD --> UC03
    AD --> UC04
    AD --> UC05
    AD --> UC08
    AD --> UC09
    AD --> UC11
    AD --> UC12
    AD --> UC13
    AD --> UC14
    AD --> UC19
```

**Ghi chú:** Nhập tài khoản từ Excel và đổi mật khẩu là **chức năng mở rộng của UC11 + UC01** (bổ sung 3.5), không tạo use case mới để giữ ổn định mã UC01–UC19.

---

## 3. Activity Diagrams

### 3.1. AD-01 – Đăng nhập & buộc đổi mật khẩu lần đầu

```mermaid
flowchart TD
    A(["Bắt đầu"]) --> B["Mở trang đăng nhập"]
    B --> C["Nhập username & mật khẩu"]
    C --> D{"Đủ dữ liệu?"}
    D -- Không --> E["Trả 400 – thiếu dữ liệu"]
    E --> C
    D -- Có --> F["Tìm user theo username"]
    F --> G{"Tồn tại, đúng mật khẩu, đang hoạt động?"}
    G -- Không --> H["Trả 401 – thông báo chung"]
    H --> C
    G -- Có --> I["Tạo token HS256 kèm token_version"]
    I --> J{"must_change_password?"}
    J -- Có --> K["Chuyển tới /doi-mat-khau"]
    K --> L["Chỉ cho phép /auth/me và /auth/change-password"]
    L --> M["Đổi mật khẩu, tăng token_version"]
    M --> N["Đăng nhập lại bằng mật khẩu mới"]
    J -- Không --> O["Vào dashboard theo vai trò"]
    N --> O
    O --> P(["Kết thúc"])
```

### 3.2. AD-02 – Duyệt đơn đăng ký & gán giường

```mermaid
flowchart TD
    A(["Quản lý mở đơn pending"]) --> B["Chọn phòng & giường còn trống"]
    B --> C["Gửi yêu cầu duyệt"]
    C --> D{"Đơn còn pending?"}
    D -- Không --> E["409 – đơn đã xử lý"]
    D -- Có --> F{"Giường còn trống?"}
    F -- Không --> G["409 – giường đã có người"]
    F -- Có --> H{"Phòng hoạt động & chưa đầy?"}
    H -- Không --> I["409 – phòng bảo trì/đầy"]
    H -- Có --> J{"Sinh viên đã có giường?"}
    J -- Có --> K["409 – sinh viên đã được xếp chỗ"]
    J -- Không --> L["BEGIN IMMEDIATE"]
    L --> M["Cập nhật giường occupied"]
    M --> N["Gán bed_id cho sinh viên"]
    N --> O["Đơn approved + người duyệt"]
    O --> P["Tạo thông báo cho sinh viên"]
    P --> Q["COMMIT"]
    Q --> R(["Kết thúc"])
    M -. Lỗi .-> S["ROLLBACK"] --> T["Trả lỗi 409/500"]
```

### 3.3. AD-03 – Nhập tài khoản sinh viên từ Excel

```mermaid
flowchart TD
    A(["Quản lý chọn file .xlsx"]) --> B{"Kích thước ≤ 5 MB?"}
    B -- Không --> C["400 – file quá lớn"]
    B -- Có --> D{"Đúng chữ ký ZIP / .xlsx?"}
    D -- Không --> E["400 – sai định dạng"]
    D -- Có --> F{"Có macro/VBA?"}
    F -- Có --> G["400 – không cho phép macro"]
    F -- Không --> H["Đọc workbook, kiểm tra công thức"]
    H --> I{"Đủ cột bắt buộc?"}
    I -- Không --> J["400 – thiếu cột, gợi ý file mẫu"]
    I -- Có --> K["Duyệt từng dòng: MSSV, họ tên, giới tính, ngày, email"]
    K --> L{"Dòng hợp lệ?"}
    L -- Không --> M["Ghi lỗi vào sheet Lỗi"]
    L -- Có --> N["Tạo hồ sơ sinh viên"]
    N --> O["Sinh mật khẩu 12 ký tự"]
    O --> P["Băm scrypt, tạo user must_change_password = 1"]
    M --> Q{"Còn dòng?"}
    P --> Q
    Q -- Có --> K
    Q -- Không --> R["Xuất file kết quả: Tài khoản + Lỗi"]
    R --> S(["Kết thúc"])
```

### 3.4. AD-04 – Duyệt nhượng chỗ trong transaction

```mermaid
flowchart TD
    A(["Quản lý mở yêu cầu pending"]) --> B["Kiểm tra lại điều kiện hai bên"]
    B --> C{"Người nhượng còn hợp đồng, không nợ?"}
    C -- Không --> D["409 – không đủ điều kiện"]
    C -- Có --> E{"Người nhận chưa có chỗ, cùng giới tính?"}
    E -- Không --> D
    E -- Có --> F["BEGIN IMMEDIATE"]
    F --> G["Kết thúc hợp đồng cũ"]
    G --> H["Ghi contract_events transferred_out"]
    H --> I["Bỏ bed_id của người nhượng"]
    I --> J["Gán bed_id cho người nhận"]
    J --> K["Tạo hợp đồng mới transferred_in"]
    K --> L["Cập nhật bed_transfers approved"]
    L --> M["Gửi thông báo cá nhân cho hai bên"]
    M --> N["COMMIT"]
    N --> O(["Kết thúc"])
    G -. Lỗi .-> P["ROLLBACK"] --> Q["Trả lỗi, giữ nguyên dữ liệu"]
```

---

## 4. Class Diagram (CD-01)

```mermaid
classDiagram
    class Building {
        +int id
        +string code
        +string name
        +string gender
        +int floors
    }

    class Room {
        +int id
        +int building_id
        +string code
        +int floor
        +int capacity
        +float price_per_month
        +string status
    }

    class Bed {
        +int id
        +int room_id
        +string code
        +string status
    }

    class Student {
        +int id
        +string mssv
        +string full_name
        +string gender
        +string class_name
        +string faculty
        +string status
        +int bed_id
    }

    class User {
        +int id
        +string username
        +string password_hash
        +string role
        +int student_id
        +int is_active
        +int must_change_password
        +int token_version
    }

    class Application {
        +int id
        +int student_id
        +int preferred_room_id
        +string status
        +int assigned_bed_id
        +int reviewed_by
    }

    class Contract {
        +int id
        +string contract_code
        +int student_id
        +int room_id
        +int bed_id
        +string start_date
        +string end_date
        +float deposit
        +string status
    }

    class ContractEvent {
        +int id
        +int contract_id
        +string type
        +int old_room_id
        +int old_bed_id
        +int new_room_id
        +int new_bed_id
        +string note
    }

    class Invoice {
        +int id
        +int contract_id
        +string period
        +float room_fee
        +float electricity_fee
        +float water_fee
        +float total
        +string status
        +string paid_at
    }

    class BedTransfer {
        +int id
        +int from_student_id
        +int to_student_id
        +int contract_id
        +string status
        +float transfer_fee
        +int reviewed_by
    }

    class TransferListing {
        +int id
        +int student_id
        +int contract_id
        +int room_id
        +int bed_id
        +string status
        +string expires_at
    }

    class TransferRequest {
        +int id
        +int listing_id
        +int requester_id
        +string status
        +int transfer_id
    }

    class Notification {
        +int id
        +string title
        +string content
        +string audience
        +int student_id
        +int is_pinned
        +int created_by
    }

    class MaintenanceRequest {
        +int id
        +int student_id
        +int room_id
        +string title
        +string status
        +int handled_by
    }

    class ContractService {
        +createContract()
        +logContractEvent()
        +getActiveContractByStudent()
    }

    class TransferService {
        +assertEligible()
        +createTransfer()
        +applyApproval()
        +applyRejection()
    }

    class FinanceService {
        +calculateInvoice()
        +currentPeriod()
        +roundMoney()
    }

    class StudentImportService {
        +parseImportWorkbook()
        +importStudents()
        +generatePassword()
    }

    Building "1" --> "0..*" Room
    Room "1" --> "0..*" Bed
    Bed "1" --> "0..1" Student : bed_id
    Student "1" --> "0..1" User : student_id
    Student "1" --> "0..*" Application
    Student "1" --> "0..*" Contract
    Room "1" --> "0..*" Contract
    Bed "1" --> "0..*" Contract
    Contract "1" --> "0..*" ContractEvent
    Contract "1" --> "0..*" Invoice
    Student "1" --> "0..*" BedTransfer : from/to
    Contract "0..1" --> "0..*" BedTransfer
    Student "1" --> "0..*" TransferListing
    TransferListing "1" --> "0..*" TransferRequest
    TransferRequest "0..1" --> "0..1" BedTransfer
    Student "1" --> "0..*" Notification
    Student "1" --> "0..*" MaintenanceRequest
    ContractService ..> Contract
    TransferService ..> BedTransfer
    FinanceService ..> Invoice
    StudentImportService ..> Student
    StudentImportService ..> User
```

---

## 5. Sequence Diagrams

### 5.1. SD-01 – Đăng nhập, cấp token và phân quyền

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant UI as React Login
    participant API as Express /api/auth
    participant MW as authenticate
    participant DB as SQLite

    U->>UI: Nhập username, password
    UI->>API: POST /api/auth/login
    API->>DB: SELECT * FROM users WHERE username = ?
    DB-->>API: user row
    API->>API: verifyPassword(scrypt)
    API->>API: signToken({sub, role, tv}, HS256)
    API-->>UI: token + user DTO
    UI->>UI: Lưu token vào localStorage
    UI->>API: GET /api/auth/me (Bearer token)
    API->>MW: verifyToken + nạp lại user
    MW->>DB: SELECT * FROM users WHERE id = ?
    MW->>MW: So khớp token_version, is_active
    MW-->>API: req.user
    API-->>UI: user + student
    UI-->>U: Hiển thị dashboard theo vai trò
```

### 5.2. SD-02 – Duyệt đơn & gán giường

```mermaid
sequenceDiagram
    actor QL as Quản lý
    participant UI as React Applications
    participant API as Express /applications
    participant DB as SQLite

    QL->>UI: Chọn đơn + phòng + giường
    UI->>API: POST /api/applications/:id/approve
    API->>DB: BEGIN IMMEDIATE
    API->>DB: Kiểm tra đơn pending, giường trống, phòng hoạt động
    alt Không hợp lệ
        DB-->>API: Lỗi điều kiện
        API->>DB: ROLLBACK
        API-->>UI: 409 + lý do
    else Hợp lệ
        API->>DB: UPDATE beds SET status='occupied'
        API->>DB: UPDATE students SET bed_id=?
        API->>DB: UPDATE applications SET status='approved'
        API->>DB: INSERT notifications
        API->>DB: COMMIT
        API-->>UI: 200 + application DTO
        UI-->>QL: Cập nhật bảng, thông báo thành công
    end
```

### 5.3. SD-03 – Duyệt nhượng chỗ

```mermaid
sequenceDiagram
    actor QL as Quản lý
    participant UI as React Transfers
    participant TS as transferService
    participant DB as SQLite

    QL->>UI: Bấm Duyệt yêu cầu
    UI->>TS: POST /api/listings/:id/requests/:requestId/approve
    TS->>DB: BEGIN IMMEDIATE
    TS->>TS: assertEligible(from, to)
    TS->>DB: Kết thúc hợp đồng cũ + contract_events
    TS->>DB: Cập nhật bed_id hai sinh viên
    TS->>DB: createContract() cho người nhận
    TS->>DB: Cập nhật transfer_requests / bed_transfers
    TS->>DB: notifyStudent() cho hai bên
    TS->>DB: COMMIT
    TS-->>UI: 200 + transfer DTO
    UI-->>QL: Yêu cầu đã duyệt, tin đã đóng
```

### 5.4. SD-04 – Nhập Excel & đổi mật khẩu lần đầu

```mermaid
sequenceDiagram
    actor QL as Quản lý
    participant UI as React Students
    participant API as Express /students/import
    participant IMP as studentImport
    participant DB as SQLite
    actor SV as Sinh viên mới

    QL->>UI: Chọn file .xlsx
    UI->>API: POST multipart/form-data
    API->>IMP: parseImportWorkbook(buffer, filename)
    IMP->>IMP: Kiểm tra 5 MB, ZIP, macro, công thức, header
    IMP->>IMP: validate từng dòng
    IMP->>DB: INSERT students + users (must_change_password=1)
    IMP-->>API: file kết quả Tài khoản + Lỗi
    API-->>UI: Thống kê + tải file
    SV->>API: POST /api/auth/login
    API-->>SV: token + mustChangePassword=true
    SV->>API: POST /api/auth/change-password
    API->>DB: UPDATE password_hash, tăng token_version
    API-->>SV: 200, buộc đăng nhập lại
```

### 5.5. SD-05 – Chốt kỳ & tính hóa đơn

```mermaid
sequenceDiagram
    actor QL as Quản lý
    participant UI as React Invoices
    participant API as Express /invoices
    participant F as finance.js
    participant DB as SQLite

    QL->>UI: Chọn kỳ + chỉ số điện/nước
    UI->>API: POST /api/invoices/generate
    API->>F: calculateInvoice({roomFee, start, end, price})
    F-->>API: roomFee, electricityFee, waterFee, total
    API->>DB: INSERT invoices (status='unpaid')
    API-->>UI: Danh sách hóa đơn mới
    QL->>UI: Ghi nhận thanh toán
    UI->>API: POST /api/invoices/:id/pay
    API->>DB: UPDATE status='paid', paid_at=now
    API-->>UI: 200 + invoice DTO
```

---

## 6. Component Diagram (CPD-01)

```mermaid
flowchart TB
    subgraph Browser["Trình duyệt"]
        UI["React 18 + React Router"]
        CTX["AuthContext (Context API)"]
        FETCH["api.js – fetch wrapper"]
        PAGES["15 trang: Dashboard, Buildings, Rooms, Students, Applications, Contracts, Invoices, Transfers, ..."]
    end

    subgraph ClientBuild["Vite 6"]
        DEV["Dev server :5173 + proxy /api"]
        BUILD["Build production → client/dist"]
    end

    subgraph Server["Node.js 24 + Express 4"]
        APP["app.js – mount routes"]
        MW["middleware.js – authenticate / authorize"]
        ROUTES["15 route modules – 75 endpoint"]
        SER["serializers.js – DTO mapper"]
        SVC["contracts.js · transferService.js · finance.js · notify.js · studentImport.js"]
        AUTH["auth.js – scrypt + HS256"]
        ERR["errors.js – HttpError"]
    end

    subgraph Data["Dữ liệu"]
        SQLITE["SQLite (node:sqlite) – 14 bảng"]
        EXCEL["ExcelJS – đọc/ghi .xlsx"]
        FILES["server/data/ktx.db + WAL"]
    end

    UI --> CTX
    CTX --> FETCH
    PAGES --> FETCH
    FETCH -->|HTTP JSON + Bearer| APP
    DEV -->|proxy| APP
    BUILD --> UI
    APP --> MW
    MW --> ROUTES
    ROUTES --> SER
    ROUTES --> SVC
    ROUTES --> AUTH
    APP --> ERR
    SVC --> SQLITE
    ROUTES --> SQLITE
    SVC --> EXCEL
    SQLITE --> FILES
```

---

## 7. Deployment Diagrams

### 7.1. DPD-01 – Môi trường phát triển local

```mermaid
flowchart LR
    DEV["Máy thành viên<br/>Windows 11 / Node.js 24"]
    subgraph Local["localhost"]
        WEB["Vite dev server<br/>http://localhost:5173"]
        API["Express API<br/>http://localhost:4000/api"]
        DB[("SQLite<br/>server/data/ktx.db")]
    end
    BROWSER["Chrome / Edge"]

    BROWSER -->|"HTTP"| WEB
    WEB -->|"proxy /api"| API
    API -->|"node:sqlite"| DB
    DEV --- Local
```

### 7.2. DPD-02 – Production Docker + CI

```mermaid
flowchart TB
    subgraph GH["GitHub"]
        REPO["Repository ktx-management"]
        CI["GitHub Actions<br/>npm ci → npm test → npm run build"]
    end

    subgraph Docker["Docker host"]
        NGINX["Nginx / Express static<br/>client/dist :80"]
        NODE["Node.js 24 container<br/>API :4000"]
        VOL[("Volume /data<br/>ktx.db")]
    end

    USER["Người dùng trình duyệt"]
    DEV["Thành viên nhóm"]

    DEV -->|push| REPO
    REPO --> CI
    CI -->|build image| Docker
    USER -->|HTTPS| NGINX
    NGINX -->|"/api"| NODE
    NODE --> VOL
```

> Ghi chú: cấu hình Docker và CI tham chiếu `Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml`; hướng dẫn chi tiết tại [23-deployment.md](23-deployment.md).

---

## 8. Ánh xạ biểu đồ → checklist

| Yêu cầu checklist | Biểu đồ đáp ứng | Trạng thái |
|---|---|---|
| Use Case Diagram | UCD-01, `docs/04` mục 3 | ✅ |
| Activity Diagram | AD-01 → AD-04 | ✅ |
| Class Diagram | CD-01 | ✅ |
| Sequence Diagram | SD-01 → SD-05, `docs/06`, `docs/12`, `docs/13` | ✅ |
| Component Diagram | CPD-01 | ✅ |
| Deployment Diagram | DPD-01, DPD-02 | ✅ |
