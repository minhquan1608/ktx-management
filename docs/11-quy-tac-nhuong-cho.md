# Quy tắc nghiệp vụ nhượng chỗ ở KTX

| Thông tin | Nội dung |
|---|---|
| Dự án | Hệ thống Quản lý Ký túc xá (QLKTX) – Nhóm 10 |
| Hạng mục | PB-09 – Chốt quy tắc nghiệp vụ nhượng chỗ |
| Phiên bản | v2.0 – 01/12/2026 |
| Người lập | Hà Văn Hùng (BA), Phạm Mạnh Hùng (PM) |
| Trạng thái | **Tạm chốt** – chờ cô quản lý KTX xác nhận chính thức |
| Liên quan | [Thiết kế module nhượng chỗ](12-thiet-ke-nhuong-cho.md) |

> ⚠️ **Lưu ý:** các quy tắc dưới đây được nhóm xây dựng dựa trên biên bản phỏng vấn
> ([01-bien-ban-phong-van.md](01-bien-ban-phong-van.md)) và cách vận hành phổ biến của KTX.
> Những điểm đánh dấu ❓ là giả định cần khách hàng xác nhận. Sprint 3 bổ sung quy tắc cho
> **tin đăng công khai** và **yêu cầu nhận chỗ** ở mục 3.1.

## 1. Mục tiêu

Thống nhất cách hiểu giữa nhóm phát triển và Ban quản lý KTX về việc **một sinh viên đang nội trú
nhường lại chỗ của mình cho một sinh viên khác**, làm cơ sở cho:

1. Thiết kế module nhượng chỗ (PB-10).
2. Kiểm thử các ràng buộc nghiệp vụ (PB-15).
3. Xây dựng giao diện và thông báo cho hai bên (Sprint 3).

## 2. Khái niệm

| Thuật ngữ | Định nghĩa |
|---|---|
| **Người nhượng** | Sinh viên đang có hợp đồng hiệu lực và đang sử dụng một giường trong KTX. |
| **Người nhận** | Sinh viên chưa có chỗ ở (không có giường, không có hợp đồng hiệu lực). |
| **Yêu cầu nhượng chỗ** | Bản ghi thể hiện nguyện vọng chuyển giường từ người nhượng sang người nhận. |
| **Phí nhượng chỗ** | Khoản phí (nếu có) thu cho mỗi lần nhượng; mặc định **0 đ** ❓. |
| **Hợp đồng chuyển tiếp** | Hợp đồng mới được tạo cho người nhận sau khi yêu cầu được duyệt. |

## 3. Quy tắc nghiệp vụ

| Mã | Quy tắc | Mức |
|---|---|---|
| **BR-T01** | Chỉ sinh viên **đang nội trú** (có giường + hợp đồng `active`) mới được tạo yêu cầu nhượng. | Bắt buộc |
| **BR-T02** | Người nhượng không được nhượng cho chính mình. | Bắt buộc |
| **BR-T03** | Người nhận phải là sinh viên **đang hoạt động** (`status = active`). | Bắt buộc |
| **BR-T04** | Người nhận **chưa có giường** và **chưa có hợp đồng hiệu lực**. | Bắt buộc |
| **BR-T05** | Người nhận phải **cùng giới tính với tòa nhà** (bỏ qua nếu tòa `mixed`). | Bắt buộc |
| **BR-T06** | Người nhượng **không còn hóa đơn chưa thanh toán** tại thời điểm tạo yêu cầu. | Bắt buộc ❓ |
| **BR-T07** | Mỗi cặp sinh viên chỉ có **một yêu cầu đang chờ** tại một thời điểm. | Bắt buộc |
| **BR-T08** | Yêu cầu chỉ có hiệu lực sau khi **quản lý KTX duyệt**. Hai bên không tự chuyển giường. | Bắt buộc |
| **BR-T09** | Khi duyệt: hợp đồng cũ chuyển `terminated`, giường cũ giải phóng, hợp đồng mới tạo cho người nhận với **cùng phòng/giường**, **ngày bắt đầu = ngày duyệt** và **ngày kết thúc = ngày kết thúc còn lại của hợp đồng cũ** (nếu đã qua thì +12 tháng). | Bắt buộc |
| **BR-T10** | Lịch sử hợp đồng ghi **hai sự kiện**: `transferred_out` (người nhượng) và `transferred_in` (người nhận). | Bắt buộc |
| **BR-T11** | Quản lý có thể **từ chối** kèm lý do; sinh viên được xem lý do. | Bắt buộc |
| **BR-T12** | Người nhượng có thể **hủy** yêu cầu khi còn `pending`. | Nên có |
| **BR-T13** | Phí nhượng chỗ mặc định **0 đ**, lưu trên từng yêu cầu để sau này thay đổi không ảnh hưởng dữ liệu cũ. | Giả định ❓ |
| **BR-T14** | Không cho nhượng nếu phòng đang ở trạng thái `maintenance`/`closed`. | Bắt buộc |
| **BR-T15** | Sau khi nhượng, người nhượng **không còn quyền** với giường cũ; mọi hóa đơn cũ vẫn thuộc hợp đồng cũ. | Bắt buộc |

