# Deployment Guide – Hệ thống Quản lý Ký túc xá

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – IT3180, Nhóm 10 |
| Người lập | Phan Phạm Tuấn Anh (Kiến trúc & CSDL), Phạm Mạnh Hùng (PM) |
| Phiên bản | 1.0 – 14/12/2026 |
| Phạm vi | Cài đặt local, build production, Docker, CI, sao lưu – phục hồi |
| Môi trường hiện tại | Chạy local (Sprint 1–3); Docker/CI sẵn sàng cho Sprint 4 |

## 1. Kiến trúc triển khai

```
┌─────────────────────────────────────────────────────┐
│ Trình duyệt                                          │
│   http://localhost:5173 (dev)                        │
│   http://localhost:4000 (production build)           │
└───────────────┬─────────────────────────────────────┘
                │ HTTP/JSON + Bearer token
┌───────────────▼─────────────────────────────────────┐
│ Node.js 24 + Express 4                               │
│   /api/*        → 15 route module, 75 endpoint        │
│   /*            → client/dist (React SPA)             │
└───────────────┬─────────────────────────────────────┘
                │ node:sqlite (DatabaseSync, WAL)
┌───────────────▼─────────────────────────────────────┐
│ SQLite: server/data/ktx.db (hoặc /data/ktx.db)        │
└─────────────────────────────────────────────────────┘
```

- **Dev:** Vite :5173 proxy `/api` → Express :4000.
- **Production:** Express phục vụ cả API và `client/dist` trên cùng cổng 4000, tránh CORS.
- **Docker:** một container duy nhất, volume `/data` giữ CSDL.

## 2. Yêu cầu hệ thống

| Thành phần | Yêu cầu | Ghi chú |
|---|---|---|
| Node.js | **≥ 22.5**, khuyến nghị **24 LTS** | Cần `node:sqlite` |
| npm | ≥ 10 | Đi kèm Node 24 |
| RAM | ≥ 512 MB | SQLite chạy trong tiến trình |
| Ổ đĩa | ≥ 200 MB | Source + dependencies + build |
| Docker (tùy chọn) | Docker Engine 24+ / Docker Desktop | Cho cách chạy container |
| Trình duyệt | Chrome / Edge / Firefox bản mới | SPA dùng ES modules |

## 3. Cài đặt local (development)

```bash
# 1. Clone và cài dependencies
git clone <repo-url> ktx-management
cd ktx-management
npm install

# 2. Tạo dữ liệu mẫu (tùy chọn – lần chạy đầu server tự seed)
npm run seed

# 3. Chạy đồng thời API + giao diện
npm run dev
```

| Thành phần | URL |
|---|---|
| Giao diện | http://localhost:5173 |
| API | http://localhost:4000/api |
| Health check | http://localhost:4000/api/health |

Dừng bằng `Ctrl+C`. Nếu cổng bị chiếm, đặt biến môi trường:

```powershell
$env:PORT="4100"; npm run dev:server
```

## 4. Build & chạy production (không Docker)

```bash
npm ci
npm run build      # tạo client/dist
npm start          # Express phục vụ API + client/dist
```

Mở http://localhost:4000 – cả giao diện và API chạy trên một cổng.

**Kiểm tra nhanh**

```bash
curl http://localhost:4000/api/health
# {"ok":true,"service":"QLKTX API"}
```

> Nếu chưa chạy `npm run build`, Express trả 404 JSON cho mọi đường dẫn không phải `/api` (chế độ API-only).

## 5. Biến môi trường

Server **không đọc file `.env`** (không dùng `dotenv`). Đặt biến trực tiếp trong shell hoặc trong `docker-compose.yml`.

| Biến | Mặc định | Ý nghĩa | Bắt buộc production |
|---|---|---|---|
| `PORT` | `4000` | Cổng API | Khuyến nghị đặt |
| `DB_PATH` | `server/data/ktx.db` | Đường dẫn file SQLite | ✅ |
| `JWT_SECRET` | `ktx-dev-secret-change-me` | Khóa ký token HS256 | ✅ Phải đổi |
| `TOKEN_TTL_SECONDS` | `43200` (12 giờ) | Hạn token | Khuyến nghị |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Origin cho CORS | ✅ Nếu khác domain |
| `ELECTRICITY_PRICE` | `3500` | Đơn giá điện (đ/kWh) | Theo hợp đồng KTX |
| `WATER_PRICE` | `15000` | Đơn giá nước (đ/m³) | Theo hợp đồng KTX |
| `TRANSFER_FEE` | `0` | Phí nhượng chỗ (đ/lần) | Theo quy định |

**Ví dụ PowerShell**

```powershell
$env:JWT_SECRET="<chuoi-ngau-nhien-32-byte>"
$env:DB_PATH="D:\data\ktx.db"
$env:ELECTRICITY_PRICE="3800"
npm start
```

