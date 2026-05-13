// HÀM BÁO LỖI CHUNG (VŨ KHÍ THAY THẾ ALERT)
function hienThiThongBao(noiDung) {
    document.getElementById('text-thong-bao-chung').innerText = noiDung;
    document.getElementById('modal-thong-bao-chung').classList.remove('hidden');
}

function dongModalThongBaoChung() {
    document.getElementById('modal-thong-bao-chung').classList.add('hidden');
}

// --- KHAI BÁO BIẾN TOÀN CỤC ---
let dsMon = [];
let dsKho = [];
let gio = [];
let currentLoai = 'tatca';
let dsNhanVien = [];
let khachHangDangNhap = null;

// =========================================================
// 1. CHỨC NĂNG ĐĂNG NHẬP / ĐĂNG XUẤT
// =========================================================

async function xuLyDangNhap() {
    let user = document.getElementById('username').value.trim();
    let pass = document.getElementById('password').value;

    if (!user || !pass) {
        hienThiThongBao("Vui lòng nhập đầy đủ tài khoản và mật khẩu!");
        return;
    }

    try {
        // Gửi thông tin lên Server nhờ kiểm tra
        let res = await fetch('http://localhost:3000/api/dangnhap', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ taiKhoan: user, matKhau: pass })
        });
        
        let data = await res.json();

        // Nếu Server báo đúng tài khoản
        if (data.success) {
            // 1. Tắt màn hình login, hiện màn hình App
            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('login-screen').classList.remove('flex');
            document.getElementById('main-app').classList.remove('hidden');
            document.getElementById('main-app').classList.add('flex');

            // 2. Xử lý quyền hạn (Phân quyền)
            if (data.role === 'admin') {
                khachHangDangNhap = null; // Đánh dấu là Admin đang dùng
                
                // 👉 BẬT GIAO DIỆN ADMIN (Hiện chuông, hiện tên Admin, hiện nút Bán chạy)
                capNhatGiaoDienNguoiDung({ role: 'admin' });
                
                // Mở lại ô nhập SĐT cho thu ngân thao tác
                let boxNhapSdt = document.getElementById('pos-sdt-khach');
                if(boxNhapSdt) boxNhapSdt.parentElement.parentElement.style.display = 'block';

                // Hiện lại tất cả menu quản lý (phòng khi trước đó khách hàng đăng nhập bị ẩn đi)
                document.getElementById('nav-kho').style.display = 'flex';
                document.getElementById('nav-nv').style.display = 'flex';
                document.getElementById('nav-kh').style.display = 'flex';
                if (document.getElementById('nav-dh')) document.getElementById('nav-dh').style.display = 'flex';
                
                layDuLieuTuDatabase();
                hienThiKho();
                layDuLieuKhachHang();
                layDuLieuDonHang();
            } 
            else if (data.role === 'customer') {
                let kh = data.data; // Lấy dữ liệu khách hàng từ server
                khachHangDangNhap = kh; // LƯU VÀO BỘ NHỚ TẠM

                // 👉 CẬP NHẬT GIAO DIỆN KHÁCH HÀNG (Đổi tên, hiện SĐT, ẩn chuông, ẩn nút Bán chạy)
                kh.role = 'customer'; // Gắn thêm mác 'customer' để hàm nhận diện
                capNhatGiaoDienNguoiDung(kh);

                // Ẩn cái ô nhập SĐT đi vì hệ thống đã tự biết SĐT của khách rồi
                let boxNhapSdt = document.getElementById('pos-sdt-khach');
                if(boxNhapSdt) boxNhapSdt.parentElement.parentElement.style.display = 'none';

                document.getElementById('tb-chao-kh-chitiet').innerHTML = `Xin chào khách hàng thân thiết:<br/><span class="font-black text-xl text-[#a73200] mt-1 mb-2 inline-block">${data.data.tenKH}</span><br/>Hạng thẻ: <span class="font-bold">${data.data.hangThe}</span> | Điểm tích lũy: <span class="font-bold text-green-600">${data.data.diemTichLuy}</span>`;
                document.getElementById('modal-chao-khach-hang').classList.remove('hidden');
                
                // Vì là khách hàng nên ta ẨN các chức năng quản lý nội bộ đi (Chỉ cho xem Menu mua hàng)
                document.getElementById('nav-kho').style.display = 'none';
                document.getElementById('nav-nv').style.display = 'none';
                document.getElementById('nav-kh').style.display = 'none';
                if (document.getElementById('nav-dh')) document.getElementById('nav-dh').style.display = 'none';
                
                // Mặc định ép khách hàng nhảy vào xem tab Đặt món (POS)
                tab('pos');
                layDuLieuTuDatabase(); 
            }
        } else {
            // Nếu Server báo sai mật khẩu / SĐT
            document.getElementById('modal-loi-dang-nhap').classList.remove('hidden');
        }
    } catch (error) {
        hienThiThongBao("Lỗi không kết nối được tới Server!");
    }
}

// =========================================================
// CHỨC NĂNG ĐĂNG XUẤT (CÓ GIAO DIỆN XÁC NHẬN)
// =========================================================

// 1. Khi bấm nút Đăng xuất trên menu -> Mở bảng hỏi
function xuLyDangXuat() {
    document.getElementById('modal-xac-nhan-dang-xuat').classList.remove('hidden');
}

// 2. Nút Hủy -> Đóng bảng
function dongModalDangXuat() {
    document.getElementById('modal-xac-nhan-dang-xuat').classList.add('hidden');
}

// 3. Nếu đồng ý Đăng xuất -> Xử lý out ra ngoài
function tienHanhDangXuat() {
    // Ẩn modal đi
    dongModalDangXuat();
    
    // Xóa bộ nhớ tạm
    khachHangDangNhap = null;
    
    // Tắt app chính
    document.getElementById('main-app').classList.add('hidden');
    document.getElementById('main-app').classList.remove('flex');
    
    // Hiện lại màn hình login
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('login-screen').classList.add('flex');
    
    // Xóa pass để bảo mật
    document.getElementById('password').value = '';
}

// =========================================================
// CHỨC NĂNG ĐĂNG KÝ TÀI KHOẢN KHÁCH HÀNG
// =========================================================

// Hiệu ứng lật giữa 2 form
function chuyenSangDangKy() {
    document.getElementById('box-dang-nhap').classList.add('hidden');
    document.getElementById('box-doi-mat-khau').classList.add('hidden');
    document.getElementById('box-dang-ky').classList.remove('hidden');
}

function chuyenSangDangNhap() {
    document.getElementById('box-dang-ky').classList.add('hidden');
    document.getElementById('box-doi-mat-khau').classList.add('hidden');
    document.getElementById('box-dang-nhap').classList.remove('hidden');
}

// Xử lý gửi dữ liệu đăng ký lên Server
async function xuLyDangKyThanhVien() {
    let ten = document.getElementById('reg-ten').value.trim();
    let sdt = document.getElementById('reg-sdt').value.trim();
    let pass = document.getElementById('reg-pass').value;

    if (!ten || !sdt || !pass) {
        hienThiThongBao("Vui lòng điền đầy đủ thông tin!");
        return;
    }

    try {
        let res = await fetch('http://localhost:3000/api/khachhang/dangky', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tenKH: ten, sdt: sdt, matKhau: pass })
        });

        let data = await res.json();

        if (data.success) {
            document.getElementById('modal-thong-bao-dang-ky').classList.remove('hidden');
            
            // Reset form cho sạch sẽ
            document.getElementById('reg-ten').value = '';
            document.getElementById('reg-sdt').value = '';
            document.getElementById('reg-pass').value = '';
            
            // Tự động lật về trang Đăng nhập
            chuyenSangDangNhap();
        } else {
            // Trường hợp SĐT đã bị trùng
            document.getElementById('tb-loi-dang-ky-chitiet').innerText = data.message;
            document.getElementById('modal-loi-dang-ky').classList.remove('hidden');
        }
    } catch (error) {
        hienThiThongBao("Lỗi kết nối đến Server!");
    }
}

// =========================================================
// 2. CHỨC NĂNG CHUYỂN TAB MENU
// =========================================================

function tab(id) {
    // 1. Ẩn tất cả các màn hình
    document.getElementById('pos').classList.add('hidden');
    document.getElementById('pos-sidebar').classList.add('hidden');
    document.getElementById('kho').classList.add('hidden');
    document.getElementById('nv').classList.add('hidden');
    document.getElementById('kh').classList.add('hidden');
    if (document.getElementById('dh')) document.getElementById('dh').classList.add('hidden'); 
    if (document.getElementById('donhang-kh')) document.getElementById('donhang-kh').classList.add('hidden'); 
    
    // 👉 Bổ sung dòng này để ẩn tab "Tôi" khi chuyển sang tab khác
    if (document.getElementById('profile-kh')) document.getElementById('profile-kh').classList.add('hidden'); 
    
    // 2. Hiện màn hình được chọn
    let tabDuocChon = document.getElementById(id);
    if(tabDuocChon) {
        tabDuocChon.classList.remove('hidden');
        tabDuocChon.classList.add('flex');
    }
    
    if (id === 'pos') {
        document.getElementById('pos-sidebar').classList.remove('hidden');
        document.getElementById('pos-sidebar').classList.add('flex');
    }

    // 3. ĐỔI MÀU NÚT MENU (FIX LỖI KẸT KHUNG CAM Ở ĐÂY)
    let navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        // Gỡ bỏ màu cam nổi bật lúc đang được chọn
        item.classList.remove('bg-[#a73200]', 'text-white', 'shadow-lg', 'shadow-orange-900/30');
        // Trả về màu Be nhạt (Latte) lúc bình thường
        item.classList.add('text-[#D4C3B3]', 'hover:text-white', 'hover:bg-white/5');
    });
    
    let activeNav = document.getElementById('nav-' + id);
    if (activeNav) {
        // Gỡ bỏ màu bình thường
        activeNav.classList.remove('text-[#D4C3B3]', 'hover:text-white', 'hover:bg-white/5');
        // Áp dụng màu cam đất rực rỡ khi được bấm vào
        activeNav.classList.add('bg-[#a73200]', 'text-white', 'shadow-lg', 'shadow-orange-900/30');
    }
    
    // 4. Load dữ liệu
    if (id === 'kho') hienThiKho();
    if (id === 'dh') {
        let theNgayDonHang = document.getElementById('hien-thi-ngay-don-hang');
        if(theNgayDonHang) {
            let nay = new Date();
            let opts = { day: '2-digit', month: 'short', year: 'numeric' };
            theNgayDonHang.innerText = nay.toLocaleDateString('vi-VN', opts).replace('thg', 'Th');
        }
    }

    if (id === 'donhang-kh') {
        capNhatTrackingKhachHang(); // Gọi hàm vẽ giao diện ngay lập tức khi click
    }

    if (id === 'profile-kh') {
        hienThiHoSoKhachHang();
    }
}

// =========================================================
// 3. FETCH DỮ LIỆU TỪ DATABASE (NODE.JS)
// =========================================================

async function layDuLieuTuDatabase() {
    try {
        let response = await fetch('http://localhost:3000/api/sanpham');
        let data = await response.json();
        
        dsMon = data;      
        hienThiMon();      
    } catch (error) {
        console.error("Lỗi kết nối Backend:", error);
    }
}

// =========================================================
// 4. CHỨC NĂNG POS (HIỂN THỊ, LỌC, TÌM KIẾM MÓN)
// =========================================================

// TRONG HÀM hienThiMon()
function hienThiMon() {
    let container = document.getElementById('danh-sach-mon');
    if (!container) return;
    container.innerHTML = '';
    
    let tuKhoa = '';
    let searchInput = document.getElementById('search-mon');
    if(searchInput) tuKhoa = searchInput.value.toLowerCase().trim();
    
    let monHienThi = dsMon;

    // 1. XỬ LÝ LỌC THEO PHÂN LOẠI (KẾT NỐI DATABASE)
    if (currentLoai === 'banchay') {
        // Lọc món bán chạy (banChay = 1 hoặc true)
        monHienThi = dsMon.filter(m => m.banChay === true || m.banChay === 1);
    } 
    else if (currentLoai !== 'tatca') {
        // Lọc theo tên phân loại (Cà phê, Trà...)
        // Dùng toLowerCase() và trim() để so sánh chuẩn xác 100% bất kể kiểu gõ trong SQL
        monHienThi = dsMon.filter(m => {
            let loaiTrongDB = (m.loai || "").toString().toLowerCase().trim();
            let loaiDangChon = currentLoai.toLowerCase().trim();
            return loaiTrongDB === loaiDangChon;
        });
    }

    // 2. XỬ LÝ LỌC THEO Ô TÌM KIẾM
    if (tuKhoa !== '') {
        monHienThi = monHienThi.filter(m => m.ten.toLowerCase().includes(tuKhoa));
    }

    // 3. HIỂN THỊ THÔNG BÁO NẾU KHÔNG CÓ MÓN
    if (monHienThi.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-20 text-gray-400">
                <span class="material-symbols-outlined text-5xl mb-2">inventory_2</span>
                <p class="font-bold">Hiện chưa có món nào trong mục ${currentLoai}</p>
            </div>`;
        return;
    }

    // 4. VẼ THẺ MÓN RA GIAO DIỆN
    // (Bên trong hàm hienThiMon, tìm đoạn này dán đè lên) ...

    // 1. Kiểm tra xem ai đang dùng
    let isAdmin = (khachHangDangNhap === null);

    // 2. VẼ THẺ MÓN RA GIAO DIỆN
    monHienThi.forEach(m => {
        let isBestSeller = (m.banChay === true || m.banChay === 1);
        let badge = isBestSeller ? `<span class="bg-gray-100 text-gray-500 text-[10px] px-3 py-1 rounded-full font-medium tracking-wide">Bán chạy</span>` : '';
        
        // ĐÃ SỬA: Xóa bỏ 'absolute bottom-2 right-2' để nút không bị ghim chết ở góc nữa
        let nutSua = isAdmin ? `
            <button onclick="event.stopPropagation(); moModalSuaMon('${m.ten}', ${m.gia}, '${m.img}')" 
                    class="bg-gray-100/80 backdrop-blur-sm text-gray-600 w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#a73200] hover:text-white transition-all shadow-sm z-10">
                <span class="material-symbols-outlined text-[16px]">edit</span>
            </button>
        ` : '';

        // ĐÃ SỬA: Gom nhóm Giá tiền, Nút sửa và Badge vào một bố cục Flexbox tự động đẩy nhau
        container.innerHTML += `
            <div onclick="them('${m.ten}', ${m.gia}, '${m.img}')" class="group bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer border border-transparent hover:border-orange-100 flex flex-col justify-between h-full">
                
                <div>
                    <div class="relative aspect-square rounded-full overflow-hidden mb-6 bg-gray-100">
                        <img src="${m.img}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
                    </div>
                    <h3 class="font-bold text-base text-gray-800 pr-2">${m.ten}</h3>
                </div>
                
                <div class="flex items-end justify-between mt-4">
                    <span class="text-[#a73200] font-black text-lg">${m.gia.toLocaleString()}đ</span>
                    
                    <div class="flex flex-col items-end gap-2">
                        ${nutSua}
                        ${badge}
                    </div>
                </div>
                
            </div>
        `;
    });
}

function locMon(loai, btn) {
    currentLoai = loai;
    
    let buttons = document.querySelectorAll('.btn-category');
    
    // 1. Đưa TẤT CẢ các nút về trạng thái CHƯA BẤM
    buttons.forEach(b => {
        // Gỡ bỏ toàn bộ các màu đang Active (của cả nút thường lẫn nút Bán chạy)
        b.classList.remove('bg-[#a73200]', 'text-white', 'bg-orange-200', 'text-black');
        
        // Trả về màu mặc định tùy theo loại nút
        if (b.innerText.includes('Bán chạy')) {
            b.classList.add('bg-orange-50', 'text-[#a73200]');
        } else {
            b.classList.add('bg-white', 'text-gray-700', 'hover:bg-gray-50');
        }
    });
    
    // 2. Thêm màu ACTIVE cho nút vừa được bấm
    if (loai === 'banchay') {
        // Riêng nút Bán chạy: Đổi nền cam đậm hơn 1 tí và CHỮ MÀU ĐEN theo ý bác
        btn.classList.remove('bg-orange-50', 'text-[#a73200]');
        btn.classList.add('bg-orange-200', 'text-black');
    } else {
        // Các nút phân loại thường: Nền đỏ cam, chữ trắng
        btn.classList.remove('bg-white', 'text-gray-700', 'hover:bg-gray-50');
        btn.classList.add('bg-[#a73200]', 'text-white');
    }

    // 3. Gọi hàm load danh sách món
    hienThiMon();
}

function timKiemMon() {
    hienThiMon();
}

// =========================================================
// 5. GIỎ HÀNG & THANH TOÁN
// =========================================================

function ve() {
    let ds = document.getElementById('ds-chon');
    ds.innerHTML = '';
    let t = 0;

    gio.forEach((m, i) => {
        let tien = m.gia * m.sl;
        t += tien;

        // CHÚ Ý: Phần hình ảnh đã được đổi từ chữ cái đầu thành thẻ <img>
        ds.innerHTML += `
            <div class="bg-white rounded-xl p-4 flex gap-4 border border-gray-100">
                <div class="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center text-[#a73200] font-bold text-xl">
                    <img src="${m.img}" class="w-full h-full object-cover" alt="${m.ten}">
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-start">
                        <h4 class="font-bold text-sm text-gray-800 truncate">${m.ten}</h4>
                        <span class="font-bold text-sm text-gray-800">${m.gia.toLocaleString()}đ</span>
                    </div>
                    <div class="flex items-center justify-between mt-3">
                        <div class="flex items-center gap-3">
                            <button onclick="giam(${i})" class="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 text-gray-600">
                                <span class="material-symbols-outlined text-sm">remove</span>
                            </button>
                            <span class="font-bold text-sm">${m.sl}</span>
                            <button onclick="tang(${i})" class="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 text-gray-600">
                                <span class="material-symbols-outlined text-sm">add</span>
                            </button>
                        </div>
                        <button onclick="xoa(${i})" class="text-red-500 hover:text-red-700">
                            <span class="material-symbols-outlined text-xl">delete</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    // --- ĐOẠN CODE TÍNH TOÁN CHI TIẾT TẠI HÀM ve() ---
    
    // 1. Tính toán các con số
    let tienGiam = t * (phanTramGiamGiaPOS / 100);
    let tongTienCuoiCung = t - tienGiam;

    // 2. Gắn kết với giao diện (Các ID mới vừa tạo bên HTML)
    let elTamTinh = document.getElementById('pos-tam-tinh');
    let elDongGiamGia = document.getElementById('pos-dong-giam-gia');
    let elPhanTramGiam = document.getElementById('pos-phan-tram-giam');
    let elTienGiam = document.getElementById('pos-tien-giam');
    let elTong = document.getElementById('tong');

    // Cập nhật Tạm tính và Tổng cộng
    if (elTamTinh) elTamTinh.innerText = t.toLocaleString() + 'đ';
    if (elTong) elTong.innerText = tongTienCuoiCung.toLocaleString() + 'đ';

    // 3. Xử lý Ẩn/Hiện dòng Khuyến mãi
    if (phanTramGiamGiaPOS > 0 && elDongGiamGia) {
        elDongGiamGia.classList.remove('hidden');
        elDongGiamGia.classList.add('flex');
        if (elPhanTramGiam) elPhanTramGiam.innerText = phanTramGiamGiaPOS;
        if (elTienGiam) elTienGiam.innerText = '-' + tienGiam.toLocaleString() + 'đ';
    } else if (elDongGiamGia) {
        elDongGiamGia.classList.add('hidden');
        elDongGiamGia.classList.remove('flex');
    }
    document.getElementById('tong').innerText = tongTienCuoiCung.toLocaleString() + 'đ';
}

// CHÚ Ý: Hàm them() đã nhận thêm tham số img và lưu vào mảng gio
function them(ten, gia, img) {
    let vt = gio.findIndex(m => m.ten === ten && m.gia === gia);
    if (vt !== -1) {
        gio[vt].sl++;
    } else {
        gio.push({ ten: ten, gia: gia, img: img, sl: 1 });
    }
    ve();
}

function tang(i) { if (gio[i]) { gio[i].sl++; ve(); } }
function giam(i) { 
    if (gio[i]) { 
        if (gio[i].sl > 1) { 
            gio[i].sl--; // Nếu > 1 thì giảm số lượng bình thường
        } else { 
            gio.splice(i, 1); // Nếu đang là 1 mà bấm trừ thì xóa luôn món đó khỏi mảng
        } 
        ve(); // Vẽ lại giỏ hàng ra màn hình
    } 
}
function xoa(i) { if (gio[i]) { gio.splice(i, 1); ve(); } }

// Khai báo biến lưu trữ thông báo ở ngoài cùng
let thongBaoHoaDon = [];
let soThongBaoChuaDoc = 0;

async function tt() {
    if (gio.length === 0) return;
    
    // Tính tiền
    let t = gio.reduce((s, m) => s + (m.gia * m.sl), 0);
    let tienGiam = t * (phanTramGiamGiaPOS / 100);
    let tongTienCuoiCung = t - tienGiam;
    
    // --- XỬ LÝ TÍNH TOÁN ĐIỂM THƯỞNG ---
    let sdtKhach = '';
    if (khachHangDangNhap !== null) { sdtKhach = khachHangDangNhap.sdt; } 
    else {
        let inputSdt = document.getElementById('pos-sdt-khach');
        if(inputSdt) sdtKhach = inputSdt.value.trim();
    }
    
    // Mặc định 10 điểm
    let diemThuong = 10; 
    if (phanTramGiamGiaPOS > 0) diemThuong += currentPromo.diemCong;

    // --- CỘNG ĐIỂM LOYALTY NẾU THỎA MÃN ---
    let thuLoyalty = false;
    let jsDay = new Date().getDay(); 
    let thuHienTai = jsDay === 0 ? 8 : jsDay + 1; 
    let isLoyaltyDay = (configLoyalty.ngayApDung == jsDay) || (configLoyalty.ngayApDung == thuHienTai);
    let isPlatinum = khachHangDangNhap && khachHangDangNhap.hangThe && khachHangDangNhap.hangThe.toLowerCase() === 'platinum';

    if (isPlatinum && isLoyaltyDay && tongTienCuoiCung >= configLoyalty.tienToiThieu) {
        diemThuong += configLoyalty.diemThuong; // Cộng thêm điểm thưởng từ Cấu hình
        thuLoyalty = true;
    }

    let loiChuc = 'Thanh toán thành công: ' + tongTienCuoiCung.toLocaleString() + 'đ';

    // --- LƯU HÓA ĐƠN VÀO DATABASE (NEW) ---
    let maDonMoi = '#LW-' + Math.floor(1000 + Math.random() * 9000); // Tạo mã ngẫu nhiên
    let mappingPTTT = { 'tien-mat': 'Tiền mặt', 'ngan-hang': 'Chuyển khoản', 'the-tin-dung': 'Thẻ (Visa)' };
    
    // 👉 TẠO BIẾN KIỂM TRA AI ĐANG ĐẶT HÀNG
    let isKhachDatApp = (khachHangDangNhap !== null); 

    let donHangData = {
        maDon: maDonMoi,
        sdtKhach: sdtKhach !== '' ? sdtKhach : null,
        thoiGian: new Date().toISOString(),
        sanPham: gio,
        tongTien: tongTienCuoiCung,
        phuongThuc: mappingPTTT[phuongThucHienTai] || 'Tiền mặt',
        // 👉 TỰ ĐỘNG PHÂN LOẠI ĐƠN VÀ PHÍ SHIP
        phiShip: isKhachDatApp ? 15000 : 0,         // Khách đặt thì phí ship 15k, Admin lên đơn thì 0đ
        loaiDon: isKhachDatApp ? 'APP' : 'POS'      // Đánh dấu 'APP' để bật thanh Tracking cho khách
    };

    try {
        await fetch('http://localhost:3000/api/donhang', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(donHangData)
        });
        if (typeof layDuLieuDonHang === "function") await layDuLieuDonHang(); 
    } catch (e) { console.error("Lỗi lưu đơn hàng"); }

    // --- ĐẨY ĐIỂM LÊN SERVER ---
    if (sdtKhach !== '') {
        try {
            let res = await fetch('http://localhost:3000/api/khachhang/congdiem', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sdt: sdtKhach, diemCong: diemThuong })
            });
            let data = await res.json();
            
            if (data.success) {
                loiChuc += `\n🎉 Đã tích ${diemThuong} điểm cho khách hàng.`;
                
                if (thuLoyalty) {
                    loiChuc += `\n🌟 Chúc mừng nhận thêm ${configLoyalty.diemThuong} điểm thưởng Loyalty!`;
                }

                await layDuLieuDonHang();
                if (typeof layDuLieuKhachHang === "function") await layDuLieuKhachHang();
            } else { loiChuc += `\n⚠️ Lưu ý: ${data.message}`; }
        } catch (error) { loiChuc += `\n⚠️ Lỗi mạng: Không thể tích điểm.`; }
    } else { loiChuc += `\n💡 Đơn này không tích điểm.`; }
    
    // --- CẬP NHẬT GIAO DIỆN KẾT QUẢ ---
    document.getElementById('tb-tt-tien').innerText = tongTienCuoiCung.toLocaleString() + 'đ';
    
    let thongBaoDiem = loiChuc.replace('Thanh toán thành công: ' + tongTienCuoiCung.toLocaleString() + 'đ', '').trim();
    if(thongBaoDiem === '') thongBaoDiem = 'Đơn hàng khách vãng lai, không tích điểm.';
    
    document.getElementById('tb-tt-diem').innerText = thongBaoDiem;
    document.getElementById('modal-thong-bao-thanh-toan').classList.remove('hidden');
    
    gio = [];
    phanTramGiamGiaPOS = 0; 
    let inputSdt = document.getElementById('pos-sdt-khach');
    if (inputSdt) inputSdt.value = '';
    ve();
}

