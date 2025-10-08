import { NextResponse } from 'next/server';
import { getThongKeTuan } from '@/lib/queries';
import { getSinhVienVang } from '@/lib/detailQueries';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const tuan = searchParams.get('tuan') || '1';

    // Test lấy thống kê tổng hợp
    const thongKe = await getThongKeTuan(parseInt(tuan));
    
    // Test lấy danh sách sinh viên vắng (giới hạn 10 records)
    const sinhVienVang = await getSinhVienVang(parseInt(tuan));
    const sinhVienVangPreview = sinhVienVang.slice(0, 10);

    return NextResponse.json({
      status: 'success',
      tuan: parseInt(tuan),
      thongKe,
      sinhVienVangCount: sinhVienVang.length,
      sinhVienVangPreview,
      message: 'Queries executed successfully'
    });
  } catch (error) {
    console.error('Query test error:', error);
    return NextResponse.json({
      status: 'error',
      message: 'Query execution failed',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}