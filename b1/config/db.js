import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected pool error:', err.message);
});

export const query = (text, params) => pool.query(text, params);

export async function testConnection() {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log(`  ✓ Database connected at ${res.rows[0].now}`);
    return true;
  } catch (err) {
    console.error(`  ✗ Database connection failed: ${err.message}`);
    return false;
  }
}

export default pool;
