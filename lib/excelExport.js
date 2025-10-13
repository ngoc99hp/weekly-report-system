import * as XLSX from 'xlsx';
import { SHEET_NAMES, SHEET_TITLES, COLUMN_HEADERS } from './constants';

/**
 * Format date cho tên file
 */
function getFormattedDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * Chuyển đổi key thành header tiếng Việt
 */
function getHeaderName(key) {
  return COLUMN_HEADERS[key] || key;
}

/**
 * Format giá trị cell
 */
function formatCellValue(value, columnName) {
  if (value === null || value === undefined) return '';
  
  // Format date/time
  if (columnName === 'thoi_gian' && value) {
    try {
      const date = new Date(value);
      return date.toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return value;
    }
  }
  
  // Format numbers
  if (typeof value === 'number') {
    if (columnName.includes('tyle') || columnName.includes('ty_le')) {
      return value.toFixed(2) + '%';
    }
    return value;
  }
  
  return value;
}

/**
 * Tạo worksheet từ array data (bảng đơn giản)
 */
function createWorksheetFromData(data) {
  if (!data || data.length === 0) {
    return XLSX.utils.aoa_to_sheet([['Không có dữ liệu']]);
  }

  const columns = Object.keys(data[0]);
  const headerRow = columns.map(col => getHeaderName(col));
  const dataRows = data.map(row => 
    columns.map(col => formatCellValue(row[col], col))
  );
  
  const wsData = [headerRow, ...dataRows];
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  
  // Auto-size columns
  const colWidths = columns.map((col, idx) => {
    const headerLength = headerRow[idx].length;
    const maxDataLength = Math.max(
      ...dataRows.map(row => String(row[idx] || '').length)
    );
    return { wch: Math.max(headerLength, maxDataLength, 10) };
  });
  ws['!cols'] = colWidths;
  
  return ws;
}

/**
 * ✅ Tạo worksheet cho "Không ghi sổ đầu bài" (có 2 bảng)
 */
function createKhongGhiSoDauBaiWorksheet(data) {
  const wsData = [];
  
  // Bảng 1: Danh sách chi tiết
  if (data.details && data.details.length > 0) {
    wsData.push(['DANH SÁCH CHI TIẾT']);
    wsData.push([]);
    
    const columns = Object.keys(data.details[0]);
    const headerRow = columns.map(col => getHeaderName(col));
    wsData.push(headerRow);
    
    data.details.forEach(row => {
      wsData.push(columns.map(col => formatCellValue(row[col], col)));
    });
    
    wsData.push([]);
    wsData.push([]);
  }
  
  // Bảng 2: Thống kê theo khoa/bộ môn
  if (data.summary && Array.isArray(data.summary) && data.summary.length > 0) {
    wsData.push(['THỐNG KÊ THEO KHOA/BỘ MÔN']);
    wsData.push([]);
    wsData.push(['Khoa/Bộ môn', 'Số giảng viên chưa ghi sổ đầu bài']);
    
    data.summary.forEach(row => {
      wsData.push([row.ten_khoa, row.sogiangvien || 0]);
    });
  }
  
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  
  // Auto-size columns
  ws['!cols'] = [
    { wch: 35 },  // Khoa/Bộ môn
    { wch: 25 }   // Số giảng viên
  ];
  
  return ws;
}

/**
 * ✅ Tạo worksheet cho "Phân công giảng dạy" (có 3 bảng)
 */
function createPhanCongGiangDayWorksheet(data) {
  const wsData = [];
  
  // Bảng 1: Danh sách chi tiết
  if (data.details && data.details.length > 0) {
    wsData.push(['DANH SÁCH CHI TIẾT']);
    wsData.push([]);
    
    const columns = Object.keys(data.details[0]);
    const headerRow = columns.map(col => getHeaderName(col));
    wsData.push(headerRow);
    
    data.details.forEach(row => {
      wsData.push(columns.map(col => formatCellValue(row[col], col)));
    });
    
    wsData.push([]);
    wsData.push([]);
  }
  
  // Bảng 2: Số lượt buổi học phân công theo khoa
  if (data.summary && data.summary.buoiHoc && data.summary.buoiHoc.length > 0) {
    wsData.push(['SỐ LƯỢT BUỔI HỌC PHÂN CÔNG THEO KHOA/BỘ MÔN']);
    wsData.push([]);
    wsData.push(['Khoa/Bộ môn', 'Số lượt']);
    
    data.summary.buoiHoc.forEach(row => {
      wsData.push([row.ten_khoa, row.so_luot || 0]);
    });
    
    wsData.push([]);
    wsData.push([]);
  }
  
  // Bảng 3: Số giảng viên được phân công theo khoa
  if (data.summary && data.summary.giangVien && data.summary.giangVien.length > 0) {
    wsData.push(['SỐ GIẢNG VIÊN ĐƯỢC PHÂN CÔNG THEO KHOA/BỘ MÔN']);
    wsData.push([]);
    wsData.push(['Khoa/Bộ môn', 'Số giảng viên']);
    
    data.summary.giangVien.forEach(row => {
      wsData.push([row.ten_khoa, row.so_giang_vien || 0]);
    });
  }
  
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  
  // Auto-size columns
  ws['!cols'] = [
    { wch: 35 },  // Khoa/Bộ môn
    { wch: 20 }   // Giá trị
  ];
  
  return ws;
}

