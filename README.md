# Phát Triển Dự Án Website Bán Hàng Thời Trang Kymie (`Kymie_N8_2026`)

> **Báo cáo & Sản phẩm Bài tập lớn** — Học phần: **Phát triển dự án Công nghệ thông tin**  
> **Trường Công nghệ thông tin và Truyền thông – Đại học Công nghiệp Hà Nội (HaUI)**  
> **Giảng viên hướng dẫn:** ThS. Nguyễn Đức Lưu · **Mã lớp:** `20261IT6071003` · **Nhóm thực hiện:** Nhóm 08 · **Khóa:** 19

---

## 1. Tổng quan dự án

Website bán hàng thời trang **Kymie** được xây dựng nhằm số hóa hoạt động kinh doanh trực tuyến cho cửa hàng thời trang Kymie (địa chỉ: Số 261 – 263 Khánh Hội, Cầu Giấy, Hà Nội), đáp ứng đầy đủ quy trình mua sắm của khách hàng và quy trình vận hành – thống kê của quản trị viên.

| Tiêu chí | Nội dung |
| :--- | :--- |
| **Mã dự án** | `Kymie_N8_2026` |
| **Đơn vị thực hiện** | `N8_20261IT6071003_HaUI` (Nhóm 08) |
| **Mô hình phát triển** | **Agile Scrum** kết hợp bảng trực quan **Trello** và biểu đồ **GANTT (Microsoft Project)** |
| **Thời lượng** | 30 ngày (`05/11/2026 – 04/12/2026`), chia thành **03 Sprint** liên tiếp (mỗi Sprint 10 ngày) |
| **Khối lượng kế hoạch** | **50 Story Points** · **385 giờ công** (Sprint 1: 102h · Sprint 2: 123h · Sprint 3: 160h) |
| **Tổng mức đầu tư dự kiến** | **250.000.000 VNĐ** (Hợp đồng 3 Sprint: 225,5tr · Tên miền/VPS: 3,95tr · Dự phòng rủi ro: 20,55tr) |

---

## 2. Tổ dự án & Ma trận trách nhiệm (RACI)

### 2.1. Danh sách thành viên (Bảng 1.2 & Bảng 1.4)

| STT | Họ và tên | Mã sinh viên | Vai trò (Scrum) | Định mức trong giờ | Định mức ngoài giờ |
| :-: | :--- | :---: | :--- | :---: | :---: |
| 1 | **Trương Đình Đạt** | `2024603242` | Scrum Master (SM) | 100.000 đ/giờ | 140.000 đ/giờ |
| 2 | **Đỗ Thế Anh** | `2024603142` | Product Owner (PO) | 120.000 đ/giờ | 160.000 đ/giờ |
| 3 | **Trần Hoàng Nam** | `2024604304` | Development Team | 95.000 đ/giờ | 115.000 đ/giờ |
| 4 | **Trần Văn Trung** | `2024604243` | Development Team | 90.000 đ/giờ | 105.000 đ/giờ |

### 2.2. Ma trận trách nhiệm RACI (Bảng 1.3)

| Công việc | Đỗ Thế Anh (PO) | Trương Đình Đạt (SM) | Trần Hoàng Nam (Dev) | Trần Văn Trung (Dev) |
| :--- | :---: | :---: | :---: | :---: |
| Xác định tầm nhìn và mục tiêu sản phẩm | **A, R** | C | C | C |
| Thu thập và quản lý yêu cầu (Product Backlog) | **A, R** | C | C | C |
| Lập kế hoạch Sprint (Sprint Planning) | R | R | R | R |
| Phân tích và làm rõ User Story | **A, R** | C | R | R |
| Thiết kế và phát triển sản phẩm | C | I | **R** | **R** |
| Kiểm thử và hoàn thiện sản phẩm | C | I | **R** | **R** |
| Đánh giá sản phẩm (Sprint Review) | R | R | R | R |
| Cải tiến quy trình (Sprint Retrospective) | C | R | R | R |
| Quản lý tiến độ và loại bỏ trở ngại | I | **A, R** | R | R |
| Nghiệm thu và bàn giao sản phẩm | **A, R** | C | R | R |