// =========================================================
// QUẢN LÝ KHO (KẾT NỐI DATABASE THỰC)
// =========================================================

// Lấy dữ liệu từ Database
async function layDuLieuKho() {
    try {
        let res = await fetch('http://localhost:3000/api/kho');
        dsKho = await res.json();
        hienThiKho(); // Vẽ lại giao diện
    } catch (error) {
        console.error("Lỗi tải dữ liệu kho:", error);
    }
}

// ===============================================
// VẼ GIAO DIỆN KHO (TÍCH HỢP TÌM KIẾM THEO THỜI GIAN THỰC)
// ===============================================
function hienThiKho() {
    let tbody = document.querySelector('.table-kho tbody');
    let alertList = document.querySelector('.alert-list');
    let alertBox = document.querySelector('.alert-box');
    let selectNL = document.getElementById('select-nguyen-lieu');
    
    if (!tbody) return; 

    // Reset giao diện
    tbody.innerHTML = '';
    alertList.innerHTML = '';
    selectNL.innerHTML = '<option value="">Chọn nguyên liệu nhập...</option>';
    
    let coCanhBao = false;

    // -------------------------------------------------------------
    // PHẦN 1: ĐỔ DỮ LIỆU CẢNH BÁO VÀ DROPDOWN (Luôn dùng dữ liệu gốc dsKho)
    // -------------------------------------------------------------
    dsKho.forEach((nl) => {
        let isDanger = nl.tonKho < 5; 
        
        // Vẽ danh sách Cần nhập hàng ngay
        if (isDanger) {
            coCanhBao = true;
            alertList.innerHTML += `
                <li class="flex items-center justify-between bg-red-50/50 p-4 rounded-xl border border-red-100">
                    <div class="flex items-center gap-3">
                        <div class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                        <span class="text-sm font-bold text-red-700">${nl.ten}</span>
                    </div>
                    <span class="text-xs font-black text-red-800">Còn ${nl.tonKho} ${nl.donVi}</span>
                </li>
            `;
        }
        // Đổ dữ liệu vào Dropdown nhập phiếu
        selectNL.innerHTML += `<option value="${nl.ma}">${nl.ten}</option>`;
    });

    // Ẩn/Hiện nguyên khối cảnh báo đỏ
    if(coCanhBao && alertBox) alertBox.classList.remove('hidden');
    else if (alertBox) alertBox.classList.add('hidden');

    // -------------------------------------------------------------
    // PHẦN 2: LỌC TÌM KIẾM VÀ VẼ BẢNG DANH SÁCH BÊN DƯỚI
    // -------------------------------------------------------------
    let tuKhoa = '';
    let searchInput = document.getElementById('search-kho');
    if (searchInput) tuKhoa = searchInput.value.toLowerCase().trim();

    let khoHienThi = dsKho; // Mặc định hiển thị tất cả
    
    // Nếu có gõ chữ vào ô tìm kiếm thì bắt đầu lọc
    if (tuKhoa !== '') {
        khoHienThi = dsKho.filter(nl => 
            nl.ten.toLowerCase().includes(tuKhoa) || 
            nl.ma.toLowerCase().includes(tuKhoa) // Cho phép tìm theo cả Mã NL (VD: NL01)
        );
    }

    // Nếu tìm không ra
    if (khoHienThi.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="py-10 text-center text-gray-400 font-bold">Không tìm thấy nguyên liệu nào phù hợp với "${tuKhoa}"</td></tr>`;
        return;
    }

    // Vẽ từng dòng của bảng (Chỉ vẽ những món thỏa mãn tìm kiếm)
    khoHienThi.forEach(nl => {
        let isDanger = nl.tonKho < 5; 
        tbody.innerHTML += `
            <tr class="group transition-colors hover:bg-orange-50/30">
                <td class="py-5 text-sm font-bold text-gray-400">${nl.ma}</td>
                <td class="py-5 text-sm font-black text-gray-800">${nl.ten}</td>
                <td class="py-5 text-xs">
                    <span class="bg-gray-100 text-gray-500 px-3 py-1 rounded-full font-bold">${nl.danhMuc}</span>
                </td>
                <td class="py-5">
                    <span class="text-sm font-black ${isDanger ? 'text-red-500' : 'text-gray-800'}">
                        ${nl.tonKho} <span class="text-[10px] text-gray-400 uppercase">${nl.donVi}</span>
                    </span>
                </td>
                <td class="py-5 text-right">
                    <div class="flex justify-end gap-2">
                        <button onclick="moModalSuaNL('${nl.ma}')" class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all" title="Sửa">
                            <span class="material-symbols-outlined text-sm">edit</span>
                        </button>
                        <button onclick="moModalXoaNL('${nl.ma}', '${nl.ten}')" class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all" title="Xóa">
                            <span class="material-symbols-outlined text-sm">delete</span>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
}

// -------------------------------------------------------------
// HÀM KÍCH HOẠT KHI GÕ PHÍM VÀO Ô TÌM KIẾM
// -------------------------------------------------------------
function timKiemKho() {
    hienThiKho();
}

// Cập nhật giá bán tự động từ DB khi đổi món
function capNhatDonGiaMacDinh() {
    const maChon = document.getElementById('select-nguyen-lieu').value;
    const inputDonGia = document.getElementById('input-don-gia');

    if (!maChon) {
        inputDonGia.value = '';
        return;
    }

    const nguyenLieu = dsKho.find(item => item.ma === maChon);
    if (nguyenLieu) {
        inputDonGia.value = nguyenLieu.donGia; // Lấy đúng giá từ SQL ra
    }
}

// Xử lý gửi phiếu nhập kho lên Server
async function xuLyNhapKho() {
    let selectNL = document.getElementById('select-nguyen-lieu');
    let inputSoLuong = document.getElementById('input-so-luong');
    let inputDonGia = document.getElementById('input-don-gia');

    let maChon = selectNL.value;
    let soLuongNhap = parseFloat(inputSoLuong.value);

    if (!maChon || isNaN(soLuongNhap) || soLuongNhap <= 0) {
        hienThiThongBao("Vui lòng chọn nguyên liệu và nhập số lượng hợp lệ!");
        return;
    }

    try {
        // Bắn API lên Server để update Database
        let res = await fetch('http://localhost:3000/api/nhapkho', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ma: maChon, soLuongThem: soLuongNhap })
        });
        
        let data = await res.json();
        
        if (data.success) {
            let tenNL = selectNL.options[selectNL.selectedIndex].text;
            let tongTien = soLuongNhap * parseFloat(inputDonGia.value);
            
            // 👉 HIỂN THỊ MODAL THÔNG BÁO THAY VÌ ALERT
            document.getElementById('tb-nhap-kho-ten').innerText = tenNL;
            document.getElementById('tb-nhap-kho-tien').innerText = tongTien.toLocaleString() + ' VNĐ';
            document.getElementById('modal-thong-bao-nhap-kho').classList.remove('hidden');
            
            // Xóa trắng form nhập
            inputSoLuong.value = '';
            inputDonGia.value = '';
            selectNL.value = '';
            
            // LẬP TỨC TẢI LẠI DỮ LIỆU TỪ SQL VÀ VẼ LẠI GIAO DIỆN
            await layDuLieuKho();
        } else {
            hienThiThongBao("❌ Có lỗi từ Server: " + data.message);
        }
    } catch (error) {
        hienThiThongBao("❌ Lỗi kết nối đến Server kho!");
    }
}

// =========================================================
// 6. QUẢN LÝ KHO (Sử dụng dữ liệu tạm trong Javascript vì API Backend kho bạn chưa gọi)
// =========================================================

function focusNhapHang(maNL) {
    let selectNL = document.querySelector('select.form-control');
    selectNL.value = maNL;
    let inputs = document.querySelectorAll('#kho form input[type="number"]');
    if(inputs.length > 0) inputs[0].focus(); 
}

// =========================================================
// KHỞI CHẠY KHI MỞ TRANG
// =========================================================
document.addEventListener("DOMContentLoaded", function() {
    layDuLieuTuDatabase(); // Lấy món ăn
    layDuLieuKho();
    layDuLieuNhanVien();   //  NHÂN VIÊN
    layDuLieuDonHang();
});

// =========================================================
// 7. CHỨC NĂNG THÔNG BÁO HÓA ĐƠN
// =========================================================

function capNhatBadge() {
    let badge = document.getElementById('badge-thongbao');
    if (soThongBaoChuaDoc > 0) {
        badge.innerText = soThongBaoChuaDoc;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

function toggleThongBao() {
    let dropdown = document.getElementById('dropdown-thongbao');
    if (dropdown.classList.contains('hidden')) {
        dropdown.classList.remove('hidden');
    } else {
        dropdown.classList.add('hidden');
    }
}

function renderThongBao() {
    let container = document.getElementById('danh-sach-thongbao');
    
    if (thongBaoHoaDon.length === 0) {
        container.innerHTML = '<div class="p-6 text-center text-gray-400 text-sm">Chưa có hóa đơn nào được thanh toán.</div>';
        return;
    }
    
    container.innerHTML = '';
    thongBaoHoaDon.forEach(tb => {
        container.innerHTML += `
            <div class="p-4 border-b border-gray-50 hover:bg-orange-50/50 transition-colors cursor-default">
                <div class="flex justify-between items-start mb-1.5">
                    <span class="font-bold text-green-600 text-xs flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">check_circle</span> Đã thu tiền</span>
                    <span class="text-xs text-gray-400 font-medium">${tb.gioPhut}</span>
                </div>
                <p class="text-xs text-gray-600 mb-2 line-clamp-2 leading-relaxed">${tb.mon}</p>
                <div class="font-black text-[#a73200] text-sm">+${tb.tongTien.toLocaleString()}đ</div>
            </div>
        `;
    });
}

// Tính năng ẩn dropdown khi click chuột ra ngoài vùng thông báo
document.addEventListener('click', function(event) {
    let dropdown = document.getElementById('dropdown-thongbao');
    let btnChuong = dropdown ? dropdown.parentElement : null;
    
    if (btnChuong && !btnChuong.contains(event.target)) {
        dropdown.classList.add('hidden');
    }
});

// ===============================================
// CHỨC NĂNG SỬA NGUYÊN LIỆU (REAL-TIME DB)
// ===============================================
function moModalSuaNL(ma) {
    let nl = dsKho.find(item => item.ma === ma);
    if (!nl) return;

    // Đổ dữ liệu cũ vào Form
    document.getElementById('sua-nl-ma').value = nl.ma;
    document.getElementById('sua-nl-ten').value = nl.ten;
    document.getElementById('sua-nl-danhmuc').value = nl.danhMuc;
    document.getElementById('sua-nl-tonkho').value = nl.tonKho;
    document.getElementById('sua-nl-dongia').value = nl.donGia;

    document.getElementById('modal-sua-nl').classList.remove('hidden');
}

function dongModalSuaNL() { document.getElementById('modal-sua-nl').classList.add('hidden'); }

async function luuSuaNguyenLieu() {
    let ma = document.getElementById('sua-nl-ma').value;
    let dataCapNhat = {
        ten: document.getElementById('sua-nl-ten').value.trim(),
        danhMuc: document.getElementById('sua-nl-danhmuc').value.trim(),
        tonKho: parseFloat(document.getElementById('sua-nl-tonkho').value),
        donGia: parseFloat(document.getElementById('sua-nl-dongia').value)
    };

    try {
        let res = await fetch('http://localhost:3000/api/kho/sua/' + ma, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataCapNhat)
        });
        
        let data = await res.json();
        if (data.success) {
            dongModalSuaNL();
            // LẬP TỨC TẢI LẠI DỮ LIỆU TỪ SQL ĐỂ CẬP NHẬT GIAO DIỆN
            await layDuLieuKho();
        } else { hienThiThongBao("❌ " + data.message); }
    } catch (error) { hienThiThongBao("❌ Lỗi kết nối đến Server!"); }
}

function moModalXoaNL(ma, ten) {
    document.getElementById('ma-nl-can-xoa').value = ma;
    document.getElementById('ten-nl-can-xoa').innerText = ten;
    document.getElementById('modal-xoa-nl').classList.remove('hidden');
}

function dongModalXoaNL() { document.getElementById('modal-xoa-nl').classList.add('hidden'); }

async function xacNhanXoaNguyenLieu() {
    let ma = document.getElementById('ma-nl-can-xoa').value;

    try {
        let res = await fetch('http://localhost:3000/api/kho/xoa/' + ma, { method: 'DELETE' });
        let data = await res.json();
        
        if (data.success) {
            dongModalXoaNL();
            // LẬP TỨC TẢI LẠI DỮ LIỆU TỪ SQL ĐỂ GIAO DIỆN MẤT LUÔN MÓN ĐÓ
            await layDuLieuKho();
        } else { hienThiThongBao("❌ " + data.message); }
    } catch (error) { hienThiThongBao("❌ Lỗi kết nối đến Server!"); }
}

function themNguyenLieu() {
    // Làm sạch form trước khi mở (để không bị dính chữ cũ)
    document.getElementById('them-nl-ma').value = '';
    document.getElementById('them-nl-ten').value = '';
    document.getElementById('them-nl-danhmuc').value = '';
    document.getElementById('them-nl-donvi').value = '';
    document.getElementById('them-nl-tonkho').value = '';
    document.getElementById('them-nl-dongia').value = '';
    
    // Mở Modal
    document.getElementById('modal-them-nl').classList.remove('hidden');
}

function dongModalThemNL() {
    document.getElementById('modal-them-nl').classList.add('hidden');
}

async function xuLyThemNguyenLieu() {
    // 1. Gom dữ liệu từ các ô nhập
    let nlMoi = {
        ma: document.getElementById('them-nl-ma').value.trim().toUpperCase(),
        ten: document.getElementById('them-nl-ten').value.trim(),
        danhMuc: document.getElementById('them-nl-danhmuc').value.trim(),
        donVi: document.getElementById('them-nl-donvi').value.trim(),
        tonKho: parseFloat(document.getElementById('them-nl-tonkho').value),
        donGia: parseFloat(document.getElementById('them-nl-dongia').value)
    };

    try {
        // 2. Gửi lệnh tạo mới lên Server
        let res = await fetch('http://localhost:3000/api/kho/them', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nlMoi)
        });

        let data = await res.json();
        
        if (data.success) {
            // 👉 Đóng Form thêm và gọi MODAL GIAO DIỆN THÔNG BÁO thay cho Alert
            dongModalThemNL();
            
            document.getElementById('tb-them-nl-chitiet').innerHTML = `Đã thêm nguyên liệu <span class="font-black text-[#a73200]">${nlMoi.ten}</span> (Mã: <b>${nlMoi.ma}</b>) vào kho.`;
            document.getElementById('modal-thong-bao-them-nl').classList.remove('hidden');
            
            // 3. GỌI HÀM LẤY LẠI DỮ LIỆU ĐỂ CẬP NHẬT UI NGAY LẬP TỨC
            await layDuLieuKho(); 
        } else {
            hienThiThongBao("❌ " + data.message); // Báo lỗi nếu trùng mã
        }
    } catch (error) {
        hienThiThongBao("❌ Lỗi kết nối đến Server!");
    }
}

// =========================================================
// 8. QUẢN LÝ NHÂN VIÊN
// =========================================================

// Lấy danh sách nhân viên từ Backend
async function layDuLieuNhanVien() {
    try {
        let response = await fetch('http://localhost:3000/api/nhanvien');
        dsNhanVien = await response.json();
        hienThiNhanVien();
    } catch (error) {
        console.error("Lỗi tải nhân viên:", error);
    }
}

