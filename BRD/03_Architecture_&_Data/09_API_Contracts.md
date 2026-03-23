# 09. API CONTRACTS (ĐẶC TẢ GIAO TIẾP API & WEBSOCKET)

Tài liệu này quy chuẩn hóa cách Frontend và Backend "nói chuyện" với nhau.

## 1. RESTful API Endpoints Convention

Toàn bộ API được thiết kế theo chuẩn RESTful, trả về định dạng `JSON`.

**Base URL**: `https://api.crm-project.com/api/v1`

**Standard Response Wrapper**:
```json
{
  "status": "success",  // "success" hoặc "error"
  "message": "Thông báo trả về cho người dùng (nếu cần)",
  "data": { ... }       // Payload chính (Object hoặc Array)
}
```

### 1.1. Module Leads / Customers
- **GET** `/leads`
  - *Mô tả*: Lấy danh sách khách hàng. 
  - *Query Params*: `?page=1&limit=50&status=TIEM_NANG&province_id=01`
  - *Note*: Backend tự động đọc User Token. Nếu là Sale -> Chỉ query Data của Sale đó. Nếu Admin -> Query toàn bộ.
- **POST** `/leads`
  - *Mô tả*: Sale tạo Lead mới (Ads hoặc Cold).
- **GET** `/leads/:id`
  - *Mô tả*: Xem chi tiết hồ sơ 1 khách hàng. API Response sẽ bao gồm luôn mảng `interactions[]`.
- **PUT** `/leads/:id`
  - *Mô tả*: Cập nhật thông tin khách hàng.
- **POST** `/leads/:id/interactions`
  - *Mô tả*: Thêm 1 dòng lưu vết lịch sử tương tác.
- **POST** `/leads/:id/convert-to-customer`
  - *Mô tả*: Gửi Trigger để chuyển trạng thái Stage từ Lead -> Customer.

### 1.2. Module Geo / Location (Chỉ đọc)
- **GET** `/locations/provinces` -> Lấy danh sách Tỉnh.
- **GET** `/locations/districts?province_id={id}` -> Lấy Huyện.
- **GET** `/locations/wards?district_id={id}` -> Lấy Xã.
*(Note: Nhóm API này Backend nên lưu cache Redis vì dữ liệu tĩnh).*

### 1.3. Module Bảo hành (Warranty)
- **GET** `/machines`
  - *Query Params*: `?warn_expired=true` (Liệt kê các máy còn dưới 30 ngày bảo hành).
- **POST** `/tickets`
  - *Mô tả*: CSKH tạo Ticket sự cố.

---

## 2. WebSockets Events (Real-time Giao tiếp)

Module Socket phục vụ bài toán: "Sắp xếp lại màn hình của Admin/Sale khác ngay khi có 1 trạng thái bị thay đổi" và "Bắn thông báo nhấp nháy".

### Kết nối (Connect)
Khi Sale/Admin Load trang Web, Frontend mở connection Socket tới Backend, và tham gia vào một Room có tên là `user_{user_id}` (Để nhận thông báo cá nhân) và `company_room` (Để nhận public broadcasts).

### Events từ Server phát (Emit) -> Client lắng nghe (Listen)

1. **Event: `CustomerStatusChanged`**
   - **Trigger Khi**: Sale A thay đổi trạng thái của Khách X từ "Đang gửi TT" thành "Tiềm năng".
   - **Payload**:
     ```json
     {
       "customer_id": "uuid-xxx",
       "new_status": "TIEM_NANG",
       "priority_score": 1,
       "owner_id": "sale-uuid-A"
     }
     ```
   - **Hành vi ngầm định trên UI**: Frontend bắt event này. Nếu nó thuộc danh sách UI đang hiển thị, Frontend gọi hàm JavaScript `Array.sort()` lại Grid Danh sách đẩy KH này lên đầu ngay lập tức mà không gọi lại API `/leads` toàn bộ (Giảm tải Server).

2. **Event: `NewLeadCreated`**
   - **Trigger Khi**: Data từ nguồn ngoài bắn vào hoặc Sale B vừa lưu khách.
   - **Hành vi**: UI hiển thị popup Toast ở góc phải dưới "Có 1 Khách hàng mới vừa được tạo", và dòng khách này rơi tót vào đầu bảng danh sách.

3. **Event: `WarrantyWarningAlert`**
   - **Trigger Khi**: Cronjob quét db phát hiện máy hết hạn.
   - **Nhắm đến**: Emit riêng vào Room của nhóm "CSKH" và "Admin".
   - **Hành vi**: Làm rung rinh (shake animation) icon chuông Notificatons trên thanh Header. Mở ra thấy List công việc phải gọi.
