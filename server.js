const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const config = {
    user: 'sa',
    password: '123456', 
    server: 'localhost', 
    database: 'LowlandsCoffeeDB',
    options: {
        encrypt: false,
        trustServerCertificate: true,
        instanceName: 'SQLEXPRESS' 
    }
};

app.get('/api/sanpham', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request().query("SELECT ten, gia, img, loai, banChay FROM Products");
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});

// Lấy danh sách nguyên liệu
app.get('/api/kho', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request().query('SELECT * FROM Inventory');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Cập nhật tồn kho (Nhập hàng)
app.post('/api/kho/nhap', async (req, res) => {
    try {
        const { ma, soLuong } = req.body;
        let pool = await sql.connect(config);
        await pool.request()
            .input('ma', sql.VarChar, ma)
            .input('soLuong', sql.Float, soLuong)
            .query('UPDATE Inventory SET tonKho = tonKho + @soLuong WHERE ma = @ma');
        
        res.json({ success: true, message: "Cập nhật kho thành công" });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ==========================================
// API SỬA NGUYÊN LIỆU (PUT)
// ==========================================
app.put('/api/kho/:ma', async (req, res) => {
    try {
        const { ten, danhMuc, donVi, dinhMuc, donGia } = req.body;
        let pool = await sql.connect(config);
        await pool.request()
            .input('ma', sql.VarChar, req.params.ma)
            .input('ten', sql.NVarChar, ten)
            .input('danhMuc', sql.NVarChar, danhMuc)
            .input('donVi', sql.NVarChar, donVi)
            .input('dinhMuc', sql.Float, dinhMuc)
            .input('donGia', sql.Float, donGia)
            .query('UPDATE Inventory SET ten=@ten, danhMuc=@danhMuc, donVi=@donVi, dinhMuc=@dinhMuc, donGia=@donGia WHERE ma=@ma');
        
        res.json({ success: true, message: "Đã cập nhật nguyên liệu" });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ==========================================
// API XÓA NGUYÊN LIỆU (DELETE)
// ==========================================
app.delete('/api/kho/:ma', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        await pool.request()
            .input('ma', sql.VarChar, req.params.ma)
            .query('DELETE FROM Inventory WHERE ma=@ma');
            
        res.json({ success: true, message: "Đã xóa nguyên liệu" });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ==========================================
// API QUẢN LÝ NHÂN VIÊN
// ==========================================

// 1. Lấy danh sách nhân viên
app.get('/api/nhanvien', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request().query("SELECT maNV, tenNV, ngaySinh, vaiTro, caLam, trangThai, hinhAnh FROM Employees");
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// 2. Thêm nhân viên mới
app.post('/api/nhanvien', async (req, res) => {
    try {
        // 👉 Đã bổ sung biến ngaySinh
        let { maNV, tenNV, ngaySinh, vaiTro, caLam, trangThai, hinhAnh } = req.body; 
        let pool = await sql.connect(config);
        
        await pool.request()
            .input('maNV', sql.NVarChar, maNV)
            .input('tenNV', sql.NVarChar, tenNV)
            .input('ngaySinh', sql.Date, ngaySinh ? ngaySinh : null) // 👉 Đưa ngày sinh vào SQL
            .input('vaiTro', sql.NVarChar, vaiTro)
            .input('caLam', sql.NVarChar, caLam)
            .input('trangThai', sql.NVarChar, trangThai)
            .input('hinhAnh', sql.NVarChar, hinhAnh)
            .query(`
                INSERT INTO Employees (maNV, tenNV, ngaySinh, vaiTro, caLam, trangThai, hinhAnh) 
                VALUES (@maNV, @tenNV, @ngaySinh, @vaiTro, @caLam, @trangThai, @hinhAnh)
            `);
            
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// 3. Báo nghỉ ca cho nhân viên
app.put('/api/nhanvien/nghi/:ma', async (req, res) => {
    try {
        const { caNghi } = req.body;
        let pool = await sql.connect(config);
        
        // Cập nhật trạng thái thành "Nghỉ ca" và đổi sang đúng ca mà họ xin nghỉ
        // Thay thế đoạn let result = await pool.request()... cũ bằng đoạn này:
    let result = await pool.request()
        .input('maNV', sql.VarChar, req.params.ma)
        .input('caLam', sql.NVarChar, caNghi)
        // CAST(GETDATE() AS DATE) sẽ lấy chính xác ngày hôm nay lưu vào DB
        .query("UPDATE Employees SET trangThai=N'Nghỉ ca', caLam=@caLam, ngayNghi=CAST(GETDATE() AS DATE) WHERE maNV=@maNV");
            
        if (result.rowsAffected[0] > 0) {
            res.json({ success: true });
        } else {
            res.json({ success: false, message: "Không tìm thấy mã NV" });
        }
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// 4. Cập nhật hồ sơ nhân viên
app.put('/api/nhanvien/hoso/:ma', async (req, res) => {
    try {
        const { tenNV, ngaySinh, vaiTro, caLam } = req.body;
        let pool = await sql.connect(config);
        
        // Cập nhật các thông tin cơ bản
        await pool.request()
            .input('maNV', sql.VarChar, req.params.ma)
            .input('tenNV', sql.NVarChar, tenNV)
            .input('ngaySinh', sql.Date, ngaySinh ? ngaySinh : null)
            .input('vaiTro', sql.NVarChar, vaiTro)
            .input('caLam', sql.NVarChar, caLam)
            .query("UPDATE Employees SET tenNV=@tenNV, ngaySinh=@ngaySinh, vaiTro=@vaiTro, caLam=@caLam WHERE maNV=@maNV");
            
        res.json({ success: true, message: "Đã cập nhật hồ sơ!" });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ==========================================
// API QUẢN LÝ KHÁCH HÀNG
// ==========================================

// Đăng ký tài khoản khách hàng mới
app.post('/api/khachhang/dangky', async (req, res) => {
    try {
        const { sdt, matKhau, tenKH } = req.body;
        let pool = await sql.connect(config);
        
        // 1. Kiểm tra xem SĐT đã tồn tại trong Database chưa
        let check = await pool.request()
            .input('sdt', sql.VarChar, sdt)
            .query("SELECT * FROM Customers WHERE sdt = @sdt");
            
        if (check.recordset.length > 0) {
            return res.json({ success: false, message: "Số điện thoại này đã được đăng ký!" });
        }

        // 2. Nếu chưa trùng, tiến hành lưu vào SQL
        await pool.request()
            .input('sdt', sql.VarChar, sdt)
            .input('matKhau', sql.VarChar, matKhau)
            .input('tenKH', sql.NVarChar, tenKH)
            .query("INSERT INTO Customers (sdt, matKhau, tenKH) VALUES (@sdt, @matKhau, @tenKH)");
            
        res.json({ success: true, message: "Đăng ký tài khoản thành công!" });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Lấy danh sách toàn bộ khách hàng
app.get('/api/khachhang', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        // Sắp xếp theo điểm tích lũy giảm dần (Ai VIP lên đầu)
        let result = await pool.request().query("SELECT * FROM Customers ORDER BY diemTichLuy DESC");
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send("Lỗi lấy dữ liệu khách hàng: " + err.message);
    }
});

// Đổi mật khẩu khách hàng
app.put('/api/khachhang/doimatkhau', async (req, res) => {
    try {
        const { sdt, matKhauCu, matKhauMoi } = req.body;
        let pool = await sql.connect(config);
        
        // 1. Kiểm tra SĐT và Mật khẩu cũ có khớp không
        let check = await pool.request()
            .input('sdt', sql.VarChar, sdt)
            .input('matKhau', sql.VarChar, matKhauCu)
            .query("SELECT * FROM Customers WHERE sdt = @sdt AND matKhau = @matKhau");
            
        if (check.recordset.length === 0) {
            return res.json({ success: false, message: "Số điện thoại hoặc mật khẩu cũ không đúng!" });
        }

        // 2. Nếu khớp, tiến hành cập nhật mật khẩu mới
        await pool.request()
            .input('sdt', sql.VarChar, sdt)
            .input('matKhauMoi', sql.VarChar, matKhauMoi)
            .query("UPDATE Customers SET matKhau = @matKhauMoi WHERE sdt = @sdt");
            
        res.json({ success: true, message: "Đổi mật khẩu thành công!" });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ==========================================
// API ĐĂNG NHẬP (Dùng chung cho Admin và Khách)
// ==========================================
app.post('/api/dangnhap', async (req, res) => {
    try {
        // 1. Kiểm tra xem Server có đọc được dữ liệu gửi lên không
        if (!req.body || !req.body.taiKhoan) {
            return res.json({ success: false, message: "Lỗi: Server không đọc được dữ liệu. Bạn có quên thêm 'app.use(express.json())' ở đầu file server.js không?" });
        }

        const { taiKhoan, matKhau } = req.body;

        // 2. Ưu tiên kiểm tra Admin
        if (taiKhoan.toLowerCase() === 'admin' && matKhau === '123456') {
            return res.json({ success: true, role: 'admin', message: 'Đăng nhập Quản lý thành công' });
        }

        // 3. Tìm trong Database Khách hàng
        let pool = await sql.connect(config);
        let result = await pool.request()
            .input('sdt', sql.VarChar, taiKhoan)
            .input('matKhau', sql.VarChar, matKhau)
            .query("SELECT * FROM Customers WHERE sdt = @sdt AND matKhau = @matKhau");

        if (result.recordset.length > 0) {
            let khachHang = result.recordset[0];
            return res.json({ 
                success: true, 
                role: 'customer', 
                data: khachHang, 
                message: 'Đăng nhập Khách hàng thành công' 
            });
        } 
        
        return res.json({ success: false, message: 'Sai số điện thoại hoặc mật khẩu!' });

    } catch (err) {
        // IN LỖI RA TERMINAL VS CODE ĐỂ BẮT BỆNH
        console.error("❌ LỖI API ĐĂNG NHẬP:", err); 
        
        // Trả về JSON để Web hiển thị được lỗi thực sự
        return res.json({ success: false, message: "Lỗi Server: " + err.message });
    }
});
// ==========================================
// API CỘNG ĐIỂM & TỰ ĐỘNG THĂNG HẠNG THẺ
// ==========================================
app.post('/api/khachhang/congdiem', async (req, res) => {
    try {
        const { sdt, diemCong } = req.body;
        
        let pool = await sql.connect(config);
        
        // 1. Kiểm tra xem số điện thoại này có tồn tại không
        let check = await pool.request()
            .input('sdt', sql.VarChar, sdt)
            .query("SELECT * FROM Customers WHERE sdt = @sdt");
            
        if (check.recordset.length === 0) {
            return res.json({ success: false, message: 'Số điện thoại chưa đăng ký thành viên' });
        }

        // 2. Tiến hành cộng dồn điểm
        await pool.request()
            .input('sdt', sql.VarChar, sdt)
            .input('diem', sql.Int, diemCong)
            .query("UPDATE Customers SET diemTichLuy = diemTichLuy + @diem WHERE sdt = @sdt");

        // 3. TỰ ĐỘNG XÉT LẠI HẠNG THẺ DỰA TRÊN TỔNG ĐIỂM MỚI
        // Thuật toán: >= 10.000 điểm -> Platinum | >= 3.000 điểm -> Gold | Còn lại -> Silver
        await pool.request()
            .input('sdt', sql.VarChar, sdt)
            .query(`
                UPDATE Customers 
                SET hangThe = CASE 
                    WHEN diemTichLuy >= 10000 THEN 'Platinum'
                    WHEN diemTichLuy >= 3000 THEN 'Gold'
                    ELSE 'Silver'
                END
                WHERE sdt = @sdt
            `);

        res.json({ success: true, message: 'Cộng điểm và cập nhật hạng thẻ thành công' });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi Server: " + err.message });
    }
});

// ==========================================
// API QUẢN LÝ KHO (RAW MATERIALS)
// ==========================================

// 1. Lấy danh sách nguyên liệu
app.get('/api/kho', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request().query("SELECT * FROM Inventory"); 
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi Server" });
    }
});

// 2. Nhập thêm số lượng vào kho
app.put('/api/nhapkho', async (req, res) => {
    try {
        const { ma, soLuongThem } = req.body;
        let pool = await sql.connect(config);
        
        await pool.request()
            .input('ma', sql.VarChar, ma)
            .input('soLuong', sql.Float, soLuongThem)
            .query("UPDATE Inventory SET tonKho = tonKho + @soLuong WHERE ma = @ma");

        res.json({ success: true, message: 'Nhập kho thành công' });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi Database: " + err.message });
    }
});

// 3. API Sửa nguyên liệu trong bảng Inventory
app.put('/api/kho/sua/:ma', async (req, res) => {
    try {
        const ma = req.params.ma;
        const { ten, danhMuc, tonKho, donGia } = req.body;
        let pool = await sql.connect(config);
        
        await pool.request()
            .input('ma', sql.VarChar, ma)
            .input('ten', sql.NVarChar, ten)
            .input('danhMuc', sql.NVarChar, danhMuc)
            .input('tonKho', sql.Float, tonKho)
            .input('donGia', sql.Float, donGia)
            .query("UPDATE Inventory SET ten = @ten, danhMuc = @danhMuc, tonKho = @tonKho, donGia = @donGia WHERE ma = @ma");

        res.json({ success: true, message: 'Cập nhật thành công' });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi Database: " + err.message });
    }
});

// 4. API Xóa nguyên liệu khỏi bảng Inventory
app.delete('/api/kho/xoa/:ma', async (req, res) => {
    try {
        const ma = req.params.ma;
        let pool = await sql.connect(config);
        
        await pool.request()
            .input('ma', sql.VarChar, ma)
            .query("DELETE FROM Inventory WHERE ma = @ma");

        res.json({ success: true, message: 'Xóa thành công' });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi Database: " + err.message });
    }
});

// 5. API Thêm nguyên liệu mới vào bảng Inventory
app.post('/api/kho/them', async (req, res) => {
    try {
        const { ma, ten, danhMuc, tonKho, donVi, donGia } = req.body;
        let pool = await sql.connect(config);

        // Kiểm tra xem Mã nguyên liệu đã bị trùng chưa
        let check = await pool.request()
            .input('ma', sql.VarChar, ma)
            .query("SELECT * FROM Inventory WHERE ma = @ma");
            
        if (check.recordset.length > 0) {
            return res.json({ success: false, message: 'Mã nguyên liệu này đã tồn tại!' });
        }

        // Thực hiện thêm mới (Mặc định mức cảnh báo dinhMuc là 5)
        await pool.request()
            .input('ma', sql.VarChar, ma)
            .input('ten', sql.NVarChar, ten)
            .input('danhMuc', sql.NVarChar, danhMuc)
            .input('tonKho', sql.Float, tonKho)
            .input('donVi', sql.NVarChar, donVi)
            .input('donGia', sql.Float, donGia)
            .query("INSERT INTO Inventory (ma, ten, danhMuc, tonKho, donVi, donGia, dinhMuc) VALUES (@ma, @ten, @danhMuc, @tonKho, @donVi, @donGia, 5)");

        res.json({ success: true, message: 'Thêm nguyên liệu thành công' });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi Database: " + err.message });
    }
});

// ==========================================
// API CẤU HÌNH LOYALTY
// ==========================================

// 1. Lấy cấu hình Loyalty hiện tại
app.get('/api/loyalty', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request().query("SELECT * FROM LoyaltyConfig WHERE id = 1");
        res.json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

// 2. Cập nhật cấu hình Loyalty
app.put('/api/loyalty', async (req, res) => {
    try {
        const { diemThuong, tienToiThieu, ngayApDung } = req.body;
        let pool = await sql.connect(config);
        await pool.request()
            .input('diem', sql.Int, diemThuong)
            .input('tien', sql.Int, tienToiThieu)
            .input('ngay', sql.Int, ngayApDung)
            .query("UPDATE LoyaltyConfig SET diemThuong = @diem, tienToiThieu = @tien, ngayApDung = @ngay WHERE id = 1");
        res.json({ success: true, message: 'Cập nhật Loyalty thành công' });
    } catch (err) {
        res.status(500).json({ success: false, message: "Lỗi Database: " + err.message });
    }
});

// ==========================================
// API QUẢN LÝ ĐƠN HÀNG
// ==========================================

// 1. Lấy danh sách đơn hàng (Kèm tên và hạng khách hàng nếu có)
app.get('/api/donhang', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request().query(`
            SELECT o.*, c.tenKH, c.hangThe 
            FROM Orders o 
            LEFT JOIN Customers c ON o.sdtKhach = c.sdt 
            ORDER BY o.thoiGian DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

// 2. Lưu đơn hàng mới
app.post('/api/donhang', async (req, res) => {
    try {
        // 👉 1. Bổ sung phiShip và loaiDon vào dòng nhận dữ liệu
        const { maDon, sdtKhach, thoiGian, sanPham, tongTien, phuongThuc, phiShip, loaiDon } = req.body;
        
        let pool = await sql.connect(config);
        
        await pool.request()
            .input('maDon', sql.VarChar, maDon)
            .input('sdtKhach', sql.VarChar, sdtKhach)
            .input('thoiGian', sql.DateTime, thoiGian)
            .input('sanPham', sql.NVarChar, typeof sanPham === 'string' ? sanPham : JSON.stringify(sanPham))
            .input('tongTien', sql.Int, tongTien)
            .input('phuongThuc', sql.NVarChar, phuongThuc)
            // 👉 2. Bổ sung 2 dòng input này để truyền vào SQL
            .input('phiShip', sql.Int, phiShip !== undefined ? phiShip : 15000)
            .input('loaiDon', sql.VarChar, loaiDon ? loaiDon : 'APP')
            // 👉 3. Bổ sung 2 cột phiShip và loaiDon vào câu lệnh INSERT INTO
            .query(`INSERT INTO Orders (maDon, sdtKhach, thoiGian, sanPham, tongTien, phuongThuc, phiShip, loaiDon) 
                    VALUES (@maDon, @sdtKhach, @thoiGian, @sanPham, @tongTien, @phuongThuc, @phiShip, @loaiDon)`);
                    
        res.json({ success: true });
    } catch (err) {
        console.error("Lỗi SQL:", err);
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==========================================
// API CẬP NHẬT MÓN BÁN CHẠY
// ==========================================
app.put('/api/sanpham/banchay', async (req, res) => {
    try {
        const { ten, banChay } = req.body;
        let pool = await sql.connect(config);
        
        await pool.request()
            .input('ten', sql.NVarChar, ten)
            .input('banChay', sql.Bit, banChay ? 1 : 0)
            .query("UPDATE Products SET banChay = @banChay WHERE ten = @ten");
            
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==========================================
// 1. API THÊM MÓN MỚI (LƯU VÀO DB LẬP TỨC)
// ==========================================
app.post('/api/sanpham', async (req, res) => {
    try {
        // Nhận đủ 6 tham số nguyên liệu
        const { ten, gia, img, loai, nguyenLieu, luongNguyenLieu, nguyenLieu2, luong2, nguyenLieu3, luong3 } = req.body;
        let pool = await sql.connect(config);
        
        await pool.request()
            .input('ten', sql.NVarChar, ten)
            .input('gia', sql.Int, gia)
            .input('img', sql.NVarChar, img)
            .input('loai', sql.NVarChar, loai)
            .input('nguyenLieu', sql.NVarChar, nguyenLieu ? nguyenLieu : null)
            .input('luong', sql.Float, luongNguyenLieu)
            .input('nl2', sql.NVarChar, nguyenLieu2 ? nguyenLieu2 : null)
            .input('l2', sql.Float, luong2)
            .input('nl3', sql.NVarChar, nguyenLieu3 ? nguyenLieu3 : null)
            .input('l3', sql.Float, luong3)
            .query(`INSERT INTO Products (ten, gia, img, loai, banChay, nguyenLieu, luongNguyenLieu, nguyenLieu2, luong2, nguyenLieu3, luong3) 
                    VALUES (@ten, @gia, @img, @loai, 0, @nguyenLieu, @luong, @nl2, @l2, @nl3, @l3)`);
                    
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==========================================
// 2. API TRỪ KHO TỰ ĐỘNG KHI HOÀN THÀNH ĐƠN
// ==========================================
app.put('/api/donhang/hoanthanh/:maDon', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let maDon = req.params.maDon;

        // Kiểm tra xem đơn này đã trừ kho chưa
        let donRes = await pool.request().input('maDon', sql.NVarChar, maDon).query("SELECT sanPham, daTruKho FROM Orders WHERE maDon = @maDon");
        if(donRes.recordset.length === 0 || donRes.recordset[0].daTruKho) {
            return res.json({ success: true }); 
        }

        let danhSachMon = JSON.parse(donRes.recordset[0].sanPham);

        // Lặp qua từng ly nước để trừ kho
        for(let mon of danhSachMon) {
            // SELECT lấy luôn nguyên liệu 2 và 3
            let spRes = await pool.request()
                .input('ten', sql.NVarChar, mon.ten)
                .query("SELECT nguyenLieu, luongNguyenLieu, nguyenLieu2, luong2, nguyenLieu3, luong3 FROM Products WHERE ten = @ten");
                
            if(spRes.recordset.length > 0) {
                let sp = spRes.recordset[0];
                
                // Tạo một mảng gồm 3 công thức để duyệt cho lẹ
                let congThuc = [
                    { nl: sp.nguyenLieu, luong: sp.luongNguyenLieu },
                    { nl: sp.nguyenLieu2, luong: sp.luong2 },
                    { nl: sp.nguyenLieu3, luong: sp.luong3 }
                ];

                // Lặp qua 3 nguyên liệu, cái nào có tên thì đem đi trừ
                for(let ct of congThuc) {
                    if(ct.nl && ct.luong > 0) {
                        let luongCanTru = ct.luong * mon.sl;
                        
                        // Thuật toán sữa Ngôi sao Phương Nam của bác giữ nguyên
                        if(ct.nl.toLowerCase().includes('ngôi sao phương nam')) {
                            luongCanTru = (1.0 / 55.0) * mon.sl; 
                        }

                        await pool.request()
                            .input('tenNL', sql.NVarChar, ct.nl)
                            .input('luongTru', sql.Float, luongCanTru)
                            .query("UPDATE Kho SET soLuong = soLuong - @luongTru WHERE ten = @tenNL");
                    }
                }
            }
        }

        // Đánh dấu là đã trừ xong
        await pool.request().input('maDon', sql.NVarChar, maDon).query("UPDATE Orders SET daTruKho = 1 WHERE maDon = @maDon");
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==========================================
// API CẬP NHẬT THÔNG TIN MÓN ĂN
// ==========================================
app.put('/api/sanpham/edit', async (req, res) => {
    try {
        const { tenCu, tenMoi, giaMoi, imgMoi } = req.body;
        let pool = await sql.connect(config);
        
        // Tìm món bằng tên cũ và Update các thông tin mới
        await pool.request()
            .input('tenCu', sql.NVarChar, tenCu)
            .input('tenMoi', sql.NVarChar, tenMoi)
            .input('giaMoi', sql.Int, giaMoi)
            .input('imgMoi', sql.NVarChar, imgMoi)
            .query("UPDATE Products SET ten = @tenMoi, gia = @giaMoi, img = @imgMoi WHERE ten = @tenCu");
            
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==========================================
// API XÓA MÓN ĂN KHỎI MENU
// ==========================================
app.delete('/api/sanpham/:ten', async (req, res) => {
    try {
        const tenMon = req.params.ten;
        let pool = await sql.connect(config);
        
        await pool.request()
            .input('ten', sql.NVarChar, tenMon)
            .query("DELETE FROM Products WHERE ten = @ten");
            
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==========================================
// API XÓA NHÂN VIÊN VĨNH VIỄN
// ==========================================
app.delete('/api/nhanvien/:maNV', async (req, res) => {
    try {
        const maNV = req.params.maNV;
        let pool = await sql.connect(config);
        
        // Thực hiện lệnh xóa trong Database dựa trên mã nhân viên
        await pool.request()
            .input('maNV', sql.NVarChar, maNV)
            .query("DELETE FROM Employees WHERE maNV = @maNV");
            
        res.json({ success: true, message: "Đã xóa nhân viên thành công" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// =========================================================
// API CẬP NHẬT HỒ SƠ KHÁCH HÀNG (BỎ EMAIL)
// =========================================================
app.put('/api/khachhang/capnhat-hoso', async (req, res) => {
    try {
        // Chỉ nhận SĐT, Tên KH và Avatar
        const { sdt, tenKH, avatar } = req.body;

        if (!sdt) {
            return res.status(400).json({ success: false, message: 'Không tìm thấy số điện thoại!' });
        }

        let pool = await sql.connect(config);

        // Chạy lệnh UPDATE chỉ cập nhật Tên và Avatar vào bảng customers
        await pool.request()
            .input('sdt', sql.VarChar, sdt)
            .input('tenKH', sql.NVarChar, tenKH)
            .input('avatar', sql.NVarChar, avatar ? avatar : '')
            .query(`
                UPDATE customers 
                SET tenKH = @tenKH, 
                    avatar = @avatar 
                WHERE sdt = @sdt
            `);

        res.json({ success: true });
        
    } catch (err) {
        console.error("Lỗi cập nhật hồ sơ khách hàng:", err);
        res.status(500).json({ success: false, message: err.message });
    }
});

// =========================================================
// API ĐỔI ĐIỂM NHẬN TIỀN
// =========================================================
app.post('/api/khachhang/doi-diem', async (req, res) => {
    try {
        const { sdt, diemTru } = req.body;
        if (!sdt || !diemTru) return res.status(400).json({ success: false, message: 'Dữ liệu không hợp lệ' });

        let pool = await sql.connect(config);
        
        // 1. Kiểm tra điểm hiện tại
        // 1. Kiểm tra điểm hiện tại
        let result = await pool.request()
            .input('sdt', sql.VarChar, sdt)
            .query('SELECT diemTichLuy FROM customers WHERE sdt = @sdt'); // 👉 Sửa thành diemTichLuy
            
        if (result.recordset.length === 0) return res.json({ success: false, message: 'Không tìm thấy khách hàng' });
        
        let diemHienTai = result.recordset[0].diemTichLuy || 0; // 👉 Sửa thành diemTichLuy
        if (diemTru > diemHienTai) return res.json({ success: false, message: 'Số dư điểm không đủ' });

        // 2. Trừ điểm
        await pool.request()
            .input('sdt', sql.VarChar, sdt)
            .input('diemTru', sql.Int, diemTru)
            .query('UPDATE customers SET diemTichLuy = diemTichLuy - @diemTru WHERE sdt = @sdt'); // 👉 Sửa thành diemTichLuy

        res.json({ success: true });
    } catch (err) {
        console.error("Lỗi đổi điểm:", err);
        res.status(500).json({ success: false, message: err.message });
    }
});

// =========================================================
// API LẤY THÔNG TIN 1 KHÁCH HÀNG (DÙNG CHO TAB TÔI)
// =========================================================
app.get('/api/khachhang/:sdt', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request()
            .input('sdt', sql.VarChar, req.params.sdt)
            .query('SELECT * FROM customers WHERE sdt = @sdt');
            
        if (result.recordset.length > 0) {
            res.json({ success: true, data: result.recordset[0] });
        } else {
            res.json({ success: false, message: 'Không tìm thấy khách hàng' });
        }
    } catch (err) {
        console.error("Lỗi lấy thông tin khách:", err);
        res.status(500).json({ success: false, message: err.message });
    }
});
// ==========================================
// API HỖ TRỢ KHÁCH HÀNG
// ==========================================

// 1. Khách gửi yêu cầu (Gửi SĐT và Nội dung, DB tự tạo Thời gian thực & Trạng thái)
app.post('/api/support/send', async (req, res) => {
    try {
        const { phone, content } = req.body;
        let pool = await sql.connect(config);
        await pool.request()
            .input('phone', sql.VarChar, phone)
            .input('content', sql.NVarChar, content)
            .query("INSERT INTO SupportRequests (CustomerPhone, Content) VALUES (@phone, @content)");
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 2. Admin lấy danh sách (Sắp xếp theo thời gian mới nhất)
app.get('/api/support/list', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request().query('SELECT * FROM SupportRequests ORDER BY CreatedAt DESC');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 3. Admin cập nhật trạng thái (Chưa xử lý / Đã xử lý)
app.patch('/api/support/update-status', async (req, res) => {
    try {
        const { id, status } = req.body;
        let pool = await sql.connect(config);
        await pool.request()
            .input('id', sql.Int, id)
            .input('status', sql.NVarChar, status)
            .query('UPDATE SupportRequests SET Status = @status WHERE Id = @id');
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});