// Vẽ danh sách nhân viên ra HTML (Đã tích hợp Thời gian thực và Sửa lỗi đếm Ca tiếp theo)
function hienThiNhanVien() {
    let container = document.getElementById('danh-sach-nhan-vien');
    if (!container) return;
    container.innerHTML = '';

    // ===============================================
    // 1. XÁC ĐỊNH CA LÀM VIỆC THEO GIỜ THỰC TẾ
    // ===============================================
    let gioHienTai = new Date().getHours();
    let caHienTai = "Ca Tối"; // Mặc định từ 18h tối đến 6h sáng
    if (gioHienTai >= 6 && gioHienTai < 14) caHienTai = "Ca Sáng";
    else if (gioHienTai >= 14 && gioHienTai < 18) caHienTai = "Ca Chiều";

    let soNVDangLam = 0;
    let danhSachAvatar = [];

    // ===============================================
    // 2. CẬP NHẬT TRẠNG THÁI (Đã có AI xem lịch)
    // ===============================================
    let homNay = new Date();
    let chuoiNgayHomNay = homNay.getFullYear() + '-' + String(homNay.getMonth() + 1).padStart(2, '0') + '-' + String(homNay.getDate()).padStart(2, '0');

    dsNhanVien.forEach(nv => {
        let ngayNghiDB = nv.ngayNghi ? nv.ngayNghi.split('T')[0] : null;

        // KIỂM TRA ĐIỀU KIỆN KÉP: Đã xin nghỉ VÀ ngày nghỉ phải là HÔM NAY
        if (nv.trangThai === "Nghỉ ca" && ngayNghiDB === chuoiNgayHomNay) {
            nv.trangThaiThucTe = "Nghỉ ca"; // Đúng ngày nghỉ -> Đen trắng
        } 
        // Nếu đã qua ngày hôm sau (hoặc không xin nghỉ) -> Xét theo ca làm thực tế
        else if (nv.caLam === caHienTai) {
            nv.trangThaiThucTe = (nv.trangThai === "Training") ? "Training" : "Đang làm";
            soNVDangLam++;
            danhSachAvatar.push(nv.hinhAnh);
        } 
        else {
            nv.trangThaiThucTe = "Nghỉ ca"; // Nghỉ do chưa tới ca làm
        }
    });

    // ===============================================
    // 3. CẬP NHẬT CỤC THỐNG KÊ (Stat 1)
    // ===============================================
    let elSoNV = document.getElementById('so-nv-dang-lam');
    let elTongNV = document.getElementById('tong-so-nv');
    let elAvatars = document.getElementById('avatar-dang-lam');

    if (elSoNV) elSoNV.innerText = soNVDangLam;
    if (elTongNV) elTongNV.innerText = `/ ${dsNhanVien.length} nhân viên`;
    
    if (elAvatars) {
        elAvatars.innerHTML = ''; // Xóa ảnh cũ
        let soAvatarHienThi = Math.min(3, danhSachAvatar.length);
        for(let i = 0; i < soAvatarHienThi; i++) {
            elAvatars.innerHTML += `<img class="inline-block h-12 w-12 rounded-full ring-4 ring-white object-cover" src="${danhSachAvatar[i]}" onerror="this.src='https://i.pravatar.cc/150'"/>`;
        }
        if (danhSachAvatar.length > 3) {
            elAvatars.innerHTML += `<div class="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 ring-4 ring-white text-xs font-bold text-gray-600">+${danhSachAvatar.length - 3}</div>`;
        }
    }

    // ===============================================
    // 👉 MỚI: TÍNH TOÁN "CA TIẾP THEO" ĐƯỢC ĐƯA RA NGOÀI VÒNG LẶP
    // ===============================================
    let caTiepTheo = "";
    let hienThiGioCa = "";

    // Logic xác định ca tiếp theo
    if (gioHienTai >= 6 && gioHienTai < 14) {
        caTiepTheo = "Ca Chiều";
        hienThiGioCa = "14:00 - Ca Chiều";
    } else if (gioHienTai >= 14 && gioHienTai < 18) {
        caTiepTheo = "Ca Tối";
        hienThiGioCa = "18:00 - Ca Tối";
    } else {
        caTiepTheo = "Ca Sáng";
        hienThiGioCa = "06:00 - Ca Sáng";
    }

    // Tính ngày của ca tiếp theo (Đề phòng đang là buổi Tối thì ca Sáng tiếp theo là của ngày mai)
    let ngayCaTiepTheo = new Date();
    if (gioHienTai >= 18) ngayCaTiepTheo.setDate(ngayCaTiepTheo.getDate() + 1);
    let chuoiNgayCaTiepTheo = ngayCaTiepTheo.getFullYear() + '-' + String(ngayCaTiepTheo.getMonth() + 1).padStart(2, '0') + '-' + String(ngayCaTiepTheo.getDate()).padStart(2, '0');

    // Đếm nhân sự (ĐÃ TRỪ ĐI NHỮNG NGƯỜI XIN NGHỈ TRONG CA ĐÓ)
    let soNhanSuDk = dsNhanVien.filter(nv => {
        if (nv.caLam !== caTiepTheo) return false; // Không phải ca tiếp theo thì loại ra
        
        let ngayNghiDB = nv.ngayNghi ? nv.ngayNghi.split('T')[0] : null;
        // Nếu người này xin nghỉ VÀ ngày nghỉ trùng với ngày của ca tiếp theo thì trừ ra!
        if (nv.trangThai === "Nghỉ ca" && (ngayNghiDB === chuoiNgayCaTiepTheo || !ngayNghiDB)) {
            return false; 
        }
        return true; 
    }).length;
    
    let chuoiSoNV = soNhanSuDk < 10 ? `0${soNhanSuDk}` : soNhanSuDk;

    // Đổ dữ liệu ra HTML
    let elTenCa = document.getElementById('ten-ca-tiep-theo');
    let elSoNVDuKien = document.getElementById('so-nv-ca-tiep-theo'); // Đã đổi tên biến
    if (elTenCa) elTenCa.innerText = hienThiGioCa;
    if (elSoNVDuKien) elSoNVDuKien.innerText = `${chuoiSoNV} Thành viên`; // Đổi luôn ở dưới

    // ===============================================
    // 4. BỘ LỌC TÌM KIẾM
    // ===============================================
    let tuKhoa = '';
    let searchInput = document.getElementById('search-nv');
    if (searchInput) tuKhoa = searchInput.value.toLowerCase().trim();

    let nvHienThi = dsNhanVien;
    if (tuKhoa !== '') {
        nvHienThi = nvHienThi.filter(nv => nv.tenNV.toLowerCase().includes(tuKhoa));
    }

    if (nvHienThi.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-10 text-gray-400 font-bold">Không tìm thấy nhân viên nào có tên "${tuKhoa}"</div>`;
        return;
    }

    // ===============================================
    // 5. VẼ CÁC THẺ NHÂN VIÊN
    // ===============================================
    nvHienThi.forEach(nv => {
        let status = nv.trangThaiThucTe; 
        
        let bgStatus = 'bg-gray-50'; let borderStatus = 'border-gray-100'; let dotStatus = 'bg-gray-300'; let textStatus = 'text-gray-500';
        if(status === 'Đang làm') { bgStatus='bg-green-50'; borderStatus='border-green-100'; dotStatus='bg-green-500 animate-pulse'; textStatus='text-green-700'; }
        if(status === 'Training') { bgStatus='bg-orange-50'; borderStatus='border-orange-100'; dotStatus='bg-orange-400 animate-pulse'; textStatus='text-orange-700'; }

        container.innerHTML += `
        <div class="bg-white rounded-[2rem] p-6 shadow-sm hover:shadow-xl transition-all group border border-gray-50">
            <div class="flex items-start justify-between mb-6">
                <img class="h-16 w-16 rounded-2xl object-cover shadow-sm ${status === 'Nghỉ ca' ? 'grayscale' : ''}" src="${nv.hinhAnh}" onerror="this.src='https://i.pravatar.cc/150'"/>
                <span class="px-3 py-1 bg-gray-50 border border-gray-100 rounded-lg text-xs font-bold text-gray-500">${nv.maNV}</span>
            </div>
            <div class="mb-5">
                <h4 class="font-headline font-black text-xl text-gray-800 group-hover:text-[#a73200] transition-colors">${nv.tenNV}</h4>
                <p class="text-xs font-bold text-gray-400 mt-1 uppercase tracking-wider">${nv.vaiTro}</p>
            </div>
            <div class="flex items-center gap-2 mb-6 ${bgStatus} border ${borderStatus} px-3 py-2 rounded-xl w-fit">
                <div class="h-2 w-2 rounded-full ${dotStatus}"></div>
                <span class="text-xs font-bold ${textStatus}">${status} • ${nv.caLam}</span>
            </div>
            <div class="flex gap-3">
                <button onclick="moModalHoSo('${nv.maNV}')" class="flex-1 py-3 bg-gray-50 hover:bg-[#a73200] hover:text-white border border-gray-100 hover:border-[#a73200] rounded-xl text-sm font-bold text-gray-600 transition-all">Hồ sơ</button>
            </div>
        </div>`;
    });
}

// Hàm kích hoạt khi gõ vào ô tìm kiếm
function timKiemNhanVien() {
    hienThiNhanVien();
}

// Bật tắt Modal
function moModalThemNV() { document.getElementById('modal-them-nv').classList.remove('hidden'); }
function dongModalThemNV() { document.getElementById('modal-them-nv').classList.add('hidden'); }

// Gửi data nhân viên mới lên Backend
async function xuLyThemNhanVien() {
    let nvMoi = {
        maNV: document.getElementById('nv-ma').value.trim().toUpperCase(),
        tenNV: document.getElementById('nv-ten').value.trim(),
        // 👉 THÊM DÒNG LẤY NGÀY SINH
        ngaySinh: document.getElementById('nv-ngaysinh').value, 
        vaiTro: document.getElementById('nv-vaitro').value,
        caLam: document.getElementById('nv-ca').value,
        trangThai: document.getElementById('nv-trangthai').value,
        hinhAnh: document.getElementById('nv-anh').value.trim()
    };

    if (!nvMoi.maNV || !nvMoi.tenNV) {
        hienThiThongBao("Vui lòng điền đủ Mã và Tên nhân viên!");
        return;
    }

    try {
        let res = await fetch('http://localhost:3000/api/nhanvien', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nvMoi)
        });
        
        let data = await res.json();
        
        if(data.success) {
            // 1. Đóng form nhập liệu
            dongModalThemNV();
            
            // 2. Hiển thị thông báo thành công
            document.getElementById('tb-them-nv-chitiet').innerHTML = `Đã cấp tài khoản cho nhân sự <span class="font-black text-[#a73200]">${nvMoi.tenNV}</span><br/>(Mã NV: <b>${nvMoi.maNV}</b>).`;
            document.getElementById('modal-thong-bao-them-nv-moi').classList.remove('hidden');
            
            // 3. Xóa trắng form 
            document.getElementById('nv-ma').value = '';
            document.getElementById('nv-ten').value = '';
            document.getElementById('nv-ngaysinh').value = ''; // Xóa luôn ngày sinh
            document.getElementById('nv-anh').value = '';
            
            // 4. Tải lại danh sách (Real-time DB)
            layDuLieuNhanVien(); 
        } else {
            hienThiThongBao("❌ Lỗi: " + data.message);
        }
    } catch (error) {
        hienThiThongBao("Lỗi khi kết nối đến Server!");
    }
}

// =========================================================
// CHỨC NĂNG BÁO NGHỈ CA
// =========================================================

function moModalBaoNghi() { document.getElementById('modal-bao-nghi').classList.remove('hidden'); }
function dongModalBaoNghi() { document.getElementById('modal-bao-nghi').classList.add('hidden'); }

async function xuLyBaoNghi() {
    let maNV = document.getElementById('nghi-ma').value.trim();
    let caNghi = document.getElementById('nghi-ca').value;

    if(!maNV) return;

    try {
        // Gửi lệnh lên Database
        let res = await fetch('http://localhost:3000/api/nhanvien/nghi/' + maNV, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ caNghi: caNghi })
        });
        
        let data = await res.json();
        
        if(data.success) {
            // Đóng form nhập liệu
            dongModalBaoNghi();
            document.getElementById('nghi-ma').value = ''; // Xóa trắng form
            
            // 👉 HIỂN THỊ MODAL THÔNG BÁO MỚI THAY VÌ ALERT
            document.getElementById('tb-nghi-chitiet').innerHTML = `Nhân viên <span class="font-black text-[#a73200]">${maNV.toUpperCase()}</span> đã được xác nhận trạng thái nghỉ <span class="font-bold">${caNghi}</span>.`;
            document.getElementById('modal-thong-bao-nghi').classList.remove('hidden');
            
            // Tải lại giao diện nhân viên ngay lập tức để thấy hình bị mờ (Nghỉ ca)
            layDuLieuNhanVien(); 
        } else {
            hienThiThongBao('❌ Không tìm thấy mã nhân viên này trong hệ thống!');
        }
    } catch (error) {
        hienThiThongBao("Lỗi khi kết nối đến Server!");
    }
}

// =========================================================
// CHỨC NĂNG XEM VÀ SỬA HỒ SƠ NHÂN VIÊN
// =========================================================

function dongModalHoSo() { 
    document.getElementById('modal-hoso-nv').classList.add('hidden'); 
}

// Khi ấn nút Hồ sơ, tìm data nhân viên và đổ vào form
function moModalHoSo(maNV) {
    // Tìm nhân viên trong mảng dsNhanVien
    let nv = dsNhanVien.find(n => n.maNV === maNV);
    if (!nv) return;

    // Đổ dữ liệu vào các ô input
    document.getElementById('hs-ma').value = nv.maNV;
    document.getElementById('hs-ten').value = nv.tenNV;
    document.getElementById('hs-vaitro').value = nv.vaiTro;
    document.getElementById('hs-ca').value = nv.caLam; // Lưu ý: Database phải khớp y chang value của select

    // Xử lý ngày sinh (Vì định dạng từ SQL trả về là ISO String VD: 2000-01-01T00:00:00.000Z)
    // Thẻ input type="date" chỉ nhận đúng chuẩn YYYY-MM-DD
    let ngaySinhHienThi = "";
    if (nv.ngaySinh) {
        ngaySinhHienThi = nv.ngaySinh.split('T')[0]; 
    }
    document.getElementById('hs-ngaysinh').value = ngaySinhHienThi;

    // Mở modal
    document.getElementById('modal-hoso-nv').classList.remove('hidden');
}

// Gửi data đã sửa lên API
async function luuHoSoNhanVien() {
    let maNV = document.getElementById('hs-ma').value;
    
    let dataCapNhat = {
        tenNV: document.getElementById('hs-ten').value.trim(),
        ngaySinh: document.getElementById('hs-ngaysinh').value, // Sẽ có dạng YYYY-MM-DD
        vaiTro: document.getElementById('hs-vaitro').value,
        caLam: document.getElementById('hs-ca').value
    };

    try {
        let res = await fetch('http://localhost:3000/api/nhanvien/hoso/' + maNV, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataCapNhat)
        });
        
        let data = await res.json();
        
        if (data.success) {
            // 1. Đóng cái bảng form nhập hồ sơ lại
            dongModalHoSo();
            
            // 👉 2. HIỂN THỊ MODAL GIAO DIỆN MỚI THAY VÌ DÙNG ALERT
            document.getElementById('tb-sua-nv-chitiet').innerHTML = `Hồ sơ của nhân viên <span class="font-black text-[#a73200]">${dataCapNhat.tenNV}</span> đã được cập nhật vào hệ thống.`;
            document.getElementById('modal-thong-bao-sua-nv').classList.remove('hidden');
            
            // 3. Tải lại danh sách ngoài màn hình ngay lập tức (Real-time)
            layDuLieuNhanVien(); 
        } else {
            hienThiThongBao("❌ Lỗi từ Server: " + data.message);
        }
    } catch (error) {
        hienThiThongBao("Lỗi khi kết nối đến Server để lưu hồ sơ!");
    }
}

// =========================================================
// 9. QUẢN LÝ KHÁCH HÀNG (LOYALTY) & PHÂN TRANG
// =========================================================

let dsKhachHang = [];
let dsKhachHangGoc = []; // Thêm mảng này để lưu bản sao thứ tự từ Database
let trangHienTaiKH = 1;
const soDongMoiTrangKH = 4; 
let trangThaiSapXepKH = 0; // Biến theo dõi số lần bấm: 0 (Mặc định), 1 (Giảm dần), 2 (Tăng dần)

// Lấy dữ liệu từ Database
// Lấy dữ liệu từ Database
async function layDuLieuKhachHang() {
    try {
        let res = await fetch('http://localhost:3000/api/khachhang');
        dsKhachHang = await res.json();
        
        // Lưu lại một bản sao y nguyên thứ tự ban đầu
        dsKhachHangGoc = [...dsKhachHang]; 
        
        // Gọi 2 hàm này để vẽ lại toàn bộ UI
        hienThiKhachHang(); 
        hienThiKhachMoi(); 
    } catch (error) {
        console.error("Lỗi tải khách hàng:", error);
    }
}

// ===============================================
// HỆ THỐNG LOYALTY ĐỘNG (REAL-TIME DB)
// ===============================================
let configLoyalty = { diemThuong: 100, tienToiThieu: 100000, ngayApDung: 4 };
const arrTenNgay = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

// 1. Hàm kéo dữ liệu từ DB lên UI lúc mới vào web
async function taiConfigLoyalty() {
    try {
        let res = await fetch('http://localhost:3000/api/loyalty');
        let data = await res.json();
        if(data) {
            configLoyalty = data;
            capNhatGiaoDienLoyalty();
        }
    } catch (e) { console.error("Lỗi tải Loyalty config"); }
}

// 2. Cập nhật thẻ hiển thị ngoài UI
function capNhatGiaoDienLoyalty() {
    let text = `Tặng ${configLoyalty.diemThuong} điểm thưởng cho các hạng Platinum nếu có hóa đơn trên ${configLoyalty.tienToiThieu.toLocaleString()} VNĐ vào mỗi ${arrTenNgay[configLoyalty.ngayApDung]}.`;
    let theMota = document.getElementById('loyalty-ui-mota');
    if(theMota) theMota.innerText = text;
}

// 3. Xử lý Mở/Đóng/Lưu Modal
function moModalSuaLoyalty() {
    document.getElementById('input-loyalty-diem').value = configLoyalty.diemThuong;
    document.getElementById('input-loyalty-tien').value = configLoyalty.tienToiThieu;
    document.getElementById('select-loyalty-ngay').value = configLoyalty.ngayApDung;
    document.getElementById('modal-sua-loyalty').classList.remove('hidden');
}

function dongModalSuaLoyalty() { document.getElementById('modal-sua-loyalty').classList.add('hidden'); }

async function luuSuaLoyalty() {
    let dataUpdate = {
        diemThuong: parseInt(document.getElementById('input-loyalty-diem').value),
        tienToiThieu: parseInt(document.getElementById('input-loyalty-tien').value),
        ngayApDung: parseInt(document.getElementById('select-loyalty-ngay').value)
    };

    try {
        let res = await fetch('http://localhost:3000/api/loyalty', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataUpdate)
        });
        let result = await res.json();
        if(result.success) {
            dongModalSuaLoyalty();
            await taiConfigLoyalty(); // Gọi lại hàm tải để update Real-time
        }
    } catch (e) { hienThiThongBao("Lỗi kết nối Server!"); }
}

// Gọi hàm tải dữ liệu khi trang vừa mở
document.addEventListener("DOMContentLoaded", () => {
    taiConfigLoyalty(); 
});

