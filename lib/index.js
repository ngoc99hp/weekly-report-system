// Export tất cả query functions
export * from './queries';
export * from './detailQueries';
export * from './dbHelpers';
export * from './constants';

// Helper function để lấy data cho một sheet cụ thể
import { 
  getSinhVienVang, 
  getSinhVienVang2, 
  getThoiKhoaBieuTuanTiep,
  getNghiDay,
  getBoSung,
  getKhongGhiSoDauBai,
  getKhongHoanThanh,
  getNghi20,
  getPhanCongGiangDay
} from './detailQueries';

import { getThongKeTuan } from './queries';
import { SHEET_NAMES } from './constants';

/**
 * Lấy data cho một sheet dựa trên sheet name
 */
export async function getSheetData(sheetName, tuan) {
  const tuanInt = parseInt(tuan);
  
  switch(sheetName) {
    case SHEET_NAMES.TUAN:
      return await getThongKeTuan(tuanInt);
    
    case SHEET_NAMES.SINH_VIEN_VANG:
      return await getSinhVienVang(tuanInt);
    
    case SHEET_NAMES.SINH_VIEN_VANG2:
      return await getSinhVienVang2(tuanInt);
    
    case SHEET_NAMES.THOI_KHOA_BIEU_TUAN_TIEP:
      return await getThoiKhoaBieuTuanTiep(tuanInt);
    
    case SHEET_NAMES.NGHI_DAY:
      return await getNghiDay(tuanInt);
    
    case SHEET_NAMES.BO_SUNG:
      return await getBoSung(tuanInt);
    
    case SHEET_NAMES.KHONG_GHI_SO_DAU_BAI:
      return await getKhongGhiSoDauBai(tuanInt);
    
    case SHEET_NAMES.KHONG_HOAN_THANH:
      return await getKhongHoanThanh(tuanInt);
    
    case SHEET_NAMES.NGHI_20:
      return await getNghi20(tuanInt);
    
    case SHEET_NAMES.PHAN_CONG_GIANG_DAY:
      return await getPhanCongGiangDay(tuanInt);
    
    default:
      throw new Error(`Unknown sheet name: ${sheetName}`);
  }
}