> **Chú thích:** **A** *(Accountable)* – Chịu trách nhiệm cuối cùng · **R** *(Responsible)* – Trực tiếp thực hiện · **C** *(Consulted)* – Tham gia tư vấn · **I** *(Informed)* – Được thông báo.

---

## 3. Ứng dụng Mô hình Agile Scrum & Ánh xạ Sprint Backlog vào Sản phẩm

Toàn bộ yêu cầu nghiệp vụ (`Product Backlog` gồm 15 hạng mục tại Bảng 2.5 và 10 nhóm yêu cầu `RQ01–RQ10` tại Chương 3) đã được hiện thực hóa đầy đủ trong mã nguồn, bao gồm cả trang **Hồ sơ Dự án & Mô hình Agile/Scrum** (`/admin/project`) trực tiếp trong giao diện quản trị để phục vụ trình bày và kiểm thử.

### Sprint 1 — Khởi tạo & Chức năng cơ bản (`05/11/2026 – 14/11/2026` · 11 SP · 102 giờ · 75.500.000 VNĐ)

| Mã Task / RQ | Chức năng theo báo cáo | Phụ trách | Đường dẫn & API trong sản phẩm |
| :--- | :--- | :--- | :--- |
| `C01.1 – RQ01` | Xem sản phẩm theo Quần | Trần Hoàng Nam | `/products?group=quan` · `GET /api/products?group=quan` |
| `C01.2 – RQ01` | Xem sản phẩm theo Áo | Trần Hoàng Nam | `/products?group=ao` · `GET /api/products?group=ao` |
| `C02.1 – RQ02` | Đăng ký tài khoản (mã hóa Bcrypt, validate Email/SĐT, chống trùng) | Trần Văn Trung | `/register` · `POST /api/auth/register` |
| `C03.1 – RQ03` | Đăng nhập hệ thống (JWT Token, Ghi nhớ đăng nhập, kiểm tra khóa tài khoản) | Trần Văn Trung | `/login` · `POST /api/auth/login` |

### Sprint 2 — Chức năng mua sắm phía khách hàng (`15/11/2026 – 24/11/2026` · 21 SP · 123 giờ · 65.000.000 VNĐ)

| Mã Task / RQ | Chức năng theo báo cáo | Phụ trách | Đường dẫn & API trong sản phẩm |
| :--- | :--- | :--- | :--- |
| `C04.1 – RQ04` | Tìm kiếm **không phân biệt dấu tiếng Việt** & lọc theo danh mục 2 cấp | Trần Hoàng Nam | `/products` · `GET /api/products?q=...&categoryId=...` |
| `C05.1 – RQ05` | Xem chi tiết sản phẩm (ảnh, giá, size, màu, tồn kho, SP liên quan) | Trần Hoàng Nam | `/products/:id` · `GET /api/products/:id` |
| `C06.1 – RQ06` | Quản lý giỏ hàng (thêm, tăng/giảm SL kiểm tra tồn kho, xóa, tự tính tổng tiền) | Trần Văn Trung | `/cart` · `GET/POST/PUT/DELETE /api/cart` |
| `C07.1 – RQ07` | Đặt hàng (trừ tồn kho, làm sạch giỏ) & Theo dõi **04 trạng thái chuẩn** | Trần Văn Trung | `/checkout`, `/orders` · `POST /api/orders`, `GET /api/orders/my`, `GET /api/orders/:id` |

### Sprint 3 — Phân hệ quản trị, thống kê & bàn giao (`25/11/2026 – 04/12/2026` · 18 SP · 160 giờ · 85.000.000 VNĐ)