// =========================================================
// VẼ GIAO DIỆN KHÁCH HÀNG (TÍCH HỢP TÌM KIẾM THEO TÊN & SĐT)
// =========================================================
function hienThiKhachHang() {
    let tbody = document.getElementById('bang-khach-hang');
    if (!tbody) return;
    tbody.innerHTML = '';

    // 1. TÍNH TOÁN CÁC Ô THỐNG KÊ (REAL-TIME dựa trên Database gốc)
    let elTongKH = document.getElementById('stat-tong-kh');
    if (elTongKH) elTongKH.innerText = dsKhachHang.length.toLocaleString();

    let elKhThang = document.getElementById('stat-kh-thang');
    if (elKhThang) {
        let now = new Date();
        let currentMonth = now.getMonth();
        let currentYear = now.getFullYear();
        let soKhMoi = dsKhachHang.filter(kh => {
            if (!kh.ngayTao) return false;
            let ngayTaoKH = new Date(kh.ngayTao);
            return ngayTaoKH.getMonth() === currentMonth && ngayTaoKH.getFullYear() === currentYear;
        }).length;
        elKhThang.innerText = soKhMoi.toLocaleString();
    }

    let elTongDiem = document.getElementById('stat-tong-diem');
    if (elTongDiem) {
        let tongDiem = dsKhachHang.reduce((sum, kh) => sum + (kh.diemTichLuy || 0), 0);
        elTongDiem.innerText = tongDiem.toLocaleString();
    }

    // 2. LỌC DỮ LIỆU TÌM KIẾM
    let tuKhoa = '';
    let searchInput = document.getElementById('search-kh');
    if (searchInput) tuKhoa = searchInput.value.toLowerCase().trim();

    let khHienThi = dsKhachHang; // Mặc định hiển thị tất cả
    if (tuKhoa !== '') {
        // Tìm theo tên HOẶC Số điện thoại
        khHienThi = khHienThi.filter(kh => 
            kh.tenKH.toLowerCase().includes(tuKhoa) || 
            (kh.sdt + "").includes(tuKhoa) 
        );
    }

    // 3. TÍNH TOÁN PHÂN TRANG LẠI DỰA TRÊN KẾT QUẢ TÌM KIẾM
    let tongSoTrang = Math.ceil(khHienThi.length / soDongMoiTrangKH);
    if (trangHienTaiKH > tongSoTrang && tongSoTrang > 0) trangHienTaiKH = tongSoTrang;
    if (tongSoTrang === 0) trangHienTaiKH = 1; // Đề phòng bị lỗi khi không có kết quả

    let viTriBatDau = (trangHienTaiKH - 1) * soDongMoiTrangKH;
    let viTriKetThuc = viTriBatDau + soDongMoiTrangKH;
    let dsHienThi = khHienThi.slice(viTriBatDau, viTriKetThuc);

    // 4. VẼ BẢNG KHÁCH HÀNG BÊN DƯỚI
    if (khHienThi.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="py-10 text-center text-gray-400 font-bold">Không tìm thấy khách hàng nào khớp với "${tuKhoa}"</td></tr>`;
    } else {
        dsHienThi.forEach(kh => {
            let badgeStyle = '';
            if(kh.hangThe === 'Platinum') badgeStyle = 'bg-purple-200 text-purple-700';
            else if(kh.hangThe === 'Gold') badgeStyle = 'bg-orange-200 text-orange-700';
            else badgeStyle = 'bg-gray-200 text-gray-600';

            let avt = 'https://i.pravatar.cc/150?u=' + kh.sdt;

            tbody.innerHTML += `
                <tr class="group hover:bg-gray-50 transition-colors cursor-pointer" onclick="moModalChiTietKH('${kh.sdt}')">
                    <td class="py-4">
                        <div class="flex items-center gap-3">
                            <img src="${avt}" class="w-10 h-10 rounded-xl object-cover">
                            <div>
                                <h4 class="font-bold text-gray-800 text-sm">${kh.tenKH}</h4>
                                <p class="text-xs text-gray-500 font-medium">${kh.sdt}</p>
                            </div>
                        </div>
                    </td>
                    <td class="py-4 text-center">
                        <span class="text-[10px] font-black ${badgeStyle} px-3 py-1 rounded-full uppercase">${kh.hangThe}</span>
                    </td>
                    <td class="py-4 text-right pr-4">
                        <h4 class="font-black text-[#a73200] text-base">${kh.diemTichLuy.toLocaleString()}</h4>
                        <p class="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Mới cập nhật</p>
                    </td>
                </tr>
            `;
        });
    }

    // 5. CẬP NHẬT THANH PHÂN TRANG PHÍA DƯỚI
    let textPhanTrang = document.getElementById('text-phantrang-kh');
    if (textPhanTrang) {
        let hienThiTu = khHienThi.length > 0 ? (viTriBatDau + 1) : 0;
        let hienThiDen = viTriKetThuc > khHienThi.length ? khHienThi.length : viTriKetThuc;
        textPhanTrang.innerText = `Hiển thị ${hienThiTu}-${hienThiDen} trên ${khHienThi.length} khách hàng`;
    }

    let phanTrangContainer = document.getElementById('btn-phantrang-kh');
    if (phanTrangContainer) {
        phanTrangContainer.innerHTML = '';
        
        phanTrangContainer.innerHTML += `<button onclick="chuyenTrangKH(${trangHienTaiKH - 1})" class="w-8 h-8 flex items-center justify-center rounded-lg ${trangHienTaiKH === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-50'}">&lt;</button>`;
        
        for (let i = 1; i <= tongSoTrang; i++) {
            if (i === trangHienTaiKH) {
                phanTrangContainer.innerHTML += `<button class="w-8 h-8 flex items-center justify-center rounded-lg bg-[#a73200] text-white">${i}</button>`;
            } else {
                phanTrangContainer.innerHTML += `<button onclick="chuyenTrangKH(${i})" class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-600 hover:bg-gray-50">${i}</button>`;
            }
        }

        phanTrangContainer.innerHTML += `<button onclick="chuyenTrangKH(${trangHienTaiKH + 1})" class="w-8 h-8 flex items-center justify-center rounded-lg ${trangHienTaiKH === tongSoTrang || tongSoTrang === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-50'}">&gt;</button>`;
    }

    hienThiKhachMoi();
}

// Hàm lấy chữ cái đầu của tên để làm Icon (VD: Anh Đức -> AĐ)
function layChuCaiDau(ten) {
    let words = ten.trim().split(' ');
    if (words.length >= 2) {
        return (words[words.length - 2].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
    }
    return ten.charAt(0).toUpperCase();
}

// Hàm lọc và hiển thị khách hàng mới
function hienThiKhachMoi() {
    let containerMain = document.getElementById('danh-sach-khach-moi');
    let containerModal = document.getElementById('modal-danh-sach-khach-moi');
    if (!containerMain || !containerModal) return;

    containerMain.innerHTML = '';
    containerModal.innerHTML = '';

    // Sắp xếp danh sách ưu tiên người có ngày tạo mới nhất (ngayTao giảm dần)
    let khachMoi = [...dsKhachHang].sort((a, b) => new Date(b.ngayTao) - new Date(a.ngayTao));

    // 1. CHỈ VẼ 3 NGƯỜI MỚI NHẤT RA MÀN HÌNH CHÍNH
    let top3 = khachMoi.slice(0, 3);
    top3.forEach(kh => {
        // TÍNH TOÁN MÀU SẮC HẠNG THẺ
        let badgeStyle = '';
        if(kh.hangThe === 'Platinum') badgeStyle = 'bg-purple-200 text-purple-700';
        else if(kh.hangThe === 'Gold') badgeStyle = 'bg-orange-200 text-orange-700';
        else badgeStyle = 'bg-gray-200 text-gray-600';

        containerMain.innerHTML += `
            <div class="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer" onclick="moModalChiTietKH('${kh.sdt}')">
                <div class="flex items-center gap-3">
                    <div class="w-12 h-12 bg-orange-100 text-[#a73200] rounded-xl flex items-center justify-center font-black text-lg">${layChuCaiDau(kh.tenKH)}</div>
                    <div>
                        <h4 class="font-bold text-gray-800 text-sm">${kh.tenKH}</h4>
                        <p class="text-xs text-gray-500 font-medium">${kh.sdt}</p>
                    </div>
                </div>
                <div class="text-right">
                    <span class="text-[10px] font-black ${badgeStyle} px-2 py-0.5 rounded uppercase">${kh.hangThe}</span>
                    <p class="text-xs font-black text-[#a73200] mt-1">+${kh.diemTichLuy} pts</p>
                </div>
            </div>
        `;
    });

    // 2. VẼ TẤT CẢ KHÁCH HÀNG MỚI VÀO TRONG MODAL
    khachMoi.forEach(kh => {
        // TÍNH TOÁN MÀU SẮC HẠNG THẺ
        let badgeStyle = '';
        if(kh.hangThe === 'Platinum') badgeStyle = 'bg-purple-200 text-purple-700';
        else if(kh.hangThe === 'Gold') badgeStyle = 'bg-orange-200 text-orange-700';
        else badgeStyle = 'bg-gray-200 text-gray-600';

        // Chuyển đổi ngày tháng cho đẹp
        let ngayThamGia = new Date(kh.ngayTao).toLocaleDateString('vi-VN');
        
        containerModal.innerHTML += `
            <div class="flex items-center justify-between p-4 border border-gray-100 rounded-2xl hover:bg-orange-50 cursor-pointer transition-colors" onclick="moModalChiTietKH('${kh.sdt}')">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 bg-orange-100 text-[#a73200] rounded-xl flex items-center justify-center font-black text-xl">${layChuCaiDau(kh.tenKH)}</div>
                    <div>
                        <h4 class="font-bold text-gray-800 text-base">${kh.tenKH}</h4>
                        <p class="text-xs text-gray-500 font-medium mt-0.5">${kh.sdt} • Tham gia: ${ngayThamGia}</p>
                    </div>
                </div>
                <div class="text-right">
                    <span class="text-[10px] font-black ${badgeStyle} px-3 py-1 rounded-full uppercase">${kh.hangThe}</span>
                    <p class="text-sm font-black text-[#a73200] mt-1">${kh.diemTichLuy.toLocaleString()} pts</p>
                </div>
            </div>
        `;
    });
}

// Các hàm đóng/mở Modal
function moModalKhachMoi() { document.getElementById('modal-khach-moi').classList.remove('hidden'); }
function dongModalKhachMoi() { document.getElementById('modal-khach-moi').classList.add('hidden'); }

// Hàm xử lý khi bấm nút sắp xếp hạng thẻ
function sapXepKhachHang() {
    // 1. Tăng trạng thái lên (Chạy vòng lặp: 1 -> 2 -> 0 -> 1 -> 2...)
    trangThaiSapXepKH++;
    if (trangThaiSapXepKH > 2) {
        trangThaiSapXepKH = 0;
    }

    // Quy định trọng số để máy tính hiểu hạng nào cao hơn (Platinum = 3, Gold = 2, Silver = 1)
    const trongSoHang = { 'Platinum': 3, 'Gold': 2, 'Silver': 1 };
    
    // Đổi icon cho nút bấm để trực quan hơn
    let iconSpan = document.querySelector('#btn-sort-kh span');

    if (trangThaiSapXepKH === 1) {
        // LẦN 1: Giảm dần (Platinum -> Gold -> Silver)
        dsKhachHang.sort((a, b) => trongSoHang[b.hangThe] - trongSoHang[a.hangThe]);
        iconSpan.innerText = 'arrow_downward'; // Đổi icon mũi tên xuống
        iconSpan.classList.add('text-[#a73200]');
    } 
    else if (trangThaiSapXepKH === 2) {
        // LẦN 2: Tăng dần (Silver -> Gold -> Platinum)
        dsKhachHang.sort((a, b) => trongSoHang[a.hangThe] - trongSoHang[b.hangThe]);
        iconSpan.innerText = 'arrow_upward'; // Đổi icon mũi tên lên
    } 
    else if (trangThaiSapXepKH === 0) {
        // LẦN 3: Trở về như Database ban đầu
        dsKhachHang = [...dsKhachHangGoc];
        iconSpan.innerText = 'filter_list'; // Trở về icon phễu mặc định
        iconSpan.classList.remove('text-[#a73200]');
    }

    // Bất kể sắp xếp kiểu gì, cũng phải ép nó quay về Trang 1 để xem từ đầu
    trangHienTaiKH = 1;
    hienThiKhachHang();
}

// Hàm xử lý khi bấm nút chuyển trang
function chuyenTrangKH(page) {
    let tongSoTrang = Math.ceil(dsKhachHang.length / soDongMoiTrangKH);
    if (page >= 1 && page <= tongSoTrang) {
        trangHienTaiKH = page;
        hienThiKhachHang();
    }
}

// Hàm mở Modal Chi tiết (Cập nhật dùng SĐT làm ID)
function moModalChiTietKH(sdt) {
    let kh = dsKhachHang.find(k => k.sdt === sdt);
    if(!kh) return;

    document.getElementById('ct-kh-avt').src = 'https://i.pravatar.cc/150?u=' + kh.sdt;
    document.getElementById('ct-kh-ten').innerText = kh.tenKH;
    document.getElementById('ct-kh-sdt').innerText = kh.sdt;
    document.getElementById('ct-kh-diem').innerText = kh.diemTichLuy.toLocaleString();
    
    let elHang = document.getElementById('ct-kh-hang');
    elHang.innerText = kh.hangThe;
    elHang.className = `text-xs font-black px-3 py-1 rounded-full uppercase ${kh.hangThe === 'Platinum' ? 'bg-purple-200 text-purple-700' : kh.hangThe === 'Gold' ? 'bg-orange-200 text-orange-700' : 'bg-gray-200 text-gray-600'}`;

    document.getElementById('modal-chitiet-kh').classList.remove('hidden');
}

function dongModalChiTietKH() { document.getElementById('modal-chitiet-kh').classList.add('hidden'); }

// 1. Hàm mở cửa sổ (Modal) nhập liệu
function moModalThemKH() {
    document.getElementById('modal-them-kh').classList.remove('hidden');
}

// 2. Hàm đóng cửa sổ
function dongModalThemKH() {
    document.getElementById('modal-them-kh').classList.add('hidden');
}

// 3. Hàm xử lý khi ấn nút "TẠO THÀNH VIÊN" (Lưu vào Database)
async function xuLyThemKH() {
    let ten = document.getElementById('kh-ten').value.trim();
    let sdt = document.getElementById('kh-sdt').value.trim();
    let pass = '123456'; // Mật khẩu mặc định cho khách

    if (!ten || !sdt) {
        hienThiThongBao("Vui lòng điền đủ họ tên và số điện thoại!");
        return;
    }

    try {
        // Gửi dữ liệu qua API đăng ký để lưu thẳng vào SQL Server
        let res = await fetch('http://localhost:3000/api/khachhang/dangky', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tenKH: ten, sdt: sdt, matKhau: pass })
        });

        let data = await res.json();

        if (data.success) {
            // 1. Đóng Modal Form nhập liệu
            dongModalThemKH();
            
            // 2. Xóa sạch ô nhập để lần sau thêm người khác không bị dính chữ cũ
            document.getElementById('kh-ten').value = '';
            document.getElementById('kh-sdt').value = '';
            
            // 👉 3. HIỂN THỊ MODAL THÔNG BÁO THAY CHO ALERT
            document.getElementById('tb-them-kh-chitiet').innerHTML = `Đã tạo thành viên <span class="font-black text-[#a73200]">${ten}</span> thành công!<br/>Mật khẩu mặc định: <span class="font-bold">123456</span>`;
            document.getElementById('modal-thong-bao-them-kh').classList.remove('hidden');
            
            // 4. Cập nhật lại danh sách trên màn hình ngay lập tức (Real-time DB)
            await layDuLieuKhachHang();
        } else {
            hienThiThongBao("❌ " + data.message);
        }
    } catch (error) {
        hienThiThongBao("Lỗi kết nối đến Server!");
    }
}
// =========================================================
// QUẢN LÝ CHƯƠNG TRÌNH KHUYẾN MÃI (PROMO BANNER)
// =========================================================

// 1. Kiểm tra xem trong bộ nhớ vĩnh viễn đã có dữ liệu chưa
let savedPromo = localStorage.getItem('currentPromo_DB');

// Nếu có rồi thì lấy ra xài, nếu chưa có thì dùng mặc định
let currentPromo = savedPromo ? JSON.parse(savedPromo) : {
    ten: "Giảm Giá Cuối Tuần",
    moTa: "Nhập mã WEEKEND giảm ngay cho mọi hóa đơn. Cơ hội tích lũy điểm thưởng cực lớn.",
    maKM: "WEEKEND",
    giamGia: 15,
    diemCong: 30
};

// Hàm mở Modal và điền sẵn dữ liệu cũ vào ô nhập
function moModalSuaKhuyenMai() {
    document.getElementById('input-km-ten').value = currentPromo.ten;
    document.getElementById('input-km-mota').value = currentPromo.moTa;
    document.getElementById('input-km-ma').value = currentPromo.maKM; 
    document.getElementById('input-km-giamgia').value = currentPromo.giamGia;
    document.getElementById('input-km-diem').value = currentPromo.diemCong;
    document.getElementById('modal-sua-km').classList.remove('hidden');
}

// Hàm đóng Modal
function dongModalSuaKhuyenMai() {
    document.getElementById('modal-sua-km').classList.add('hidden');
}

// Hàm lưu dữ liệu
function luuKhuyenMai() {
    currentPromo.ten = document.getElementById('input-km-ten').value;
    currentPromo.moTa = document.getElementById('input-km-mota').value;
    currentPromo.maKM = document.getElementById('input-km-ma').value.trim().toUpperCase(); 
    currentPromo.giamGia = parseInt(document.getElementById('input-km-giamgia').value);
    currentPromo.diemCong = parseInt(document.getElementById('input-km-diem').value);

    // 2. LƯU VĨNH VIỄN VÀO Ổ CỨNG TRÌNH DUYỆT
    localStorage.setItem('currentPromo_DB', JSON.stringify(currentPromo));

    document.getElementById('km-ui-ten').innerText = currentPromo.ten;
    document.getElementById('km-ui-mota').innerText = currentPromo.moTa;
    document.getElementById('km-ui-giamgia').innerText = currentPromo.giamGia;
    document.getElementById('km-ui-diem').innerText = currentPromo.diemCong;

    dongModalSuaKhuyenMai();
}

// Khởi tạo chạy lần đầu khi load trang
window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('km-ui-ten').innerText = currentPromo.ten;
    document.getElementById('km-ui-mota').innerText = currentPromo.moTa;
    document.getElementById('km-ui-giamgia').innerText = currentPromo.giamGia;
    document.getElementById('km-ui-diem').innerText = currentPromo.diemCong;
});

// =========================================================
// LOGIC ÁP DỤNG KHUYẾN MÃI BÊN POS
// =========================================================
let phanTramGiamGiaPOS = 0; // Lưu phần trăm giảm giá đang áp dụng

function moModalNhapMaPOS() {
    document.getElementById('pos-input-ma').value = ''; // Xóa trắng ô nhập
    document.getElementById('pos-thong-bao-ma').classList.add('hidden');
    document.getElementById('modal-nhap-ma-pos').classList.remove('hidden');
}

function dongModalNhapMaPOS() {
    document.getElementById('modal-nhap-ma-pos').classList.add('hidden');
}

function kiemTraMaKhuyenMai() {
    let savedPromo = localStorage.getItem('currentPromo_DB');
    if (savedPromo) currentPromo = JSON.parse(savedPromo);

    let maNhap = document.getElementById('pos-input-ma').value.trim().toUpperCase();
    let thongBao = document.getElementById('pos-thong-bao-ma');

    if (maNhap === currentPromo.maKM) {
        // Nếu ĐÚNG mã
        phanTramGiamGiaPOS = currentPromo.giamGia;
        dongModalNhapMaPOS(); // Đóng form nhập
        
        // MỞ GIAO DIỆN MỚI THAY VÌ DÙNG ALERT
        document.getElementById('tb-km-chitiet').innerText = `Hóa đơn được giảm ${currentPromo.giamGia}% và khách sẽ được cộng ${currentPromo.diemCong} điểm.`;
        document.getElementById('modal-thong-bao-khuyen-mai').classList.remove('hidden');
        
        ve();
    } else {
        // Nếu SAI mã
        thongBao.innerText = "Mã không hợp lệ hoặc đã hết hạn!";
        thongBao.classList.remove('hidden');
        phanTramGiamGiaPOS = 0;
    }
}

// =========================================================
// TỰ ĐỘNG CẬP NHẬT DỮ LIỆU KHI CHUYỂN TAB (AUTO-REFRESH ON FOCUS)
// =========================================================

window.addEventListener('focus', function() {
    // Chỉ cập nhật nếu người dùng đã đăng nhập vào App (tránh gọi API khi ở màn hình Login)
    const isMainAppVisible = !document.getElementById('main-app').classList.contains('hidden');
    
    // Nếu đang ở giao diện Admin thì mới cần làm mới danh sách khách hàng
    const isAdminNavVisible = document.getElementById('nav-kh').style.display !== 'none';

    if (isMainAppVisible && isAdminNavVisible) {
        console.log("🔄 Phát hiện quay lại Tab Admin - Đang đồng bộ dữ liệu...");
        
        // Gọi hàm lấy dữ liệu mới nhất từ database
        if (typeof layDuLieuKhachHang === 'function') {
            layDuLieuKhachHang();
        }

        if (typeof layDuLieuDonHang === 'function') {
            layDuLieuDonHang();
        }
    }
});

// =========================================================
// HỆ THỐNG THANH TOÁN ĐA PHƯƠNG THỨC
// =========================================================
let phuongThucHienTai = 'tien-mat';
let timeoutThanhCong = null;
let intervalDemNguoc = null;

