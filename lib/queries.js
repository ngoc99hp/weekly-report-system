import { fetchAll, fetchScalar, fetchOne } from './dbHelpers';

/**
 * Common WHERE clause cho hầu hết queries
 */
const getCommonWhereClause = (tuan) => `
  WHERE L.tuan = $1
    AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
    AND L.status IN ('accepted','completed')
    AND L.state IN ('normal','bosung')
    AND L1.state IN ('started','completed')
    AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
`;

/**
 * 1. Tổng số lớp môn học trong tuần
 */
export async function getTongSoLop(tuan) {
  const sql = `
    SELECT COUNT(*) as tongsolop
    FROM (
      SELECT DISTINCT L.lop_mon_hoc_id
      FROM lich_trinh_giang_days L
        INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
        INNER JOIN giang_viens G ON L.giang_vien_id = G.id
      ${getCommonWhereClause(tuan)}
    ) S
  `;
  return await fetchScalar(sql, [tuan]);
}

/**
 * 2. Tổng số buổi dạy trong tuần
 */
export async function getTongSoBuoiDay(tuan) {
  const sql = `
    SELECT COUNT(*) as tongsobuoiday
    FROM lich_trinh_giang_days L
      INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
      INNER JOIN giang_viens G ON L.giang_vien_id = G.id
    ${getCommonWhereClause(tuan)}
  `;
  return await fetchScalar(sql, [tuan]);
}

/**
 * 3. Tổng số giảng viên dạy trong tuần
 */
export async function getTongSoGiangVien(tuan) {
  const sql = `
    SELECT COUNT(*) as tongsogiangvien
    FROM (
      SELECT DISTINCT G.code
      FROM lich_trinh_giang_days L
        INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
        INNER JOIN giang_viens G ON L.giang_vien_id = G.id
      ${getCommonWhereClause(tuan)}
    ) S
  `;
  return await fetchScalar(sql, [tuan]);
}

/**
 * 4. Tổng số lượt sinh viên vắng
 */
export async function getTongSoLuotSinhVienVang(tuan) {
  const sql = `
    SELECT COUNT(*) as tongso
    FROM attendances A
    WHERE A.state IN ('absent','late')
      AND lich_trinh_giang_day_id IN (
        SELECT L.id
        FROM lich_trinh_giang_days L
          INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
          INNER JOIN giang_viens G ON L.giang_vien_id = G.id
        ${getCommonWhereClause(tuan)}
      )
  `;
  return await fetchScalar(sql, [tuan]);
}

/**
 * 4.2 Tổng số lượt sinh viên vắng theo khoa
 */
