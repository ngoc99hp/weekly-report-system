'use client';

import { SHEET_NAMES, SHEET_TITLES } from '@/lib/constants';

export default function ReportTabs({ activeTab, onTabChange }) {
  const tabs = [
    { id: SHEET_NAMES.TUAN, name: SHEET_TITLES.Tuan, icon: '📊' },
    { id: SHEET_NAMES.SINH_VIEN_VANG, name: SHEET_TITLES.SinhVienVang, icon: '👤' },
    { id: SHEET_NAMES.SINH_VIEN_VANG2, name: SHEET_TITLES.SinhVienVang2, icon: '📋' },
    { id: SHEET_NAMES.THOI_KHOA_BIEU_TUAN_TIEP, name: SHEET_TITLES.ThoiKhoaBieuTuanTiep, icon: '📅' },
    { id: SHEET_NAMES.NGHI_DAY, name: SHEET_TITLES.NghiDay, icon: '🏠' },
    { id: SHEET_NAMES.BO_SUNG, name: SHEET_TITLES.BoSung, icon: '➕' },
    { id: SHEET_NAMES.KHONG_GHI_SO_DAU_BAI, name: SHEET_TITLES.KhongGhiSoDauBai, icon: '📝' },
    { id: SHEET_NAMES.KHONG_HOAN_THANH, name: SHEET_TITLES.KhongHoanThanh, icon: '⏰' },
    { id: SHEET_NAMES.NGHI_20, name: SHEET_TITLES.Nghi20, icon: '⚠️' },
    { id: SHEET_NAMES.PHAN_CONG_GIANG_DAY, name: SHEET_TITLES.PhanCongGiangDay, icon: '👨‍🏫' },
  ];

  return (
    <div className="border-b border-gray-200 overflow-x-auto">
      <nav className="flex space-x-2 px-4" aria-label="Tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap
              border-b-2 transition-colors
              ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }
            `}
          >
            <span>{tab.icon}</span>
            <span>{tab.name}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}