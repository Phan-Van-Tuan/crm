# 10. CODING CONVENTIONS (QUY CHUẨN LẬP TRÌNH)

Tài liệu này quy định các "Luật chơi" để đảm bảo Source Code của dự án đồng nhất, dễ đọc, dễ bảo trì, bất kể là Developer nào viết mã.

## 1. Naming Conventions (Quy tắc đặt tên)

- **Database Tables & Columns**: `snake_case` (Ví dụ: `master_locations`, `customer_id`). Luôn ở số nhiều cho Table.
- **Backend Variables / Functions**: `camelCase` (Ví dụ: `getCustomerList()`, `totalAmount`).
- **Frontend Components**: `PascalCase` cho Tên Component Web/React/Vue (Ví dụ: `CustomerList.jsx`, `DailyTaskCard.vue`).
- **CSS Classes**: `kebab-case` hoặc BEM chuẩn (Ví dụ: `btn-primary`, `card__header--active`).

## 2. Git Workflow (Quy trình quản lý phiên bản)

Dự án áp dụng mô hình **Git Feature Branch Workflow**.
- **Nhánh chính**:
  - `main`: Code Production (Không ai được phép push thẳng, chỉ Merge qua Pull Request).
  - `staging` / `dev`: Nơi gom các tính năng để test trước khi lên Production.
- **Nhánh tính năng**:
  - Format: `feature/[Tên-tính-năng]` (Ví dụ: `feature/auto-sort-algorithm`)
  - Format Fix Bug: `bugfix/[Tên-bug]` hoặc `hotfix/[Tên-lỗi-gấp]`.
- **Commit Message Pattern** (Conventional Commits):
  - `feat: thêm module quản lý bảo hành`
  - `fix: sửa lỗi sort bị sai trọng số ưu tiên`
  - `docs: update tài liệu API`
  - `chore: cập nhật thư viện package.json`

## 3. Linter & Formatter Code

Bắt buộc tích hợp vào IDE trước khi Push code.
- **Prettier**: Chuẩn hóa format (Dấu nháy đơn, độ thụt lề tab = 2 spaces, không dùng dấu chấm phẩy thừa...).
- **ESLint / SonarLint**: 
  - Bắt lỗi biến không sử dụng (No unused vars).
  - Nghiêm cấm đặt `console.log()` trong code Production.
  - Cảnh báo các vòng lặp lồng nhau quá sâu (Cyclomatic Complexity lớn hơn 15).

## 4. Error Handling & Logging (Quy chuẩn xử lý lỗi)

- **Backend**:
  - Không bao giờ trả về lỗi 500 ném ra Stack Trace Database cho Frontend (Lộ bảo mật).
  - Luôn bọc trong `try...catch` và ném ra Class Custom Error Error (Ví dụ `BadRequestError()`).
- **Frontend**:
  - Mọi API call thất bại (400, 401, 500) phải được Catch ở 1 file Axios Interceptor duy nhất để Toast ra thông báo lỗi người dùng ("Có lỗi xảy ra, vui lòng thử lại sau").
  - Nếu lỗi 401 (Hết phiên Token), tự động đá User văng ra màn hình Log in.
