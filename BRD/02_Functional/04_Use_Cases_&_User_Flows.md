# 04. USE CASES & USER FLOWS (SƠ ĐỒ TRƯỜNG HỢP SỬ DỤNG VÀ LUỒNG NGƯỜI DÙNG)

Tài liệu này mô tả cách người dùng tương tác với hệ thống qua từng bước để đạt được các mục tiêu nghiệp vụ khác nhau.

## 1. Luồng nhập liệu & Phân bổ (Lead Ingestion & Allocation Flow)
**Mô tả**: Quá trình khởi tạo một dòng Record khách hàng vào hệ thống.

- **Bước 1**: Sale Đăng nhập hệ thống.
- **Bước 2**: Click `[Thêm mới Khách hàng]`.
- **Bước 3**: Form nhập liệu hiện ra. Sale điền các thông tin:
  - Bắt buộc: `SĐT` (Hệ thống validate tự động kiểm tra trùng lặp).
  - Bắt buộc: `Họ tên`, `Phân loại` (Ads/Cold), `Mức độ đầu tư`, `Dự tính đầu tư`.
  - Đặc tả quan trọng: `Tỉnh/Thành phố` -> `Quận/Huyện` -> `Phường/Xã` (Dropdown API).
- **Bước 4**: Click `[Lưu]`.
- **Bước 5 (System Auto)**: Hệ thống sinh ra Record khách hàng mới. Tự động gán quyền sở hữu (Ownership) cho Sale vừa tạo. Khách hàng mặc định ở trạng thái `[Đang gửi thông tin]` hoặc do Sale tự chọn.
- **Bước 6 (System Auto)**: Kích hoạt Trigger Auto-sorting. Danh sách Dashboard cập nhật ngay lập tức đưa record mới lên vị trí tương ứng.

---

## 2. Luồng chăm sóc & Chuyển đổi trạng thái (Lead Nurturing Flow)
**Mô tả**: Vòng đời từ khi tương tác lần 1 đến khi Chốt đơn.

- **Bước 1**: Buổi sáng, Sale mở Dashboard "Việc Cần Làm Hôm Nay".
- **Bước 2**: Thấy danh sách Khách hàng cần gọi (ưu tiên `[Tiềm năng]` lên đầu).
- **Bước 3**: Sale gọi điện cho Khách A.
- **Bước 4**: Sau cuộc gọi, Sale click vào Khách A -> Chọn `[Thêm lịch sử tương tác]`.
  - Nhập: Ngày tương tác (Auto Today), Nội dung ghi chú, Trạng thái cập nhật (VD: Xong lần 1, Khách bảo đang cân nhắc suy nghĩ -> Sale update trạng thái thành `[Đang tương tác]`).
- **Bước 5**: Lập tức Trigger Auto-sort đẩy Khách A xuống dưới nhóm `[Tiềm năng]`, nhường chỗ cho các khách nóng hơn.
- **Bước 6**: (Lặp lại quá trình nhiều lần). Đến khi Khách A đồng ý mua máy.
- **Bước 7**: Sale đổi trạng thái Khách A sang `[Thành công/Đã mua]`.
  - Form phụ hiện ra yêu cầu nhập: `Thông tin Hợp đồng`, `Ngày bắt đầu`, `Loại máy khách mua`, `Khu vực đặt máy` (Lấy từ Address cũ).
- **Bước 8 (System Auto)**: Hệ thống Di chuyển Khách A sang Module [Khách hàng đã mua]. Bắt đầu đếm ngược thời hạn bảo hành.

---

## 3. Luồng đi thị trường & Gom nhóm địa lý (Geo-Grouping Tour Flow)
**Mô tả**: Sale chuẩn bị đi công tác xuống thị trường.

- **Bước 1**: Sale lên kế hoạch tuần sau đi công tác tại Thái Bình.
- **Bước 2**: Tại màn hình Danh sách Lead và Khách hàng, Sale sử dụng bộ Lọc (Filter).
- **Bước 3**: Chọn điều kiện: `Tỉnh = Thái Bình`. 
- **Bước 4**: Hệ thống lọc ra 50 khách hàng nằm rải rác.
- **Bước 5**: Sale muốn focus vào Huyện Tiền Hải. Chọn tiếp `Huyện = Tiền Hải`. Hệ thống trả về 12 khách hàng.
- **Bước 6**: Hệ thống tự động Re-sort hiển thị 12 khách này theo thứ tự ưu tiên (Tiềm năng đứng trước, Khách mới tương tác đứng sau, Khách "Bỏ" nằm cuối cùng).
- **Bước 7**: Dựa vào danh sách này, Sale gọi điện thiết lập Lịch hẹn tuần sau. Map dữ liệu vào Dashboard [Việc cần làm].

---

## 4. Luồng xử lý Bảo hành / Bảo trì (Maintenance Flow)
**Mô tả**: Cảnh báo và tạo lịch bảo dưỡng cho Kỹ thuật viên.

- **Bước 1 (System Auto)**: Cronjob 00:00 AM hàng ngày quét toàn bộ Table Hợp đồng.
- **Bước 2**: Phát hiện Khách hàng B chỉ còn 25 ngày là hết hạn bảo hành.
- **Bước 3**: Bắn Warning nhấp nháy đỏ trên Dashboard của nhóm CSKH.
- **Bước 4**: CSKH gọi điện cho Khách B: "Bên em sắp xếp người xuống bảo dưỡng đợt cuối trước khi hết hạn".
- **Bước 5**: Tạo `[Ticket Bảo dưỡng]`. Gán quyền xử lý (Assign) cho "Kỹ thuật viên K".
- **Bước 6**: Kỹ thuật viên K mở App, thấy Ticket mới ở Phường X. Dùng tính năng *Geo-Grouping* (Mục 3) để quét xem có Khách nào quanh Phường X không để đi sửa một thể.
- **Bước 7**: Kỹ thuật đến xưởng, bảo dưỡng xong. Mở Ticket ấn `[Hoàn thành]`. Upload hình ảnh biên bản.
- **Bước 8**: Ticket đóng. Hệ thống ghi nhận lịch sử vào Profile Khách B. Khách B chính thức chuyển sang giai đoạn `[Hết bảo hành - Dịch vụ tính phí]`.