### 3.1. Quy tắc tin đăng công khai & yêu cầu nhận chỗ (Sprint 3)

| Mã | Quy tắc | Mức |
|---|---|---|
| **BR-L01** | Chỉ sinh viên đang nội trú (có giường + hợp đồng `active`) mới được đăng tin nhượng chỗ. | Bắt buộc |
| **BR-L02** | Mỗi sinh viên chỉ có **một tin đang mở** tại một thời điểm. | Bắt buộc |
| **BR-L03** | Tin đăng phải có **thời hạn** (`expires_at`), tối đa **90 ngày** kể từ ngày đăng. | Bắt buộc |
| **BR-L04** | Tin quá hạn tự chuyển `expired`; yêu cầu đang chờ của tin bị từ chối; không nhận yêu cầu mới. | Bắt buộc |
| **BR-L05** | Chủ tin hoặc quản lý được **đóng tin**; yêu cầu đang chờ tự chuyển `rejected`. | Bắt buộc |
| **BR-L06** | Sinh viên **không được gửi yêu cầu vào tin của chính mình**. | Bắt buộc |
| **BR-L07** | Mỗi sinh viên chỉ có **một yêu cầu đang chờ** trên mỗi tin. | Bắt buộc |
| **BR-L08** | Người gửi yêu cầu phải thỏa toàn bộ BR-T03…T05 (hoạt động, chưa có chỗ, cùng giới tính tòa). | Bắt buộc |
| **BR-L09** | Người nhận có thể **hủy yêu cầu** khi còn `pending`. | Nên có |
| **BR-L10** | Khi quản lý duyệt một yêu cầu: tạo yêu cầu nhượng chỗ tương ứng, chạy luồng BR-T08…T10, **đóng tin** và **từ chối các yêu cầu còn lại**. | Bắt buộc |
| **BR-L11** | Hệ thống gửi **thông báo cá nhân** cho người nhượng và người nhận khi yêu cầu được duyệt/từ chối. | Bắt buộc |
| **BR-L12** | Sinh viên chỉ thấy thông báo chung và thông báo cá nhân của mình; không thấy thông báo của người khác. | Bắt buộc |

## 4. Ma trận kiểm tra khi tạo yêu cầu

| # | Điều kiện kiểm tra | Thông báo lỗi (409) |
|---|---|---|
| 1 | Người nhượng tồn tại | `Không tìm thấy sinh viên nhượng chỗ.` |
| 2 | Người nhượng `active` | `Sinh viên nhượng chỗ không còn hoạt động.` |
| 3 | Người nhượng có giường | `Sinh viên nhượng chỗ hiện không ở ký túc xá.` |
| 4 | Người nhượng có hợp đồng `active` | `Sinh viên nhượng chỗ không có hợp đồng hiệu lực.` |
| 5 | Không còn nợ | `Không thể nhượng chỗ khi còn N hóa đơn chưa thanh toán (X đ).` |
| 6 | Người nhận tồn tại | `Không tìm thấy sinh viên nhận chỗ.` |
| 7 | Người nhận `active` | `Sinh viên nhận chỗ không còn hoạt động.` |
| 8 | Người nhận chưa có giường | `Sinh viên nhận chỗ đã được xếp chỗ.` |
| 9 | Người nhận chưa có hợp đồng hiệu lực | `Sinh viên nhận chỗ đang có hợp đồng hiệu lực.` |
| 10 | Cùng giới tính tòa | `Tòa nhà A chỉ dành cho nam/nữ.` |
| 11 | Phòng không bảo trì/đóng | `Phòng hiện không sẵn sàng để nhượng chỗ.` |
| 12 | Chưa có yêu cầu chờ trùng cặp | `Sinh viên này đã có yêu cầu nhượng chỗ đang chờ xử lý.` |

