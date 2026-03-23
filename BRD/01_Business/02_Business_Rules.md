# 02. BUSINESS RULES (QUY TẮC NGHIỆP VỤ)

Tài liệu này định nghĩa các quy tắc xử lý logic (Core Logic) mà hệ thống bắt buộc phải tuân theo 100%. Mọi thiết kế Database và Code đều phải xoay quanh các quy tắc này.

## 1. Quy tắc Tự động sắp xếp ưu tiên (Automatic Sorting)

Hệ thống phải **tự động Re-sort** (Sắp xếp lại) danh sách hiển thị khách hàng tại bất kỳ màn hình danh sách nào ngay khi có một trong hai điều kiện xảy ra:
1. Có khách hàng mới được tạo.
2. Trạng thái của một khách hàng hiện tại bị thay đổi.

**Định nghĩa Trọng số ưu tiên (Từ cao đến thấp):**
- **Priority 1 (Cao nhất)**: Trạng thái `[Tiềm năng]` (Khách hàng có khả năng chốt Deal cao, cần focus ngay lập tức).
- **Priority 2**: Trạng thái `[Đang tương tác]` (Đã liên hệ > 1 lần, khách hàng đang cân nhắc).
- **Priority 3**: Trạng thái `[Đang gửi thông tin]` (Mới tiếp cận lần đầu, gửi báo giá/thông tin sơ bộ).
- **Priority 4 (Thấp nhất)**: Trạng thái `[Bỏ / Không tương tác]` (Data rác, sai số, hoặc khách từ chối dứt khoát -> Đẩy xuống cuối cùng rổ data).

**Quy tắc hiển thị phụ:**
- Trong cùng một mức Priority, khách hàng nào có **Ngày cập nhật gần nhất** (Last Updated Date) thì xếp trên.

---

## 2. Quy tắc Đồng bộ và Gom nhóm địa lý (Geo-Grouping)

Vì mục tiêu tối thượng là giúp Sale và Kỹ thuật "Đi thị trường theo cụm", hệ thống phải có khả năng bóc tách và nhóm địa chỉ.

**Quy tắc chuẩn hóa dữ liệu đầu vào (Input Rule):**
- Tuyệt đối **KHÔNG** cho phép người dùng nhập tự do trường Địa chỉ cấp độ Phủ/Tỉnh/Quận/Huyện/Xã.
- **Bắt buộc**: Phải sử dụng bộ Master Data chuẩn của nhà nước với 3 cấp Dropdown (chọn tuần tự).
  - Cột 1: `Tỉnh / Thành phố`
  - Cột 2: `Quận / Huyện`
  - Cột 3: `Phường / Xã`
- Vị trí `Thôn / Xóm / Số nhà / Khu CN`: Cho phép nhập Text tự do dán kèm.

**Logic Gom cụm (Output Logic):**
- Khi Sale/Admin bấm "Tìm khách quanh khu vực này":
  1. Module sẽ lấy `Phường / Xã` làm đơn vị Base nhỏ nhất để query những tệp khách hàng có trùng ID `Phường/Xã`.
  2. Xoắn ốc mở rộng: Nếu khu vực đó quá ít data, tự động query mở rộng ra các `Phường/Xã` có cùng ID `Quận/Huyện` mẹ.

---

## 3. Quy tắc Tính toán thời hạn bảo hành (Auto-calculation)

Khối bảo hành (Khách đã mua) không sử dụng cơ chế đếm ngược thủ công.

**Công thức gốc:**
`[Ngày hết hạn bảo hành]` = `[Ngày bắt đầu hợp đồng]` + `[Thời hạn bảo hành (tháng)]`

**Quy tắc cảnh báo (Warning Rules):**
- **Bình thường (An toàn)**: `[Ngày hiện tại]` < `[Ngày hết hạn] - 30 ngày`. Status: Active.
- **Sắp hết hạn (Warning)**: `[Ngày hết hạn] - 30 ngày` <= `[Ngày hiện tại]` <= `[Ngày hết hạn]`. Lập tức cảnh báo nhấp nháy trên Dashboard. Bắn thông báo xuống bộ phận CSKH để gọi mời gia hạn hoặc check máy (Up-sale).
- **Đã hết hạn (Expired)**: `[Ngày hiện tại]` > `[Ngày hết hạn]`. Khóa dịch vụ miễn phí, chuyển sang quy trình "Dịch vụ có tính phí".

---

## 4. Quy tắc Chuyển đổi Vòng đời (Lifecycle Transition)

Một Entity khách hàng tuyệt đối không được nhân bản (Duplicate) thành nhiều records từ lúc là Lead đến lúc thành Khách mua. Nó chỉ thay đổi **Lifecycle_Stage**.

- **Stage 1 (Lead)**: Nằm ở Nhóm 1 & 2. Tương tác từ lần 1 -> 6.
- **Điều kiện chuyển đổi (Trigger)**: Ngay khi Lịch sử tương tác chốt kết quả là `[Thành công/Chốt đơn]` và có Hợp đồng được sinh ra.
- **Stage 2 (Customer)**: Hệ thống tự động đẩy hiển thị Record này ra khỏi "Bảng Quản lý Lead", và chuyển hẳn vào màn hình "Bảng Khách hàng đã mua" và "Danh sách bảo hành". Toàn bộ lịch sử trao đổi Stage 1 được đính kèm đi theo, không bị mất.

---

## 5. Quy tắc Nh nhắc việc hàng ngày (Daily Task Sync)

Dashboard việc cần làm hôm nay của 1 Sale sẽ lấy dữ liệu qua quy tắc:
- Quét toàn bộ DB có cột `[Ngày hẹn kế tiếp]` = `[Ngày hệ thống hiện tại]`.
- Lấy Top 5 khách đang trong trạng thái `[Tiềm năng]` chưa có tương tác trong vòng quá 3 ngày (Chống trôi khách VIP).
