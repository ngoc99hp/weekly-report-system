'use client';

import { COLUMN_HEADERS } from '@/lib/constants';
import Pagination, { usePagination } from './Pagination';

export default function ReportTable({ data, columns }) {
  // Sử dụng pagination hook
  const pagination = usePagination(data, 10); // 10 rows/page

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <p className="text-gray-500">Không có dữ liệu</p>
      </div>
    );
  }

  const tableColumns = columns || (data[0] ? Object.keys(data[0]) : []);

  if (tableColumns.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <p className="text-gray-500">Dữ liệu không hợp lệ</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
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
            {/* Sử dụng currentData thay vì data */}
            {pagination.currentData.map((row, idx) => (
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

      {/* Thêm Pagination */}
      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        startIndex={pagination.startIndex}
        endIndex={pagination.endIndex}
        hasNext={pagination.hasNext}
        hasPrev={pagination.hasPrev}
        onPageChange={pagination.goToPage}
        onNext={pagination.nextPage}
        onPrev={pagination.prevPage}
        onFirst={pagination.firstPage}
        onLast={pagination.lastPage}
      />
    </div>
  );
}

// Helper function giữ nguyên
function formatCellValue(value, columnName) {
  if (value === null || value === undefined) return '-';
  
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
  
  if (typeof value === 'number') {
    if (columnName.includes('tyle') || columnName.includes('ty_le')) {
      return value.toFixed(2) + '%';
    }
    return value.toLocaleString('vi-VN');
  }
  
  return value;
}