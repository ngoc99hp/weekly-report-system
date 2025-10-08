// Danh sách các sheet/báo cáo
export const SHEET_NAMES = {
  TUAN: 'Tuan',
  SINH_VIEN_VANG: 'SinhVienVang',
  SINH_VIEN_VANG2: 'SinhVienVang2',
  THOI_KHOA_BIEU_TUAN_TIEP: 'ThoiKhoaBieuTuanTiep',
  NGHI_DAY: 'NghiDay',
  BO_SUNG: 'BoSung',
  KHONG_GHI_SO_DAU_BAI: 'KhongGhiSoDauBai',
  KHONG_HOAN_THANH: 'KhongHoanThanh',
  NGHI_20: 'Nghi20',
  PHAN_CONG_GIANG_DAY: 'PhanCongGiangDay',
};

// Tiêu đề tiếng Việt cho các sheet
export const SHEET_TITLES = {
  Tuan: 'Thống kê Tuần',
  SinhVienVang: 'Danh sách Sinh viên Vắng',
  SinhVienVang2: 'Sinh viên Vắng theo Buổi học',
  ThoiKhoaBieuTuanTiep: 'Thời khóa biểu Tuần Tiếp theo',
  NghiDay: 'Danh sách Nghỉ Dạy',
  BoSung: 'Danh sách Bổ Sung',
  KhongGhiSoDauBai: 'Không Ghi Sổ Đầu Bài',
  KhongHoanThanh: 'Không Hoàn Thành Buổi Học',
  Nghi20: 'Sinh viên Nghỉ >= 20% Tiết',
  PhanCongGiangDay: 'Phân Công Giảng Dạy'
};

// Trạng thái status
export const STATUS = {
  ACCEPTED: 'accepted',
  COMPLETED: 'completed',
};

// Trạng thái state
export const STATE = {
  NORMAL: 'normal',
  BO_SUNG: 'bosung',
  NGHI_DAY: 'nghiday',
  STARTED: 'started',
  COMPLETED: 'completed',
};

// Trạng thái điểm danh
export const ATTENDANCE_STATE = {
  ABSENT: 'absent',
  LATE: 'late',
  PRESENT: 'present',
};

// Các khoa bị loại trừ
export const EXCLUDED_DEPARTMENTS = [
  'Giáo dục thể chất',
  'Giáo viên thỉnh giảng'
];

// Số tuần tối đa trong năm học
export const MAX_WEEKS = 52;

// Mapping cột header cho export Excel
export const COLUMN_HEADERS = {
  // Common
  stt: 'STT',
  
  // Sinh viên
  masinhvien: 'Mã sinh viên',
  hoten: 'Họ và tên',
  ma_lop_hanh_chinh: 'Lớp hành chính',
  
  // Giảng viên
  code: 'Mã giảng viên',
  tengiangvien: 'Tên giảng viên',
  giang_vien: 'Giảng viên',
  don_vi: 'Đơn vị',
  donvi: 'Đơn vị',
  
  // Lớp môn học
  ma_lop: 'Mã lớp',
  ma_mon_hoc: 'Mã môn học',
  ten_mon_hoc: 'Tên môn học',
  
  // Thời gian
  thoi_gian: 'Thời gian',
  thu: 'Thứ',
  tuan: 'Tuần',
  tiet_bat_dau: 'Tiết bắt đầu',
  so_tiet: 'Số tiết',
  
  // Phòng học
  phong: 'Phòng',
  
  // Điểm danh
  so_tiet_vang: 'Số tiết vắng',
  si_so: 'Sĩ số',
  sinh_vien_vang: 'Sinh viên vắng',
  
  // Trạng thái
  trangthai: 'Trạng thái',
  note: 'Ghi chú',
  
  // Thống kê
  tongtietvang: 'Tổng tiết vắng',
  sotietphanbo: 'Số tiết phân bổ',
  tyle: 'Tỷ lệ (%)',
  ten_khoa: 'Khoa/Bộ môn'
};