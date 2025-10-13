import { NextResponse } from "next/server";
import {
  getThongKeTuan,
  getTongSoLuotSinhVienVangTheoKhoa,
  getTongSoLuotSinhVienHocTheoKhoa,
} from "@/lib/queries";
import {
  getSinhVienVang,
  getSinhVienVang2,
  getThoiKhoaBieuTuanTiep,
  getNghiDay,
  getBoSung,
  getKhongGhiSoDauBai,
  getKhongHoanThanh,
  getNghi20,
  getPhanCongGiangDay,
  getKhongGhiSoDauBaiTheoKhoa,
  getKhongGhiSoDauBaiLuotBuoiHocTheoKhoa,
  getPhanCongGiangDayTheoKhoa,
  getSoGiangVienPhanCongTheoKhoa,
} from "@/lib/detailQueries";
import { SHEET_NAMES } from "@/lib/constants";

/**
 * GET /api/reports/export?tuan=1&sheets=all
 * Export báo cáo ra Excel
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const tuan = parseInt(searchParams.get("tuan") || "1");
    const sheets = searchParams.get("sheets") || "all";

    // Validate tuần
    if (isNaN(tuan) || tuan < 1 || tuan > 52) {
      return NextResponse.json(
        {
          status: "error",
          message: "Invalid week number. Must be between 1 and 52.",
        },
        { status: 400 }
      );
    }

    // Lấy tất cả data song song
    const [
      // Summary data
      sinhVienVangTheoKhoa,
      sinhVienHocTheoKhoa,
      khongGhiSoDauBaiTheoKhoa,
      khongGhiSoDauBaiLuotTheoKhoa,
      phanCongBuoiHocTheoKhoa,
      phanCongGiangVienTheoKhoa,
      thongKeTuan,
      // Detail data
      sinhVienVang,
      sinhVienVang2,
      thoiKhoaBieuTuanTiep,
      nghiDay,
      boSung,
      khongGhiSoDauBai,
      khongHoanThanh,
      nghi20,
      phanCongGiangDay,
    ] = await Promise.all([
      // Summary queries
      getTongSoLuotSinhVienVangTheoKhoa(tuan),
      getTongSoLuotSinhVienHocTheoKhoa(tuan),
      getKhongGhiSoDauBaiTheoKhoa(tuan),
      getKhongGhiSoDauBaiLuotBuoiHocTheoKhoa(tuan),
      getPhanCongGiangDayTheoKhoa(tuan),
      getSoGiangVienPhanCongTheoKhoa(tuan),
      getThongKeTuan(tuan),
      // Detail queries
      getSinhVienVang(tuan),
      getSinhVienVang2(tuan),
      getThoiKhoaBieuTuanTiep(tuan),
      getNghiDay(tuan),
      getBoSung(tuan),
      getKhongGhiSoDauBai(tuan),
      getKhongHoanThanh(tuan),
      getNghi20(tuan),
      getPhanCongGiangDay(tuan),
    ]);

    // Xây dựng summary data giống API /summary
    const khoaMap = {};

    phanCongBuoiHocTheoKhoa.forEach((item) => {
      khoaMap[item.ten_khoa] = {
        ten_khoa: item.ten_khoa,
        so_luot_buoi_hoc_phan_cong: Number(item.so_luot) || 0,
        so_luot_buoi_hoc_chua_ghi_so: 0,
        ty_le_buoi_hoc_chua_ghi_so: "0%",
        so_giang_vien_phan_cong: 0,
        so_giang_vien_chua_ghi_so: 0,
        ty_le_giang_vien_chua_ghi_so: "0%",
        tong_so_luot_sinh_vien_vang: 0,
        tong_so_luot_sinh_vien: 0,
        ty_le_sinh_vien_vang: "0%",
      };
    });

    phanCongGiangVienTheoKhoa.forEach((item) => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].so_giang_vien_phan_cong =
          Number(item.so_giang_vien) || 0;
      }
    });

    khongGhiSoDauBaiLuotTheoKhoa.forEach((item) => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].so_luot_buoi_hoc_chua_ghi_so =
          Number(item.so_luot) || 0;
        const soBuoiHoc =
          Number(khoaMap[item.ten_khoa].so_luot_buoi_hoc_phan_cong) || 0;
        if (soBuoiHoc > 0) {
          const tyLe = ((item.so_luot / soBuoiHoc) * 100).toFixed(1);
          khoaMap[item.ten_khoa].ty_le_buoi_hoc_chua_ghi_so = tyLe + "%";
        }
      }
    });

    khongGhiSoDauBaiTheoKhoa.forEach((item) => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].so_giang_vien_chua_ghi_so =
          Number(item.sogiangvien) || 0;
        const soGV =
          Number(khoaMap[item.ten_khoa].so_giang_vien_phan_cong) || 0;
        if (soGV > 0) {
          const tyLe = ((item.sogiangvien / soGV) * 100).toFixed(1);
          khoaMap[item.ten_khoa].ty_le_giang_vien_chua_ghi_so = tyLe + "%";
        }
      }
    });

    sinhVienVangTheoKhoa.forEach((item) => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].tong_so_luot_sinh_vien_vang =
          Number(item.tongso) || 0;
      }
    });

    sinhVienHocTheoKhoa.forEach((item) => {
      if (khoaMap[item.ten_khoa]) {
        khoaMap[item.ten_khoa].tong_so_luot_sinh_vien =
          Number(item.so_luot) || 0;
        const soLuot = Number(item.so_luot) || 0;
        const soVang =
          Number(khoaMap[item.ten_khoa].tong_so_luot_sinh_vien_vang) || 0;
        if (soLuot > 0) {
          const tyLe = ((soVang / soLuot) * 100).toFixed(1);
          khoaMap[item.ten_khoa].ty_le_sinh_vien_vang = tyLe + "%";
        }
      }
    });

    const thongKeTheoKhoa = Object.values(khoaMap);

    const tongCong = {
      ten_khoa: "Tổng",
      so_luot_buoi_hoc_phan_cong: thongKeTheoKhoa.reduce(
        (sum, k) => sum + Number(k.so_luot_buoi_hoc_phan_cong || 0),
        0
      ),
      so_luot_buoi_hoc_chua_ghi_so: thongKeTheoKhoa.reduce(
        (sum, k) => sum + Number(k.so_luot_buoi_hoc_chua_ghi_so || 0),
        0
      ),
      so_giang_vien_phan_cong: thongKeTheoKhoa.reduce(
        (sum, k) => sum + Number(k.so_giang_vien_phan_cong || 0),
        0
      ),
      so_giang_vien_chua_ghi_so: thongKeTheoKhoa.reduce(
        (sum, k) => sum + Number(k.so_giang_vien_chua_ghi_so || 0),
        0
      ),
      tong_so_luot_sinh_vien_vang: thongKeTheoKhoa.reduce(
        (sum, k) => sum + Number(k.tong_so_luot_sinh_vien_vang || 0),
        0
      ),
      tong_so_luot_sinh_vien: thongKeTheoKhoa.reduce(
        (sum, k) => sum + Number(k.tong_so_luot_sinh_vien || 0),
        0
      ),
    };

    tongCong.ty_le_buoi_hoc_chua_ghi_so =
      tongCong.so_luot_buoi_hoc_phan_cong > 0
        ? (
            (tongCong.so_luot_buoi_hoc_chua_ghi_so /
              tongCong.so_luot_buoi_hoc_phan_cong) *
            100
          ).toFixed(1) + "%"
        : "0%";

    tongCong.ty_le_giang_vien_chua_ghi_so =
      tongCong.so_giang_vien_phan_cong > 0
        ? (
            (tongCong.so_giang_vien_chua_ghi_so /
              tongCong.so_giang_vien_phan_cong) *
            100
          ).toFixed(1) + "%"
        : "0%";

    tongCong.ty_le_sinh_vien_vang =
      tongCong.tong_so_luot_sinh_vien > 0
        ? (
            (tongCong.tong_so_luot_sinh_vien_vang /
              tongCong.tong_so_luot_sinh_vien) *
            100
          ).toFixed(1) + "%"
        : "0%";

    // Chuẩn bị data để export
    const allData = {
      summary: {
        thongKeTuan,
        thongKeTheoKhoa,
        tongCong,
      },
      [SHEET_NAMES.SINH_VIEN_VANG]: sinhVienVang,
      [SHEET_NAMES.SINH_VIEN_VANG2]: sinhVienVang2,
      [SHEET_NAMES.THOI_KHOA_BIEU_TUAN_TIEP]: thoiKhoaBieuTuanTiep,
      [SHEET_NAMES.NGHI_DAY]: nghiDay,
      [SHEET_NAMES.BO_SUNG]: boSung,
      [SHEET_NAMES.KHONG_GHI_SO_DAU_BAI]: {
        details: khongGhiSoDauBai,
        summary: khongGhiSoDauBaiTheoKhoa,
      },
      [SHEET_NAMES.KHONG_HOAN_THANH]: khongHoanThanh,
      [SHEET_NAMES.NGHI_20]: nghi20,
      [SHEET_NAMES.PHAN_CONG_GIANG_DAY]: {
        details: phanCongGiangDay,
        summary: {
          buoiHoc: phanCongBuoiHocTheoKhoa,
          giangVien: phanCongGiangVienTheoKhoa,
        },
      },
    };

    return NextResponse.json({
      status: "success",
      tuan,
      data: allData,
      message: "Data ready for export",
    });
  } catch (error) {
    console.error("Export API error:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Failed to prepare export data",
        error: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