// 1. Điều khiển Modal Chọn Phương Thức
function moModalChonPTTT() {
    document.getElementById('modal-chon-pttt').classList.remove('hidden');
}

function dongModalChonPTTT() {
    document.getElementById('modal-chon-pttt').classList.add('hidden');
}

// 2. Hàm khi Thu ngân chọn 1 trong 3 phương thức
function chonPTTT(ma, ten, icon) {
    phuongThucHienTai = ma;
    document.getElementById('text-pttt').innerText = ten;
    document.querySelector('#btn-pttt .material-symbols-outlined').innerText = icon;
    dongModalChonPTTT();
}

// ===============================================
// 3. CHẶN VÀ KIỂM TRA ĐIỀU KIỆN TRƯỚC KHI THANH TOÁN
// ===============================================
function kiemTraThanhToan() {
    if (gio.length === 0) { hienThiThongBao("⚠️ Giỏ hàng đang trống!"); return; }

    let t = gio.reduce((s, m) => s + (m.gia * m.sl), 0);
    let tienGiam = t * (phanTramGiamGiaPOS / 100);
    let tongTienCuoiCung = t - tienGiam;

    // --- KIỂM TRA LOYALTY "CHỐNG ĐẠN" LỆCH NGÀY ---
    let jsDay = new Date().getDay(); // JS đếm: 0 (CN), 1 (T2), 2 (T3), 3 (T4)...
    let thuHienTai = jsDay === 0 ? 8 : jsDay + 1; // Người đếm: 8 (CN), 2 (T2), 3 (T3), 4 (T4)...
    
    // Bao luôn 2 trường hợp: DB lưu kiểu JS (3) hay lưu kiểu người (4) đều ăn khớp!
    let isLoyaltyDay = (configLoyalty.ngayApDung == jsDay) || (configLoyalty.ngayApDung == thuHienTai);
    
    // Bao luôn trường hợp viết hoa viết thường chữ Platinum
    let isPlatinum = khachHangDangNhap && khachHangDangNhap.hangThe && khachHangDangNhap.hangThe.toLowerCase() === 'platinum';

    if (isPlatinum && isLoyaltyDay) {
        if (tongTienCuoiCung < configLoyalty.tienToiThieu) {
            // Khách Platinum mua chưa đủ tiền -> Nhắc nhở
            let modalNhac = document.getElementById('modal-nhac-loyalty');
            if (modalNhac) {
                modalNhac.querySelector('p').innerHTML = `Bạn sẽ nhận được thêm <span class="font-bold text-blue-600">${configLoyalty.diemThuong} điểm</span> nếu hóa đơn trên ${configLoyalty.tienToiThieu.toLocaleString()}đ vào hôm nay.`;
                modalNhac.classList.remove('hidden');
                return; // Dừng lại không cho thanh toán, đợi khách quyết định
            }
        }
    }

    // Nếu không vướng điều kiện gì, tiến hành show form quét mã/thẻ/tiền mặt
    tiepTucThanhToan(tongTienCuoiCung);
}

function dongModalNhacLoyalty() {
    // Khách chọn "Chọn thêm món" -> Ẩn bảng đi để khách order tiếp
    document.getElementById('modal-nhac-loyalty').classList.add('hidden');
}

function boQuaLoyalty() {
    // Khách chọn "Bỏ qua" -> Ẩn bảng và cưỡng chế thanh toán luôn
    dongModalNhacLoyalty();
    let t = gio.reduce((s, m) => s + (m.gia * m.sl), 0);
    let tongTienCuoiCung = t - (t * (phanTramGiamGiaPOS / 100));
    tiepTucThanhToan(tongTienCuoiCung);
}

// Bê đoạn logic cũ vào đây để chạy tiếp sau khi check xong
function tiepTucThanhToan(tongTien) {
    if (phuongThucHienTai === 'tien-mat') { tt(); } 
    else if (phuongThucHienTai === 'ngan-hang') {
        document.getElementById('qr-so-tien').innerText = tongTien.toLocaleString() + 'đ';
        let btnXacNhan = document.getElementById('btn-xac-nhan-qr');
        if (btnXacNhan) {
            btnXacNhan.innerHTML = (khachHangDangNhap !== null) 
                ? '<span class="material-symbols-outlined">check_circle</span> Xác nhận' 
                : '<span class="material-symbols-outlined">check_circle</span> Xác nhận đã nhận tiền';
        }
        document.getElementById('modal-qr-bank').classList.remove('hidden');
    } 
    else if (phuongThucHienTai === 'the-tin-dung') {
        document.getElementById('modal-the-tin-dung').classList.remove('hidden');
    }
}

// 4. Các hàm Đóng Modal phụ
function dongTatCaModalThanhToan() {
    document.getElementById('modal-qr-bank').classList.add('hidden');
    document.getElementById('modal-the-tin-dung').classList.add('hidden');
}

// 5. MÔ PHỎNG: Khi quét QR xong hoặc nhập thẻ xong ấn "Hoàn tất"
function hoanTatThanhToanQuaMang() {
    dongTatCaModalThanhToan();
    
    // Mở bảng Thành công 3 giây
    let modal3s = document.getElementById('modal-thanh-cong-3s');
    modal3s.classList.remove('hidden');
    
    // Reset bộ đếm thời gian
    let giay = 3;
    document.getElementById('dem-nguoc-3s').innerText = giay;
    
    if (intervalDemNguoc) clearInterval(intervalDemNguoc);
    intervalDemNguoc = setInterval(() => {
        giay--;
        document.getElementById('dem-nguoc-3s').innerText = giay;
        if(giay <= 0) clearInterval(intervalDemNguoc);
    }, 1000);

    if (timeoutThanhCong) clearTimeout(timeoutThanhCong);
    timeoutThanhCong = setTimeout(() => {
        dongModalThanhCongS();
    }, 3000);
}

// 6. Tắt bảng thông báo và Kích hoạt Thanh toán thực sự
function dongModalThanhCongS() {
    document.getElementById('modal-thanh-cong-3s').classList.add('hidden');
    clearTimeout(timeoutThanhCong);
    clearInterval(intervalDemNguoc);
    
    // Gọi hàm tính tiền gốc của bác (Cộng điểm, in bill, reset giỏ hàng...)
    tt(); 
}

// =========================================================
// QUẢN LÝ ĐƠN HÀNG (REAL-TIME DB + PHÂN TRANG)
// =========================================================
let dsDonHang = [];
let intervalAutoStatus = null; 

// KHAI BÁO BIẾN PHÂN TRANG CHO ĐƠN HÀNG
let trangHienTaiDH = 1;
const soDongMoiTrangDH = 6; // Bác có thể đổi thành 10 hoặc 20 tùy ý

async function layDuLieuDonHang() {
    try {
        let res = await fetch('http://localhost:3000/api/donhang');
        dsDonHang = await res.json();
        
        // Vẽ lại tất cả giao diện liên quan đến đơn hàng
        veBieuDoDoanhThu(dsDonHang);
        hienThiDonHang();
        capNhatThongBao();
        capNhatTrackingKhachHang(); // 👉 Cập nhật luôn đèn cam cho khách

        // THIẾT LẬP TỰ ĐỘNG LẤY DỮ LIỆU MỚI TỪ DATABASE (3 giây/lần)
        if (intervalAutoStatus) clearInterval(intervalAutoStatus);
        intervalAutoStatus = setInterval(async () => {
            try {
                let refreshRes = await fetch('http://localhost:3000/api/donhang');
                dsDonHang = await refreshRes.json();
                
                // 👉 1. Tải lại DS Khách hàng để lấy ĐIỂM MỚI NHẤT
                if (typeof layDuLieuKhachHang === "function") await layDuLieuKhachHang();
                
                hienThiDonHang(); 
                capNhatThongBao();
                capNhatTrackingKhachHang(); 
                
                // 👉 2. Tự động vẽ lại thẻ nếu khách đang mở tab "Tôi"
                let tabProfile = document.getElementById('profile-kh');
                if (tabProfile && !tabProfile.classList.contains('hidden')) {
                    hienThiHoSoKhachHang(); 
                }

            } catch (err) { console.log("Lỗi đồng bộ tự động"); }
        }, 3000);

    } catch (e) { console.error("Lỗi lấy đơn hàng từ Server"); }
}

function hienThiDonHang() {
    let tbody = document.getElementById('bang-don-hang');
    if (!tbody) return;
    
    let thoiGianHienTai = new Date().getTime();
    let soDonCho = 0, doanhThuHomNay = 0, donHomNay = 0, doanhThuHomQua = 0, donHomQua = 0;

    let nay = new Date(); let chuoiNay = nay.toDateString();
    let qua = new Date(); qua.setDate(nay.getDate() - 1); let chuoiQua = qua.toDateString();

    // 1. TÍNH TOÁN TRẠNG THÁI HIỆN TẠI
    let dsKemTrangThai = dsDonHang.map(don => {
        let thoiGianTao = new Date(don.thoiGian).getTime();
        let giayDaQua = Math.floor((thoiGianHienTai - thoiGianTao) / 1000);
        
        let status = "", styleStatus = "";
        if (giayDaQua < 15) { status = "Đang xử lý"; styleStatus = "bg-yellow-100 text-yellow-600"; soDonCho++; }
        else if (giayDaQua < 35) { status = "Đã xác nhận"; styleStatus = "bg-blue-100 text-blue-600"; soDonCho++; }
        else if (giayDaQua < 95) { status = "Đang pha chế"; styleStatus = "bg-orange-100 text-orange-600"; soDonCho++; }
        else { 
            status = "Hoàn thành"; 
            styleStatus = "bg-gray-100 text-gray-500"; 
            if (!don.daTruKho) {
                don.daTruKho = true; 
                let maDonAnToan = encodeURIComponent(don.maDon);
                fetch(`http://localhost:3000/api/donhang/hoanthanh/${maDonAnToan}`, { method: 'PUT' })
                    .then(res => res.json())
                    .then(() => { if (typeof layDuLieuKho === 'function') layDuLieuKho(); })
                    .catch(e => console.error("Lỗi:", e));
            }
        }

        let chuoiDon = new Date(don.thoiGian).toDateString();
        if (chuoiDon === chuoiNay) { doanhThuHomNay += don.tongTien; donHomNay++; }
        else if (chuoiDon === chuoiQua) { doanhThuHomQua += don.tongTien; donHomQua++; }

        return { ...don, trangThaiHienTai: status, styleTrangThai: styleStatus, thoiGianTaoMili: thoiGianTao };
    });

    // ==========================================
    // 2. LỌC TÌM KIẾM THEO MÃ ĐƠN HÀNG
    // ==========================================
    let tuKhoa = '';
    let searchInput = document.getElementById('search-dh');
    if (searchInput) tuKhoa = searchInput.value.toLowerCase().trim();

    let dsDaLoc = dsKemTrangThai;
    if (tuKhoa !== '') {
        // Loại bỏ dấu # nếu thu ngân lỡ gõ vào (VD gõ #LW hay LW đều tìm được)
        tuKhoa = tuKhoa.replace('#', ''); 
        dsDaLoc = dsDaLoc.filter(don => don.maDon.toLowerCase().includes(tuKhoa));
    }

    // 3. THUẬT TOÁN ĐẨY ĐƠN: CHẤM ĐIỂM VÀ SẮP XẾP ƯU TIÊN
    let valTrangThai = document.getElementById('filter-trang-thai') ? document.getElementById('filter-trang-thai').value : 'Tất cả';
    let valThanhToan = document.getElementById('filter-thanh-toan') ? document.getElementById('filter-thanh-toan').value : 'Tất cả';

    dsDaLoc.sort((a, b) => {
        let diemA = 0, diemB = 0;
        if (valTrangThai !== 'Tất cả' && a.trangThaiHienTai === valTrangThai) diemA += 10;
        if (valThanhToan !== 'Tất cả' && a.phuongThuc && a.phuongThuc.includes(valThanhToan)) diemA += 10;
        
        if (valTrangThai !== 'Tất cả' && b.trangThaiHienTai === valTrangThai) diemB += 10;
        if (valThanhToan !== 'Tất cả' && b.phuongThuc && b.phuongThuc.includes(valThanhToan)) diemB += 10;

        if (diemA !== diemB) return diemB - diemA;
        return b.thoiGianTaoMili - a.thoiGianTaoMili;
    });

    let tbHomNay = donHomNay > 0 ? (doanhThuHomNay / donHomNay) : 0;
    let tbHomQua = donHomQua > 0 ? (doanhThuHomQua / donHomQua) : 0;

    // 4. PHÂN TRANG (Dựa trên mảng đã lọc)
    let tongSoTrang = Math.ceil(dsDaLoc.length / soDongMoiTrangDH);
    if (trangHienTaiDH > tongSoTrang && tongSoTrang > 0) trangHienTaiDH = tongSoTrang;
    if (tongSoTrang === 0) trangHienTaiDH = 1; // Đề phòng danh sách rỗng

    let viTriBatDau = (trangHienTaiDH - 1) * soDongMoiTrangDH;
    let viTriKetThuc = viTriBatDau + soDongMoiTrangDH;
    let dsHienThi = dsDaLoc.slice(viTriBatDau, viTriKetThuc);

    // 5. VẼ BẢNG HÓA ĐƠN
    tbody.innerHTML = '';
    
    // Nếu tìm không ra kết quả nào
    if (dsDaLoc.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="py-10 text-center text-gray-400 font-bold">Không tìm thấy mã đơn hàng nào khớp với "${tuKhoa}"</td></tr>`;
    } else {
        dsHienThi.forEach(don => {
            let htmlKhach = "";
            let avtText = don.tenKH ? layChuCaiDau(don.tenKH) : "KV";
            if (don.tenKH) {
                let colorMap = {'Platinum': 'text-purple-500', 'Gold': 'text-orange-500', 'Silver': 'text-gray-500'};
                let colorTier = colorMap[don.hangThe] || 'text-gray-500';
                htmlKhach = `
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-black text-xs">${avtText}</div>
                        <div><p class="font-black text-gray-800">${don.tenKH}</p><p class="text-[10px] ${colorTier} font-bold italic">${don.hangThe}</p></div>
                    </div>`;
            } else {
                htmlKhach = `
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-black text-xs">KV</div>
                        <div><p class="font-black text-gray-800">Khách vãng lai</p></div>
                    </div>`;
            }

            let msp = [];
            try { msp = (typeof don.sanPham === 'string') ? JSON.parse(don.sanPham) : don.sanPham; if(!Array.isArray(msp)) msp = []; } catch(e) { msp = []; }
            let tomTatMon = msp.map(m => `${m.sl}x ${m.ten}`).join(', ') || 'Không có dữ liệu món';
            let soMon = msp.reduce((sum, m) => sum + (m.sl || 0), 0);
            let ptThanhToan = don.phuongThuc || 'Tiền mặt'; 
            let iconThanhToan = ptThanhToan === 'Tiền mặt' ? 'payments' : ptThanhToan.includes('Thẻ') ? 'credit_card' : 'qr_code_scanner';

            tbody.innerHTML += `
                <tr class="hover:bg-gray-50/50 transition-colors">
                    <td class="p-4 pl-6 font-black text-[#a73200]">${don.maDon}</td>
                    <td class="p-4">${htmlKhach}</td>
                    <td class="p-4"><p class="font-bold text-gray-800">${new Date(don.thoiGian).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</p><p class="text-[10px] text-gray-400 font-bold">${new Date(don.thoiGian).toLocaleDateString('vi-VN')}</p></td>
                    <td class="p-4"><p class="font-bold text-gray-700 max-w-[200px] truncate">${tomTatMon}</p><p class="text-[10px] text-gray-400 font-bold">${soMon} món tổng cộng</p></td>
                    <td class="p-4 font-black text-gray-800">${don.tongTien.toLocaleString()}đ</td>
                    <td class="p-4"><div class="flex items-center gap-2 text-gray-600 font-bold"><span class="material-symbols-outlined text-[16px] text-[#a73200]">${iconThanhToan}</span> ${ptThanhToan}</div></td>
                    <td class="p-4 text-center"><span class="${don.styleTrangThai} text-[10px] font-black px-3 py-1 rounded-full uppercase">${don.trangThaiHienTai}</span></td>
                </tr>
            `;
        });
    }

    // 6. VẼ NÚT PHÂN TRANG XUỐNG DƯỚI (Dựa trên danh sách đã lọc)
    let textPhanTrang = document.getElementById('text-phantrang-dh');
    let btnPhanTrang = document.getElementById('btn-phantrang-dh');
    if (textPhanTrang) {
        let donHienTai = dsDaLoc.length > 0 ? (viTriBatDau + 1) : 0;
        let denDon = viTriKetThuc > dsDaLoc.length ? dsDaLoc.length : viTriKetThuc;
        textPhanTrang.innerText = `Hiển thị ${donHienTai} - ${denDon} trên tổng số ${dsDaLoc.length} đơn hàng`;
    }
    if (btnPhanTrang) {
        btnPhanTrang.innerHTML = '';
        btnPhanTrang.innerHTML += `<button onclick="chuyenTrangDH(${trangHienTaiDH - 1})" class="w-8 h-8 flex items-center justify-center rounded-lg ${trangHienTaiDH === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-50'}">&lt;</button>`;
        for (let i = 1; i <= tongSoTrang; i++) {
            if (i === trangHienTaiDH) btnPhanTrang.innerHTML += `<button class="w-8 h-8 flex items-center justify-center rounded-lg bg-[#c2410c] text-white font-bold">${i}</button>`;
            else btnPhanTrang.innerHTML += `<button onclick="chuyenTrangDH(${i})" class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-600 hover:bg-gray-50 font-bold">${i}</button>`;
        }
        btnPhanTrang.innerHTML += `<button onclick="chuyenTrangDH(${trangHienTaiDH + 1})" class="w-8 h-8 flex items-center justify-center rounded-lg ${trangHienTaiDH === tongSoTrang || tongSoTrang === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-50'}">&gt;</button>`;
    }

    // 7. CẬP NHẬT 4 THẺ THỐNG KÊ (Giữ nguyên không đổi)
    function capNhatBadgeTyLe(idBadge, nay, qua) {
        let el = document.getElementById(idBadge);
        if(!el) return;
        let phanTram = 0, mau = "gray", icon = "trending_flat", dau = "";
        
        if (qua === 0) {
            if (nay > 0) { phanTram = 100; mau = "green"; icon = "trending_up"; dau = "+"; }
        } else {
            phanTram = ((nay - qua) / qua) * 100;
            if (phanTram > 0) { mau = "green"; icon = "trending_up"; dau = "+"; }
            else if (phanTram < 0) { mau = "red"; icon = "trending_down"; dau = ""; } 
        }

        let bgClass = mau === "green" ? "bg-green-100 text-green-600" : mau === "red" ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-500";
        el.className = `inline-flex items-center gap-1 text-xs font-black ${bgClass} px-2 py-1 rounded`;
        el.innerHTML = `${dau}${phanTram.toFixed(1)}% <span class="material-symbols-outlined text-[12px]">${icon}</span>`;
    }

    let headers = document.querySelectorAll('#dh h3');
    if(headers && headers.length >= 4) {
        headers[0].innerText = doanhThuHomNay > 0 ? (doanhThuHomNay/1000000).toFixed(1) + 'M' : '0'; 
        headers[1].innerText = tbHomNay > 0 ? (tbHomNay/1000).toFixed(1) + 'K' : '0'; 
        headers[2].innerText = donHomNay; 
        headers[3].innerText = soDonCho; 
    }
    capNhatBadgeTyLe('badge-doanh-thu', doanhThuHomNay, doanhThuHomQua);
    capNhatBadgeTyLe('badge-gia-tri-tb', tbHomNay, tbHomQua);
    capNhatBadgeTyLe('badge-tong-don', donHomNay, donHomQua);

    capNhatTrackingKhachHang();
}

// 6. Hàm xử lý khi người dùng ấn chuyển trang
function chuyenTrangDH(page) {
    let tongSoTrang = Math.ceil(dsDonHang.length / soDongMoiTrangDH);
    if (page >= 1 && page <= tongSoTrang) {
        trangHienTaiDH = page;
        hienThiDonHang(); // Gọi lại hàm vẽ để thay đổi ngay lập tức
    }
}

// Chạy khi web mở
document.addEventListener('DOMContentLoaded', () => { layDuLieuDonHang(); });

// Biến toàn cục để lưu trữ biểu đồ (giúp reset biểu đồ khi có dữ liệu mới)
let chartDoanhThuThang = null;

