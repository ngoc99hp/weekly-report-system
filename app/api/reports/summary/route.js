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

    // Lấy thống kê phần I và III
    const [
      sinhVienVangTheoKhoa,
      sinhVienHocTheoKhoa,
      khongGhiSoDauBaiTheoKhoa,
      khongGhiSoDauBaiLuotTheoKhoa,
      phanCongBuoiHocTheoKhoa,
      phanCongGiangVienTheoKhoa,
      thongKeTuan
    ] = await Promise.all([
      getTongSoLuotSinhVienVangTheoKhoa(tuan),
      getTongSoLuotSinhVienHocTheoKhoa(tuan),
      getKhongGhiSoDauBaiTheoKhoa(tuan),
      getKhongGhiSoDauBaiLuotBuoiHocTheoKhoa(tuan),
      getPhanCongGiangDayTheoKhoa(tuan),
      getSoGiangVienPhanCongTheoKhoa(tuan),
      getThongKeTuan(tuan)
    ]);

    // Map dữ liệu theo khoa
    const khoaMap = {};

    // Khởi tạo danh sách khoa từ phân công buổi học
    phanCongBuoiHocTheoKhoa.forEach(item => {
      khoaMap[item.ten_khoa] = {
        ten_khoa: item.ten_khoa,
        so_luot_buoi_hoc_phan_cong: Number(item.so_luot) || 0,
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
        khoaMap[item.ten_khoa].so_giang_vien_phan_cong = Number(item.so_giang_vien) || 0;
      }
    });

    // Merge số lượt buổi học chưa ghi sổ đầu bài
    khongGhiSoDauBaiLuotTheoKhoa.forEach(item => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].so_luot_buoi_hoc_chua_ghi_so = Number(item.so_luot) || 0;
        const soBuoiHoc = Number(khoaMap[item.ten_khoa].so_luot_buoi_hoc_phan_cong) || 0;
        if (soBuoiHoc > 0) {
          const tyLe = ((item.so_luot / soBuoiHoc) * 100).toFixed(1);
          khoaMap[item.ten_khoa].ty_le_buoi_hoc_chua_ghi_so = tyLe + '%';
        }
      }
    });

    // Merge số giảng viên chưa ghi sổ
    khongGhiSoDauBaiTheoKhoa.forEach(item => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].so_giang_vien_chua_ghi_so = Number(item.sogiangvien) || 0;
        const soGV = Number(khoaMap[item.ten_khoa].so_giang_vien_phan_cong) || 0;
        if (soGV > 0) {
          const tyLe = ((item.sogiangvien / soGV) * 100).toFixed(1);
          khoaMap[item.ten_khoa].ty_le_giang_vien_chua_ghi_so = tyLe + '%';
        }
      }
    });

    // Merge sinh viên vắng
    sinhVienVangTheoKhoa.forEach(item => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].tong_so_luot_sinh_vien_vang = Number(item.tongso) || 0;
      }
    });

    // Merge sinh viên học
    sinhVienHocTheoKhoa.forEach(item => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].tong_so_luot_sinh_vien = Number(item.so_luot) || 0;
        const soLuot = Number(item.so_luot) || 0;
        const soVang = Number(khoaMap[item.ten_khoa].tong_so_luot_sinh_vien_vang) || 0;
        if (soLuot > 0) {
          const tyLe = ((soVang / soLuot) * 100).toFixed(1);
          khoaMap[item.ten_khoa].ty_le_sinh_vien_vang = tyLe + '%';
        }
      }
    });

    // Chuyển map sang danh sách
    const thongKeTheoKhoa = Object.values(khoaMap);

    // Tính tổng
    const tongCong = {
      ten_khoa: 'Tổng',
      so_luot_buoi_hoc_phan_cong: thongKeTheoKhoa.reduce((sum, k) => sum + Number(k.so_luot_buoi_hoc_phan_cong || 0), 0),
      so_luot_buoi_hoc_chua_ghi_so: thongKeTheoKhoa.reduce((sum, k) => sum + Number(k.so_luot_buoi_hoc_chua_ghi_so || 0), 0),
      so_giang_vien_phan_cong: thongKeTheoKhoa.reduce((sum, k) => sum + Number(k.so_giang_vien_phan_cong || 0), 0),
      so_giang_vien_chua_ghi_so: thongKeTheoKhoa.reduce((sum, k) => sum + Number(k.so_giang_vien_chua_ghi_so || 0), 0),
      tong_so_luot_sinh_vien_vang: thongKeTheoKhoa.reduce((sum, k) => sum + Number(k.tong_so_luot_sinh_vien_vang || 0), 0),
      tong_so_luot_sinh_vien: thongKeTheoKhoa.reduce((sum, k) => sum + Number(k.tong_so_luot_sinh_vien || 0), 0)
    };

    // Tính tỷ lệ tổng
    tongCong.ty_le_buoi_hoc_chua_ghi_so =
      tongCong.so_luot_buoi_hoc_phan_cong > 0
        ? ((tongCong.so_luot_buoi_hoc_chua_ghi_so / tongCong.so_luot_buoi_hoc_phan_cong) * 100).toFixed(1) + '%'
        : '0%';

    tongCong.ty_le_giang_vien_chua_ghi_so =
      tongCong.so_giang_vien_phan_cong > 0
        ? ((tongCong.so_giang_vien_chua_ghi_so / tongCong.so_giang_vien_phan_cong) * 100).toFixed(1) + '%'
        : '0%';

    tongCong.ty_le_sinh_vien_vang =
      tongCong.tong_so_luot_sinh_vien > 0
        ? ((tongCong.tong_so_luot_sinh_vien_vang / tongCong.tong_so_luot_sinh_vien) * 100).toFixed(1) + '%'
        : '0%';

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
