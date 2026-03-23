# 11. UI/UX GUIDELINES (QUY CHUẨN THIẾT KẾ GIAO DIỆN)

Tài liệu này định hướng phong cách (Design System) của hệ thống CRM Lightweight nhằm tối ưu hóa trải nghiệm người dùng (Đặc biệt dành cho đặc thù công việc của Sale: Nhanh - Gọn - Tập trung).

## 1. Design Principles (Nguyên tắc thiết kế lõi)

1. **Information Density (Độ đặc thông tin)**: Sale cần xem rất nhiều khách hàng trên 1 màn hình. Do đó UI không được quá "Thoáng" (giống app Mạng xã hội). Margin/Padding cần chặt chẽ (Compact Mode) để nhồi nhét tối đa số Row trên 1 Table.
2. **Visual Hierarchy (Phân cấp thị giác)**: Các Label mang tính "Cảnh báo" hoặc "Ưu tiên cao" phải đập vào mắt người dùng ngay lập tức nhờ màu sắc nổi bật.
3. **Fewer Clicks (Hạn chế số lần Click)**: Ưu tiên Edit In-line ngay tại Bảng danh sách hoặc mở Modal popup đè lên, thay vì phải chuyển tải lại toàn bộ trang (Navigate Page).

## 2. Color Palette (Bảng màu)

**Màu trạng thái (Trạng thái khách hàng & Action):**
- **Tiềm năng (Priority 1)**: Màu xanh lá đậm (`#22c55e` - Green 500). Gợi cảm giác "Tiền về".
- **Đang tương tác (Priority 2)**: Màu xanh dương (`#3b82f6` - Blue 500). Gợi cảm giác "Tin cậy, đang follow".
- **Đang gửi TT (Priority 3)**: Màu vàng cam (`#f59e0b` - Amber 500). Gợi cảm giác "Cần làm nóng thêm".
- **Bỏ / Không nghe máy (Priority 4)**: Màu xám tro (`#9ca3af` - Gray 400). Làm mờ nhạt đi để mắt Sale không chú ý vào cục data rác này.

**Màu cảnh báo & Bảo hành:**
- **Warning sắp hết hạn**: Màu vàng nhấp nháy hoặc Đỏ cam đỏ.
- **Hết hạn (Expired)**: Màu đỏ đậm (`#ef4444` - Red 500).

## 3. Typography (Kiểu chữ)

- **Font Family**: Roboto hoặc Inter (Font chữ hiện đại, sans-serif, đọc số điện thoại và Text dài rất rõ ràng không bị dính nét).
- **Kích thước gốc (Base Size)**: 14px cho dữ liệu bảng. 16px cho tiêu đề con.

## 4. Layout System (Hệ thống bố cục)

- **Navigation (Thanh điều hướng)**: Menu bên trái (Sidebar Collapse - Có thể thu gọn thành dạng Icon chỉ tốn 60px để nhường diện tích cho Table chính).
- **Responsive Guidelines**:
  - `Trên 1024px` (Desktop): Render Full Table.
  - `Dưới 768px` (Mobile): Không render thẻ `<table>`. Chuyển dữ liệu dòng thành dạng `Card List` (Từng thẻ card xếp chồng dọc nhau). 

## 5. Các Component chuẩn mực (Standard UI Components)

- **Global Search**: Thanh tìm kiếm nằm chính giữa Topbar, hỗ trợ ấn `Ctrl + K` để mở nhanh.
- **Drawer / Modal**: Khi Click vào tên khách hàng ở Table, Panel chi tiết sẽ trượt từ cạnh Phải màn hình ra (Drawer) chiếm 40% màn rộng, Sale có thể xem chi tiết mà không bị mất bối cảnh cái Bảng phía dưới.
