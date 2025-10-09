import { fetchAll } from './dbHelpers';

/**
 * Sheet: SinhVienVang - Danh sách sinh viên vắng theo lớp trong tuần
 */
export async function getSinhVienVang(tuan) {
  const sql = `
    SELECT 
      row_number() OVER(ORDER BY L.thoi_gian, S.ma_lop_hanh_chinh, S.ten) as stt,
      S.code as masinhvien,
      S.ho||' '||S.dem||' '||S.ten as hoten,
      S.ma_lop_hanh_chinh,
      A.so_tiet_vang,
      to_char(L.thoi_gian,'Day') as thu,
      L.thoi_gian,
      L1.ma_lop,
      L1.ma_mon_hoc,
      L1.ten_mon_hoc,
      G.ho||' '||G.dem||' '||G.ten as tengiangvien,
      G.ten_khoa as don_vi
    FROM lich_trinh_giang_days L
      INNER JOIN attendances A ON L.id = A.lich_trinh_giang_day_id
      INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
      INNER JOIN giang_viens G ON L.giang_vien_id = G.id
      INNER JOIN sinh_viens S ON A.sinh_vien_id = S.id
    WHERE L.tuan = $1
      AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
      AND A.state IN ('absent','late')
      AND L.status IN ('accepted','completed')
      AND L.state IN ('normal','bosung')
      AND L1.state IN ('started','completed')
      AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
    ORDER BY L.thoi_gian, S.ma_lop_hanh_chinh, S.ten
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * Sheet: SinhVienVang2 - Sinh viên vắng theo buổi học trong tuần
 */
export async function getSinhVienVang2(tuan) {
  const sql = `
    SELECT 
      tkb.thoi_gian,
      tkb.so_tiet,
      tkb.phong,
      tkb.giang_vien,
      tkb.don_vi,
      tkb.ma_lop,
      tkb.ma_mon_hoc,
      tkb.ten_mon_hoc,
      CASE WHEN ss.si_so IS NULL THEN 0 ELSE ss.si_so END as si_so,
      CASE WHEN svv.sinh_vien_vang IS NULL THEN 0 ELSE svv.sinh_vien_vang END as sinh_vien_vang
    FROM (
      SELECT 
        ltgd.id,
        ltgd.lop_mon_hoc_id,
        ltgd.thoi_gian + cast('7 hours' AS interval) as thoi_gian,
        ltgd.so_tiet,
        ltgd.phong,
        rtrim(gv.ho) || ' ' || CASE WHEN gv.dem IS NULL OR gv.dem = '' THEN '' ELSE rtrim(gv.dem) || ' ' END || rtrim(gv.ten) as giang_vien,
        gv.ten_khoa as don_vi,
        lmh.ma_lop,
        lmh.ma_mon_hoc,
        lmh.ten_mon_hoc
      FROM lich_trinh_giang_days ltgd
        JOIN lop_mon_hocs lmh ON ltgd.lop_mon_hoc_id = lmh.id
        JOIN giang_viens gv ON ltgd.giang_vien_id = gv.id
      WHERE ltgd.tuan = $1
        AND gv.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
        AND ltgd.status IN ('accepted', 'completed')
        AND ltgd.state IN ('normal', 'bosung')
        AND lmh.state IN ('started', 'completed')
        AND lmh.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
    ) tkb
    LEFT JOIN (
      SELECT lop_mon_hoc_id, COUNT(*) as si_so
      FROM enrollments
      GROUP BY lop_mon_hoc_id
    ) ss ON tkb.lop_mon_hoc_id = ss.lop_mon_hoc_id
    LEFT JOIN (
      SELECT lich_trinh_giang_day_id, COUNT(*) as sinh_vien_vang
      FROM attendances
      WHERE state IN ('absent', 'late')
      GROUP BY lich_trinh_giang_day_id
    ) svv ON tkb.id = svv.lich_trinh_giang_day_id
    ORDER BY tkb.thoi_gian, tkb.phong, tkb.giang_vien, tkb.ma_lop, tkb.ten_mon_hoc
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * Sheet: ThoiKhoaBieuTuanTiep - Thời khóa biểu tuần tiếp theo
 */
export async function getThoiKhoaBieuTuanTiep(tuan) {
  const tuanTiep = parseInt(tuan) + 1;
  const sql = `
    SELECT 
      tkb.thoi_gian,
      tkb.so_tiet,
      tkb.phong,
      tkb.giang_vien,
      tkb.don_vi,
      tkb.ma_lop,
      tkb.ma_mon_hoc,
      tkb.ten_mon_hoc,
      CASE WHEN ss.si_so IS NULL THEN 0 ELSE ss.si_so END as si_so
    FROM (
      SELECT 
        ltgd.id,
        ltgd.lop_mon_hoc_id,
        ltgd.thoi_gian + cast('7 hours' AS interval) as thoi_gian,
        ltgd.so_tiet,
        ltgd.phong,
        rtrim(gv.ho) || ' ' || CASE WHEN gv.dem IS NULL OR gv.dem = '' THEN '' ELSE rtrim(gv.dem) || ' ' END || rtrim(gv.ten) as giang_vien,
        gv.ten_khoa as don_vi,
        lmh.ma_lop,
        lmh.ma_mon_hoc,
        lmh.ten_mon_hoc
      FROM lich_trinh_giang_days ltgd
        JOIN lop_mon_hocs lmh ON ltgd.lop_mon_hoc_id = lmh.id
        JOIN giang_viens gv ON ltgd.giang_vien_id = gv.id
      WHERE ltgd.tuan = $1
        AND gv.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
        AND ltgd.status IN ('accepted', 'completed')
        AND ltgd.state IN ('normal', 'bosung')
        AND lmh.state IN ('started', 'completed')
        AND lmh.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
    ) tkb
    LEFT JOIN (
      SELECT lop_mon_hoc_id, COUNT(*) as si_so
      FROM enrollments
      GROUP BY lop_mon_hoc_id
    ) ss ON tkb.lop_mon_hoc_id = ss.lop_mon_hoc_id
    ORDER BY tkb.thoi_gian, tkb.phong, tkb.giang_vien, tkb.ma_lop, tkb.ten_mon_hoc
  `;
  return await fetchAll(sql, [tuanTiep]);
}

/**
 * Sheet: NghiDay - Danh sách giảng viên nghỉ dạy
 */
export async function getNghiDay(tuan) {
  const sql = `
    SELECT 
      ROW_NUMBER() OVER(ORDER BY L.thoi_gian) as stt,
      G.code,
      G.ho||' '||G.dem||' '||G.ten as tengiangvien,
      L1.ma_lop,
      L1.ma_mon_hoc,
      L1.ten_mon_hoc,
      L.phong,
      L.tuan,
      L.status as trangthai,
      L.thoi_gian + cast('7 hours' AS interval) as thoi_gian,
      L.so_tiet,
      L.tiet_bat_dau,
      to_char(thoi_gian,'Day') as thu,
      L.note
    FROM lich_trinh_giang_days L
      INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
      INNER JOIN giang_viens G ON L.giang_vien_id = G.id
    WHERE L.tuan = $1
      AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
      AND L.status IN ('accepted','completed')
      AND L.state IN ('nghiday')
      AND L1.state IN ('started','completed')
      AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
    ORDER BY L.thoi_gian
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * Sheet: BoSung - Danh sách giảng viên dạy bổ sung
 */
export async function getBoSung(tuan) {
  const sql = `
    SELECT 
      row_number() OVER(ORDER BY L.thoi_gian) as stt,
      G.code,
      G.ho||' '||G.dem||' '||G.ten as tengiangvien,
      L1.ma_lop,
      L1.ma_mon_hoc,
      L1.ten_mon_hoc,
      L.phong,
      L.tuan,
      L.status as trangthai,
      L.thoi_gian + cast('7 hours' AS interval) as thoi_gian,
      L.so_tiet,
      L.tiet_bat_dau,
      to_char(thoi_gian,'Day') as thu
    FROM lich_trinh_giang_days L
      INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
      INNER JOIN giang_viens G ON L.giang_vien_id = G.id
    WHERE L.tuan = $1
      AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
      AND L.status IN ('accepted','completed')
      AND L.state IN ('bosung')
      AND L1.state IN ('started','completed')
      AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
    ORDER BY L.thoi_gian
  `;
  return await fetchAll(sql, [tuan]);
}

// PHẦN NÀY GHÉP VÀO CUỐI FILE detailQueries.js (sau function getBoSung)

/**
 * Sheet: KhongGhiSoDauBai - Danh sách giảng viên không ghi sổ đầu bài
 */
export async function getKhongGhiSoDauBai(tuan) {
  const sql = `
    SELECT 
      row_number() OVER(ORDER BY L.thoi_gian) as stt,
      G.code,
      G.ho||' '||G.dem||' '||G.ten as tengiangvien,
      L1.ma_lop,
      L1.ma_mon_hoc,
      L1.ten_mon_hoc,
      L.phong,
      L.tuan,
      L.status as trangthai,
      L.thoi_gian + cast('7 hours' AS interval) as thoi_gian,
      L.tiet_bat_dau,
      L.so_tiet,
      to_char(thoi_gian,'Day') as thu,
      g.ten_khoa as donvi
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
    ORDER BY L.thoi_gian
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * Sheet: KhongGhiSoDauBai - Số giảng viên không ghi nội dung theo đơn vị
 */
export async function getKhongGhiSoDauBaiTheoKhoa(tuan) {
  const sql = `
    SELECT k.ten_khoa, CASE WHEN S1.sogiangvien IS NULL THEN 0 ELSE S1.sogiangvien END as sogiangvien
    FROM khoas k
    LEFT JOIN (
      SELECT ten_khoa, COUNT(*) as sogiangvien
      FROM (
        SELECT DISTINCT G.ten_khoa, G.id
        FROM lich_trinh_giang_days L
          INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
          INNER JOIN giang_viens G ON L.giang_vien_id = G.id
        WHERE L.tuan = $1
          AND COALESCE(LENGTH(TRIM(L.noi_dung)),0) <= 3
          AND L.status IN ('accepted','completed')
          AND L.state IN ('normal','bosung')
          AND L1.state IN ('started','completed')
          AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
      ) S
      GROUP BY ten_khoa
    ) S1 ON k.ten_khoa = S1.ten_khoa
    WHERE k.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
    ORDER BY k.ten_khoa
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * Sheet: KhongHoanThanh - Danh sách không hoàn thành buổi học
 */
export async function getKhongHoanThanh(tuan) {
  const sql = `
    SELECT 
      row_number() OVER(ORDER BY L.thoi_gian) as stt,
      G.code,
      G.ho||' '||G.dem||' '||G.ten as tengiangvien,
      G.ten_khoa as don_vi,
      L1.ma_lop,
      L1.ma_mon_hoc,
      L1.ten_mon_hoc,
      L.phong,
      L.tuan,
      L.status as trangthai,
      L.thoi_gian + cast('7 hours' AS interval) as thoi_gian,
      L.so_tiet,
      L.tiet_bat_dau,
      to_char(thoi_gian,'Day') as thu
    FROM lich_trinh_giang_days L
      INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
      INNER JOIN giang_viens G ON L.giang_vien_id = G.id
    WHERE L.tuan = $1
      AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
      AND L.status IN ('accepted')
      AND L.state IN ('normal','bosung')
      AND L1.state IN ('started','completed')
      AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
    ORDER BY L.thoi_gian
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * Sheet: Nghi20 - Danh sách sinh viên vắng >= 20% (tính đến tuần được chọn)
 */
export async function getNghi20(tuan) {
  const sql = `
    SELECT 
      row_number() OVER(ORDER BY ROUND(S.tongtietvang*100/S2.sotietphanbo,2) DESC) as stt,
      S.masinhvien,
      S.hoten,
      S.ma_lop_hanh_chinh,
      S.ma_lop,
      S.ma_mon_hoc,
      S.ten_mon_hoc,
      S.tengiangvien,
      S.tongtietvang,
      S2.sotietphanbo,
      ROUND(S.tongtietvang*100/S2.sotietphanbo,2) as tyle
    FROM (
      SELECT 
        masinhvien, hoten, ma_lop_hanh_chinh, ma_lop, ma_mon_hoc, ten_mon_hoc, tengiangvien, id, 
        SUM(so_tiet_vang) as tongtietvang
      FROM (
        SELECT 
          S.code as masinhvien,
          S.ho||' '||S.dem||' '||S.ten as hoten,
          S.ma_lop_hanh_chinh,
          A.so_tiet_vang,
          L.thoi_gian,
          L1.ma_lop,
          L1.ma_mon_hoc,
          L1.ten_mon_hoc,
          G.ho||' '||G.dem||' '||G.ten as tengiangvien,
          L1.id
        FROM lich_trinh_giang_days L
          INNER JOIN attendances A ON L.id = A.lich_trinh_giang_day_id
          INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
          INNER JOIN giang_viens G ON L.giang_vien_id = G.id
          INNER JOIN sinh_viens S ON A.sinh_vien_id = S.id
        WHERE A.state in ('absent','late')
          AND L.tuan <= $1
          AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
          AND L.status IN ('accepted','completed')
          AND L.state IN ('normal','bosung')
          AND L1.state IN ('started','completed')
          AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
      ) AS SV
      GROUP BY masinhvien, hoten, ma_lop_hanh_chinh, ma_lop, ma_mon_hoc, ten_mon_hoc, tengiangvien, id
    ) AS S
    INNER JOIN (
      SELECT lop_mon_hoc_id, SUM(so_tiet) as sotietphanbo
      FROM lich_trinh_giang_days L
      WHERE L.status IN ('accepted','completed')
        AND L.state IN ('normal','bosung')
        AND L.ltype <> 'tuhoc'
      GROUP BY L.lop_mon_hoc_id
    ) S2 ON S.id = S2.lop_mon_hoc_id
    WHERE ROUND(S.tongtietvang * 100 / S2.sotietphanbo, 2) >= 20
    ORDER BY tyle DESC
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * Sheet: PhanCongGiangDay - Danh sách phân công giảng dạy
 */
export async function getPhanCongGiangDay(tuan) {
  const sql = `
    SELECT 
      G.code,
      G.ho||' '||G.dem||' '||G.ten as tengiangvien,
      L1.ma_lop,
      L1.ma_mon_hoc,
      L.tuan,
      L.thoi_gian + cast('7 hours' AS interval) as thoi_gian,
      L.tiet_bat_dau,
      L.so_tiet,
      g.ten_khoa
    FROM lich_trinh_giang_days L
      INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
      INNER JOIN giang_viens G ON L.giang_vien_id = G.id
    WHERE L.tuan = $1
      AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
      AND L.status IN ('accepted','completed')
      AND L.state IN ('normal','bosung')
      AND L1.state IN ('started','completed')
      AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * PhanCongGiangDay - Số lượt buổi học theo khoa
 */
export async function getPhanCongGiangDayTheoKhoa(tuan) {
  const sql = `
    SELECT ten_khoa, COUNT(*) as so_luot
    FROM (
      SELECT 
        G.code,
        G.ho||' '||G.dem||' '||G.ten as tengiangvien,
        L1.ma_lop,
        L1.ma_mon_hoc,
        L.tuan,
        L.thoi_gian + cast('7 hours' AS interval) as thoi_gian,
        L.tiet_bat_dau,
        L.so_tiet,
        g.ten_khoa
      FROM lich_trinh_giang_days L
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
 * PhanCongGiangDay - Số giảng viên được phân công theo khoa
 */
export async function getSoGiangVienPhanCongTheoKhoa(tuan) {
  const sql = `
    SELECT ten_khoa, COUNT(*) as so_giang_vien
    FROM (
      SELECT DISTINCT tengiangvien, ten_khoa
      FROM (
        SELECT 
          G.code,
          G.ho||' '||G.dem||' '||G.ten as tengiangvien,
          L1.ma_lop,
          L1.ma_mon_hoc,
          L.tuan,
          L.thoi_gian + cast('7 hours' AS interval) as thoi_gian,
          L.tiet_bat_dau,
          L.so_tiet,
          g.ten_khoa
        FROM lich_trinh_giang_days L
          INNER JOIN lop_mon_hocs L1 ON L.lop_mon_hoc_id = L1.id
          INNER JOIN giang_viens G ON L.giang_vien_id = G.id
        WHERE L.tuan = $1
          AND G.ten_khoa NOT IN ('Giáo dục thể chất','Giáo viên thỉnh giảng')
          AND L.status IN ('accepted','completed')
          AND L.state IN ('normal','bosung')
          AND L1.state IN ('started','completed')
          AND L1.id IN (SELECT DISTINCT lop_mon_hoc_id FROM enrollments)
      ) S
    ) S1
    GROUP BY ten_khoa
    ORDER BY ten_khoa
  `;
  return await fetchAll(sql, [tuan]);
}

/**
 * Số lượt buổi học chưa ghi sổ đầu bài theo khoa (giống query .8)
 */
export async function getKhongGhiSoDauBaiLuotBuoiHocTheoKhoa(tuan) {
  const sql = `
    SELECT g.ten_khoa, COUNT(*) as so_luot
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
    GROUP BY g.ten_khoa
    ORDER BY g.ten_khoa
  `;
  return await fetchAll(sql, [tuan]);
}