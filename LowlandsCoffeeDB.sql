CREATE DATABASE LowlandsCoffeeDB;
GO

USE LowlandsCoffeeDB;
GO

CREATE TABLE Products (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    ten NVARCHAR(255) NOT NULL,
    gia INT NOT NULL,
    img NVARCHAR(MAX),
    loai VARCHAR(50),
    banChay BIT
);
GO

CREATE TABLE Inventory (
    ma VARCHAR(20) PRIMARY KEY,
    ten NVARCHAR(255) NOT NULL,
    danhMuc NVARCHAR(100),
    tonKho FLOAT,
    donVi NVARCHAR(50),
    dinhMuc FLOAT
);
GO

CREATE TABLE Customers (
    sdt VARCHAR(20) PRIMARY KEY, -- Dùng SĐT làm Tài khoản (ID)
    matKhau VARCHAR(255) NOT NULL,
    tenKH NVARCHAR(255) NOT NULL,
    hangThe NVARCHAR(50) DEFAULT 'Silver',
    diemTichLuy INT DEFAULT 0,
    ngayTao DATE DEFAULT GETDATE()
);
GO

INSERT INTO Products (ten, gia, img, loai, banChay) VALUES
(N'Cà phê đen', 25000, 'https://images.unsplash.com/photo-1610889556528-9a770e32642f?w=400&q=80', 'caphe', 0),
(N'Cà phê sữa', 29000, 'https://lyoncoffee.com.vn/wp-content/uploads/hinh-anh-ly-ca-phe-dep-nhat-13.jpg', 'caphe', 1),
(N'Bạc xỉu', 35000, 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&q=80', 'caphe', 0),
(N'Espresso', 30000, 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&q=80', 'caphe', 0),
(N'Trà đào cam sả', 45000, 'https://hunufa.vn/wp-content/uploads/2025/08/hinh-anh-ly-tra-dao-dep-34.webp', 'tra', 0),
(N'Matcha Latte', 49000, 'https://cdn.shopify.com/s/files/1/0025/7808/8054/files/20251020101058-featured_image_3a802667-01cd-4138-840b-f3fb3d40b7a4.webp?v=1760955060&width=1600&height=900', 'dacbiet', 0),
(N'Bánh Croissant', 32000, 'https://delishglobe.com/wp-content/uploads/2024/11/Croissants-article.png', 'banhngot', 0),
(N'Trà sen vàng', 45000, 'https://cf.shopee.vn/file/b5ffd7def812b0cf8d08026e2a07a077', 'tra', 0);
GO

INSERT INTO Inventory (ma, ten, danhMuc, tonKho, donVi, dinhMuc) VALUES
('NL01', N'Hạt Cà phê Arabica', N'Cà phê', 12, N'Kg', 5),
('NL02', N'Sữa đặc Ngôi Sao Phương Nam', N'Sữa - Kem', 20, N'Hộp', 10),
('NL03', N'Trân châu đen Gia Uy', N'Topping', 0.5, N'Kg', 2),
('NL04', N'Sữa tươi tiệt trùng MLEKO', N'Sữa - Kem', 1, N'Lít', 5);
GO

ALTER TABLE Inventory ADD donGia FLOAT DEFAULT 0;
GO

UPDATE Inventory SET ten = N'Hạt cà phê Arabica', donGia = 250000, donVi = N'kg' WHERE ma = 'NL01';
UPDATE Inventory SET ten = N'Sữa đặc Ngôi Sao Phương Nam', donGia = 60000, donVi = N'hộp' WHERE ma = 'NL02';
UPDATE Inventory SET ten = N'Trân châu đen Gia Uy', donGia = 25000, donVi = N'kg' WHERE ma = 'NL03';
UPDATE Inventory SET ten = N'Sữa tươi tiệt trùng MLEKO', donGia = 35000, donVi = N'lít' WHERE ma = 'NL04';
GO

CREATE TABLE Employees (
    maNV VARCHAR(20) PRIMARY KEY,
    tenNV NVARCHAR(255) NOT NULL,
    vaiTro NVARCHAR(100),
    caLam NVARCHAR(50),
    trangThai NVARCHAR(50),
    hinhAnh VARCHAR(500)
);
GO

CREATE TABLE LoyaltyConfig (
    id INT PRIMARY KEY DEFAULT 1,
    diemThuong INT,
    tienToiThieu INT,
    ngayApDung INT -- 0: Chủ nhật, 1: Thứ 2, ..., 4: Thứ 5, 5: Thứ 6, 6: Thứ 7
);
GO

-- Chèn dữ liệu mặc định ban đầu (100 điểm, 100.000đ, Thứ 5)
INSERT INTO LoyaltyConfig (id, diemThuong, tienToiThieu, ngayApDung) 
VALUES (1, 100, 100000, 4);
GO

CREATE TABLE Orders (
    maDon VARCHAR(20) PRIMARY KEY,
    sdtKhach VARCHAR(20), -- Có thể NULL nếu là khách vãng lai
    thoiGian DATETIME,
    Products NVARCHAR(MAX), -- Lưu danh sách món dưới dạng JSON
    tongTien INT,
    phuongThuc NVARCHAR(50)
);
GO

INSERT INTO Employees (maNV, tenNV, vaiTro, caLam, trangThai, hinhAnh) VALUES 
('LC-001', N'Trần Minh Tâm', N'Store Manager', N'Ca Sáng', N'Đang làm', 'https://i.pravatar.cc/150?img=11'),
('LC-002', N'Lê Phương Anh', N'Senior Barista', N'Ca Sáng', N'Đang làm', 'https://i.pravatar.cc/150?img=47'),
('LC-003', N'Nguyễn Hoàng Nam', N'Server', N'Ca Chiều', N'Nghỉ ca', 'https://i.pravatar.cc/150?img=12'),
('LC-004', N'Đỗ Thúy Vi', N'Barista', N'Ca Sáng', N'Đang làm', 'https://i.pravatar.cc/150?img=5'),
('LC-005', N'Phạm Quốc Bảo', N'Server (Part-time)', N'Ca Tối', N'Nghỉ ca', 'https://i.pravatar.cc/150?img=15'),
('LC-006', N'Mai Tuyết Nhi', N'Barista Trainee', N'Ca Chiều', N'Training', 'https://i.pravatar.cc/150?img=9'),
('LC-007', N'Nguyễn Minh Tiến', N'Server', N'Ca Tối', N'Đang làm', 'https://i.pravatar.cc/150?img=33'),
('LC-008', N'Bùi Ngọc Diệp', N'Shift Supervisor', N'Ca Chiều', N'Đang làm', 'https://i.pravatar.cc/150?img=44');
GO

ALTER TABLE Employees ADD ngayNghi DATE;
GO
ALTER TABLE Employees ADD ngaySinh DATE;
GO
-- 1. Trần Minh Tâm (Store Manager)
UPDATE Employees SET ngaySinh = '1997-05-12' WHERE maNV = 'LC-001';

-- 2. Bùi Ngọc Diệp (Shift Supervisor)
UPDATE Employees SET ngaySinh = '1998-12-09' WHERE maNV = 'LC-008';

-- 3. Lê Phương Anh (Senior Barista)
UPDATE Employees SET ngaySinh = '1999-08-23' WHERE maNV = 'LC-002';

-- 4. Đỗ Thúy Vi (Barista)
UPDATE Employees SET ngaySinh = '2001-02-14' WHERE maNV = 'LC-004';

-- 5. Nguyễn Hoàng Nam (Server)
UPDATE Employees SET ngaySinh = '2002-11-05' WHERE maNV = 'LC-003';

-- 6. Nguyễn Minh Tiến (Server)
UPDATE Employees SET ngaySinh = '2003-07-21' WHERE maNV = 'LC-007';

-- 7. Phạm Quốc Bảo (Server Part-time - Sinh viên)
UPDATE Employees SET ngaySinh = '2005-09-30' WHERE maNV = 'LC-005';

-- 8. Mai Tuyết Nhi (Barista Trainee - Gen Z mới đi làm)
UPDATE Employees SET ngaySinh = '2006-04-18' WHERE maNV = 'LC-006';

INSERT INTO Customers (sdt, matKhau, tenKH, hangThe, diemTichLuy, ngayTao) VALUES 
-- 1. Các khách hàng trong bản thiết kế UI của bác (Top Thành viên & Khách mới)
('0912345678', '123456', N'Lê Hoàng Nam', N'Platinum', 15420, '2024-01-15'),
('0988882211', '123456', N'Phạm Mỹ Linh', N'Gold', 4850, '2024-02-20'),
('0943334455', '123456', N'Trần Quốc Bảo', N'Silver', 1200, '2024-04-10'),
('0351112222', '123456', N'Nguyễn Thu Thủy', N'Gold', 7220, '2024-03-05'),
('0901234567', '123456', N'Thanh Ngân', N'Silver', 120, '2026-05-01'),
('0987654321', '123456', N'Anh Đức', N'Silver', 45, '2026-05-04'),
('0935558999', '123456', N'Minh Hòa', N'Silver', 88, '2026-05-05'),

-- 2. Thêm 13 khách hàng ngẫu nhiên khác để lấp đầy danh sách
('0902223333', '123456', N'Vũ Hải Đăng', N'Silver', 500, '2025-11-12'),
('0913334444', '123456', N'Đặng Thái Sơn', N'Gold', 8500, '2024-06-18'),
('0934445555', '123456', N'Bùi Ngọc Diệp', N'Silver', 2340, '2025-08-22'),
('0945556666', '123456', N'Lý Kim Oanh', N'Platinum', 18200, '2023-12-05'),
('0976667777', '123456', N'Hồ Quang Hiếu', N'Silver', 150, '2026-04-30'),
('0987778888', '123456', N'Trịnh Thăng Bình', N'Gold', 4500, '2025-01-14'),
('0328889999', '123456', N'Ngô Thanh Vân', N'Platinum', 12500, '2024-09-09'),
('0339990000', '123456', N'Đinh Ngọc Diệp', N'Silver', 2100, '2025-10-25'),
('0341113333', '123456', N'Phan Mạnh Quỳnh', N'Gold', 9100, '2024-07-30'),
('0352224444', '123456', N'Vương Anh Tú', N'Silver', 800, '2025-05-15'),
('0363335555', '123456', N'Trần Thu Hà', N'Platinum', 25000, '2023-10-10'),
('0374446666', '123456', N'Lâm Vỹ Dạ', N'Silver', 0, '2026-05-06'),
('0385557777', '123456', N'Trường Giang', N'Gold', 6700, '2025-03-28');
GO

-- Thêm cột lưu Nguyên liệu và Lượng sử dụng vào bảng Products
ALTER TABLE Products ADD nguyenLieu NVARCHAR(255);
ALTER TABLE Products ADD luongNguyenLieu FLOAT;

-- Thêm cờ đánh dấu Đơn hàng đã trừ kho chưa (Tránh trừ trùng lặp khi F5)
ALTER TABLE Orders ADD daTruKho BIT DEFAULT 0;
GO

-- Chạy lệnh này cho bảng Products (hoặc SanPham tùy theo tên bảng bác đang dùng để lưu món)
ALTER TABLE Products ADD nguyenLieu2 NVARCHAR(255), luong2 FLOAT, nguyenLieu3 NVARCHAR(255), luong3 FLOAT;
GO

-- Thêm cột nếu chưa có
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('DonHang') AND name = 'phiShip')
    ALTER TABLE Orders ADD phiShip INT DEFAULT 15000;
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('DonHang') AND name = 'loaiDon')
    ALTER TABLE Orders ADD loaiDon NVARCHAR(50);

ALTER TABLE Customers ADD avatar NVARCHAR(MAX);

-- Tạo bảng nếu chưa có, hoặc bác có thể kiểm tra lại tên cột cho khớp
CREATE TABLE SupportRequests (
    Id INT PRIMARY KEY IDENTITY(1,1),
    CustomerPhone VARCHAR(20),
    Content NVARCHAR(MAX),
    CreatedAt DATETIME DEFAULT GETDATE(), -- Tự động lấy thời gian thực
    Status NVARCHAR(50) DEFAULT N'Chưa xử lý' -- Mặc định là Chưa xử lý
);