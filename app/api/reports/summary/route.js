import { NextResponse } from 'next/server';
import { 
  getThongKeTuan, 
  getTongSoLuotSinhVienVangTheoKhoa,
  getTongSoLuotSinhVienHocTheoKhoa
} from '@/lib/queries';
import { 
  getKhongGhiSoDauBaiTheoKhoa,
  getKhongGhiSoDauBaiLuotBuoiHocTheoKhoa,
  getPhanCongGiangDayTheoKhoa,
  getSoGiangVienPhanCongTheoKhoa
} from '@/lib/detailQueries';

/**
 * GET /api/reports/summary?tuan=1
 * Lấy tất cả thống kê cho sheet Tuan (Dashboard)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const tuan = parseInt(searchParams.get('tuan') || '1');

    if (isNaN(tuan) || tuan < 1 || tuan > 52) {
      return NextResponse.json({
        status: 'error',
        message: 'Invalid week number. Must be between 1 and 52.'
      }, { status: 400 });
    }

    // Lấy thống kê phần I (tổng hợp)
    const thongKeTuan = await getThongKeTuan(tuan);

    // Lấy thống kê phần III (theo khoa/bộ môn)
    const [
      sinhVienVangTheoKhoa,
      sinhVienHocTheoKhoa,
      khongGhiSoDauBaiTheoKhoa,
      khongGhiSoDauBaiLuotTheoKhoa, // Thêm query mới này
      phanCongBuoiHocTheoKhoa,
      phanCongGiangVienTheoKhoa
    ] = await Promise.all([
      getTongSoLuotSinhVienVangTheoKhoa(tuan),
      getTongSoLuotSinhVienHocTheoKhoa(tuan),
      getKhongGhiSoDauBaiTheoKhoa(tuan),
      getKhongGhiSoDauBaiLuotBuoiHocTheoKhoa(tuan), // Query mới
      getPhanCongGiangDayTheoKhoa(tuan),
      getSoGiangVienPhanCongTheoKhoa(tuan)
    ]);

    // Merge dữ liệu theo khoa
    const khoaMap = {};
    
    // Khởi tạo từ danh sách buổi học phân công
    phanCongBuoiHocTheoKhoa.forEach(item => {
      khoaMap[item.ten_khoa] = {
        ten_khoa: item.ten_khoa,
        so_luot_buoi_hoc_phan_cong: item.so_luot || 0,
        so_luot_buoi_hoc_chua_ghi_so: 0,
        ty_le_buoi_hoc_chua_ghi_so: '0%',
        so_giang_vien_phan_cong: 0,
        so_giang_vien_chua_ghi_so: 0,
        ty_le_giang_vien_chua_ghi_so: '0%',
        tong_so_luot_sinh_vien_vang: 0,
        tong_so_luot_sinh_vien: 0,
        ty_le_sinh_vien_vang: '0%'
      };
    });

    // Merge số giảng viên phân công
    phanCongGiangVienTheoKhoa.forEach(item => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].so_giang_vien_phan_cong = item.so_giang_vien || 0;
      }
    });

    // Merge số lượt buổi học chưa ghi sổ đầu bài
    khongGhiSoDauBaiLuotTheoKhoa.forEach(item => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].so_luot_buoi_hoc_chua_ghi_so = item.so_luot || 0;
        const soBuoiHoc = khoaMap[item.ten_khoa].so_luot_buoi_hoc_phan_cong;
        if (soBuoiHoc > 0) {
          const tyLe = ((item.so_luot / soBuoiHoc) * 100).toFixed(1);
          khoaMap[item.ten_khoa].ty_le_buoi_hoc_chua_ghi_so = tyLe + '%';
        }
      }
    });

    // Merge số giảng viên chưa ghi sổ
    khongGhiSoDauBaiTheoKhoa.forEach(item => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].so_giang_vien_chua_ghi_so = item.sogiangvien || 0;
        const soGV = khoaMap[item.ten_khoa].so_giang_vien_phan_cong;
        if (soGV > 0) {
          const tyLe = ((item.sogiangvien / soGV) * 100).toFixed(1);
          khoaMap[item.ten_khoa].ty_le_giang_vien_chua_ghi_so = tyLe + '%';
        }
      }
    });

    // Merge sinh viên vắng
    sinhVienVangTheoKhoa.forEach(item => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].tong_so_luot_sinh_vien_vang = item.tongso || 0;
      }
    });

    // Merge sinh viên học
    sinhVienHocTheoKhoa.forEach(item => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].tong_so_luot_sinh_vien = item.so_luot || 0;
        const soLuot = item.so_luot || 0;
        const soVang = khoaMap[item.ten_khoa].tong_so_luot_sinh_vien_vang;
        if (soLuot > 0) {
          const tyLe = ((soVang / soLuot) * 100).toFixed(1);
          khoaMap[item.ten_khoa].ty_le_sinh_vien_vang = tyLe + '%';
        }
      }
    });

    const thongKeTheoKhoa = Object.values(khoaMap);

    // Tính tổng
    const tongCong = {
      ten_khoa: 'Tổng',
      so_luot_buoi_hoc_phan_cong: thongKeTheoKhoa.reduce((sum, k) => sum + k.so_luot_buoi_hoc_phan_cong, 0),
      so_luot_buoi_hoc_chua_ghi_so: thongKeTuan.soLuotKhongGhiSoDauBai,
      so_giang_vien_phan_cong: thongKeTheoKhoa.reduce((sum, k) => sum + k.so_giang_vien_phan_cong, 0),
      so_giang_vien_chua_ghi_so: thongKeTheoKhoa.reduce((sum, k) => sum + k.so_giang_vien_chua_ghi_so, 0),
      tong_so_luot_sinh_vien_vang: thongKeTuan.tongSoLuotSinhVienVang,
      tong_so_luot_sinh_vien: thongKeTheoKhoa.reduce((sum, k) => sum + k.tong_so_luot_sinh_vien, 0)
    };

    // Tính tỷ lệ tổng
    if (tongCong.so_luot_buoi_hoc_phan_cong > 0) {
      tongCong.ty_le_buoi_hoc_chua_ghi_so = 
        ((tongCong.so_luot_buoi_hoc_chua_ghi_so / tongCong.so_luot_buoi_hoc_phan_cong) * 100).toFixed(1) + '%';
    } else {
      tongCong.ty_le_buoi_hoc_chua_ghi_so = '0%';
    }

    if (tongCong.so_giang_vien_phan_cong > 0) {
      tongCong.ty_le_giang_vien_chua_ghi_so = 
        ((tongCong.so_giang_vien_chua_ghi_so / tongCong.so_giang_vien_phan_cong) * 100).toFixed(1) + '%';
    } else {
      tongCong.ty_le_giang_vien_chua_ghi_so = '0%';
    }

    if (tongCong.tong_so_luot_sinh_vien > 0) {
      tongCong.ty_le_sinh_vien_vang = 
        ((tongCong.tong_so_luot_sinh_vien_vang / tongCong.tong_so_luot_sinh_vien) * 100).toFixed(1) + '%';
    } else {
      tongCong.ty_le_sinh_vien_vang = '0%';
    }

    return NextResponse.json({
      status: 'success',
      tuan,
      data: {
        thongKeTuan,
        thongKeTheoKhoa,
        tongCong
      }
    });

  } catch (error) {
    console.error('Summary API error:', error);
    return NextResponse.json({
      status: 'error',
      message: 'Failed to fetch summary data',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}