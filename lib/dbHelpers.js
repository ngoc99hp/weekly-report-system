import { query } from './db';

/**
 * Execute query và trả về tất cả rows
 */
export async function fetchAll(sql, params = []) {
  try {
    const result = await query(sql, params);
    return result.rows;
  } catch (error) {
    console.error('fetchAll error:', error);
    throw new Error(`Database query failed: ${error.message}`);
  }
}

/**
 * Execute query và trả về row đầu tiên
 */
export async function fetchOne(sql, params = []) {
  try {
    const result = await query(sql, params);
    return result.rows[0] || null;
  } catch (error) {
    console.error('fetchOne error:', error);
    throw new Error(`Database query failed: ${error.message}`);
  }
}

/**
 * Execute query và trả về giá trị đơn (scalar)
 */
export async function fetchScalar(sql, params = []) {
  try {
    const result = await query(sql, params);
    if (result.rows.length === 0) return null;
    const firstRow = result.rows[0];
    const firstKey = Object.keys(firstRow)[0];
    return firstRow[firstKey];
  } catch (error) {
    console.error('fetchScalar error:', error);
    throw new Error(`Database query failed: ${error.message}`);
  }
}

/**
 * Format date từ database (PostgreSQL timestamp)
 */
export function formatDate(date) {
  if (!date) return null;
  const d = new Date(date);
  return d.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Parse week number từ string hoặc number
 */
export function parseWeek(week) {
  const w = parseInt(week);
  if (isNaN(w) || w < 1 || w > 52) {
    throw new Error('Invalid week number. Must be between 1 and 52.');
  }
  return w;
}