| Mã Task / RQ | Chức năng theo báo cáo | Phụ trách | Đường dẫn & API trong sản phẩm |
| :--- | :--- | :--- | :--- |
| `C08.1 – RQ08` | Quản lý danh mục (Thêm/Sửa/Xóa, chặn xóa danh mục đang có SP hoặc danh mục con) | Trần Hoàng Nam | `/admin/products` · `GET/POST/PUT/DELETE /api/categories` |
| `C08.2 – RQ08` | Quản lý sản phẩm (Tìm kiếm, lọc danh mục, validate giá > 0, chặn xóa SP đã có đơn) | Trần Hoàng Nam | `/admin/products` · `POST/PUT/DELETE /api/products` |
| `C09.1 – RQ09` | Quản lý đơn hàng theo **04 trạng thái chuẩn** (chặn chuyển ngược trạng thái) | Trần Văn Trung | `/admin/orders` · `GET /api/orders`, `PATCH /api/orders/:id/status` |
| `C09.2 – RQ09` | Quản lý tài khoản (Tìm nhanh theo Email/SĐT, Khóa/Mở khóa, chặn tự khóa) | Trần Văn Trung | `/admin/users` · `GET /api/admin/users`, `PATCH /api/admin/users/:id/status` |
| `C10.1 – RQ10` | Thống kê đơn hàng & Doanh thu theo ngày (**chỉ tính đơn Đã giao** theo Bảng 3.15) | Trần Hoàng Nam | `/admin` · `GET /api/admin/stats?startDate=...&endDate=...` |

### Các hạng mục bổ sung trong Product Backlog (Bảng 2.5)

- **Backlog #11 — Sửa thông tin tài khoản:** Trang `/profile` (`PUT /api/auth/profile`) cho phép khách hàng cập nhật họ tên, số điện thoại và địa chỉ giao hàng mặc định.
- **Backlog #12 — Hỗ trợ khách hàng:** Trang `/support` (`POST /api/support`, quản lý tại `/admin/project`) cho phép khách hàng gửi yêu cầu tư vấn sản phẩm / đơn hàng và xem thông tin liên hệ 24/24 của Kymie.

---

## 4. Quy ước nghiệp vụ chuẩn hóa theo Báo cáo

1. **04 trạng thái chuẩn của đơn hàng** *(Bảng 3.7, Bảng 3.10, Bảng 3.12)*:
   - `pending` — **Chờ xác nhận** (`#faad14`)
   - `shipping` — **Đang giao** (`#1890ff`)
   - `delivered` — **Đã giao** (`#52c41a`)
   - `cancelled` — **Đã hủy** (`#ff4d4f`)
   - *Ràng buộc chuyển trạng thái:* `pending → shipping | cancelled`, `shipping → delivered | cancelled`. Đơn `delivered` hoặc `cancelled` không được phép thay đổi ngược lại; hủy đơn tự động hoàn trả tồn kho.
2. **Công thức tính doanh thu** *(Bảng 3.15 Daily Scrum Sprint 3 – PO Đỗ Thế Anh)*:
   - Doanh thu tổng, doanh thu theo ngày, Top sản phẩm bán chạy và hiệu quả danh mục **chỉ tính trên các đơn hàng có trạng thái `Đã giao` (`delivered`)**.
3. **Tìm kiếm tiếng Việt không phân biệt dấu** *(Bảng 3.10 Daily Scrum Sprint 2)*:
   - Hỗ trợ tìm kiếm `"ao so mi"`, `"quan au"`, `"vay"` khớp chính xác với tên sản phẩm, mô tả và danh mục có dấu tiếng Việt.

---

## 5. Kiến trúc hệ thống & Công nghệ sử dụng

- **Frontend (`/client`):** React 18, Vite 6, React Router v6, Axios, Lucide React.
- **Backend (`/server`):** Node.js, Express 4, SQLite (`node:sqlite` — `DatabaseSync`), `bcryptjs` (mã hóa mật khẩu), `jsonwebtoken` (JWT xác thực & phân quyền).
- **Cơ sở dữ liệu (`server/kymie.db`):** 07 bảng chính:
  - `users` — Tài khoản khách hàng và quản trị viên (`role`, `is_active`, `password_hash`).
  - `categories` — Danh mục sản phẩm 2 cấp (`parent_id`, `sort_order`).
  - `products` — Sản phẩm thời trang (`price`, `original_price`, `stock`, `sizes`, `colors`, `is_featured`).
  - `cart_items` — Giỏ hàng theo từng tài khoản.
  - `orders` & `order_items` — Đơn hàng và chi tiết sản phẩm trong đơn.
  - `support_requests` — Yêu cầu hỗ trợ khách hàng.

### Cấu trúc thư mục

