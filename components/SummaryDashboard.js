"use client";

export default function SummaryDashboard({ data }) {
  if (!data) return null;

  const { thongKeTuan, thongKeTheoKhoa, tongCong } = data;

  if (!thongKeTuan || !thongKeTheoKhoa || !tongCong) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Dữ liệu chưa sẵn sàng</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Phần I: Thống kê tuần */}
      <section className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          I. Thống kê tuần
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StatCard label="Tổng số lớp môn học" value={thongKeTuan.tongSoLop} />
          <StatCard
            label="Tổng số buổi dạy"
            value={thongKeTuan.tongSoBuoiDay}
          />
          <StatCard
            label="Tổng số giảng viên"
            value={thongKeTuan.tongSoGiangVien}
          />
          <StatCard
            label="Tổng số lượt sinh viên vắng"
            value={thongKeTuan.tongSoLuotSinhVienVang}
            color="red"
          />
          <StatCard
            label="Tổng số tiết vắng"
            value={thongKeTuan.tongSoTietVang}
            color="red"
          />
          <StatCard
            label="Tổng số lớp nghỉ dạy"
            value={thongKeTuan.tongSoLopNghi}
            color="orange"
          />
          <StatCard
            label="Tổng số lớp dạy bổ sung"
            value={thongKeTuan.tongSoLopBoSung}
            color="green"
          />
          <StatCard
            label="Số lượt không ghi sổ đầu bài"
            value={thongKeTuan.soLuotKhongGhiSoDauBai}
            color="yellow"
          />
          <StatCard
            label="Số lượt không hoàn thành buổi học"
            value={thongKeTuan.soLuotKhongHoanThanh}
            color="yellow"
          />
        </div>
      </section>

      {/* Phần II: Sinh viên cần theo dõi */}
      <section className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          II. Các lượt sinh viên lớp môn học cần theo dõi
        </h2>
        <StatCard
          label="Số lượng sinh viên vắng >= 20% số tiết"
          value={thongKeTuan.soSinhVienVang20}
          color="red"
          large
        />
      </section>

      {/* Phần III: Thống kê theo khoa - ✅ FIXED */}
      <section className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          III. Thống kê theo khoa/bộ môn
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 border text-sm">
            <thead className="bg-gray-50">
              {/* <tr>
                <th rowSpan="2" className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase border-r border-b">
                  Khoa/Bộ môn
                </th>
                <th colSpan="3" className="px-3 py-2 text-center text-xs font-medium text-gray-700 uppercase border-r border-b">
                  Buổi học chưa ghi sổ đầu bài
                </th>
                <th colSpan="3" className="px-3 py-2 text-center text-xs font-medium text-gray-700 uppercase border-r border-b">
                  Giảng viên chưa ghi sổ đầu bài
                </th>
                <th colSpan="3" className="px-3 py-2 text-center text-xs font-medium text-gray-700 uppercase border-b">
                  Sinh viên vắng
                </th>
              </tr> */}
              <tr className="bg-gray-100 border-b">
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase border-r border-b">
                  Khoa/Bộ môn
                </th>
                <th className="px-3 py-2 text-xs font-medium text-gray-600 border-r">
                  Số lượt buổi học chưa ghi sổ đầu bài
                </th>
                <th className="px-3 py-2 text-xs font-medium text-gray-600 border-r">
                  Số lượt buổi học phân công
                </th>
                <th className="px-3 py-2 text-xs font-medium text-gray-600 border-r">
                  Tỷ lệ buổi học chưa ghi sổ đầu bài
                </th>
                <th className="px-3 py-2 text-xs font-medium text-gray-600 border-r">
                  Số giảng viên chưa ghi sổ đầu bài
                </th>
                <th className="px-3 py-2 text-xs font-medium text-gray-600 border-r">
                  Số giảng viên được phân công
                </th>
                <th className="px-3 py-2 text-xs font-medium text-gray-600 border-r">
                  Tỷ lệ giảng viên chưa ghi sổ đầu bài
                </th>
                <th className="px-3 py-2 text-xs font-medium text-gray-600 border-r">
                  Tổng số lượt sinh viên vắng
                </th>
                <th className="px-3 py-2 text-xs font-medium text-gray-600 border-r">
                  Tổng số lượt sinh viên
                </th>
                <th className="px-3 py-2 text-xs font-medium text-gray-600">
                  Tỷ lệ sinh viên vắng
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {thongKeTheoKhoa && thongKeTheoKhoa.length > 0 ? (
                thongKeTheoKhoa.map((khoa, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-3 py-2 text-gray-900 border-r font-medium">
                      {khoa.ten_khoa}
                    </td>
                    <td className="px-3 py-2 text-gray-900 border-r text-right">
                      {khoa.so_luot_buoi_hoc_chua_ghi_so || 0}
                    </td>
                    <td className="px-3 py-2 text-gray-900 border-r text-right">
                      {khoa.so_luot_buoi_hoc_phan_cong || 0}
                    </td>
                    <td className="px-3 py-2 text-gray-900 border-r text-right">
                      {khoa.ty_le_buoi_hoc_chua_ghi_so || "0%"}
                    </td>
                    <td className="px-3 py-2 text-gray-900 border-r text-right">
                      {khoa.so_giang_vien_chua_ghi_so || 0}
                    </td>
                    <td className="px-3 py-2 text-gray-900 border-r text-right">
                      {khoa.so_giang_vien_phan_cong || 0}
                    </td>
                    <td className="px-3 py-2 text-gray-900 border-r text-right">
                      {khoa.ty_le_giang_vien_chua_ghi_so || "0%"}
                    </td>
                    <td className="px-3 py-2 text-gray-900 border-r text-right">
                      {khoa.tong_so_luot_sinh_vien_vang || 0}
                    </td>
                    <td className="px-3 py-2 text-gray-900 border-r text-right">
                      {khoa.tong_so_luot_sinh_vien || 0}
                    </td>
                    <td className="px-3 py-2 text-gray-900 text-right">
                      {khoa.ty_le_sinh_vien_vang || "0%"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="10"
                    className="px-3 py-4 text-center text-gray-500"
                  >
                    Không có dữ liệu theo khoa
                  </td>
                </tr>
              )}
              {/* Dòng Tổng - ✅ FIXED */}
              {tongCong && (
                <tr className="bg-blue-50 font-bold">
                  <td className="px-3 py-2 text-gray-900 border-r">
                    {tongCong.ten_khoa || "Tổng"}
                  </td>
                  <td className="px-3 py-2 text-gray-900 border-r text-right">
                    {tongCong.so_luot_buoi_hoc_chua_ghi_so || 0}
                  </td>
                  <td className="px-3 py-2 text-gray-900 border-r text-right">
                    {tongCong.so_luot_buoi_hoc_phan_cong || 0}
                  </td>
                  <td className="px-3 py-2 text-gray-900 border-r text-right">
                    {tongCong.ty_le_buoi_hoc_chua_ghi_so || "0%"}
                  </td>
                  <td className="px-3 py-2 text-gray-900 border-r text-right">
                    {tongCong.so_giang_vien_chua_ghi_so || 0}
                  </td>
                  <td className="px-3 py-2 text-gray-900 border-r text-right">
                    {tongCong.so_giang_vien_phan_cong || 0}
                  </td>
                  <td className="px-3 py-2 text-gray-900 border-r text-right">
                    {tongCong.ty_le_giang_vien_chua_ghi_so || "0%"}
                  </td>
                  <td className="px-3 py-2 text-gray-900 border-r text-right">
                    {tongCong.tong_so_luot_sinh_vien_vang || 0}
                  </td>
                  <td className="px-3 py-2 text-gray-900 border-r text-right">
                    {tongCong.tong_so_luot_sinh_vien || 0}
                  </td>
                  <td className="px-3 py-2 text-gray-900 text-right">
                    {tongCong.ty_le_sinh_vien_vang || "0%"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, color = "blue", large = false }) {
  const colors = {
    blue: "bg-blue-50 border-blue-200 text-blue-900",
    red: "bg-red-50 border-red-200 text-red-900",
    green: "bg-green-50 border-green-200 text-green-900",
    orange: "bg-orange-50 border-orange-200 text-orange-900",
    yellow: "bg-yellow-50 border-yellow-200 text-yellow-900",
  };

  return (
    <div
      className={`p-4 rounded-lg border-2 ${colors[color]} ${
        large ? "md:col-span-2" : ""
      }`}
    >
      <div className="text-sm font-medium mb-1">{label}</div>
      <div className="text-3xl font-bold">
        {value?.toLocaleString("vi-VN") || 0}
      </div>
    </div>
  );
}
