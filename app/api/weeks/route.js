import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

/**
 * GET /api/weeks
 * Lấy danh sách các tuần có dữ liệu trong database và tuần hiện tại từ bảng tuans
 */
export async function GET() {
  try {
    // Truy vấn danh sách tuần từ bảng lich_trinh_giang_days
    const weeksSql = `
      SELECT DISTINCT tuan
      FROM lich_trinh_giang_days
      WHERE tuan IS NOT NULL
      ORDER BY tuan ASC
    `;
    const weeksResult = await query(weeksSql);
    const weeks = weeksResult.rows.map(row => row.tuan);

    // Mặc định danh sách tuần 1–52 nếu không có dữ liệu
    const weekList = weeks.length > 0 ? weeks : Array.from({ length: 52 }, (_, i) => i + 1);

    // Truy vấn tuần hiện tại từ bảng tuans
    const currentWeekSql = `
      SELECT stt
      FROM tuans
      WHERE tu_ngay <= CURRENT_DATE
        AND den_ngay >= CURRENT_DATE
      LIMIT 1
    `;
    const currentWeekResult = await query(currentWeekSql);
    const currentWeek = currentWeekResult.rows[0]?.stt || weekList[0] || 1;

    return NextResponse.json({
      status: 'success',
      count: weekList.length,
      weeks: weekList,
      currentWeek
    });

  } catch (error) {
    console.error('Lỗi API tuần:', error);
    return NextResponse.json({
      status: 'error',
      message: 'Không thể lấy danh sách tuần',
      error: error.message
    }, { status: 500 });
  }
}