## 5. Quy trình xử lý

```mermaid
flowchart TD
    A[Người nhượng chọn người nhận] --> B{Hệ thống kiểm tra BR-T01…T07}
    B -- Không đạt --> C[Báo lỗi, không tạo yêu cầu]
    B -- Đạt --> D[Tạo yêu cầu: pending]
    D --> E[Quản lý KTX xem xét]
    E -- Duyệt --> F[Kiểm tra lại điều kiện tại thời điểm duyệt]
    F -- Không đạt --> G[Từ chối + lý do]
    F -- Đạt --> H[Kết thúc hợp đồng cũ + giải phóng giường]
    H --> I[Tạo hợp đồng mới cho người nhận]
    I --> J[Ghi contract_events: transferred_out / transferred_in]
    J --> K[Yêu cầu: approved]
    E -- Từ chối --> G
    D -- Người nhượng hủy --> L[Yêu cầu: cancelled]
```

**Điểm kiểm tra lần hai khi duyệt:** trạng thái dữ liệu có thể đã thay đổi giữa lúc tạo và lúc duyệt
(người nhận được xếp chỗ qua đường khác, phát sinh nợ mới, phòng chuyển bảo trì). Vì vậy toàn bộ
điều kiện được **kiểm tra lại trong transaction** trước khi ghi.

## 6. Giả định cần khách hàng xác nhận

| # | Câu hỏi | Giả định tạm thời của nhóm | Ảnh hưởng nếu sai |
|---|---|---|---|
| Q1 | Có thu phí nhượng chỗ không? | **Không thu** (`TRANSFER_FEE=0`) | Thêm bước tạo hóa đơn phí nhượng |
| Q2 | Người nhượng có bắt buộc hết nợ mới được nhượng? | **Có** – tránh chuyển nợ sang người khác | Nếu không, cần quy định ai chịu nợ cũ |
| Q3 | Người nhận có phải cùng khoa/lớp không? | **Không** – chỉ cùng giới tính tòa | Thêm ràng buộc `faculty` |
| Q4 | Có cần xác nhận của cả hai bên trước khi quản lý duyệt? | **Không** – người nhượng tạo là đủ | Thêm trạng thái `waiting_accept` |
| Q5 | Hợp đồng mới có giữ ngày kết thúc cũ hay tính lại từ ngày duyệt? | **Giữ hạn còn lại** của hợp đồng cũ; nếu đã hết hạn thì +12 tháng | Ảnh hưởng hóa đơn kỳ chuyển tiếp |
| Q6 | Có giới hạn số lần nhượng trong một học kỳ? | **Không giới hạn** | Thêm bộ đếm và quy tắc chặn |
| Q7 | Xử lý thế nào nếu người nhận không đến nhận chỗ? | Chưa hỗ trợ – quản lý trả phòng hợp đồng mới | Cần thêm luồng hủy sau duyệt |

## 7. Ví dụ

**Ví dụ 1 – Hợp lệ**

- Nguyễn Văn An (SV001, nam) đang ở A101/G1, không nợ, muốn nhượng cho Hoàng Văn Em (SV005, nam, chưa có chỗ).
- Tòa A là tòa nam → cùng giới tính ✅
- Tạo yêu cầu `pending` → quản lý duyệt → An trả phòng, Em nhận A101/G1.

**Ví dụ 2 – Bị chặn do nợ**

- Trần Thị Bình (SV002) còn 1 hóa đơn chưa thanh toán 2.000.000 đ.
- Tạo yêu cầu → **409**: `Không thể nhượng chỗ khi còn 1 hóa đơn chưa thanh toán (2.000.000 đ).`

**Ví dụ 3 – Bị chặn do khác giới tính tòa**

- Tòa B dành cho nữ, người nhận là nam → **409**: `Tòa nhà B chỉ dành cho nữ.`

## 8. Tài liệu liên quan

- [Thiết kế module nhượng chỗ](12-thiet-ke-nhuong-cho.md)
- [ERD & từ điển dữ liệu](05-erd.md)
- [Kiến trúc & API](06-kien-truc.md)
- [Biên bản phỏng vấn](01-bien-ban-phong-van.md)
