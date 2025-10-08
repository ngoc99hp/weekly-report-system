'use client';

import { COLUMN_HEADERS } from '@/lib/constants';

export default function ReportTable({ data, columns }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <p className="text-gray-500">Không có dữ liệu</p>
      </div>
    );
  }

  // Nếu không truyền columns, tự động lấy từ object đầu tiên
  const tableColumns = columns || (data[0] ? Object.keys(data[0]) : []);

  if (tableColumns.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <p className="text-gray-500">Dữ liệu không hợp lệ</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {tableColumns.map((col) => (
              <th
                key={col}
                className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-r border-gray-200"
              >
                {COLUMN_HEADERS[col] || col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row, idx) => (
            <tr key={idx} className="hover:bg-gray-50">
              {tableColumns.map((col) => (
                <td
                  key={col}
                  className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200 whitespace-nowrap"
                >
                  {formatCellValue(row[col], col)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Helper function để format giá trị cell
function formatCellValue(value, columnName) {
  if (value === null || value === undefined) return '-';
  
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
    return value.toLocaleString('vi-VN');
  }
  
  return value;
}