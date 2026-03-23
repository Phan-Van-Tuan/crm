# 03. USER PERSONAS & ROLES (PHÂN QUYỀN VÀ HÀNH VI NGƯỜI DÙNG)

Tài liệu này định nghĩa các nhóm người dùng chính (Personas), hành vi đặc trưng và ma trận phân quyền (Role Matrix) trên hệ thống CRM.

## 1. User Personas (Chân dung người dùng)

### 1.1. Nhân viên Sale (Sales Representative)
- **Hành vi**: Làm việc chủ yếu trên thiết bị di động (khi đi gặp khách) và PC (khi ở văn phòng). Thường xuyên nhập liệu, đánh giá mức độ tiềm năng khách hàng. Rất bận rộn.
- **Pain point**: Ghét nhập liệu rườm rà. Muốn biết ngay hôm nay cần gọi ai, đi tuyến đường nào gặp được nhiều khách nhất.
- **Nhu cầu hệ thống**: Giao diện cực nhanh. Có bản đồ khách hàng. Hệ thống tự động nhắc lịch. Chỉ quan tâm đến Danh sách khách hàng của chính mình (My Leads).

### 1.2. Kỹ thuật / Chăm sóc khách hàng (CSKH / Technician)
- **Hành vi**: Nhận lệnh bảo hành, bảo trì. Đến xưởng khách hàng check thiết bị.
- **Pain point**: Đến nơi không biết khách mua máy gì, hạng mục nào còn bảo hành, hạng mục nào tính phí. Đường đi khó tìm.
- **Nhu cầu hệ thống**: Tra cứu nhanh bằng SĐT hoặc Tên khách ra toàn bộ Lịch sử mua hàng và hạn bảo hành. Phân tuyến bảo trì. 

### 1.3. Quản lý / Admin (Manager / Administrator)
- **Hành vi**: Quản lý tổng thể 100% data công ty. Cần báo cáo Excel cuối tuần, cuối tháng.
- **Pain point**: Không biết chất lượng (Quality) của dòng Data Ads đổ về ntn. Không theo dõi được rổ khách hàng nào đang bị NV Sale bỏ quên không tương tác.
- **Nhu cầu hệ thống**: Báo cáo tổng quan (Dashboard Admin). Theo dõi "Lịch sử cập nhật" của MỌI khách hàng, export data, cấu hình Master Data.

---

## 2. Ma trận phân quyền (Role-based Access Control Matrix)

| Chức năng / Module | Khách thao tác | Nhân viên Sale | NV Kỹ thuật/CSKH | Quản lý (Admin) |
| --- | :---: | :---: | :---: | :---: |
| **A. Quản lý Leads (Mục 1 & 2)** |
| Xem danh sách Leads | | [Chỉ của mình] | | [Tất cả] |
| Thêm mới Lead (Từ Cold/Ads) | | ✔ | | ✔ |
| Cập nhật trạng thái / Ghi chú | | ✔ (Chỉ của mình) | | ✔ |
| Xóa Lead (Logic Hard Delete) | | ✖ | | ✔ (Chỉ Admin) |
| Chuyển Lead thành Khách mua | | ✔ (Chỉ của mình) | | ✔ |
| **B. Quản lý Khách đã mua (Mục 3)** |
| Xem danh sách & thiết bị | | ✔ (Chỉ của mình) | ✔ (Tất cả) | ✔ (Tất cả) |
| Thêm mới (Upload Hợp đồng) | | ✔ | ✖ | ✔ |
| Chỉnh sửa máy móc khách dùng | | ✔ | ✔ | ✔ |
| **C. Khối CSKH / Bảo hành (Mục 4)** |
| Tra cứu lịch sử & Ngày hết hạn | | ✔ | ✔ | ✔ |
| Tạo Ticket bảo hành mới | | ✔ | ✔ | ✔ |
| Đóng (Close) Ticket bảo hành | | ✖ | ✔ | ✔ |
| **D. Dashboard & Báo cáo** |
| Daily Task Sync (Việc hôm nay) | | [Chỉ việc của mình]| [Chỉ task bảo trì] | [Nhìn được toàn cty]|
| Export Excel danh sách | | ✖ | ✖ | ✔ |
| **E. Cấu hình hệ thống** |
| Thêm/Sửa Cấp hạng mức độ đầu tư| | ✖ | ✖ | ✔ |
| Quản lý user nội bộ (Tạo acc mới)| | ✖ | ✖ | ✔ |

**Ghi chú bổ sung về Phân quyền (Data Isolation):**
- Sale A không thể tìm kiếm, không thể xem và không thể sửa data do Sale B sở hữu.
- Trừ khi Admin dùng chức năng "Chuyển chủ sở hữu (Transfer Ownership)" để gán khách của Sale A sang Sale B.
