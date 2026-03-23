# 08. DATABASE DESIGN (THIẾT KẾ CƠ SỞ DỮ LIỆU)

Tài liệu này chuyển đổi yêu cầu nghiệp vụ thành cấu trúc cơ sở dữ liệu quan hệ (ERD - Entity Relationship Diagram).

## 1. Danh sách các Bảng cốt lõi (Core Tables)

1. `users` (Tài khoản người dùng: Admin, Sale, CSKH).
2. `customers` (Khách hàng chung / Leads - Lưu trữ Entity cốt lõi).
3. `interactions` (Lịch sử chăm sóc).
4. `contracts` (Hợp đồng / Deal đã chốt).
5. `machines` (Máy móc thiết bị khách đã mua).
6. `tickets` (Yêu cầu sự cố bảo hành/bảo trì).
7. `master_locations` (Danh mục Tỉnh/Huyện/Xã).

---

## 2. Đặc tả Bảng dữ liệu (Data Dictionary)

### Bảng `customers` (Leads)
*Lưu ý: Không tạo 2 bảng Lead và Customer riêng. Dùng chung 1 bảng và phân biệt bằng trạng thái (lifecycle_stage).*

| Column Name | Data Type | PK/FK | Nullable | Description |
| --- | --- | :---: | :---: | --- |
| `id` | UUID | PK | No | Khóa chính. Tự động sinh. |
| `created_at` | Timestamp | | No | Ngày nhập/Tạo (Default: Now). |
| `phone` | Varchar(20) | | No | (Unique) SĐT chính. Đánh Index phục vụ Search nhanh. |
| `zalo` | Varchar(20) | | Yes | SĐT Zalo. |
| `full_name` | Varchar(255)| | No | Họ tên KH / Tên xưởng. |
| `province_id` | Int | FK | No | Foreign Key nối bảng Location. |
| `district_id` | Int | FK | No | Foreign Key nối bảng Location. |
| `ward_id` | Int | FK | No | Foreign Key nối bảng Location. |
| `street_address` | Text | | Yes | Số nhà, thôn xóm. |
| `gender` | Enum | | Yes | 'MALE', 'FEMALE', 'OTHER'. |
| `birth_year` | Int | | Yes | |
| `role_title` | Varchar(100)| | Yes | Chức vụ (Chủ xưởng, Kỹ thuật...). |
| `current_system` | Text | | Yes | Hiện trạng máy móc đang dùng. |
| `investment_level`| Enum | | Yes | KN, MỚI, LÂU_NĂM. |
| `financial_cap` | Enum | | Yes | NHỎ, VỪA, LỚN. |
| `status` | Enum | | No | TIEM_NANG, DANG_TT, GUI_TT, BO. (Dùng lệnh để Auto-sort). |
| `lifecycle_stage` | Enum | | No | 'LEAD', 'CUSTOMER' (Đã chốt mua). |
| `owner_id` | UUID | FK | No | ID của Sale quản lý data này. |
| `next_appointment`| Date | | Yes | Ngày hẹn xử lý tiếp theo (Cho Dashboard). |

### Bảng `interactions` (Lịch sử tương tác)
| Column Name | Data Type | PK/FK | Nullable | Description |
| --- | --- | :---: | :---: | --- |
| `id` | Serial | PK | No | |
| `customer_id` | UUID | FK | No | Thuộc về Khách hàng nào. |
| `created_by` | UUID | FK | No | Sale nào gọi (Thực hiện). |
| `interaction_time`| Timestamp | | No | Ngày giờ trao đổi. |
| `content` | Text | | No | Nội dung note lưu vết. |

### Bảng `contracts` (Hợp đồng & Máy móc list)
| Column Name | Data Type | PK/FK | Nullable | Description |
| --- | --- | :---: | :---: | --- |
| `id` | Serial | PK | No | |
| `customer_id` | UUID | FK | No | |
| `contract_code` | Varchar(50) | | No | Mã hợp đồng (Unique). |
| `started_date` | Date | | No | Ngày bắt đầu/Ký Hợp đồng. |

### Bảng `machines` (Máy móc đã mua)
| Column Name | Data Type | PK/FK | Nullable | Description |
| --- | --- | :---: | :---: | --- |
| `id` | Serial | PK | No | |
| `contract_id` | Int | FK | No | Thuộc hợp đồng nào. |
| `machine_model` | Varchar(255)| | No | Tên/Loại máy móc. |
| `warranty_months` | Int | | No | Số tháng bảo hành (VD: 12, 24). |

### Bảng `tickets` (Bảo hành/Bảo trì)
| Column Name | Data Type | PK/FK | Nullable | Description |
| --- | --- | :---: | :---: | --- |
| `id` | Serial | PK | No | |
| `machine_id` | Int | FK | No | Lỗi máy nào. |
| `assigned_to` | UUID | FK | Yes | Bàn giao sửa cho Kỹ thuật viên nào. |
| `issue_desc` | Text | | No | Mô tả lỗi. |
| `status` | Enum | | No | OPEN, PROGRESS, RESOLVED. |

---

## 3. Liên kết Logic Khóa ngoại (Relations)

- `One-To-Many (1:N)`: Một `User (Sale)` có thể quản lý nhiều `Customers (Leads)`.
- `One-To-Many (1:N)`: Một `Customer` có nhiều `Interactions` (1 khách lưu vết nhiều lần trao đổi).
- `One-To-Many (1:N)`: Một `Customer` có nhiều `Contracts`. Một `Contract` chứa nhiều `Machines`.
- `One-To-Many (1:N)`: Một `Machine` có thể phát sinh nhiều `Tickets` bảo trì theo thời gian.
