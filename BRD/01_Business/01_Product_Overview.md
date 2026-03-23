# 01. PRODUCT OVERVIEW (TỔNG QUAN SẢN PHẨM)

## 1. Tên dự án
**CRM Lightweight (Hệ thống quản lý dữ liệu khách hàng tinh gọn)**

## 2. Bối cảnh & Vấn đề hiện tại
Hiện tại, dữ liệu khách hàng (bao gồm Data từ quảng cáo và Data do đội ngũ tự tìm kiếm) đang bị phân tán hoặc quản lý thủ công (qua Excel, Zalo, Google Sheets...). Điều này dẫn đến các vấn đề cốt lõi:
- **Khó theo dõi lịch sử chăm sóc**: Sale không nắm được lịch sử tương tác trước đó, dẫn đến trùng lặp hoặc bỏ sót khách hàng tiềm năng.
- **Thiếu tối ưu hóa nguồn lực đi thị trường**: Sale và Kỹ thuật viên gặp khó khăn trong việc lên lịch trình di chuyển tối ưu do không thể nhóm nhanh các khách hàng theo cùng khu vực địa lý.
- **Bảo hành tự phát, dễ sai sót**: Các hoạt động bảo trì, bảo hành sau bán hàng chưa được tự động hóa thời hạn, dẫn đến việc chăm sóc khách hàng bị động, làm giảm sự hài lòng.

## 3. Mục tiêu dự án
Hệ thống **CRM Lightweight** được xây dựng nhằm giải quyết triệt để các vấn đề trên với 3 mục tiêu chính:
1. **Quản lý tập trung & Xuyên suốt**: Số hóa toàn bộ vòng đời khách hàng từ lúc tiếp cận (Leads) -> Tương tác -> Chốt đơn (Khách đã mua) -> Hỗ trợ sau bán hàng (Bảo hành).
2. **Tự động hóa thông minh**: Tự động tính toán ngày bảo hành, tự động nhắc việc hàng ngày và tự động sắp xếp (Re-sort) ưu tiên khách hàng dựa trên trạng thái tương tác.
3. **Tối ưu hóa vị trí (Geo-Grouping)**: Nhóm khách hàng theo từng cụm địa lý (Thôn -> Xã -> Phường -> Tỉnh) để tối ưu chi phí và thời gian đi thị trường cho đội Sale và Kỹ thuật.

## 4. Phạm vi dự án (Scope of Work)

### 4.1. In-Scope (Các tính năng nằm trong phạm vi Phase 1)
- **Quản lý Leads (Data Ads & Cold Data)**: Thêm mới, cập nhật lịch sử tương tác (lưu vết 6 lần), phân loại trạng thái (Tiềm năng, Đang tương tác...).
- **Quản lý Khách hàng đã mua**: Chuyển đổi Lead thành khách mua, quản lý danh sách thiết bị/máy móc đã bán.
- **Quản lý Chăm sóc sau bán hàng**: Quản lý thời hạn bảo hành, tự động cảnh báo ngày hết hạn.
- **Tính năng cốt lõi (Core Logic)**:
  - Tự động sắp xếp (Auto-sorting) danh sách ưu tiên.
  - Phân cụm địa lý (Geo-Grouping).
  - Dashboard nhắc việc (Daily Task Sync).
- **Phân quyền cơ bản**: Admin, Sale, CSKH/Kỹ thuật.

### 4.2. Out-Scope (Nằm ngoài phạm vi Phase 1 - Có thể phát triển sau)
- Tích hợp tổng đài ảo (VoIP).
- Tích hợp trực tiếp ERP hoặc các phần mềm Kế toán.
- Ứng dụng Mobile App Native (Phase 1 sẽ dùng Web Responsive trên điện thoại).
- Automation Marketing (Tự động gửi SMS/Email).

## 5. Đối tượng phục vụ (Target Audience)
- **Nhân viên Sale**: Sử dụng hàng ngày để nhập liệu, cập nhật tiến độ, lên lịch hẹn và lên tuyến đường đi thị trường.
- **Nhân viên CSKH / Kỹ thuật**: Tiếp nhận ticket bảo hành, theo dõi vòng đời thiết bị tại xưởng khách hàng, đi tuyến bảo trì theo cụm phân bổ.
- **Quản lý / Admin**: Giám sát tổng thể hoạt động, hiệu suất của Sale, quản lý chung các danh mục hệ thống.
