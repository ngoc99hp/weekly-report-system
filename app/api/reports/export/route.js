import { NextResponse } from 'next/server';

/**
 * GET /api/reports/export?tuan=1&sheets=all
 * Export báo cáo ra Excel
 * 
 * Query params:
 * - tuan: số tuần (required)
 * - sheets: 'all' hoặc tên sheet cụ thể (vd: 'SinhVienVang')
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const tuan = parseInt(searchParams.get('tuan') || '1');
    const sheets = searchParams.get('sheets') || 'all';

    // Validate tuần
    if (isNaN(tuan) || tuan < 1 || tuan > 52) {
      return NextResponse.json({
        status: 'error',
        message: 'Invalid week number. Must be between 1 and 52.'
      }, { status: 400 });
    }

    // TODO: Sẽ implement logic export Excel ở Bước 7
    // Hiện tại chỉ return placeholder
    return NextResponse.json({
      status: 'success',
      message: 'Export feature will be implemented in Step 7',
      tuan,
      sheets
    });

  } catch (error) {
    console.error('Export API error:', error);
    return NextResponse.json({
      status: 'error',
      message: 'Failed to export report',
      error: error.message
    }, { status: 500 });
  }
}