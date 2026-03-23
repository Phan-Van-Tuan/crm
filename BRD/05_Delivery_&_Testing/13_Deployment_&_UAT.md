# 13. DEPLOYMENT & UAT (QUY TRÌNH TRIỂN KHAI VÀ NGHIỆM THU)

Tài liệu này xác định các bước để ban giao sản phẩm CRM Lightweight từ hệ thống code lên môi trường trực tiếp của khách hàng và ký kết biên bản nghiệm thu cuối cùng.

## 1. Môi trường triển khai (Environments)

Dự án sẽ tồn tại 2 môi trường tách biệt:
1. **Môi trường STAGING (Kiểm thử Khách hàng vòng ngoài)**:
   - Mục đích: Nơi team Dev bàn giao các mốc Sprint cho Product Owner và Đại diện khách hàng Click kiểm tra giả lập.
   - Database: Chứa Data Fake.
2. **Môi trường PRODUCTION (Sản phẩm thật)**:
   - Mục đích: Vận hành thực tế. Data chạy quảng cáo thật bắn về đây. Sale đăng nhập đi thị trường.
   - Database: Chứa Data Real 100%. Được cấu hình Auto-backup hàng ngày.

## 2. Quy trình Nghiệm thu người dùng (UAT - User Acceptance Testing)

Đây là vòng nghiệm thu cuối cùng trước khi đưa phần mềm vào hoạt động (Go-Live).

### 2.1. Điều kiện tiên quyết để được Pass UAT:
- 100% các Luồng (User Flows) trong tài liệu `04_Use_Cases` chạy mượt mà không bị kẹt (Blocker bug).
- Tính năng Auto-Sort (Sắp xếp thông minh) hoạt động chuẩn xác theo trọng số đã duyệt trong file `02_Business_Rules`.
- API chịu tải mượt khi Search tên khách hàng trên Data dummy 10,000 records.

### 2.2. Trình tự UAT:
1. Team BA gửi bảng Checkout List.
2. Khách hàng cấp Quyền truy cập cho các nhân sự Key (1 Admin giỏi, 1 Sale giỏi).
3. Các nhân sự này đóng vai người dùng thực, thực hiện các hành động: Tạo Lead -> Chuyển Trạng thái -> Tạo Hợp đồng -> Kiểm tra mốc Cảnh báo 30 ngày bảo hành.
4. Đánh dấu Pass/Fail cho từng Hạng mục. Log Issue ra file Bug Sheet nếu gặp lỗi lệch logic.

### 2.3. Khắc phục Bug UAT:
- Đội Dev tiếp nhận Bug Sheet. Fix và Deploy lại lên Staging trong vóng 1-2 ngày. Khách hàng re-test (kiểm tra lại).

## 3. Kế hoạch Go-Live & Đào tạo (Training & Hand-over)

Ngay sau khi Biên bản UAT được ký và đóng mộc.
- **Ngày T-3**: Setup tài nguyên Server Production (VPS, Domain chính thức, SSL).
- **Ngày T-1**: Import Data Master (Danh mục Tỉnh/Huyện, Danh mục Máy, Import file excel data từ phần mềm cũ nếu có). Tạo tài khoản User thật cho toàn bộ Sale.
- **Ngày T-0 (Go Live)**:
  - Chính thức đổi API bắn data Quảng cáo trỏ về CRM mới.
  - Tổ chức buổi **Training User** (1 buổi 2-3 tiếng). Hướng dẫn Sale cách đăng nhập, cách check cảnh báo, cách đổi trạng thái và cách Search cụm theo nhóm "Thôn/Xã".
- **Giai đoạn T+1 đến T+14 (Hỗ trợ sau Go-Live)**: Đội Dev đứng trực Support (hyper-care), xử lý ngay lập tức những lỗi "Lạ" phát sinh do Data thực tế gõ sai định dạng mà hệ thống chưa lường trước lọt vào. Đảm bảo luồng bán hàng không bị gián đoạn.