/**
 * Tạo sheet Tổng hợp từ summary data
 */
function createSummaryWorksheet(summaryData) {
  const { thongKeTuan, thongKeTheoKhoa, tongCong } = summaryData;
  
  const wsData = [];
  
  // Phần I: Thống kê tuần
  wsData.push(['PHẦN I: THỐNG KÊ TUẦN']);
  wsData.push([]);
  wsData.push(['Chỉ tiêu', 'Giá trị']);
  wsData.push(['Tổng số lớp môn học', thongKeTuan.tongSoLop]);
  wsData.push(['Tổng số buổi dạy', thongKeTuan.tongSoBuoiDay]);
  wsData.push(['Tổng số giảng viên', thongKeTuan.tongSoGiangVien]);
  wsData.push(['Tổng số lượt sinh viên vắng', thongKeTuan.tongSoLuotSinhVienVang]);
  wsData.push(['Tổng số tiết vắng', thongKeTuan.tongSoTietVang]);
  wsData.push(['Tổng số lớp nghỉ dạy', thongKeTuan.tongSoLopNghi]);
  wsData.push(['Tổng số lớp dạy bổ sung', thongKeTuan.tongSoLopBoSung]);
  wsData.push(['Số lượt không ghi sổ đầu bài', thongKeTuan.soLuotKhongGhiSoDauBai]);
  wsData.push(['Số lượt không hoàn thành buổi học', thongKeTuan.soLuotKhongHoanThanh]);
  wsData.push([]);
  
  // Phần II: Sinh viên cần theo dõi
  wsData.push(['PHẦN II: SINH VIÊN CẦN THEO DÕI']);
  wsData.push([]);
  wsData.push(['Chỉ tiêu', 'Giá trị']);
  wsData.push(['Số sinh viên vắng >= 20% số tiết', thongKeTuan.soSinhVienVang20]);
  wsData.push([]);
  
  // Phần III: Thống kê theo khoa
  wsData.push(['PHẦN III: THỐNG KÊ THEO KHOA/BỘ MÔN']);
  wsData.push([]);
  wsData.push([
    'Khoa/Bộ môn',
    'Số lượt buổi học chưa ghi sổ',
    'Số lượt buổi học phân công',
    'Tỷ lệ buổi học chưa ghi sổ',
    'Số GV chưa ghi sổ',
    'Số GV được phân công',
    'Tỷ lệ GV chưa ghi sổ',
    'Tổng số lượt SV vắng',
    'Tổng số lượt SV',
    'Tỷ lệ SV vắng'
  ]);
  
  // Data theo khoa
  thongKeTheoKhoa.forEach(khoa => {
    wsData.push([
      khoa.ten_khoa,
      khoa.so_luot_buoi_hoc_chua_ghi_so,
      khoa.so_luot_buoi_hoc_phan_cong,
      khoa.ty_le_buoi_hoc_chua_ghi_so,
      khoa.so_giang_vien_chua_ghi_so,
      khoa.so_giang_vien_phan_cong,
      khoa.ty_le_giang_vien_chua_ghi_so,
      khoa.tong_so_luot_sinh_vien_vang,
      khoa.tong_so_luot_sinh_vien,
      khoa.ty_le_sinh_vien_vang
    ]);
  });
  
  // Dòng tổng
  wsData.push([
    'TỔNG',
    tongCong.so_luot_buoi_hoc_chua_ghi_so,
    tongCong.so_luot_buoi_hoc_phan_cong,
    tongCong.ty_le_buoi_hoc_chua_ghi_so,
    tongCong.so_giang_vien_chua_ghi_so,
    tongCong.so_giang_vien_phan_cong,
    tongCong.ty_le_giang_vien_chua_ghi_so,
    tongCong.tong_so_luot_sinh_vien_vang,
    tongCong.tong_so_luot_sinh_vien,
    tongCong.ty_le_sinh_vien_vang
  ]);
  
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  
  // Auto-size columns
  ws['!cols'] = [
    { wch: 25 }, // Khoa/Bộ môn
    { wch: 15 }, { wch: 15 }, { wch: 15 },
    { wch: 15 }, { wch: 15 }, { wch: 15 },
    { wch: 15 }, { wch: 15 }, { wch: 15 }
  ];
  
  return ws;
}

/**
 * Main function: Export tất cả data ra Excel
 * @param {number} tuan - Số tuần
 * @param {object} allData - Object chứa data của tất cả sheets
 */
