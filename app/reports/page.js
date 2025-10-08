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
        // Quan trọng: Giữ nguyên cấu trúc data từ API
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
      const url = `/api/reports/export?tuan=${selectedWeek}&sheets=all`;
      window.open(url, '_blank');
    } catch (err) {
      console.error('Export error:', err);
      alert('Lỗi khi xuất báo cáo');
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
            <div className="flex items-center gap-4">
              <WeekSelector 
                value={selectedWeek} 
                onChange={setSelectedWeek}
                onWeeksLoaded={handleWeeksLoaded}
              />
              <button
                onClick={handleExport}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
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

      {/* Content */}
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
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-800">
                    {getSheetTitle(activeTab)}
                  </h2>
                  <p className="text-sm text-gray-600">
                    Tổng số: <span className="font-semibold">{Array.isArray(data) ? data.length : 0}</span> bản ghi
                  </p>
                </div>
                <ReportTable data={data} />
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