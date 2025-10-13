'use client';

import { useState, useEffect } from 'react';
import WeekSelector from '@/components/WeekSelector';
import ReportTabs from '@/components/ReportTabs';
import SummaryDashboard from '@/components/SummaryDashboard';
import ReportTable from '@/components/ReportTable';
import { SHEET_NAMES } from '@/lib/constants';

export default function ReportsPage() {
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [activeTab, setActiveTab] = useState(SHEET_NAMES.TUAN);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load data khi thay đổi tuần hoặc tab
  useEffect(() => {
    if (selectedWeek !== null) {
      fetchData();
    }
  }, [selectedWeek, activeTab]);

  // Callback khi WeekSelector load xong
  const handleWeeksLoaded = (defaultWeek, weeksList) => {
    setSelectedWeek(defaultWeek);
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      let url;
      if (activeTab === SHEET_NAMES.TUAN) {
        url = `/api/reports/summary?tuan=${selectedWeek}`;
      } else {
        url = `/api/reports/${activeTab}?tuan=${selectedWeek}`;
      }

      const res = await fetch(url);
      const result = await res.json();

      if (result.status === 'success') {
        setData(result.data);
      } else {
        setError(result.message || 'Lỗi khi tải dữ liệu');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Không thể kết nối đến server');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setLoading(true);
      
      // Import động để tránh lỗi SSR
      const { exportToExcel } = await import('@/lib/excelExport');
      
      // Gọi API để lấy tất cả data
      const url = `/api/reports/export?tuan=${selectedWeek}&sheets=all`;
      const res = await fetch(url);
      const result = await res.json();
      
      if (result.status === 'success') {
        // Export ra Excel
        const exportResult = exportToExcel(selectedWeek, result.data);
        
        if (exportResult.success) {
          alert(`✅ Xuất báo cáo thành công!\nFile: ${exportResult.fileName}`);
        } else {
          alert(`❌ Lỗi khi xuất file: ${exportResult.error}`);
        }
      } else {
        alert(`❌ Lỗi khi tải dữ liệu: ${result.message}`);
      }
    } catch (err) {
      console.error('Export error:', err);
      alert(`❌ Lỗi khi xuất báo cáo: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Hàm export sheet hiện tại
  const handleExportCurrentSheet = async () => {
    try {
      setLoading(true);
      
      // Import động
      const { exportCurrentSheet } = await import('@/lib/excelExport');
      
      // Lấy title của sheet hiện tại
      const sheetTitles = {
        [SHEET_NAMES.SINH_VIEN_VANG]: 'Danh sách sinh viên vắng',
        [SHEET_NAMES.SINH_VIEN_VANG2]: 'Sinh viên vắng theo buổi học',
        [SHEET_NAMES.THOI_KHOA_BIEU_TUAN_TIEP]: 'Thời khóa biểu tuần tiếp theo',
        [SHEET_NAMES.NGHI_DAY]: 'Danh sách nghỉ dạy',
        [SHEET_NAMES.BO_SUNG]: 'Danh sách dạy bổ sung',
        [SHEET_NAMES.KHONG_GHI_SO_DAU_BAI]: 'Không ghi sổ đầu bài',
        [SHEET_NAMES.KHONG_HOAN_THANH]: 'Không hoàn thành buổi học',
        [SHEET_NAMES.NGHI_20]: 'Sinh viên vắng >= 20% tiết',
        [SHEET_NAMES.PHAN_CONG_GIANG_DAY]: 'Phân công giảng dạy',
      };
      
      const title = sheetTitles[activeTab] || activeTab;
      
      // Export
      const exportResult = exportCurrentSheet(selectedWeek, activeTab, data, title);
      
      if (exportResult.success) {
        alert(`✅ Xuất sheet thành công!\nFile: ${exportResult.fileName}`);
      } else {
        alert(`❌ Lỗi khi xuất file: ${exportResult.error}`);
      }
    } catch (err) {
      console.error('Export current sheet error:', err);
      alert(`❌ Lỗi khi xuất sheet: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Báo cáo điểm danh tuần
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Thống kê tình hình giảng dạy và điểm danh
              </p>
            </div>
            <div className="flex items-center gap-3">
              <WeekSelector 
                value={selectedWeek} 
                onChange={setSelectedWeek}
                onWeeksLoaded={handleWeeksLoaded}
              />
              
              {/* Nút Export Sheet hiện tại - chỉ hiện khi không ở tab Tuần */}
              {activeTab !== SHEET_NAMES.TUAN && (
                <button
                  onClick={handleExportCurrentSheet}
                  disabled={loading || !data}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Xuất sheet hiện tại"
                >
                  <span>📄</span>
                  <span className="hidden sm:inline">Xuất sheet này</span>
                </button>
              )}
              
              {/* Nút Export tất cả */}
              <button
                onClick={handleExport}
                disabled={loading}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Xuất tất cả báo cáo"
              >
                <span>📥</span>
                <span>Xuất Excel</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto">
          <ReportTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
      </div>

      {/* Content - Giữ nguyên phần này */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
              <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
            <p className="font-medium">Lỗi: {error}</p>
          </div>
        )}

        {!loading && !error && data && (
          <div className="bg-white rounded-lg shadow p-6">
            {activeTab === SHEET_NAMES.TUAN ? (
              <SummaryDashboard data={data} />
            ) : (
              <div className="space-y-6">
                {data.details && Array.isArray(data.details) ? (
                  <>
                    {/* Bảng chi tiết */}
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-800">
                          {getSheetTitle(activeTab)} - Danh sách chi tiết
                        </h2>
                        <p className="text-sm text-gray-600">
                          Tổng số: <span className="font-semibold">{data.details.length || 0}</span> bản ghi
                        </p>
                      </div>
                      <ReportTable data={data.details} />
                    </div>

                    {/* Bảng thống kê theo khoa */}
                    {data.summary && (
                      <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-4">
                          Thống kê theo khoa/bộ môn
                        </h2>
                        
                        {/* Sheet KhongGhiSoDauBai */}
                        {activeTab === SHEET_NAMES.KHONG_GHI_SO_DAU_BAI && Array.isArray(data.summary) && (
                          <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase border-r">
                                    Khoa/Bộ môn
                                  </th>
                                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase">
                                    Số giảng viên chưa ghi
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {data.summary.length > 0 ? (
                                  data.summary.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50">
                                      <td className="px-4 py-2 text-sm text-gray-900 border-r">
                                        {row.ten_khoa}
                                      </td>
                                      <td className="px-4 py-2 text-sm text-gray-900 text-center">
                                        {row.sogiangvien || 0}
                                      </td>
                                    </tr>
                                  ))
                                ) : (
                                  <tr>
                                    <td colSpan="2" className="px-4 py-4 text-center text-gray-500">
                                      Không có dữ liệu thống kê
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {/* Sheet PhanCongGiangDay */}
                        {activeTab === SHEET_NAMES.PHAN_CONG_GIANG_DAY && 
                         data.summary && 
                         typeof data.summary === 'object' && 
                         !Array.isArray(data.summary) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {data.summary.buoiHoc && Array.isArray(data.summary.buoiHoc) && (
                              <div>
                                <h3 className="text-base font-semibold mb-3">
                                  Số lượt buổi học phân công
                                </h3>
                                <div className="overflow-x-auto">
                                  <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
                                    <thead className="bg-gray-50">
                                      <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase border-r">
                                          Khoa/Bộ môn
                                        </th>
                                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase">
                                          Số lượt
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                      {data.summary.buoiHoc.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                          <td className="px-4 py-2 text-sm text-gray-900 border-r">
                                            {row.ten_khoa}
                                          </td>
                                          <td className="px-4 py-2 text-sm text-gray-900 text-center">
                                            {row.so_luot || 0}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}

                            {data.summary.giangVien && Array.isArray(data.summary.giangVien) && (
                              <div>
                                <h3 className="text-base font-semibold mb-3">
                                  Số giảng viên được phân công
                                </h3>
                                <div className="overflow-x-auto">
                                  <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
                                    <thead className="bg-gray-50">
                                      <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase border-r">
                                          Khoa/Bộ môn
                                        </th>
                                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase">
                                          Số giảng viên
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                      {data.summary.giangVien.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                          <td className="px-4 py-2 text-sm text-gray-900 border-r">
                                            {row.ten_khoa}
                                          </td>
                                          <td className="px-4 py-2 text-sm text-gray-900 text-center">
                                            {row.so_giang_vien || 0}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-xl font-bold text-gray-800">
                        {getSheetTitle(activeTab)}
                      </h2>
                      <p className="text-sm text-gray-600">
                        Tổng số: <span className="font-semibold">{Array.isArray(data) ? data.length : 0}</span> bản ghi
                      </p>
                    </div>
                    <ReportTable data={Array.isArray(data) ? data : []} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

// Helper function để lấy tiêu đề sheet
function getSheetTitle(sheetName) {
  const titles = {
    [SHEET_NAMES.SINH_VIEN_VANG]: 'Danh sách sinh viên vắng',
    [SHEET_NAMES.SINH_VIEN_VANG2]: 'Sinh viên vắng theo buổi học',
    [SHEET_NAMES.THOI_KHOA_BIEU_TUAN_TIEP]: 'Thời khóa biểu tuần tiếp theo',
    [SHEET_NAMES.NGHI_DAY]: 'Danh sách nghỉ dạy',
    [SHEET_NAMES.BO_SUNG]: 'Danh sách dạy bổ sung',
    [SHEET_NAMES.KHONG_GHI_SO_DAU_BAI]: 'Không ghi sổ đầu bài',
    [SHEET_NAMES.KHONG_HOAN_THANH]: 'Không hoàn thành buổi học',
    [SHEET_NAMES.NGHI_20]: 'Sinh viên vắng >= 20% tiết',
    [SHEET_NAMES.PHAN_CONG_GIANG_DAY]: 'Phân công giảng dạy',
  };
  return titles[sheetName] || sheetName;
}