**Ví dụ Linux/macOS**

```bash
JWT_SECRET="$(openssl rand -hex 32)" \
DB_PATH="/var/lib/ktx/ktx.db" \
PORT=4000 npm start
```

## 6. Khởi tạo CSDL & tài khoản

### 6.1. Tự động

- Lần chạy đầu, `index.js` gọi `seedDatabase()`; nếu CSDL trống sẽ tạo dữ liệu mẫu.
- `initSchema()` đọc `server/src/schema.sql` và chạy `migrateSchema()` để nâng cấp cột mới mà không mất dữ liệu.

### 6.2. Thủ công

```bash
npm run seed
```

Dữ liệu mẫu: 3 tòa nhà, 8 phòng, 36 giường, 6 sinh viên, 4 hợp đồng, 8 hóa đơn, 3 thông báo, 3 yêu cầu sửa chữa, 2 yêu cầu nhượng chỗ.

### 6.3. Tài khoản demo

| Vai trò | Username | Password | Ghi chú |
|---|---|---|---|
| Admin | `admin` | `Admin@123` | Toàn quyền + quản lý người dùng |
| Quản lý KTX | `quanly` | `QuanLy@123` | Nghiệp vụ chính |
| Sinh viên | `sv01` | `SinhVien@123` | Có phòng A101 · G1, hợp đồng, hóa đơn |
| Sinh viên | `sv02`…`sv06` | `SinhVien@123` | Một số có phòng/đơn/yêu cầu |

> ⚠️ **Bắt buộc đổi mật khẩu** trước khi dùng thật. Tài khoản tạo từ Excel có `must_change_password = 1` và bị chặn API khác cho đến khi đổi.

### 6.4. Cấp lại mật khẩu

- Admin vào **Người dùng → Đặt lại mật khẩu**, hoặc gọi `POST /api/users/:id/reset-password`.
- Sinh viên tự đổi tại **Đổi mật khẩu** (`POST /api/auth/change-password`); token cũ bị vô hiệu do `token_version` tăng.

## 7. Triển khai bằng Docker

### 7.1. Build & chạy trực tiếp

```bash
docker build -t ktx-management:1.0 .
docker run -d --name ktx \
  -p 4000:4000 \
  -e JWT_SECRET="$(openssl rand -hex 32)" \
  -v ktx-data:/data \
  ktx-management:1.0
```

Mở http://localhost:4000.

### 7.2. Docker Compose

```bash
# Tạo file .env cạnh docker-compose.yml (không commit)
echo "JWT_SECRET=$(openssl rand -hex 32)" > .env

docker compose up -d --build
docker compose logs -f app
docker compose down          # giữ volume dữ liệu
```

`docker-compose.yml` đã cấu hình:

- `DB_PATH=/data/ktx.db`
- Volume `ktx-data` giữ CSDL khi container bị xóa
- `restart: unless-stopped`
- Healthcheck gọi `/api/health`

### 7.3. Kiểm tra container

```bash
docker compose ps
docker inspect --format='{{.State.Health.Status}}' ktx-management-app-1
curl http://localhost:4000/api/health
```

## 8. CI/CD

Workflow `.github/workflows/ci.yml` chạy khi push/PR vào `main`:

1. Checkout.
2. Cài Node 24 + cache npm.
3. `npm ci`.
4. `npm test` (17 pass, 1 skip).
5. `npm run build`.

CI **không** triển khai tự động lên server (chưa có môi trường cloud). Khi cần, thêm bước build/push Docker image và deploy.

## 9. Sao lưu & phục hồi CSDL

SQLite ở chế độ WAL, nên **checkpoint trước khi copy** để đảm bảo file `.db` chứa đủ dữ liệu.

### 9.1. Sao lưu

```bash
# Linux/macOS
sqlite3 server/data/ktx.db "PRAGMA wal_checkpoint(TRUNCATE);"
cp server/data/ktx.db backups/ktx-$(date +%Y%m%d-%H%M).db

# Docker
docker compose exec app node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('/data/ktx.db');db.exec('PRAGMA wal_checkpoint(TRUNCATE)');db.close()"
docker cp ktx-management-app-1:/data/ktx.db ./backups/ktx-$(date +%Y%m%d-%H%M).db
```

### 9.2. Phục hồi

1. Dừng server/container.
2. Sao lưu file hiện tại (`ktx.db.bak`).
3. Copy file backup vào `DB_PATH`.
4. Xóa `ktx.db-shm`, `ktx.db-wal` còn sót.
5. Khởi động lại, kiểm tra `/api/health` và đăng nhập.

```bash
docker compose down
cp backups/ktx-20261214-0900.db server/data/ktx.db
rm -f server/data/ktx.db-shm server/data/ktx.db-wal
npm start
```

