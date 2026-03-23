# 05. FEATURES SPECIFICATION (ĐẶC TẢ TÍNH NĂNG CHI TIẾT)

Tài liệu này đặc tả chi tiết giao diện người dùng (UI), các trường dữ liệu (Fields) và các Validation Rules áp dụng cho từng module chức năng.

## 1. Module Dashboard (Bảng điều khiển & Việc cần làm)

**A. Giao diện (UI)**
- Thiết kế dạng Kanban board hoặc List view (có thể chuyển đổi).
- Layout: Cột trái (Việc khẩn cấp), Cột phải (Thống kê số lượng theo Trạng thái).

**B. Thành phần (Components & Fields)**
- **Card "Việc cần làm hôm nay"**:
  - Filter logic: Query toàn bộ Leads của User hiện tại có `[Lịch hẹn] = Today`.
  - Thông tin hiển thị trên Card: Tên khách, SĐT (Click to call), Tỉnh/Huyện, Badge Priority (Màu sắc), Đoạn trích "Ghi chú gần nhất".
- **Widget "Cảnh báo bảo hành"** (Chỉ hiện với CSKH/Admin):
  - List khách hàng <= 30 ngày hết bảo hành.
- **Widget Tìm kiếm nhanh (Global Search)**:
  - Thanh Search Bar đặt ở Top Header. Cho phép nhập Text/SĐT. Tự động redirect về kết quả.

---

## 2. Module Quản lý Leads (Mục 1 & 2)

**A. Màn hình Danh sách (List View)**
- Hiển thị Table Data dạng Grid.
- **Tính năng Real-time Sorting**: Mặc định Sort theo Priority Cột Trạng thái (logic đã định nghĩa ở Business Rules).
- **Bộ lọc (Filter Bar)**: Đa lớp (Multi-select)
  - Phân loại: All / Ads / Cold
  - Trạng thái: All / Tiềm năng / Đang tương tác / ...
  - Địa lý: Dropdown 3 cấp (Select Tỉnh -> Unlock Select Huyện -> Unlock Select Xã).

**B. Màn hình Tạo/Sửa (Form View)**

| Tên trường (Field Name) | Kiểu dữ liệu (Data Type) | Bắt buộc (Mandatory) | Logic / Validation (Quy tắc kiểm tra) |
| --- | --- | :---: | --- |
| Ngày nhập | Date | ✔ | Tự động sinh `Sysdate`. Read-only. |
| Loại Data | Dropdown | ✔ | Enum: Data Ads, Cold Data. |
| Họ tên / Tên Xưởng | Text | ✔ | Max 100 characters. |
| Số điện thoại | Text(Phone) | ✔ | **Unique Check**: Gõ xong phải check API xem DB đã có số này chưa. Nếu có rồi, báo lỗi đỏ "SĐT đã tồn tại, thuộc sở hữu của Sale [Tên]". Chỉ nhận 10 số (Regex: `/(84|0[3|5|7|8|9])+([0-9]{8})\b/`). |
| Zalo phụ | Text(Phone) | | Không check unique. Nhận 10 số. |
| Tỉnh/Thành phố | Dropdown API | ✔ | Gọi API lấy Master Data. |
| Quận/Huyện | Dropdown API | ✔ | Bị Disable nếu chưa chọn Tỉnh. |
| Phường/Xã | Dropdown API | ✔ | Bị Disable nếu chưa chọn Huyện. |
| Địa chỉ nhà | Text | | VD: "Số 12A, Đường X, Thôn Y". |
| Giới tính | Dropdown | | Enum: Nam, Nữ, Khác. |
| Năm sinh | Number | | Select Year (1940 - C.Year) |
| Chức vụ | Dropdown | | Enum: Chủ xưởng, Quản đốc, Kỹ thuật... |
| Hiện trạng hệ thống | TextArea | | Ghi chú văn bản dài. |
| Cấp độ đầu tư | Dropdown | | Enum: Khởi nghiệp, Mới đầu tư, 1-2 năm, Lâu năm. |
| Khả năng tài chính | Dropdown | | Enum: Nhỏ, Vừa, Lớn, Dự án Công trình... |
| Trạng thái | Dropdown | ✔ | Mặc định: "Mới gửi thông tin". Enum: Tiềm năng, Đang TT, Gửi TT, Bỏ. |

**C. Sub-Component: Lịch sử tương tác**
- Layout: Đặt bên trong Form Detail của Lead dưới dạng Timeline.
- Nút `[+ Thêm tương tác]`. Yêu cầu nhập `Ngày` (Tự động Today), `Giờ`, `Nội dung trao đổi` (Richtext), và tùy chọn **Cập nhật trạng thái chìa khóa** (Ví dụ tích vào ô "Thay đổi trạng thái Lead thành Tiềm năng").

---

## 3. Module Khách hàng & Máy móc (Mục 3 & 4)

Khi Lead chốt thành công, record sẽ chuyển sang màn hình này.

**A. Thông tin Hợp đồng (Contract Info)**
- Kế thừa 100% dữ liệu nhân khẩu học (Họ tên, SĐT, Địa chỉ) từ Lead.
- Cột mới: `Mã Hợp đồng` (Tự sinh hoặc nhập tay), `Giá trị HĐ` (Number).

**B. Quản lý Máy móc mua tại xưởng (Machine List)**
- Component `[Bảng Máy móc]`: Cho phép Thêm nhiều dòng (Multiple Rows).
- Mỗi dòng nhập: `Tên máy/Mã Model`, `Ngày tính bảo hành`, `Thời gian BH (tháng)`.
- **System Logic**: Tự render ra thêm 2 cột View-only:
  - Cột `Ngày hết hạn`: Bằng Ngày bắt đầu + Add_Month().
  - Cột `Tình trạng`: Active (Xanh) hoặc Expired (Đỏ) dựa vào hàm Compare_Date(Now()).

**C. Quản lý Ticket Bảo hành (Trouble Tickets)**
- Component theo dõi lịch sử lỗi máy của Khách hàng.
- Nút `[Tạo Ticket]`: Nối (Link) Ticket này với `Mã Model` máy bị hỏng ở Table trên.
- Trạng thái Ticket: Open, In Progress, Resolved, Closed. Ghi nhận thời gian tạo và đóng để KPI Kỹ thuật viên.
