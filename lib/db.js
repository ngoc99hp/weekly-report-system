import { Pool } from 'pg';

// Tạo connection pool
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20, // Số connection tối đa
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test connection khi khởi động
pool.on('connect', () => {
  console.log('✓ Database connected successfully');
});

pool.on('error', (err) => {
  console.error('✗ Unexpected database error:', err);
  process.exit(-1);
});

/**
 * Execute query với error handling
 * @param {string} text - SQL query
 * @param {array} params - Query parameters
 * @returns {Promise} Query result
 */
export async function query(text, params) {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Query executed:', { text: text.substring(0, 50), duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

/**
 * Get connection từ pool để transaction
 */
export async function getClient() {
  const client = await pool.connect();
  const query = client.query.bind(client);
  const release = client.release.bind(client);
  
  // Wrap release để log
  client.release = () => {
    console.log('Client released');
    return release();
  };
  
  return client;
}

/**
 * Test database connection
 */
export async function testConnection() {
  try {
    const result = await query('SELECT NOW() as now');
    return {
      success: true,
      timestamp: result.rows[0].now,
      message: 'Database connection successful'
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: 'Database connection failed'
    };
  }
}

export default pool;