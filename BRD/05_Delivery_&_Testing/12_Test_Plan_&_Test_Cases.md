# 12. TEST PLAN & TEST CASES (KẾ HOẠCH VÀ KỊCH BẢN KIỂM THỬ)

Tài liệu này xác định phương pháp QC và các kịch bản kiểm thử (Test Cases) trọng yếu (Happy Path & Edge Cases) để nghiệm thu hệ thống.

## 1. Phạm vi kiểm thử (Scope of Testing)

- **Functional Testing**: Kiểm tra đúng nghiệp vụ (CRUD, Tự động Sort, Lọc Data).
- **Integration Testing**: Kiểm tra liên kết dữ liệu giữa Khối Đầu vào (Leads) và Khối Đầu ra (Tạo Hợp đồng).
- **Real-time Testing**: Kiểm tra qua giao thức Websocket.
- **Cross-browser Testing**: Chạy thử trên Chrome Windows và Safari iOS/Mobile.

## 2. Kịch bản kiểm thử Lõi (Core Test Cases)

### Test Suite 1: Cơ chế Auto-Sorting (Sắp xếp ưu tiên)
| ID | Kịch bản (Action) | Dữ liệu/Điều kiện (Input) | Kết quả mong đợi (Expected Output) |
| --- | --- | --- | --- |
| `TC-01` | Đổi trạng thái từ "Đang gửi TT" sang "Tiềm năng" | Tìm Khách Hàng X (đang ở vị trí dòng số #40). Chọn Đổi trạng thái. | Ngay sau khi Lưu, Khách X phải nhảy vọt lên dòng #1 (Hoặc #2 dưới những khách Tiềm năng đã tạo mới nhất). |
| `TC-02` | Test tính Real-time 2 trình duyệt | - Mở Màn hình Danh sách Sale trên Tab A (Window 1).<br>- Ở máy tính khác, Admin đổi trạng thái Khách Y dưới đáy lên "Tiềm năng". | Màn hình của Sale ở Tab A **tự động chớp nhẹ và đẩy dòng Khách Y lên trên cùng** mà Sale KHÔNG F5 trình duyệt. |
| `TC-03` | Update khách hàng xuống trạng thái "Bỏ" | Chọn 1 khách hàng đang ở top đầu (Tiềm năng), đổi state -> Bỏ. | Khách bị rớt xuống tận cùng của lưới Grid data (Bottom of Priority). |

### Test Suite 2: Tính toán tự động Ngày hết hạn bảo hành
| ID | Kịch bản (Action) | Dữ liệu/Điều kiện (Input) | Kết quả mong đợi (Expected Output) |
| --- | --- | --- | --- |
| `TC-04` | Tạo máy mới & Tính hạn | Ngày bắt đầu: 01/01/2026. Số tháng bảo hành: 12. | Hệ thống tự tính Cột Hết Hạn = 01/01/2027. Trạng thái: Active. |
| `TC-05` | Test Cronjob Hết hạn | Giả lập chỉnh Data DB Máy Z có ngày hết hạn = Ngày hiện tại - 2 ngày. | Dashboard Admin hiện Cảnh báo Đỏ `Expired`. Ticket tự động phát sinh yêu cầu thu phí thay vì Free. |
| `TC-06` | Test Cảnh báo sớm 30 ngày | Giả lập chỉnh Data DB Máy K có ngày hết hạn dài hơn Ngày hiện tại đúng 30 ngày. | Dashboard chớp đèn vàng Warning. Nằm trong List "Việc CSKH cần gọi hôm nay". |

### Test Suite 3: Luồng Chuyển đổi Lead sang Customer
| ID | Kịch bản (Action) | Dữ liệu/Điều kiện (Input) | Kết quả mong đợi (Expected Output) |
| --- | --- | --- | --- |
| `TC-07` | Chuyển đổi | Vào chi tiết Lead, bấm "Make as Customer". Bỏ trống SĐT. | Chặn Validate: Yêu cầu điền đầy đủ Mã hợp đồng. |
| `TC-08` | Validate tính duy nhất SĐT | Nhập 1 SĐT đã tồn tại của Khách hàng cũ khác. | Báo lỗi: Đã Duplicate. Vui lòng check lại Data. |

### Test Suite 4: Phân quyền ranh giới Dữ liệu (Isolation)
| ID | Kịch bản (Action) | Dữ liệu/Điều kiện (Input) | Kết quả mong đợi (Expected Output) |
| --- | --- | --- | --- |
| `TC-09` | Sale xem data | Đăng nhập bằng Account Sale A. | Tổng số Record đếm được bằng đúng số record do Sale A tạo/Sở hữu. Cố tình search SĐT của Khách thuộc Sale B => Báo rỗng. |
| `TC-10` | Admin xem data | Đăng nhập Account Admin | Xem được Data của cả Sale A và B. |

## 3. Môi trường kiểm thử
- **Staging URL**: `https://staging.crm-light.com`
- Test DB riêng biệt không ảnh hưởng Production.
- Sử dụng Automation script (Cypress / Selenium) cho TC-01 và TC-04 để chạy hồi quy (Regression test) mỗi khi Update code mới.