export function exportToExcel(tuan, allData) {
  try {
    const wb = XLSX.utils.book_new();
    
    // 1. Sheet Tổng hợp
    if (allData.summary) {
      const ws = createSummaryWorksheet(allData.summary);
      XLSX.utils.book_append_sheet(wb, ws, 'Tổng hợp');
    }
    
    // 2. Sheet Sinh viên vắng
    if (allData[SHEET_NAMES.SINH_VIEN_VANG]) {
      const data = allData[SHEET_NAMES.SINH_VIEN_VANG].details || 
                   allData[SHEET_NAMES.SINH_VIEN_VANG];
      const ws = createWorksheetFromData(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Sinh viên vắng');
    }
    
    // 3. Sheet Sinh viên vắng theo buổi
    if (allData[SHEET_NAMES.SINH_VIEN_VANG2]) {
      const data = allData[SHEET_NAMES.SINH_VIEN_VANG2].details || 
                   allData[SHEET_NAMES.SINH_VIEN_VANG2];
      const ws = createWorksheetFromData(data);
      XLSX.utils.book_append_sheet(wb, ws, 'SV vắng theo buổi');
    }
    
    // 4. Sheet TKB tuần tiếp
    if (allData[SHEET_NAMES.THOI_KHOA_BIEU_TUAN_TIEP]) {
      const data = allData[SHEET_NAMES.THOI_KHOA_BIEU_TUAN_TIEP].details || 
                   allData[SHEET_NAMES.THOI_KHOA_BIEU_TUAN_TIEP];
      const ws = createWorksheetFromData(data);
      XLSX.utils.book_append_sheet(wb, ws, 'TKB tuần tiếp');
    }
    
    // 5. Sheet Nghỉ dạy
    if (allData[SHEET_NAMES.NGHI_DAY]) {
      const data = allData[SHEET_NAMES.NGHI_DAY].details || 
                   allData[SHEET_NAMES.NGHI_DAY];
      const ws = createWorksheetFromData(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Nghỉ dạy');
    }
    
    // 6. Sheet Bổ sung
    if (allData[SHEET_NAMES.BO_SUNG]) {
      const data = allData[SHEET_NAMES.BO_SUNG].details || 
                   allData[SHEET_NAMES.BO_SUNG];
      const ws = createWorksheetFromData(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Bổ sung');
    }
    
    // ✅ 7. Sheet Không ghi sổ (CÓ 2 BẢNG)
    if (allData[SHEET_NAMES.KHONG_GHI_SO_DAU_BAI]) {
      const ws = createKhongGhiSoDauBaiWorksheet(
        allData[SHEET_NAMES.KHONG_GHI_SO_DAU_BAI]
      );
      XLSX.utils.book_append_sheet(wb, ws, 'Không ghi sổ');
    }
    
    // 8. Sheet Không hoàn thành
    if (allData[SHEET_NAMES.KHONG_HOAN_THANH]) {
      const data = allData[SHEET_NAMES.KHONG_HOAN_THANH].details || 
                   allData[SHEET_NAMES.KHONG_HOAN_THANH];
      const ws = createWorksheetFromData(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Không hoàn thành');
    }
    
    // 9. Sheet Vắng >= 20%
    if (allData[SHEET_NAMES.NGHI_20]) {
      const data = allData[SHEET_NAMES.NGHI_20].details || 
                   allData[SHEET_NAMES.NGHI_20];
      const ws = createWorksheetFromData(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Vắng >= 20%');
    }
    
    // ✅ 10. Sheet Phân công GD (CÓ 3 BẢNG)
    if (allData[SHEET_NAMES.PHAN_CONG_GIANG_DAY]) {
      const ws = createPhanCongGiangDayWorksheet(
        allData[SHEET_NAMES.PHAN_CONG_GIANG_DAY]
      );
      XLSX.utils.book_append_sheet(wb, ws, 'Phân công GD');
    }
    
    // Tạo tên file
    const fileName = `BaoCaoQLGD_Tuan${tuan}_${getFormattedDate()}.xlsx`;
    
    // Xuất file
    XLSX.writeFile(wb, fileName);
    
    return { success: true, fileName };
  } catch (error) {
    console.error('Export Excel error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Export chỉ sheet hiện tại
 */
export function exportCurrentSheet(tuan, sheetName, data, title) {
  try {
    const wb = XLSX.utils.book_new();
    
    let ws;
    if (sheetName === SHEET_NAMES.TUAN) {
      ws = createSummaryWorksheet(data);
    } else if (sheetName === SHEET_NAMES.KHONG_GHI_SO_DAU_BAI) {
      ws = createKhongGhiSoDauBaiWorksheet(data);
    } else if (sheetName === SHEET_NAMES.PHAN_CONG_GIANG_DAY) {
      ws = createPhanCongGiangDayWorksheet(data);
    } else {
      const sheetData = data.details || data;
      ws = createWorksheetFromData(sheetData);
    }
    
    XLSX.utils.book_append_sheet(wb, ws, title);
    
    const fileName = `${title}_Tuan${tuan}_${getFormattedDate()}.xlsx`;
    XLSX.writeFile(wb, fileName);
    
    return { success: true, fileName };
  } catch (error) {
    console.error('Export Excel error:', error);
    return { success: false, error: error.message };
  }
}