### 9.3. Lịch sao lưu đề xuất

| Tần suất | Thời điểm | Giữ lại |
|---|---|---|
| Hằng ngày | 23:00 | 7 bản |
| Hằng tuần | Chủ nhật | 4 bản |
| Trước mỗi lần nâng cấp | Thủ công | 1 bản |

## 10. Vận hành & giám sát

| Việc | Cách làm |
|---|---|
| Xem log | `docker compose logs -f app` hoặc console chạy `npm start` |
| Health check | `GET /api/health` |
| Kiểm tra phiên bản Node | `node -v` |
| Reset dữ liệu demo | Dừng server, xóa `ktx.db*`, chạy `npm run seed` |
| Kiểm tra dung lượng DB | `Get-Item server/data/ktx.db` |
| Kiểm tra token hết hạn | Đăng nhập lại; token cũ trả 401 |

## 11. Checklist bảo mật trước khi dùng thật

- [ ] Đổi `JWT_SECRET` khỏi giá trị mặc định.
- [ ] Đổi toàn bộ mật khẩu demo (`admin`, `quanly`, `sv01`…).
- [ ] Không commit `docs/excel/tai_khoan_sinh_vien_*.xlsx` (chứa mật khẩu tạm).
- [ ] Đặt `CLIENT_ORIGIN` đúng domain, không dùng `*`.
- [ ] Chạy sau reverse proxy HTTPS (Nginx/Caddy) khi public.
- [ ] Giới hạn quyền truy cập file CSDL ở mức OS.
- [ ] Bật sao lưu định kỳ và thử phục hồi ít nhất một lần.
- [ ] Cân nhắc rate limiting cho `/api/auth/login` và `/api/students/import` (nợ kỹ thuật).
- [ ] Rà soát log không chứa mật khẩu/token.

## 12. Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| `ERR_UNKNOWN_FILE_EXTENSION` / `node:sqlite` không tồn tại | Node < 22.5 | Nâng Node lên 24 LTS |
| `EADDRINUSE` | Cổng 4000/5173 đang bận | Đổi `PORT`, tắt tiến trình cũ |
| `SQLITE_CANTOPEN` | Sai `DB_PATH` hoặc thiếu quyền ghi | Kiểm tra thư mục, tạo trước nếu cần |
| Giao diện trắng sau build | Chưa chạy `npm run build` hoặc `client/dist` thiếu | Build lại, kiểm tra `client/dist/index.html` |
| API 404 dù đã build | Truy cập sai cổng (5173 thay vì 4000) | Dùng đúng URL production |
| CORS error | `CLIENT_ORIGIN` không khớp origin thật | Đặt đúng domain |
| Import Excel báo 413 | File > 5 MB | Chia nhỏ file |
| Token cũ bị 401 sau đổi mật khẩu | `token_version` tăng (đúng thiết kế) | Đăng nhập lại |
| Docker healthcheck unhealthy | Container chưa kịp khởi động | Tăng `start-period`, xem log |
| Dữ liệu mất sau `docker compose down -v` | Xóa volume | Không dùng `-v` nếu muốn giữ dữ liệu |

## 13. Checklist go-live

- [ ] `npm ci` sạch, `npm test` 17 pass.
- [ ] `npm run build` thành công.
- [ ] `JWT_SECRET`, `DB_PATH`, `CLIENT_ORIGIN` đã đặt đúng.
- [ ] Đã đổi mật khẩu demo và tạo tài khoản thật.
- [ ] Đã cấu hình sao lưu và thử phục hồi.
- [ ] Health check OK sau khởi động lại.
- [ ] Đã chạy checklist hồi quy `docs/21` mục 7.
- [ ] Có kênh liên hệ hỗ trợ khi sự cố.

## 14. Trạng thái triển khai hiện tại

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Chạy local dev | ✅ | `npm run dev`, :5173 + :4000 |
| Build production | ✅ | Express phục vụ `client/dist` |
| Dockerfile + Compose | ✅ | Sẵn sàng, chưa deploy cloud |
| GitHub Actions CI | ✅ | Chạy test + build khi push/PR |
| Link demo công khai | ❌ | Chưa có; chạy local theo `docs/09` |
| Sao lưu định kỳ | ⏳ | Quy trình có, chưa lên lịch tự động |

## 15. Liên kết

- README cài đặt nhanh: [../README.md](../README.md)
- Kiến trúc & API: [06-kien-truc.md](06-kien-truc.md)
- Kiểm thử & hồi quy: [21-test-report.md](21-test-report.md)
- Kịch bản demo: [09-demo-script.md](09-demo-script.md)
- Sprint Backlog Sprint 4: [18-sprint-backlog.md](18-sprint-backlog.md)