function veBieuDoDoanhThu(dsDonHang) {
    let canvas = document.getElementById('bieuDoDoanhThu');
    if (!canvas) return;

    let nay = new Date();
    let thangNay = nay.getMonth();
    let namNay = nay.getFullYear();

    // Tính tháng trước (Tự động lùi năm nếu hiện tại là tháng 1)
    let qua = new Date();
    qua.setMonth(nay.getMonth() - 1);
    let thangTruoc = qua.getMonth();
    let namTruoc = qua.getFullYear();

    // Tạo mảng 31 ngày (từ 1 đến 31) để làm trục ngang X
    let labels = Array.from({length: 31}, (_, i) => i + 1);
    
    // Mảng chứa tiền của 31 ngày (ban đầu bằng 0 hết)
    let dataThangNay = new Array(31).fill(0);
    let dataThangTruoc = new Array(31).fill(0);

    // Bóc tách Database
    dsDonHang.forEach(don => {
        let d = new Date(don.thoiGian);
        let ngayHienTai = d.getDate(); // Ngày mấy (1-31)
        let indexNgay = ngayHienTai - 1; // Vị trí trong mảng (0-30)

        if (d.getMonth() === thangNay && d.getFullYear() === namNay) {
            dataThangNay[indexNgay] += don.tongTien;
        } else if (d.getMonth() === thangTruoc && d.getFullYear() === namTruoc) {
            dataThangTruoc[indexNgay] += don.tongTien;
        }
    });

    // Nếu biểu đồ đã tồn tại thì hủy nó đi để vẽ lại bản mới nhất
    if (chartDoanhThuThang) {
        chartDoanhThuThang.destroy();
    }

    // Vẽ biểu đồ 2 đường (Line Chart)
    let ctx = canvas.getContext('2d');
    chartDoanhThuThang = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Tháng này',
                    data: dataThangNay,
                    borderColor: '#a73200', // Màu cam đậm
                    backgroundColor: 'rgba(167, 50, 0, 0.1)', // Đổ bóng mờ dưới đường
                    borderWidth: 3,
                    tension: 0.4, // Độ cong mềm mại
                    fill: true,
                    pointBackgroundColor: '#fff',
                    pointBorderColor: '#a73200',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                },
                {
                    label: 'Tháng trước',
                    data: dataThangTruoc,
                    borderColor: '#d1d5db', // Màu xám nhạt
                    borderWidth: 3,
                    borderDash: [5, 5], // Đường đứt nét (Dash)
                    tension: 0.4, // Độ cong mềm mại
                    fill: false,
                    pointRadius: 0, // Ẩn các chấm tròn của tháng trước cho đỡ rối
                    pointHoverRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: { display: false }, // Đã có chú thích HTML ở trên nên tắt đi
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) label += ': ';
                            if (context.parsed.y !== null) {
                                label += context.parsed.y.toLocaleString() + 'đ';
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10000000, // Hạ mức trần xuống 10 Triệu/ngày
                    grid: { borderDash: [4, 4], color: '#f3f4f6' },
                    ticks: {
                        stepSize: 2000000, // Bước nhảy 2 Triệu cho đẹp mắt
                        callback: function(value) {
                            if (value >= 1000000) return (value / 1000000) + 'M';
                            if (value >= 1000) return (value / 1000) + 'K';
                            return value;
                        }
                    }
                },
                x: {
                    grid: { display: false },
                    title: { display: true, text: 'Ngày trong tháng', color: '#9ca3af', font: {size: 10} }
                }
            }
        }
    });
}

// =========================================================
// QUẢN LÝ MÓN BÁN CHẠY (BEST SELLER)
// =========================================================

function moModalDanhSachBanChay() {
    renderDanhSachBanChay();
    document.getElementById('modal-ds-banchay').classList.remove('hidden');
}

function dongModalDanhSachBanChay() {
    document.getElementById('modal-ds-banchay').classList.add('hidden');
}

// Vẽ danh sách xem
function renderDanhSachBanChay() {
    let container = document.getElementById('list-ds-banchay');
    container.innerHTML = '';
    
    let dsBC = dsMon.filter(m => m.banChay === true || m.banChay === 1);
    
    if(dsBC.length === 0) {
        container.innerHTML = '<div class="col-span-2 text-center text-gray-400 font-bold py-10">Chưa có món nào được đánh dấu Bán chạy!</div>';
        return;
    }
    
    dsBC.forEach(m => {
        container.innerHTML += `
            <div class="flex items-center gap-4 p-4 border border-gray-100 rounded-2xl bg-gray-50/50 hover:bg-orange-50/30 transition-colors">
                <img src="${m.img}" class="w-14 h-14 rounded-full object-cover shadow-sm">
                <div>
                    <h4 class="font-black text-sm text-gray-800">${m.ten}</h4>
                    <span class="text-xs text-[#a73200] font-black">${m.gia.toLocaleString()}đ</span>
                </div>
            </div>
        `;
    });
}

function moModalChonBanChay() {
    renderChonBanChay();
    document.getElementById('modal-chon-banchay').classList.remove('hidden');
}

function dongModalChonBanChay() {
    document.getElementById('modal-chon-banchay').classList.add('hidden');
    // Khi bấm Hoàn tất, render lại cả 2 giao diện bên dưới lập tức
    renderDanhSachBanChay();
    hienThiMon();
}

// Vẽ danh sách tick box
function renderChonBanChay() {
    let container = document.getElementById('list-chon-banchay');
    container.innerHTML = '';
    
    dsMon.forEach(m => {
        let isChecked = (m.banChay === true || m.banChay === 1) ? 'checked' : '';
        container.innerHTML += `
            <label class="flex items-center justify-between p-3 border border-gray-100 rounded-xl cursor-pointer hover:bg-orange-50 transition-colors">
                <div class="flex items-center gap-4">
                    <img src="${m.img}" class="w-10 h-10 rounded-full object-cover shadow-sm">
                    <span class="font-bold text-gray-800 text-sm">${m.ten}</span>
                </div>
                <input type="checkbox" ${isChecked} onchange="toggleBanChay('${m.ten}', this.checked)" class="w-5 h-5 text-[#a73200] bg-gray-100 border-gray-300 rounded focus:ring-[#a73200] cursor-pointer">
            </label>
        `;
    });
}

// Gửi thẳng vào DB khi vừa tick và Render lại ngay lập tức
async function toggleBanChay(tenMon, isChecked) {
    try {
        // 1. Bắn API lưu ngầm vào SQL Server ngay lập tức
        let response = await fetch('http://localhost:3000/api/sanpham/banchay', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ten: tenMon, banChay: isChecked })
        });
        
        let data = await response.json();
        
        if (data.success) {
            // 2. Nếu DB lưu thành công, cập nhật ngay vào bộ nhớ RAM của web
            let mon = dsMon.find(m => m.ten === tenMon);
            if (mon) {
                // Đồng bộ boolean từ UI vào RAM
                mon.banChay = isChecked; 
            }
            
            // 3. Tự động vẽ lại danh sách xem (phía sau) để nó mọc lên luôn
            renderDanhSachBanChay();
            
            // 4. Tự động vẽ lại các thẻ món ăn ngoài màn hình chính luôn
            hienThiMon();
            
            console.log(`Đã cập nhật ${tenMon} thành Bán chạy: ${isChecked}`);
        } else {
            console.error("Lỗi từ máy chủ:", data.message);
            hienThiThongBao("Không thể lưu vào Database, vui lòng kiểm tra lại backend!");
        }
    } catch(e) {
        console.error("Lỗi cập nhật CSDL món bán chạy", e);
    }
}

// HÀM CẬP NHẬT GIAO DIỆN THEO QUYỀN (ADMIN HOẶC KHÁCH HÀNG)
function capNhatGiaoDienNguoiDung(user) {
    // 1. CẬP NHẬT TÊN HIỂN THỊ TRÊN TOPBAR
    if (document.getElementById('ten-nguoi-dung')) {
        if (user.role === 'admin') {
            document.getElementById('ten-nguoi-dung').innerText = "Admin";
        } else {
            // Ưu tiên tenKH từ SQL Server, nếu không có mới dùng ten
            document.getElementById('ten-nguoi-dung').innerText = user.tenKH || user.ten || "Khách hàng";
        }
    }

    // ==========================================
    // 2. PHÂN QUYỀN GIAO DIỆN (ADMIN VS KHÁCH)
    // ==========================================
    if (user.role === 'admin') {
        // --- CHẾ ĐỘ ADMIN ---
        // Hiện các mục quản lý hệ thống
        if (document.getElementById('nav-kho')) document.getElementById('nav-kho').classList.remove('hidden');
        if (document.getElementById('nav-nv')) document.getElementById('nav-nv').classList.remove('hidden');
        if (document.getElementById('nav-kh')) document.getElementById('nav-kh').classList.remove('hidden');
        if (document.getElementById('nav-dh')) document.getElementById('nav-dh').classList.remove('hidden');
        
        // Hiện nút hỗ trợ dành riêng cho Admin (Xem danh sách)
        if (document.getElementById('nav-ho-tro-admin')) {
            document.getElementById('nav-ho-tro-admin').classList.remove('hidden');
            document.getElementById('nav-ho-tro-admin').classList.add('flex');
        }

        // Hiện các nút chức năng Admin trên màn hình POS
        if (document.getElementById('btn-them-mon')) document.getElementById('btn-them-mon').classList.remove('hidden');
        if (document.getElementById('btn-ban-chay')) document.getElementById('btn-ban-chay').classList.remove('hidden');
        if (document.getElementById('btn-chuong-thong-bao')) document.getElementById('btn-chuong-thong-bao').classList.remove('hidden');

        // ẨN các mục dành riêng cho Khách hàng
        if (document.getElementById('nav-donhang-kh')) document.getElementById('nav-donhang-kh').classList.add('hidden');
        if (document.getElementById('nav-profile-kh')) document.getElementById('nav-profile-kh').classList.add('hidden');
        if (document.getElementById('nav-ho-tro-kh')) document.getElementById('nav-ho-tro-kh').classList.add('hidden');
        
        if (document.getElementById('text-nav-pos')) document.getElementById('text-nav-pos').innerText = "Giao dịch (POS)";
    } 
    else {
        // --- CHẾ ĐỘ KHÁCH HÀNG ---
        // Ẩn các mục quản lý của Admin
        if (document.getElementById('nav-kho')) document.getElementById('nav-kho').classList.add('hidden');
        if (document.getElementById('nav-nv')) document.getElementById('nav-nv').classList.add('hidden');
        if (document.getElementById('nav-kh')) document.getElementById('nav-kh').classList.add('hidden');
        if (document.getElementById('nav-dh')) document.getElementById('nav-dh').classList.add('hidden');
        if (document.getElementById('nav-ho-tro-admin')) document.getElementById('nav-ho-tro-admin').classList.add('hidden');

        // ẨN các nút chức năng Admin trên màn hình POS
        if (document.getElementById('btn-them-mon')) document.getElementById('btn-them-mon').classList.add('hidden');
        if (document.getElementById('btn-ban-chay')) document.getElementById('btn-ban-chay').classList.add('hidden');
        if (document.getElementById('btn-chuong-thong-bao')) document.getElementById('btn-chuong-thong-bao').classList.add('hidden');

        // HIỆN các mục dành riêng cho Khách hàng
        let navDonHangKH = document.getElementById('nav-donhang-kh');
        if (navDonHangKH) { navDonHangKH.classList.remove('hidden'); navDonHangKH.classList.add('flex'); }
        
        let navProfileKH = document.getElementById('nav-profile-kh');
        if (navProfileKH) { navProfileKH.classList.remove('hidden'); navProfileKH.classList.add('flex'); }
        
        let navHoTroKH = document.getElementById('nav-ho-tro-kh');
        if (navHoTroKH) { navHoTroKH.classList.remove('hidden'); navHoTroKH.classList.add('flex'); }

        if (document.getElementById('text-nav-pos')) document.getElementById('text-nav-pos').innerText = "Đặt món";
    }
}

// Biến toàn cục giữ nguyên chữ nếu Admin chuyển sang Tab Kho
let boNhoThemMon = { ten: '', gia: '', img: '', loai: 'caphe', nl1: '', luong1: '', nl2: '', luong2: '', nl3: '', luong3: '' };

function luuTamBoNho() {
    boNhoThemMon.ten = document.getElementById('tm-ten').value;
    boNhoThemMon.gia = document.getElementById('tm-gia').value;
    boNhoThemMon.img = document.getElementById('tm-img').value;
    boNhoThemMon.loai = document.getElementById('tm-loai').value;
    boNhoThemMon.nl1 = document.getElementById('tm-nl1').value;
    boNhoThemMon.luong1 = document.getElementById('tm-luong1').value;
    boNhoThemMon.nl2 = document.getElementById('tm-nl2').value;
    boNhoThemMon.luong2 = document.getElementById('tm-luong2').value;
    boNhoThemMon.nl3 = document.getElementById('tm-nl3').value;
    boNhoThemMon.luong3 = document.getElementById('tm-luong3').value;
}

function moModalThemMon() {
    document.getElementById('tm-ten').value = boNhoThemMon.ten;
    document.getElementById('tm-gia').value = boNhoThemMon.gia;
    document.getElementById('tm-img').value = boNhoThemMon.img;
    document.getElementById('tm-loai').value = boNhoThemMon.loai;
    document.getElementById('tm-nl1').value = boNhoThemMon.nl1;
    document.getElementById('tm-luong1').value = boNhoThemMon.luong1;
    document.getElementById('tm-nl2').value = boNhoThemMon.nl2;
    document.getElementById('tm-luong2').value = boNhoThemMon.luong2;
    document.getElementById('tm-nl3').value = boNhoThemMon.nl3;
    document.getElementById('tm-luong3').value = boNhoThemMon.luong3;
    
    let datalist = document.getElementById('dl-nguyenlieu');
    datalist.innerHTML = '';
    if (typeof dsKho !== 'undefined') {
        dsKho.forEach(nl => { datalist.innerHTML += `<option value="${nl.ten}">`; });
    }
    
    document.getElementById('modal-them-mon').classList.remove('hidden');
}

function dongModalThemMon() {
    luuTamBoNho(); // Lưu lại chữ trước khi đóng
    document.getElementById('modal-them-mon').classList.add('hidden');
}

async function xacNhanThemMon() {
    luuTamBoNho();
    if(!boNhoThemMon.ten || !boNhoThemMon.gia) return hienThiThongBao("Vui lòng nhập Tên và Giá!");
    
    try {
        let response = await fetch('http://localhost:3000/api/sanpham', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            // Gửi nguyên cục boNhoThemMon lên kèm parse số
            body: JSON.stringify({
                ten: boNhoThemMon.ten,
                gia: parseInt(boNhoThemMon.gia),
                img: boNhoThemMon.img,
                loai: boNhoThemMon.loai,
                nguyenLieu: boNhoThemMon.nl1,
                luongNguyenLieu: parseFloat(boNhoThemMon.luong1) || 0,
                nguyenLieu2: boNhoThemMon.nl2,
                luong2: parseFloat(boNhoThemMon.luong2) || 0,
                nguyenLieu3: boNhoThemMon.nl3,
                luong3: parseFloat(boNhoThemMon.luong3) || 0
            })
        });
        
        // Đọc kết quả từ Backend trả về
        let data = await response.json();
        
        if (data.success) {
            // 👉 ĐÃ THAY THẾ ALERT BẰNG MODAL GIAO DIỆN
            document.getElementById('tb-them-mon-chitiet').innerHTML = `Món <span class="font-bold text-[#a73200]">${boNhoThemMon.ten}</span> đã được cập nhật vào Menu.`;
            document.getElementById('modal-thong-bao-them-mon').classList.remove('hidden');

            boNhoThemMon = { ten: '', gia: '', img: '', loai: 'caphe', nguyenLieu: '', luong: '' }; // Xóa trắng bộ nhớ
            dongModalThemMon(); // Đóng form nhập liệu
            layDuLieuTuDatabase(); // Load lại Menu để hiện món mới ngay lập tức
        } else {
            hienThiThongBao("❌ Lỗi từ Database: " + data.message);
        }
    } catch(e) { 
        console.error(e); 
        hienThiThongBao("Không kết nối được tới Server!");
    }
}

// ==========================================
// LOGIC SỬA MÓN ĂN TRỰC TIẾP TRÊN POS
// ==========================================
function moModalSuaMon(ten, gia, img) {
    // Đổ dữ liệu hiện tại lên Form
    document.getElementById('sua-ten-cu').value = ten; // Lưu ngầm tên cũ
    document.getElementById('sua-ten').value = ten;
    document.getElementById('sua-gia').value = gia;
    document.getElementById('sua-img').value = img;
    
    // Hiện bảng lên
    document.getElementById('modal-sua-mon').classList.remove('hidden');
}

function dongModalSuaMon() {
    document.getElementById('modal-sua-mon').classList.add('hidden');
}

async function xacNhanSuaMon() {
    let tenCu = document.getElementById('sua-ten-cu').value;
    let tenMoi = document.getElementById('sua-ten').value.trim();
    let giaMoi = document.getElementById('sua-gia').value;
    let imgMoi = document.getElementById('sua-img').value.trim();

    if (!tenMoi || !giaMoi) return hienThiThongBao("Tên và giá không được để trống!");

    try {
        // Gửi lệnh lên Database
        let response = await fetch('http://localhost:3000/api/sanpham/edit', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                tenCu: tenCu, 
                tenMoi: tenMoi, 
                giaMoi: parseInt(giaMoi), 
                imgMoi: imgMoi 
            })
        });

        let data = await response.json();

        if (data.success) {
            dongModalSuaMon();
            // Lấy lại dữ liệu từ DB để giao diện cập nhật ngay lập tức
            layDuLieuTuDatabase(); 
            hienThiThongBao(`Đã cập nhật thành công món: ${tenMoi}`);
        } else {
            hienThiThongBao("❌ Lỗi từ Database: " + data.message);
        }
    } catch (e) {
        console.error(e);
        hienThiThongBao("Lỗi kết nối đến Server!");
    }
}

// ==========================================
// LOGIC THÔNG BÁO HÓA ĐƠN GẦN ĐÂY
// ==========================================
function capNhatThongBao() {
    let container = document.getElementById('danh-sach-thongbao');
    let badge = document.getElementById('badge-thongbao');
    
    if (!container || typeof dsDonHang === 'undefined') return;

    // 1. LẤY TOÀN BỘ ĐƠN TRONG DATABASE
    let danhSachDon = [...dsDonHang].sort((a, b) => new Date(b.thoiGian) - new Date(a.thoiGian));

    // 2. KHI KHÔNG CÓ BẤT KỲ ĐƠN NÀO TRONG DATABASE
    if (danhSachDon.length === 0) {
        container.innerHTML = '<div class="p-6 text-center text-gray-400 text-sm">Chưa có hóa đơn nào được thanh toán.</div>';
        if (badge) badge.style.display = 'none'; // Ẩn chuông bằng lệnh mạnh nhất
        return;
    }

    // 3. ĐỒNG BỘ SỐ LƯỢNG: Chuông hiện ĐÚNG TỔNG SỐ đơn trong DB
    if (badge) {
        badge.innerText = danhSachDon.length;
        badge.style.display = 'flex'; // Mở chuông
    }

    // 4. VẼ TOÀN BỘ ĐƠN HÀNG RA DANH SÁCH (F5 KHÔNG MẤT)
    container.innerHTML = '';
    danhSachDon.forEach(don => {
        let msp = [];
        try { 
            msp = (typeof don.sanPham === 'string') ? JSON.parse(don.sanPham) : don.sanPham; 
            if(!Array.isArray(msp)) msp = []; 
        } catch(e) { msp = []; }
        
        let tomTatMon = msp.map(m => `${m.sl}x ${m.ten}`).join(', ') || 'Đơn hàng mới';
        
        let dateObj = new Date(don.thoiGian);
        let timeString = dateObj.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'});
        let dateString = dateObj.toLocaleDateString('vi-VN', {day: '2-digit', month: '2-digit'});

        container.innerHTML += `
            <div class="p-4 border-b border-gray-100 flex justify-between items-start hover:bg-gray-50 cursor-pointer transition-colors">
                <div class="w-full">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-green-600 text-xs font-bold flex items-center gap-1">
                            <span class="material-symbols-outlined text-[14px]">check_circle</span> Đã thu tiền
                        </span>
                        <span class="text-gray-400 text-[10px] font-medium">${timeString} - ${dateString}</span>
                    </div>
                    <p class="text-xs text-gray-600 mb-2 truncate" title="${tomTatMon}">${tomTatMon}</p>
                    <p class="text-sm font-black text-[#a73200]">+${don.tongTien.toLocaleString()}đ</p>
                </div>
            </div>
        `;
    });
}

document.addEventListener('click', function(event) {
    let dropdown = document.getElementById('dropdown-thongbao');
    let btnChuong = dropdown ? dropdown.parentElement : null;
    
    if (btnChuong && !btnChuong.contains(event.target)) {
        dropdown.classList.add('hidden');
    }
});

