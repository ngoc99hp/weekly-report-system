import { NextResponse } from 'next/server';
import { getSheetData } from '@/lib/index';
import { SHEET_NAMES, SHEET_TITLES } from '@/lib/constants';
import { 
  getKhongGhiSoDauBaiTheoKhoa, 
  getPhanCongGiangDayTheoKhoa,
  getSoGiangVienPhanCongTheoKhoa 
} from '@/lib/detailQueries';

/**
 * GET /api/reports/[sheetName]?tuan=1
 * Lấy dữ liệu chi tiết cho một sheet cụ thể
 */
export async function GET(request, { params }) {
  try {
    const { sheetName } = params;
    const { searchParams } = new URL(request.url);
    const tuan = parseInt(searchParams.get('tuan') || '1');

    // Validate tuần
    if (isNaN(tuan) || tuan < 1 || tuan > 52) {
      return NextResponse.json({
        status: 'error',
        message: 'Invalid week number. Must be between 1 and 52.'
      }, { status: 400 });
    }

    // Validate sheet name
    const validSheetNames = Object.values(SHEET_NAMES);
    if (!validSheetNames.includes(sheetName)) {
      return NextResponse.json({
        status: 'error',
        message: `Invalid sheet name. Valid names: ${validSheetNames.join(', ')}`
      }, { status: 400 });
    }

    // Lấy data chi tiết
    const details = await getSheetData(sheetName, tuan);
    const title = SHEET_TITLES[sheetName] || sheetName;

    // Các sheet đặc biệt cần thêm bảng thống kê
    let summary = null;
    
    if (sheetName === SHEET_NAMES.KHONG_GHI_SO_DAU_BAI) {
      summary = await getKhongGhiSoDauBaiTheoKhoa(tuan);
    } else if (sheetName === SHEET_NAMES.PHAN_CONG_GIANG_DAY) {
      const [buoiHoc, giangVien] = await Promise.all([
        getPhanCongGiangDayTheoKhoa(tuan),
        getSoGiangVienPhanCongTheoKhoa(tuan)
      ]);
      summary = { buoiHoc, giangVien };
    }

    return NextResponse.json({
      status: 'success',
      tuan,
      sheetName,
      title,
      count: Array.isArray(details) ? details.length : null,
      data: summary ? { details, summary } : details
    });

  } catch (error) {
    console.error(`Sheet API error [${params.sheetName}]:`, error);
    return NextResponse.json({
      status: 'error',
      message: `Failed to fetch data for sheet: ${params.sheetName}`,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}