```text
PTDACNTT/
├── README.md
├── package.json                # Script khởi chạy nhanh server & client
├── server/                     # Backend REST API (Express + SQLite)
│   ├── src/
│   │   ├── index.js            # Khởi tạo Express app & gắn các route
│   │   ├── db.js               # Khởi tạo lược đồ CSDL & dữ liệu mẫu (29 SP)
│   │   ├── middleware/auth.js  # Middleware xác thực JWT & phân quyền Admin
│   │   └── routes/
│   │       ├── auth.js         # Đăng ký, đăng nhập, cập nhật hồ sơ
│   │       ├── categories.js   # CRUD danh mục 2 cấp
│   │       ├── products.js     # Tìm kiếm không dấu, lọc Áo/Quần, CRUD SP
│   │       ├── cart.js         # Quản lý giỏ hàng
│   │       ├── orders.js       # Đặt hàng, theo dõi & cập nhật 4 trạng thái
│   │       ├── admin.js        # Thống kê doanh thu & quản lý tài khoản
│   │       └── support.js      # Tiếp nhận & xử lý hỗ trợ khách hàng
└── client/                     # Frontend SPA (React + Vite)
    └── src/
        ├── components/         # Navbar, Footer, ProductCard, AdminLayout, OrderStatusBadge
        ├── context/            # AuthContext, CartContext
        ├── pages/              # Home, Products, ProductDetail, Cart, Checkout, Orders, Profile, Support, Login, Register
        └── pages/admin/        # AdminDashboard, AdminProducts, AdminOrders, AdminUsers, AdminProject
```

---

## 6. Hướng dẫn cài đặt và chạy dự án

### Yêu cầu môi trường
- **Node.js >= 22.5.0** (vì backend sử dụng module `node:sqlite` tích hợp sẵn).
- **npm** đi kèm Node.js.

### Bước 1: Cài đặt thư viện

```bash
npm --prefix server install
npm --prefix client install
```

### Bước 2: Khởi chạy Backend (cổng `5000`)

```bash
npm run server
```

Backend sẽ tự động khởi tạo cơ sở dữ liệu `server/kymie.db` kèm dữ liệu mẫu (29 sản phẩm, 5 danh mục cha / 13 danh mục con, 3 tài khoản và 3 đơn hàng mẫu) tại `http://localhost:5000`.

### Bước 3: Khởi chạy Frontend (cổng `5173`)

Mở thêm một cửa sổ terminal mới và chạy:

```bash
npm run client
```

Truy cập ứng dụng tại: **http://localhost:5173**

---

## 7. Tài khoản Demo phục vụ kiểm thử & bảo vệ đồ án

| Vai trò | Email | Mật khẩu | Chức năng truy cập |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@kymie.vn` | `admin123` | Thống kê (`/admin`), Sản phẩm & Danh mục, Đơn hàng, Tài khoản, Hồ sơ Agile/Scrum (`/admin/project`) |
| **Khách hàng 1** | `minhanh@gmail.com` | `123456` | Mua sắm, Giỏ hàng, Đặt hàng, Theo dõi đơn hàng (`/orders`), Hồ sơ (`/profile`) |
| **Khách hàng 2** | `baochau@gmail.com` | `123456` | Mua sắm, Giỏ hàng, Đặt hàng, Theo dõi đơn hàng (`/orders`), Hồ sơ (`/profile`) |

---

## 8. Phân bổ dự toán dự án (Bảng 1.5)

| Hạng mục | Chi phí dự kiến (VNĐ) | Tỷ trọng |
| :--- | :---: | :---: |
| I. Sprint 1: Xây dựng các chức năng cơ bản (102 giờ) | 75.500.000 | 30,2% |
| II. Sprint 2: Phát triển các chức năng mua hàng (123 giờ) | 65.000.000 | 26,0% |
| III. Sprint 3: Chức năng quản trị & hoàn thiện hệ thống (160 giờ) | 85.000.000 | 34,0% |
| IV. Chi phí tên miền & Hosting/VPS (01 năm) | 3.950.000 | 1,6% |
| V. Chi phí dự phòng rủi ro | 20.550.000 | 8,2% |
| **Tổng cộng** | **250.000.000** | **100%** |

> *Ghi chú: Dự án và bảng dự toán được xây dựng phục vụ mục đích học thuật cho môn Phát triển dự án CNTT tại ĐH Công nghiệp Hà Nội.*