function timKiemKhachHang() {
    trangHienTaiKH = 1; // Reset về trang 1 khi gõ tìm kiếm
    hienThiKhachHang();
}

function timKiemDonHang() {
    trangHienTaiDH = 1; 
    hienThiDonHang();
}

function dongModalThongBaoNhapKho() {
    document.getElementById('modal-thong-bao-nhap-kho').classList.add('hidden');
}

function dongModalThongBaoKM() { document.getElementById('modal-thong-bao-khuyen-mai').classList.add('hidden'); }
function dongModalThongBaoTT() { document.getElementById('modal-thong-bao-thanh-toan').classList.add('hidden'); }

function dongModalThongBaoNghi() { 
    document.getElementById('modal-thong-bao-nghi').classList.add('hidden'); 
}

function dongModalThongBaoThemMon() {
    document.getElementById('modal-thong-bao-them-mon').classList.add('hidden');
}

// ==========================================
// CHỨC NĂNG XÓA MÓN ĂN (100% DATABASE)
// ==========================================
function moModalXoaMonXacNhan() {
    let tenMon = document.getElementById('sua-ten-cu').value;
    document.getElementById('ten-mon-sap-xoa').innerText = tenMon;
    document.getElementById('modal-xac-nhan-xoa-mon').classList.remove('hidden');
}

function dongModalXoaMonXacNhan() {
    document.getElementById('modal-xac-nhan-xoa-mon').classList.add('hidden');
}

function dongModalThongBaoXoaMon() {
    document.getElementById('modal-thong-bao-xoa-mon').classList.add('hidden');
}

async function xacNhanXoaMon() {
    let tenMon = document.getElementById('sua-ten-cu').value;

    try {
        // Gửi lệnh DELETE lên Server
        let response = await fetch(`http://localhost:3000/api/sanpham/${encodeURIComponent(tenMon)}`, {
            method: 'DELETE'
        });

        let data = await response.json();

        if (data.success) {
            // 1. Đóng các bảng hỏi và bảng sửa
            dongModalXoaMonXacNhan();
            dongModalSuaMon();

            // 2. Hiện thông báo thành công đẹp mắt
            document.getElementById('tb-xoa-mon-chitiet').innerHTML = `Món <span class="font-bold text-[#a73200]">${tenMon}</span> đã được xóa khỏi hệ thống.`;
            document.getElementById('modal-thong-bao-xoa-mon').classList.remove('hidden');

            // 3. Tải lại Menu từ Database ngay lập tức
            layDuLieuTuDatabase();
        } else {
            hienThiThongBao("❌ Lỗi: " + data.message);
        }
    } catch (e) {
        console.error(e);
        hienThiThongBao("Lỗi kết nối Server!");
    }
}

function dongModalThongBaoThemKH() {
    document.getElementById('modal-thong-bao-them-kh').classList.add('hidden');
}

function dongModalThongBaoThemNL() {
    document.getElementById('modal-thong-bao-them-nl').classList.add('hidden');
}

function dongModalThongBaoThemNVMoi() {
    document.getElementById('modal-thong-bao-them-nv-moi').classList.add('hidden');
}

// ==========================================
// LOGIC XÓA NHÂN VIÊN (REAL-TIME DATABASE)
// ==========================================

function moModalXoaNVXacNhan() {
    let tenNV = document.getElementById('hs-ten').value;
    document.getElementById('ten-nv-sap-xoa').innerText = tenNV;
    document.getElementById('modal-xac-nhan-xoa-nv').classList.remove('hidden');
}

function dongModalXoaNVXacNhan() {
    document.getElementById('modal-xac-nhan-xoa-nv').classList.add('hidden');
}

async function xacNhanXoaNhanVien() {
    let maNV = document.getElementById('hs-ma').value; // Lấy mã nhân viên đang mở trong hồ sơ

    try {
        let response = await fetch(`http://localhost:3000/api/nhanvien/${maNV}`, {
            method: 'DELETE'
        });

        let data = await response.json();

        if (data.success) {
            // 1. Đóng toàn bộ các Modal đang mở
            dongModalXoaNVXacNhan();
            dongModalHoSo();

            // 2. Hiển thị thông báo thành công (Sử dụng Modal thông báo chung bác đã có hoặc alert)
            // Ở đây tôi dùng lại Modal thông báo nhân sự mới bác đã tạo ở bước trước cho đồng bộ
            let tbChitiet = document.getElementById('tb-them-nv-chitiet');
            if(tbChitiet) {
                document.querySelector('#modal-thong-bao-them-nv-moi h3').innerText = "Đã xóa hồ sơ!";
                tbChitiet.innerHTML = `Nhân viên có mã <b>${maNV}</b> đã bị xóa khỏi hệ thống.`;
                document.getElementById('modal-thong-bao-them-nv-moi').classList.remove('hidden');
            }

            // 3. Tải lại danh sách nhân viên ngay lập tức để giao diện biến mất người đó
            layDuLieuNhanVien();
        } else {
            hienThiThongBao("❌ Lỗi: " + data.message);
        }
    } catch (e) {
        console.error(e);
        hienThiThongBao("Lỗi kết nối Server!");
    }
}

function dongModalThongBaoSuaNV() {
    document.getElementById('modal-thong-bao-sua-nv').classList.add('hidden');
}

function dongModalLoiDangNhap() {
    document.getElementById('modal-loi-dang-nhap').classList.add('hidden');
}

function dongModalChaoKhachHang() {
    document.getElementById('modal-chao-khach-hang').classList.add('hidden');
}

function dongModalThongBaoDangKy() {
    // 1. Đóng cái bảng thông báo này lại
    document.getElementById('modal-thong-bao-dang-ky').classList.add('hidden');
    
    // 2. Chuyển luôn màn hình từ Đăng Ký về lại Đăng Nhập cho khách tiện thao tác 
    // (Bác có thể thay bằng cái hàm chuyển màn hình mà bác đang có sẵn nhé)
    let loginForm = document.getElementById('box-dang-nhap'); // ID div đăng nhập của bác
    let registerForm = document.getElementById('register-form'); // ID div đăng ký của bác
    if (loginForm && registerForm) {
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
}

function dongModalLoiDangKy() {
    document.getElementById('modal-loi-dang-ky').classList.add('hidden');
}

// ==========================================
// CHỨC NĂNG ĐỔI MẬT KHẨU
// ==========================================

// Chuyển qua lại giữa các form
function hienThiFormDoiMatKhau() {
    document.getElementById('box-dang-nhap').classList.add('hidden');
    document.getElementById('box-dang-ky').classList.add('hidden');
    document.getElementById('box-doi-mat-khau').classList.remove('hidden');
}

function quayLaiDangNhapTuDoiMK() {
    document.getElementById('box-doi-mat-khau').classList.add('hidden');
    document.getElementById('box-dang-ky').classList.add('hidden');
    document.getElementById('box-dang-nhap').classList.remove('hidden');
}

function dongModalThongBaoDMK() {
    document.getElementById('modal-thong-bao-dmk').classList.add('hidden');
    quayLaiDangNhapTuDoiMK(); // Đóng thông báo xong thì quay về form login luôn
}

async function xuLyDoiMatKhau() {
    let sdt = document.getElementById('dmk-sdt').value.trim();
    let mkCu = document.getElementById('dmk-cu').value;
    let mkMoi = document.getElementById('dmk-moi').value;
    let mkXacNhan = document.getElementById('dmk-xacnhan').value;

    // Tái sử dụng cái Modal Lỗi Đăng Ký bác đã tạo ở bước trước để báo lỗi cho ngầu
    let modalLoi = document.getElementById('modal-loi-dang-ky');
    let textLoi = document.getElementById('tb-loi-dang-ky-chitiet');

    if (!sdt || !mkCu || !mkMoi || !mkXacNhan) {
        textLoi.innerText = "Vui lòng nhập đầy đủ thông tin!";
        modalLoi.classList.remove('hidden');
        return;
    }

    if (mkMoi !== mkXacNhan) {
        textLoi.innerText = "Mật khẩu xác nhận không khớp với mật khẩu mới!";
        modalLoi.classList.remove('hidden');
        return;
    }

    try {
        let response = await fetch('http://localhost:3000/api/khachhang/doimatkhau', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sdt: sdt, matKhauCu: mkCu, matKhauMoi: mkMoi })
        });

        let data = await response.json();

        if (data.success) {
            // Hiện Modal thành công
            document.getElementById('modal-thong-bao-dmk').classList.remove('hidden');
            
            // Xóa trắng dữ liệu
            document.getElementById('dmk-sdt').value = '';
            document.getElementById('dmk-cu').value = '';
            document.getElementById('dmk-moi').value = '';
            document.getElementById('dmk-xacnhan').value = '';
        } else {
            // Báo lỗi từ server (Ví dụ sai mk cũ)
            textLoi.innerText = data.message;
            modalLoi.classList.remove('hidden');
        }
    } catch (error) {
        textLoi.innerText = "Lỗi kết nối đến Server!";
        modalLoi.classList.remove('hidden');
    }
}

// =========================================================
// HỆ THỐNG THEO DÕI ĐƠN HÀNG (REAL-TIME TRACKING)
// =========================================================

// Biến toàn cục để nhớ khách đang click xem đơn nào
let donHangDangXemTracking = null;

function capNhatTrackingKhachHang(maDonCanXem = null) {
    if (!khachHangDangNhap || document.getElementById('donhang-kh').classList.contains('hidden')) return;

    let sdtKhach = khachHangDangNhap.sdt;
    let container = document.getElementById('tracking-container');
    if (!container) return;
    
    // Lấy toàn bộ đơn của khách, mới nhất xếp lên đầu
    let myOrders = dsDonHang.filter(d => d.sdtKhach === sdtKhach).sort((a,b) => new Date(b.thoiGian) - new Date(a.thoiGian));

    if (myOrders.length === 0) {
        container.innerHTML = `<div class="w-full flex items-center justify-center h-96 bg-white rounded-3xl"><div class="text-center"><span class="material-symbols-outlined text-6xl text-gray-200 mb-4">inbox</span><h3 class="text-xl font-bold text-gray-400">Bạn chưa có đơn hàng nào</h3></div></div>`;
        return;
    }

    // XÁC ĐỊNH ĐƠN HÀNG CẦN HIỂN THỊ BÊN TRÁI
    let donHienTai;
    if (maDonCanXem) {
        donHienTai = myOrders.find(d => d.maDon === maDonCanXem);
        donHangDangXemTracking = maDonCanXem;
    } else if (donHangDangXemTracking) {
        donHienTai = myOrders.find(d => d.maDon === donHangDangXemTracking) || myOrders[0];
    } else {
        donHienTai = myOrders[0];
        donHangDangXemTracking = donHienTai.maDon;
    }

    if (!donHienTai) return;

    // ==========================================
    // XỬ LÝ KHỐI BÊN TRÁI (TIẾN ĐỘ & CHI TIẾT)
    // ==========================================
    
    // Kiểm tra xem đơn này là đặt App hay thu tại quầy
    let isDonPOS = (donHienTai.phiShip === 0 || donHienTai.loaiDon === 'POS');
    let phiShipHienThi = isDonPOS ? 0 : 15000;

    document.getElementById('track-madon').innerText = `Đơn hàng ${donHienTai.maDon}`; // 👉 Đã sửa lỗi ##

    // TÌM ĐÚNG THẺ ĐỂ ẨN/HIỆN THANH TIẾN ĐỘ BẰNG CÁCH AN TOÀN
    let khungTienDo = document.getElementById('track-badge-container');
    if (khungTienDo) {
        let theCha = khungTienDo.closest('.bg-white'); 
        if (theCha) {
            // NẾU LÀ ĐƠN TẠI QUẦY (POS) -> ẨN THANH TRACKING
            if (isDonPOS) {
                theCha.style.display = 'none'; 
            } 
            // NẾU LÀ ĐƠN APP -> HIỆN THANH TRACKING VÀ CHO NHẢY ĐÈN
            else {
                theCha.style.display = 'block'; 

                let thoiGianHienTai = new Date().getTime();
                let thoiGianTao = new Date(donHienTai.thoiGian).getTime();
                let giayDaQua = Math.floor((thoiGianHienTai - thoiGianTao) / 1000);

                let thoiGianHoanThanh = thoiGianTao + (95 * 1000);
                let thoiGianGiaoDuKien = thoiGianHoanThanh + (30 * 60 * 1000);
                let dateDk = new Date(thoiGianGiaoDuKien);
                let gioDk = dateDk.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'});

                document.getElementById('track-thoigian').innerText = `Dự kiến giao lúc ${gioDk} • Hôm nay`;

                let badgeText = "Quán đã nhận đơn", badgeIcon = "receipt_long", badgeClass = "bg-yellow-100 text-yellow-600", progressWidth = "0%";
                
                // Tính toán trạng thái hiển thị
                if (giayDaQua >= 695) { badgeText = "Đã giao thành công"; badgeIcon = "check_circle"; badgeClass = "bg-green-100 text-green-600"; progressWidth = "100%"; }
                else if (giayDaQua >= 95) { badgeText = "Shipper đang giao hàng"; badgeIcon = "two_wheeler"; badgeClass = "bg-blue-100 text-blue-600"; progressWidth = "66%"; }
                else if (giayDaQua >= 35) { badgeText = "Barista đang pha chế"; badgeIcon = "coffee_maker"; badgeClass = "bg-[#ff794b]/10 text-[#ff794b]"; progressWidth = "33%"; }

                document.getElementById('track-badge-text').innerText = badgeText;
                document.getElementById('track-badge-icon').innerText = badgeIcon;
                document.getElementById('track-badge-container').className = `px-4 py-2.5 rounded-xl text-sm font-black flex items-center gap-2 ${badgeClass}`;
                document.getElementById('track-progress-bar').style.width = progressWidth;

                // Bật tắt đèn cho 4 cục tròn
                let steps = [
                    { id: 1, activeAt: 0, passedAt: 35 },
                    { id: 2, activeAt: 35, passedAt: 95 },
                    { id: 3, activeAt: 95, passedAt: 695 },
                    { id: 4, activeAt: 695, passedAt: Infinity }
                ];

                steps.forEach(s => {
                    let elIcon = document.getElementById(`step-icon-${s.id}`);
                    let elText = document.getElementById(`step-text-${s.id}`);
                    if (!elIcon || !elText) return;

                    elIcon.className = "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ";
                    elText.className = "text-xs mt-2 transition-all duration-300 ";

                    if (giayDaQua >= s.passedAt) {
                        elIcon.className += "bg-[#a73200] text-white shadow-md";
                        elText.className += "font-bold text-gray-800";
                    } else if (giayDaQua >= s.activeAt) {
                        elIcon.className += "w-14 h-14 bg-[#ff794b] text-white shadow-lg shadow-orange-500/40 transform -translate-y-1";
                        elText.className += "font-black text-[#ff794b]";
                    } else {
                        elIcon.className += "bg-gray-50 text-gray-300 border border-gray-100";
                        elText.className += "font-bold text-gray-400";
                    }
                });
            }
        }
    }

    // --- HIỂN THỊ MÓN ĂN VÀ TÍNH TIỀN ---
    let listMon = "";
    let tamTinh = 0;
    let msp = [];
    try { msp = typeof donHienTai.sanPham === 'string' ? JSON.parse(donHienTai.sanPham) : donHienTai.sanPham; } catch(e){}
    
    msp.forEach(m => {
        tamTinh += m.gia * m.sl;
        listMon += `
        <div class="flex items-center justify-between bg-gray-50 p-4 rounded-2xl border border-gray-100/50 mb-3">
            <div class="flex items-center gap-4">
                <img src="${m.img}" class="w-16 h-16 rounded-xl object-cover shadow-sm">
                <div>
                    <h4 class="font-bold text-base text-gray-800">${m.ten}</h4>
                </div>
            </div>
            <div class="text-right">
                <p class="font-black text-[#a73200] text-base">${(m.gia * m.sl).toLocaleString()}đ</p>
                <p class="text-sm text-gray-400 font-bold mt-0.5">x${m.sl}</p>
            </div>
        </div>`;
    });
    
    let elChitietMon = document.getElementById('track-chitiet-mon');
    if(elChitietMon) elChitietMon.innerHTML = listMon;
    
    let tongCongTraKhach = donHienTai.tongTien + phiShipHienThi;

    if(document.getElementById('track-tamtinh')) document.getElementById('track-tamtinh').innerText = tamTinh.toLocaleString() + 'đ';
    if(document.getElementById('track-phigiao')) document.getElementById('track-phigiao').innerText = phiShipHienThi === 0 ? '0đ' : phiShipHienThi.toLocaleString() + 'đ';
    if(document.getElementById('track-tongcong')) document.getElementById('track-tongcong').innerText = tongCongTraKhach.toLocaleString() + 'đ';

    // ==========================================
    // XỬ LÝ DANH SÁCH LỊCH SỬ (CỘT PHẢI)
    // ==========================================
    let containerLichSu = document.getElementById('track-lich-su');
    if(!containerLichSu) return;
    
    let htmlLichSu = '';
    
    myOrders.forEach(o => {
        let isPOS_LS = (o.phiShip === 0 || o.loaiDon === 'POS');
        let phiLS = isPOS_LS ? 0 : 15000;
        
        let dateStr = new Date(o.thoiGian).toLocaleDateString('vi-VN', {day:'2-digit', month:'short', year:'numeric'}).replace('thg','Th');
        let monCu = []; try { monCu = typeof o.sanPham === 'string' ? JSON.parse(o.sanPham) : o.sanPham; } catch(e){}
        let monStr = monCu.map(m=>m.ten).join(', ');
        
        let tongTienLichSu = o.tongTien + phiLS;

        // Xử lý Badge lịch sử
        let giayDaQuaLS = Math.floor((new Date().getTime() - new Date(o.thoiGian).getTime()) / 1000);
        let badgeLS = "";
        
        if (isPOS_LS) {
            badgeLS = `<span class="bg-gray-50 text-gray-500 text-[10px] font-black px-3 py-1.5 rounded-lg border border-gray-100">Mua tại quầy</span>`;
        } else {
            if (giayDaQuaLS >= 695) {
                badgeLS = `<span class="bg-gray-50 text-gray-500 text-[10px] font-black px-3 py-1.5 rounded-lg border border-gray-100">Đã nhận hàng</span>`;
            } else if (giayDaQuaLS >= 95) {
                badgeLS = `<span class="bg-blue-50 text-blue-600 text-[10px] font-black px-3 py-1.5 rounded-lg border border-blue-100">Đang giao</span>`;
            } else if (giayDaQuaLS >= 35) {
                badgeLS = `<span class="bg-[#ff794b]/10 text-[#ff794b] text-[10px] font-black px-3 py-1.5 rounded-lg">Đang chuẩn bị</span>`;
            } else {
                badgeLS = `<span class="bg-yellow-50 text-yellow-600 text-[10px] font-black px-3 py-1.5 rounded-lg border border-yellow-100">Đã xác nhận</span>`;
            }
        }

        let isDangXem = (o.maDon === donHienTai.maDon);
        let borderClass = isDangXem ? "border-[#a73200] shadow-md ring-1 ring-[#a73200]/20" : "border-gray-100 hover:border-orange-100";

        // 👉 Đã sửa lỗi ## ở cột lịch sử luôn nhé
        htmlLichSu += `
        <div onclick="xemChiTietDonKhachHang('${o.maDon}')" class="bg-white rounded-3xl shadow-sm p-6 border ${borderClass} hover:shadow-md transition-all cursor-pointer group mb-4">
            <div class="flex justify-between items-center mb-4">
                <span class="text-xs font-bold text-gray-400">${dateStr}</span>
                ${badgeLS}
            </div>
            <h4 class="font-black text-gray-800 text-base mb-1 group-hover:text-[#a73200] transition-colors">${o.maDon}</h4>
            <p class="text-xs text-gray-500 truncate mb-4 font-medium">${monStr}</p>
            <p class="font-black text-[#a73200] text-base">${tongTienLichSu.toLocaleString()}đ</p>
        </div>`;
    });
    
    containerLichSu.innerHTML = htmlLichSu;
}

// Hàm kích hoạt khi khách click vào Lịch sử
function xemChiTietDonKhachHang(maDon) {
    capNhatTrackingKhachHang(maDon);
}

// Biến toàn cục để lưu trữ ưu đãi, giúp truyền data vào Modal không bị lỗi
let danhSachUuDaiHienTai = []; 

