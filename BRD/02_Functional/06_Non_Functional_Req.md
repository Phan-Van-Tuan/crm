# 06. NON-FUNCTIONAL REQUIREMENTS (YÊU CẦU PHI CHỨC NĂNG)

Tài liệu này xác định các tiêu chuẩn kỹ thuật, chất lượng và hiệu năng mà hệ thống CRM phải tuân thủ để đảm bảo tính ổn định, bảo mật và khả năng mở rộng.

## 1. Yêu cầu Hiệu năng (Performance Requirements)

Hệ thống phải xử lý mượt mà khối lượng dữ liệu lớn mà không bị nghẽn (Bottleneck).

- **Thời gian phản hồi API (API Response Time)**:
  - API đọc dữ liệu (GET list/detail): Dưới `500ms` ở mức tải bình thường.
  - API tạo/sửa đổi (POST/PUT): Dưới `1.5` giây.
  - Load Table Danh sách (100 rows/trang): Dưới `1 giây`.
- **Tìm kiếm (Search)**:
  - Tính năng tìm kiếm bằng Text/SĐT phải trả về kết quả dưới `1 giây` (Bắt buộc phải đánh Index trên Database đối với cột SĐT và Tên).
- **Concurrency (Khả năng xử lý đồng thời)**:
  - Tối thiểu hỗ trợ **50 người dùng** (CCU) truy cập và thao tác ghi/đọc cùng 1 thời điểm mà không xảy ra Deadlock Database.

## 2. Yêu cầu Real-time (Tự động hóa & Sắp xếp)

Thay vì F5 để tải lại trang, hệ thống CRM yêu cầu cơ chế thời gian thực (Real-time update) để làm "Sống" màn hình Dashboard và List View.

- **Technology**: Áp dụng WebSocket (Socket.io) hoặc Server-Sent Events (SSE).
- **Behavior**:
  - Khi Sale A đổi trạng thái Khách hàng của họ từ "Bỏ" sang "Tiềm năng", Frontend của Sale A tự Re-sort nhảy khách đó lên đầu.
  - Ban Quản lý/Admin đang mở tab xem danh sách chung của công ty cũng **phải lập tức thấy dòng Record đó bay lên trên cùng** trên màn hình của Admin mà Admin KHÔNG cần F5 trình duyệt.
- **Background Jobs (Cronjobs)**:
  - Cronjob quét ngày hết hạn bảo hành chạy tự động lúc `00:00 AM` hàng ngày. Thời gian quét toàn bộ DB không được vượt quá `10 phút`.

## 3. Khả năng tương thích thiết bị (Usability & Responsiveness)

Do hành vi của Sale là ra ngoài đi thị trường rất nhiều.

- **Web Desktop (Tại văn phòng)**: 
  - Giao diện tối ưu cho màn hình Full HD (1920x1080) và HD (1366x768).
  - Có thể thu gọn Sidebar để mở rộng tối đa màn hình xem Grid Danh sách.
- **Web Mobile & Tablet (Đi thị trường)**:
  - Các Table nằm ngang (List) quá nhiều cột sẽ được Frontend tự động giấu bớt những cột phụ, hoặc cho phép Scroll ngang mượt mà.
  - Nút bấm lớn, tối ưu cho thao tác chạm (Touch) bằng ngón tay. Form nhập liệu không bị che khuất bởi bàn phím ảo.
- **Trình duyệt (Browsers)**: Hỗ trợ Chrome, Safari, Edge phiên bản mới nhất (từ version 100+). Không hỗ trợ IE.

## 4. Bảo mật & Tính toàn vẹn dữ liệu (Security & Data Integrity)

- **Xác thực (Authentication)**: Đăng nhập cấp Token (JWT) với Expiration Time (VD: Hết hạn sau 24h, phải login lại). 
- **Bảo mật đường truyền**: 100% traffic API giao tiếp qua giao thức `HTTPS` (SSL/TLS v1.2 trở lên).
- **Data Isolation (Cô lập dữ liệu cấp người dùng)**:
  - Cơ chế Multi-tenancy Row-Level Security: ID Của Sale nào gắn vào Record đó thì API `GET /leads` của Backend TỰ ĐỘNG filter chỉ ném về Data của Sale đó. Tuyệt đối KHÔNG LỌC DATA TẠI FRONTEND (Rủi ro Sale Inspect Network bắt được Data của Sale khác).
- **Audit Logs (Lưu vết Admin)**:
  - Mọi thao tác xóa thật (Hard delete), Export xuất Excel toàn bộ danh sách khách hàng của Admin đều phải được ghi Log lại vào 1 bảng `System_Logs` chạy ngầm để truy vết khi thất thoát dữ liệu.
- **Backup (Sao lưu)**: Database Dump sao lưu tự động (Automated Backup) lên s3 hoặc Snapshot hàng ngày vào lúc `02:00 AM`. Lưu trữ 7-14 bản.

## 5. Khả năng bảo trì & Mở rộng (Maintainability & Scalability)

- **Coding Standard**: Tuân thủ nguyên tắc `SOLID` trong Backend, chia cấu trúc theo Module độc lập.
- **Database Scalability**: Nếu Data Ads về quá lớn (Hàng triệu data), bảng Leads có thể được Partition (phân hạch) theo Năm/Tháng. Do đó Code Entity phải lường trước điều này.
- Hệ thống sẵn sàng cấu hình CORS để tương lai có chức năng cấp API Keys cho bên thứ 3 đẩy Lead thẳng vào.