export async function getTongSoLuotSinhVienVangTheoKhoa(tuan) {
  const sql = `
    SELECT ten_khoa, count(*) as tongso
    FROM (
      SELECT s.*, a.lop_mon_hoc_id, b.giang_vien_id, c.ten_khoa
      FROM (
        SELECT *
        FROM attendances A
        WHERE A.state IN ('absent','late')
          AND lich_trinh_giang_day_id IN (
            SELECT L.id
            FROM lich_trinh_giang_days L
              INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
              INNER JOIN giang_viens G ON L.giang_vien_id = G.id
            ${getCommonWhereClause(tuan)}
          )
      ) s 
      INNER JOIN lich_trinh_giang_days a ON s.lich_trinh_giang_day_id = a.id
      INNER JOIN calendars b ON a.lop_mon_hoc_id = b.lop_mon_hoc_id
      INNER JOIN giang_viens c ON b.giang_vien_id = c.id
    ) s
    GROUP BY ten_khoa
    ORDER BY ten_khoa
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * 5. Tổng số tiết vắng của sinh viên
 */
export async function getTongSoTietVang(tuan) {
  const sql = `
    SELECT SUM(A.so_tiet_vang) as tongso
    FROM attendances A
    WHERE A.state IN ('absent','late')
      AND lich_trinh_giang_day_id IN (
        SELECT L.id
        FROM lich_trinh_giang_days L
          INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
          INNER JOIN giang_viens G ON L.giang_vien_id = G.id
        ${getCommonWhereClause(tuan)}
      )
  `;
  return await fetchScalar(sql, [tuan]);
}

/**
 * 6. Tổng số lớp nghỉ dạy
 */
export async function getTongSoLopNghi(tuan) {
  const sql = `
    SELECT COUNT(*) as tongso
    FROM lich_trinh_giang_days L
      INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
      INNER JOIN giang_viens G ON L.giang_vien_id = G.id
    WHERE L.tuan = $1
      AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
      AND L.status IN ('accepted','completed')
      AND L.state IN ('nghiday')
      AND L1.state IN ('started','completed')
      AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
  `;
  return await fetchScalar(sql, [tuan]);
}

/**
 * 7. Tổng số lớp dạy bổ sung
 */
export async function getTongSoLopBoSung(tuan) {
  const sql = `
    SELECT COUNT(*) as tongso
    FROM lich_trinh_giang_days L
      INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
      INNER JOIN giang_viens G ON L.giang_vien_id = G.id
    WHERE L.tuan = $1
      AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
      AND L.status IN ('accepted','completed')
      AND L.state IN ('bosung')
      AND L1.state IN ('started','completed')
      AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
  `;
  return await fetchScalar(sql, [tuan]);
}

/**
 * 8. Số lượt giảng viên không ghi sổ đầu bài
 */
export async function getSoLuotKhongGhiSoDauBai(tuan) {
  const sql = `
    SELECT COUNT(*) as tongso
    FROM lich_trinh_giang_days L
      INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
      INNER JOIN giang_viens G ON L.giang_vien_id = G.id
    WHERE L.tuan = $1
      AND COALESCE(LENGTH(TRIM(L.noi_dung)),0) <= 3
      AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
      AND L.status IN ('accepted','completed')
      AND L.state IN ('normal','bosung')
      AND L1.state IN ('started','completed')
      AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
  `;
  return await fetchScalar(sql, [tuan]);
}

/**
 * 9. Số lượt giảng viên không nhấn hoàn thành buổi học
 */
export async function getSoLuotKhongHoanThanh(tuan) {
  const sql = `
    SELECT COUNT(*) as tongso
    FROM lich_trinh_giang_days L
      INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
      INNER JOIN giang_viens G ON L.giang_vien_id = G.id
    WHERE L.tuan = $1
      AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
      AND L.status IN ('accepted')
      AND L.state IN ('normal','bosung')
      AND L1.state IN ('started','completed')
      AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
  `;
  return await fetchScalar(sql, [tuan]);
}

/**
 * 10. Số lượng sinh viên vắng >=20% số tiết (tính tổng, không phụ thuộc tuần cụ thể)
 */
export async function getSoSinhVienVang20(tuan) {
  const sql = `
    SELECT COUNT(*) as tongso
    FROM (
      SELECT masinhvien, hoten, ma_lop_hanh_chinh, ma_lop, ma_mon_hoc, ten_mon_hoc, tengiangvien, id, SUM(so_tiet_vang) tongtietvang
      FROM (
        SELECT S.code masinhvien, S.ho||' '||S.dem||' '||S.ten hoten, S.ma_lop_hanh_chinh, A.so_tiet_vang, L.thoi_gian, L1.ma_lop, L1.ma_mon_hoc, L1.ten_mon_hoc, G.ho||' '||G.dem||' '||G.ten tengiangvien, L1.id
        FROM lich_trinh_giang_days L
          INNER JOIN attendances A ON L.id = A.lich_trinh_giang_day_id
          INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
          INNER JOIN giang_viens G ON L.giang_vien_id = G.id
          INNER JOIN sinh_viens S ON A.sinh_vien_id = S.id
        WHERE A.state in ('absent','late')
          AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
          AND L.status IN ('accepted','completed')
          AND L.state IN ('normal','bosung')
          AND L1.state IN ('started','completed')
          AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
      ) AS SV
      GROUP BY masinhvien, hoten, ma_lop_hanh_chinh, ma_lop, ma_mon_hoc, ten_mon_hoc, tengiangvien, id
    ) AS S
    INNER JOIN (
      SELECT L.lop_mon_hoc_id, SUM(L.so_tiet) sotietphanbo
      FROM lich_trinh_giang_days L
      WHERE L.status IN ('accepted','completed')
        AND L.state IN ('normal','bosung')
        AND L.ltype <> 'tuhoc'
      GROUP BY L.lop_mon_hoc_id
    ) S2 ON S.id = S2.lop_mon_hoc_id
    WHERE ROUND(S.tongtietvang * 100 / S2.sotietphanbo, 2) >= 20
  `;
  // Query này không filter theo tuần, nên không truyền tham số
  return await fetchScalar(sql, []);
}

/**
 * 11. Tổng số lượt sinh viên học trong tuần theo khoa
 */
export async function getTongSoLuotSinhVienHocTheoKhoa(tuan) {
  const sql = `
    SELECT ten_khoa, COUNT(*) as so_luot
    FROM (
      SELECT G.ten_khoa
      FROM lich_trinh_giang_days L
        INNER JOIN enrollments E ON L.lop_mon_hoc_id = E.lop_mon_hoc_id
        INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
        INNER JOIN giang_viens G ON L.giang_vien_id = G.id
      WHERE L.tuan = $1
        AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
        AND L.status IN ('accepted','completed')
        AND L.state IN ('normal','bosung')
        AND L1.state IN ('started','completed')
        AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
    ) S
    GROUP BY ten_khoa
    ORDER BY ten_khoa
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * Lấy tất cả thống kê tổng hợp cho sheet Tuan
 */
export async function getThongKeTuan(tuan) {
  const [
    tongSoLop,
    tongSoBuoiDay,
    tongSoGiangVien,
    tongSoLuotSinhVienVang,
    tongSoTietVang,
    tongSoLopNghi,
    tongSoLopBoSung,
    soLuotKhongGhiSoDauBai,
    soLuotKhongHoanThanh,
    soSinhVienVang20
  ] = await Promise.all([
    getTongSoLop(tuan),
    getTongSoBuoiDay(tuan),
    getTongSoGiangVien(tuan),
    getTongSoLuotSinhVienVang(tuan),
    getTongSoTietVang(tuan),
    getTongSoLopNghi(tuan),
    getTongSoLopBoSung(tuan),
    getSoLuotKhongGhiSoDauBai(tuan),
    getSoLuotKhongHoanThanh(tuan),
    getSoSinhVienVang20(tuan)
  ]);

  return {
    tongSoLop: tongSoLop || 0,
    tongSoBuoiDay: tongSoBuoiDay || 0,
    tongSoGiangVien: tongSoGiangVien || 0,
    tongSoLuotSinhVienVang: tongSoLuotSinhVienVang || 0,
    tongSoTietVang: tongSoTietVang || 0,
    tongSoLopNghi: tongSoLopNghi || 0,
    tongSoLopBoSung: tongSoLopBoSung || 0,
    soLuotKhongGhiSoDauBai: soLuotKhongGhiSoDauBai || 0,
    soLuotKhongHoanThanh: soLuotKhongHoanThanh || 0,
    soSinhVienVang20: soSinhVienVang20 || 0
  };
}