async function hienThiHoSoKhachHang() {
    if (!khachHangDangNhap) return;

    try {
        let res = await fetch('http://localhost:3000/api/khachhang');
        let result = await res.json();
        
        let dsKhach = Array.isArray(result) ? result : (result.data || []);
        let khFresh = dsKhach.find(k => String(k.sdt).trim() === String(khachHangDangNhap.sdt).trim());
        
        if (khFresh) {
            // Lấy đúng cột diemTichLuy
            khachHangDangNhap.diem = khFresh.diemTichLuy || 0; 
            khachHangDangNhap.hangThe = khFresh.hangThe;
            khachHangDangNhap.tenKH = khFresh.tenKH;
            khachHangDangNhap.avatar = khFresh.avatar;
        }
    } catch (error) {
        console.error("🔥 Lỗi kết nối Server:", error);
    }

    // ==========================================
    // TIẾN HÀNH ĐỔ DỮ LIỆU LÊN GIAO DIỆN
    // ==========================================
    let tenKhach = khachHangDangNhap.tenKH || khachHangDangNhap.ten || "Khách hàng"; 
    let sdtKhach = khachHangDangNhap.sdt || "Chưa có SĐT";
    let linkAvatar = khachHangDangNhap.avatar && khachHangDangNhap.avatar.trim() !== "" 
                     ? khachHangDangNhap.avatar : "https://i.pravatar.cc/150?img=12";
    
    let diemKhach = parseInt(khachHangDangNhap.diem || 0);
    let hangThe = (khachHangDangNhap.hangThe || 'Silver').toUpperCase();

    // 1. Đổ lên UI thông tin cá nhân
    let elTen = document.getElementById('prof-ui-ten'); if (elTen) elTen.innerText = tenKhach;
    let elSdt = document.getElementById('prof-ui-sdt'); if (elSdt) elSdt.innerText = sdtKhach;
    let elAvatar = document.getElementById('prof-ui-avatar'); if (elAvatar) elAvatar.src = linkAvatar;
    let elTier = document.getElementById('prof-tier'); if (elTier) elTier.innerText = hangThe + ' MEMBER';
    
    // 2. In điểm ra giao diện
    let elPoints = document.getElementById('prof-points'); 
    if (elPoints) elPoints.innerText = diemKhach.toLocaleString('vi-VN');

    // 3. Đổi màu nền thẻ tùy hạng
    let cardBg = document.getElementById('prof-card-bg');
    if (cardBg) {
        cardBg.className = "rounded-[2rem] p-8 text-white relative overflow-hidden shadow-xl transition-colors duration-500 bg-gradient-to-br ";
        if (hangThe === 'PLATINUM') {
            cardBg.className += "from-teal-700 to-teal-900"; // Xanh ngọc
        } else if (hangThe === 'GOLD') {
            cardBg.className += "from-yellow-400 to-yellow-600"; // Vàng
        } else {
            cardBg.className += "from-gray-300 to-gray-500"; // Bạc
        }
    }

    // 4. Đổ vào form chỉnh sửa cá nhân
    if (document.getElementById('prof-input-ten')) {
        document.getElementById('prof-input-ten').value = tenKhach;
        document.getElementById('prof-input-sdt').value = sdtKhach;
        if (document.getElementById('prof-input-avatar')) document.getElementById('prof-input-avatar').value = khachHangDangNhap.avatar || '';
    }

    // ==================================================
    // 👉 5. XỬ LÝ DỮ LIỆU ƯU ĐÃI (MẢNG DỮ LIỆU)
    // ==================================================
    danhSachUuDaiHienTai = []; // Reset mảng

    // Bốc dữ liệu từ giao diện Admin
    let tenKM = document.getElementById('km-ui-ten') ? document.getElementById('km-ui-ten').innerText : 'Khuyến mãi Cửa hàng';
    let giamGiaKM = document.getElementById('km-ui-giamgia') ? document.getElementById('km-ui-giamgia').innerText : '0';
    let motaKM = document.getElementById('km-ui-mota') ? document.getElementById('km-ui-mota').innerText : 'Áp dụng cho mọi hóa đơn. Không áp dụng cùng các chương trình khác.';
    let hsdKM = document.getElementById('km-ui-hsd') ? document.getElementById('km-ui-hsd').innerText : 'Không thời hạn';
    // 👉 Lấy số điểm thưởng của Khuyến mãi
    let diemKM = document.getElementById('km-ui-diem') ? document.getElementById('km-ui-diem').innerText : '0';

    // Ưu Đãi 1: Khuyến mãi chung (AI CŨNG THẤY)
    danhSachUuDaiHienTai.push({
        loai: 'promo',
        ten: tenKM,
        giatri: `GIẢM ${giamGiaKM}% CHO MỌI HÓA ĐƠN`,
        mota: motaKM,
        hsd: hsdKM,
        diemThuong: diemKM, // 👉 Lưu thêm điểm thưởng
        bgIcon: 'bg-orange-50 text-orange-600',
        bgCard: 'bg-orange-50/50 border-orange-100/50 hover:bg-orange-50',
        icon: 'local_offer'
    });

    // Ưu Đãi 2: Chương trình Loyalty (CHỈ PLATINUM MỚI THẤY)
    if (hangThe === 'PLATINUM') {
        let motaLoyalty = document.getElementById('loyalty-ui-mota') ? document.getElementById('loyalty-ui-mota').innerText : 'Đặc quyền cho khách hàng VIP';
        // 👉 Lấy số điểm thưởng của Loyalty
        let diemLoyalty = document.getElementById('loyalty-ui-diem') ? document.getElementById('loyalty-ui-diem').innerText : '120';
        
        danhSachUuDaiHienTai.push({
            loai: 'loyalty',
            ten: 'Đặc quyền Loyalty',
            giatri: 'QUÀ TẶNG DÀNH RIÊNG CHO VIP',
            mota: motaLoyalty,
            hsd: 'Vô thời hạn',
            diemThuong: diemLoyalty, // 👉 Lưu thêm điểm thưởng
            bgIcon: 'bg-purple-50 text-purple-600',
            bgCard: 'bg-purple-50/50 border-purple-100/50 hover:bg-purple-50',
            icon: 'workspace_premium'
        });
    }

    // Hàm phụ để vẽ HTML rút gọn (bấm vào là mở Modal chi tiết)
    function taoHTMLUuDai(uuDai, index) {
        return `
        <div onclick="moChiTietUuDai(${index})" class="flex items-center gap-4 p-4 rounded-2xl ${uuDai.bgCard} border group cursor-pointer transition-all">
            <div class="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm ${uuDai.bgIcon}">
                <span class="material-symbols-outlined">${uuDai.icon}</span>
            </div>
            <div class="flex-1 overflow-hidden">
                <h4 class="text-sm font-black text-gray-800">${uuDai.ten}</h4>
                <p class="text-[10px] font-bold text-gray-500 mt-0.5 truncate">${uuDai.giatri}</p>
            </div>
            <span class="material-symbols-outlined text-gray-300 group-hover:text-gray-800 transition-colors">chevron_right</span>
        </div>`;
    }

    // Đổ 2 ưu đãi đầu tiên ra màn hình Profile chính
    let uuDaiContainer = document.getElementById('prof-uu-dai-list');
    if (uuDaiContainer) {
        let htmlHienThi = '';
        let soLuongHienThi = danhSachUuDaiHienTai.length > 2 ? 2 : danhSachUuDaiHienTai.length;
        for (let i = 0; i < soLuongHienThi; i++) {
            htmlHienThi += taoHTMLUuDai(danhSachUuDaiHienTai[i], i);
        }
        uuDaiContainer.innerHTML = htmlHienThi;
    }
}

// Xử lý gửi API cập nhật xuống Database
async function xuLyLuuHoSoKhach() {
    let dataMoi = {
        sdt: document.getElementById('prof-input-sdt').value,
        tenKH: document.getElementById('prof-input-ten').value,
        avatar: document.getElementById('prof-input-avatar').value
    };

    try {
        let res = await fetch('http://localhost:3000/api/khachhang/capnhat-hoso', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(dataMoi)
        });
        let result = await res.json();
        
        if (result.success) {
            hienThiThongBao("Cập nhật thông tin thành công!");
            
            // 1. Cập nhật lại bộ nhớ ngay lập tức
            khachHangDangNhap.tenKH = dataMoi.tenKH; 
            khachHangDangNhap.avatar = dataMoi.avatar;
            
            // 2. Vẽ lại màn hình Hồ sơ
            hienThiHoSoKhachHang();
            
            // 3. Đổi luôn tên ở thanh Top bar (Kế bên cái chuông thông báo)
            let topBarName = document.getElementById('ten-nguoi-dung');
            if (topBarName) topBarName.innerText = dataMoi.tenKH;
            
            // 4. Gọi lại hàm lấy dữ liệu Khách Hàng (Đồng bộ danh sách bên Admin)
            if (typeof layDuLieuKhachHang === "function") layDuLieuKhachHang();
            
        } else {
            hienThiThongBao("Cập nhật thất bại: " + result.message);
        }
    } catch (e) {
        hienThiThongBao("Lỗi khi kết nối server!");
    }
}

// --- LOGIC ĐỔI ĐIỂM ---
function moModalDoiDiem() {
    document.getElementById('modal-doi-diem').classList.remove('hidden');
    document.getElementById('input-diem-doi').value = '';
    document.getElementById('output-tien-doi').value = '0đ';
}
function dongModalDoiDiem() { document.getElementById('modal-doi-diem').classList.add('hidden'); }

function tinhTienDoi() {
    let pts = parseInt(document.getElementById('input-diem-doi').value) || 0;
    let money = (pts / 1000) * 30000; // Tỷ lệ: 1000 điểm = 30.000đ
    document.getElementById('output-tien-doi').value = money.toLocaleString() + 'đ';
}

async function xacNhanDoiDiem() {
    let pts = parseInt(document.getElementById('input-diem-doi').value) || 0;
    if (pts <= 0 || pts > khachHangDangNhap.diem) {
        hienThiThongBaoChung("Số điểm không hợp lệ hoặc vượt quá số dư hiện tại!"); return;
    }
    
    let stk = document.getElementById('input-stk').value.trim();
    let nganHang = document.getElementById('input-ngan-hang').value.trim();
    if(stk === '' || nganHang === '') {
        hienThiThongBaoChung("Vui lòng nhập đủ thông tin ngân hàng!"); return;
    }

    // 1. Đóng form đổi điểm, bật Toast thông báo nổi ở góc phải
    dongModalDoiDiem();
    let toastCho = document.getElementById('toast-dang-xu-ly');
    if(toastCho) toastCho.classList.remove('hidden');

    // 2. Chạy đếm ngược 10 giây
    let giay = 10;
    let textGiay = document.getElementById('text-dem-nguoc-10s');
    if(textGiay) textGiay.innerText = giay;
    
    // 3. Gọi API ngầm trừ điểm xuống Database
    let apiSuccess = false;
    let errorMsg = "";
    try {
        let res = await fetch('http://localhost:3000/api/khachhang/doi-diem', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ sdt: khachHangDangNhap.sdt, diemTru: pts })
        });
        let result = await res.json();
        apiSuccess = result.success;
        errorMsg = result.message;
    } catch(e) { errorMsg = "Lỗi kết nối server!"; }

    // 4. Vòng lặp đếm ngược độc lập, khách hàng bấm đi đâu cũng không bị ảnh hưởng
    let cd = setInterval(() => {
        giay--;
        if(textGiay) textGiay.innerText = giay;
        
        if(giay <= 0) {
            clearInterval(cd);
            if(toastCho) toastCho.classList.add('hidden'); // Tắt Toast chờ
            
            if(apiSuccess) {
                // Trừ điểm ngay lập tức trên UI và Database
                khachHangDangNhap.diem -= pts;
                hienThiHoSoKhachHang(); 
                if (typeof layDuLieuKhachHang === "function") layDuLieuKhachHang();
                
                // Hiện Modal thông báo thành công dù khách đang ở tab nào
                let modalThanhCong = document.getElementById('modal-gd-thanh-cong');
                let textThanhCong = document.getElementById('text-gd-thanh-cong');
                if (textThanhCong) {
                    textThanhCong.innerText = `Số tiền ${((pts/1000)*30000).toLocaleString('vi-VN')}đ đã được giải ngân về STK ${stk} tại ngân hàng ${nganHang}.`;
                }
                if (modalThanhCong) modalThanhCong.classList.remove('hidden');
                
            } else {
                hienThiThongBaoChung("Giao dịch thất bại: " + errorMsg);
            }
        }
    }, 1000); // Đếm mỗi 1 giây
}

// Hàm tắt Modal thành công
function dongModalGDThanhCong() {
    let modal = document.getElementById('modal-gd-thanh-cong');
    if(modal) modal.classList.add('hidden');
}

// ==================================================
// CÁC HÀM XỬ LÝ MODAL ƯU ĐÃI
// ==================================================

function moDanhSachUuDai() {
    let listContainer = document.getElementById('modal-uu-dai-list');
    if (listContainer) {
        let htmlList = '';
        // Vẽ toàn bộ danh sách có trong mảng
        danhSachUuDaiHienTai.forEach((uuDai, index) => {
            htmlList += `
            <div onclick="moChiTietUuDai(${index})" class="flex items-center gap-4 p-4 rounded-2xl ${uuDai.bgCard} border group cursor-pointer transition-all bg-white shadow-sm">
                <div class="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center shadow-inner ${uuDai.bgIcon}">
                    <span class="material-symbols-outlined">${uuDai.icon}</span>
                </div>
                <div class="flex-1 overflow-hidden">
                    <h4 class="text-sm font-black text-gray-800">${uuDai.ten}</h4>
                    <p class="text-[10px] font-bold text-gray-500 mt-0.5">${uuDai.giatri}</p>
                    <p class="text-[10px] text-red-400 mt-1">HSD: ${uuDai.hsd}</p>
                </div>
                <span class="material-symbols-outlined text-gray-300 group-hover:text-gray-800 transition-colors">chevron_right</span>
            </div>`;
        });
        listContainer.innerHTML = htmlList;
    }
    
    let modalDanhSach = document.getElementById('modal-danh-sach-uu-dai');
    if (modalDanhSach) modalDanhSach.classList.remove('hidden');
}

function dongDanhSachUuDai() {
    let modalDanhSach = document.getElementById('modal-danh-sach-uu-dai');
    if (modalDanhSach) modalDanhSach.classList.add('hidden');
}

function moChiTietUuDai(index) {
    let uuDai = danhSachUuDaiHienTai[index];
    if (!uuDai) return;

    // Đổ dữ liệu chi tiết vào Modal
    document.getElementById('chi-tiet-ten').innerText = uuDai.ten;
    document.getElementById('chi-tiet-giatri').innerText = uuDai.giatri;
    document.getElementById('chi-tiet-mota').innerText = uuDai.mota;
    document.getElementById('chi-tiet-hsd').innerText = uuDai.hsd;
    
    let boxDiem = document.getElementById('chi-tiet-diem-box');
    let textDiem = document.getElementById('chi-tiet-diem');
    if (textDiem) textDiem.innerText = `+${uuDai.diemThuong} điểm`;
    
    if (boxDiem) {
        if (uuDai.diemThuong === '0' || uuDai.diemThuong === '') boxDiem.classList.add('hidden');
        else boxDiem.classList.remove('hidden');
    }

    // Đổi màu sắc Icon theo loại ưu đãi
    let iconBg = document.getElementById('chi-tiet-icon-bg');
    let icon = document.getElementById('chi-tiet-icon');
    
    if (iconBg) iconBg.className = `w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 shadow-inner ${uuDai.bgIcon}`;
    if (icon) icon.innerText = uuDai.icon;

    // Nếu đang mở Danh sách thì ẩn đi để hiện Chi tiết cho đẹp
    dongDanhSachUuDai(); 
    
    let modalChiTiet = document.getElementById('modal-chi-tiet-uu-dai');
    if (modalChiTiet) modalChiTiet.classList.remove('hidden');
}

function dongChiTietUuDai() {
    let modalChiTiet = document.getElementById('modal-chi-tiet-uu-dai');
    if (modalChiTiet) modalChiTiet.classList.add('hidden');
}

// ==================================================
// XỬ LÝ HỖ TRỢ KHÁCH HÀNG (DÀNH CHO KHÁCH & ADMIN)
// ==================================================

// --- PHẦN 1: KHÁCH HÀNG ---
function moModalHoTro() {
    let inputNoidung = document.getElementById('input-noidung-hotro');
    if (inputNoidung) inputNoidung.value = ''; // Xóa trắng ô text
    document.getElementById('modal-ho-tro').classList.remove('hidden');
}

function dongModalHoTro() {
    document.getElementById('modal-ho-tro').classList.add('hidden');
}

async function guiYeuCauHoTro() {
    let noidung = document.getElementById('input-noidung-hotro').value.trim();
    if (!noidung) return hienThiThongBaoChung("Vui lòng nhập nội dung!");

    try {
        const res = await fetch('http://localhost:3000/api/support/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                phone: khachHangDangNhap.sdt, // Lấy SĐT làm định danh
                content: noidung 
            })
        });
        
        if (res.ok) {
            dongModalHoTro(); // Đóng giao diện điền
            document.getElementById('modal-hotro-thanhcong').classList.remove('hidden'); // Bật giao diện thành công
        }
    } catch (err) { 
        console.error("Lỗi:", err);
        hienThiThongBaoChung("Lỗi kết nối máy chủ!");
    }
}

function dongModalHoTroThanhCong() {
    document.getElementById('modal-hotro-thanhcong').classList.add('hidden');
}

// --- PHẦN 2: ADMIN ---
async function moModalQuanLyHoTro() {
    document.getElementById('modal-quan-ly-ho-tro').classList.remove('hidden');
    await taiDanhSachHoTro(); // Gọi API kéo dữ liệu ngay lập tức
}

// 👉 Hàm Đóng giao diện Admin (Đã Fix Lỗi)
function dongModalQuanLyHoTro() {
    document.getElementById('modal-quan-ly-ho-tro').classList.add('hidden');
}

// 👉 HÀM TẢI DANH SÁCH (ĐÃ FIX LỖI LỆCH MÚI GIỜ)
async function taiDanhSachHoTro() {
    let tbody = document.getElementById('tbody-danh-sach-ho-tro');
    if (!tbody) return;
    
    tbody.innerHTML = '<tr><td colspan="4" class="p-10 text-center text-gray-400 font-bold">Đang tải dữ liệu...</td></tr>';

    try {
        const res = await fetch('http://localhost:3000/api/support/list');
        const data = await res.json();

        let html = '';
        data.forEach(item => {
            
            // ===============================================
            // SỬA LỖI THỜI GIAN LỆCH +7 TIẾNG Ở ĐÂY
            // ===============================================
            let rawDate = item.CreatedAt;
            // Xóa đuôi 'Z' để trình duyệt giữ nguyên giờ từ DB, không tự động cộng thêm 7 tiếng
            if (rawDate && rawDate.endsWith('Z')) {
                rawDate = rawDate.slice(0, -1);
            }

            // Tiến hành hiển thị thời gian y như cũ
            let date = new Date(rawDate).toLocaleString('vi-VN', {
                hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric'
            });

            // Đổi màu Dropdown tùy theo trạng thái
            let statusStyle = item.Status === 'Đã xử lý' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700';

            html += `
                <tr class="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td class="p-4 font-black text-[#a73200]">${item.CustomerPhone || 'Không có SĐT'}</td>
                    <td class="p-4 text-sm text-gray-600 font-medium">${item.Content}</td>
                    <td class="p-4 text-[11px] font-bold text-gray-400">${date}</td>
                    <td class="p-4">
                        <select onchange="capNhatTrangThaiHoTro(${item.Id}, this.value)" 
                                class="text-[10px] font-black uppercase px-3 py-1.5 rounded-xl border-none cursor-pointer focus:ring-0 outline-none ${statusStyle}">
                            <option value="Chưa xử lý" ${item.Status === 'Chưa xử lý' ? 'selected' : ''}>Chưa xử lý</option>
                            <option value="Đã xử lý" ${item.Status === 'Đã xử lý' ? 'selected' : ''}>Đã xử lý</option>
                        </select>
                    </td>
                </tr>`;
        });
        
        tbody.innerHTML = html || '<tr><td colspan="4" class="p-10 text-center text-gray-400">Chưa có yêu cầu nào</td></tr>';
    } catch (err) { 
        console.error("Lỗi lấy danh sách:", err); 
        tbody.innerHTML = '<tr><td colspan="4" class="p-10 text-center text-red-500 font-bold">Lỗi kết nối Server!</td></tr>';
    }
}

async function capNhatTrangThaiHoTro(id, statusMoi) {
    try {
        await fetch('http://localhost:3000/api/support/update-status', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id, status: statusMoi })
        });
        // Tải lại bảng để đổi màu ngay lập tức
        await taiDanhSachHoTro();
    } catch (err) { console.error(err); }
}

// =========================================================
// CHỨC NĂNG THU GỌN / MỞ RỘNG SIDEBAR
// =========================================================
function toggleSidebar() {
    let sidebar = document.getElementById('main-sidebar');
    if (sidebar) {
        sidebar.classList.toggle('collapsed');
    }
}