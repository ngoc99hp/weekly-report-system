'use client';

import { useEffect, useState } from 'react';

export default function WeekSelector({ value, onChange, onWeeksLoaded }) {
  const [weeks, setWeeks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWeeks();
  }, []);

  const fetchWeeks = async () => {
    try {
      const res = await fetch('/api/weeks');
      const data = await res.json();

      if (data.status === 'success') {
        console.log(data);

        // ✅ Lấy currentWeek từ API
        const current = data.currentWeek || 1;

        // ✅ Chỉ lấy các tuần từ 1 đến currentWeek
        const filteredWeeks = data.weeks.filter((w) => w <= current);

        // ✅ Giữ nguyên thứ tự tăng dần
        setWeeks(filteredWeeks);

        // ✅ Tuần mặc định (ví dụ: tuần hiện tại - 1, hoặc chính currentWeek)
        const defaultWeek = Math.max(1, current - 1);

        if (onWeeksLoaded) {
          onWeeksLoaded(defaultWeek, filteredWeeks);
        }
      }
    } catch (error) {
      console.error('Failed to fetch weeks:', error);

      // ✅ Fallback: nếu API lỗi, tạo danh sách 1 → 52
      const fallbackWeeks = Array.from({ length: 52 }, (_, i) => i + 1);
      setWeeks(fallbackWeeks);
      if (onWeeksLoaded) {
        onWeeksLoaded(1, fallbackWeeks);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-gray-600">Đang tải...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <label className="text-sm font-medium text-gray-700">
        Chọn tuần:
      </label>
      <select
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        {weeks.map((week) => (
          <option key={week} value={week}>
            Tuần {week}
          </option>
        ))}
      </select>
    </div>
  );
}
