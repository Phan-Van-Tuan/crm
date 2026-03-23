# 07. SYSTEM ARCHITECTURE (KIẾN TRÚC HỆ THỐNG)

Tài liệu này phác thảo góc nhìn Technical Architect (TA) về hệ thống CRM Lightweight.

## 1. Mô hình Kiến trúc Phầm mềm (Software Architecture)
Dựa trên scope của Phase 1, kiến trúc phù hợp nhất là **Modular Monolith** (Nguyên khối theo Module) kết hợp với **3-Tiers Architecture** (Kiến trúc 3 lớp). Không nên dùng Microservices ngay từ đầu vòng đời vì sẽ gây lãng phí DevOps.

- **Presentation Tier (Frontend)**: Web SPA (Single Page Application).
- **Application Tier (Backend API)**: RESTful API Server. Cung cấp API Business Logic. Chứa Worker để chạy Cronjob và Websocket.
- **Data Tier (Database)**: Relational Database (CSDL Quan hệ) để đảm bảo tính nhất quán (ACID).

---

## 2. Technology Stack (Công nghệ sử dụng đề xuất)

### 2.1. Frontend
- **Framework Core**: React.js (node v22+) (Phân tách Component tốt, render bảng danh sách data lớn cực nhanh nhờ Virtual DOM).
- **CSS Framework**: TailwindCSS và shadcn/ui.
- **State Management**: Redux Toolkit - Rất quan trọng để lưu trạng thái list khách hàng và re-sort real-time.

### 2.2. Backend
- **Core Ngôn ngữ**: Node.js (node v22+)  (Node.js được ưu tiên vì xử lý non-blocking I/O real-time WebSockets tốt).
- **Real-time Engine**: Socket.io (Hỗ trợ fallback sang long-polling nếu mạng kém).
- **ORM / Query Builder**: Mongoose (Node.js).

### 2.3. Database & Cache
- **Database chính**: `MongoDB` (Hỗ trợ truy vấn JSON Data, Full-text Search và tính toán khoảng cách địa lý nếu sau này nâng cấp Geo-grouping lên Level tọa độ m/km).
- **Caching / PubSub**: `Redis`.
  - Giữ kết nối Socket.
  - Caching bộ danh mục Tỉnh/Huyện/Xã (Master Data) để API trả về <50ms.

---

## 3. Deployment Architecture (Sơ đồ triển khai hạ tầng)

- Khách hàng không cần cài đặt phần mềm. Truy cập ứng dụng qua Trình duyệt (SaaS model).
- Mã nguồn được Container hóa bằng **Docker**.

**Sơ đồ luồng (Flow Network)**:
`[User / Sale Phone]` <---> `[Cloudflare (DNS/WAF)]` <---> `[Nginx / API Gateway]` 
        |---> `[Frontend Static Hosting (Vercel/S3)]`
        |---> `[Backend App Server (Docker Container)]` <---> `[MongoDB]`
                 |---> `[Redis]`

**CI/CD Workflow**:
1. Dev push code lên Git branch `main`.
2. Github Actions trigger quy trình Build Docker Image.
3. Push Image lên Docker Hub / AWS ECR.
4. VPS Production tự động pull Image mới về và deploy không downtime (Zero-downtime deployment dùng PM2 hoặc Kubernetes cluster nhỏ).
