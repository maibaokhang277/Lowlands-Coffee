# HƯỚNG DẪN CÀI ĐẶT VÀ KHỞI CHẠY DỰ ÁN - LOWLANDS COFFEE

Dự án này sử dụng mô hình Client-Server với **Node.js**, **Express** và cơ sở dữ liệu **SQL Server (SSMS)**. Để chạy dự án trên máy cục bộ, vui lòng thực hiện theo các bước sau:

---

## 1. Yêu cầu hệ thống (Prerequisites)
Trước khi bắt đầu, hãy đảm bảo máy tính đã cài đặt các công cụ sau:
* **Node.js**: Phiên bản 14.x trở lên (Tải tại [nodejs.org](https://nodejs.org/))
* **SQL Server & SQL Server Management Studio (SSMS)**: Để quản lý cơ sở dữ liệu.
* **Trình duyệt**: Google Chrome, Microsoft Edge hoặc các trình duyệt hiện đại khác.

---

## 2. Cài đặt các Module (Dependencies)
Thư mục `node_modules` đã được loại bỏ để giảm dung lượng file gửi. Bạn cần cài đặt lại các thư viện này thông qua công cụ quản lý gói `npm`.

1. Mở terminal (CMD hoặc PowerShell) tại thư mục gốc của dự án.
2. Chạy lệnh sau để tự động cài đặt mọi thư viện có trong `package.json`:
   ```bash
   npm install


## Run after downloading node_modules:
Step 1: Ctrl + ` to turn on Terminal
Step 2: Write "node server.js" and Enter
Step 3: Download Extension Live Server
Step 4: Right-click on index.html and choose Open with Live Server to open the website


## Đăng nhập trước bằng 2 tài khoản admin và khách hàng này
Tài khoản Admin:

Tài khoản: admin
Mật khẩu: 123456

Tài khoản Khách hàng: (vô tài khoản Admin lấy số điện thoại khác đăng nhập cũng đươc, pass: 123456)

Tài khoản (SĐT): 0363335555
Mật khẩu: 123456


## Mở file server.js và cập nhật thông tin kết nối SQL phù hợp với máy của bạn tại biến config:
const config = {
    user: 'sa',             // Tài khoản SQL của bạn
    password: '123',        // Mật khẩu SQL của bạn
    server: 'localhost', 
    database: 'LowlandsCoffeeDB',
    options: {
        encrypt: false,
        trustServerCertificate: true,
        instanceName: 'SQLEXPRESS' // Tên Instance nếu có
    }
};