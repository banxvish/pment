import fs from 'fs';
import path from 'path';
import 'dotenv/config'; // Loads standard, but we run cross-env NODE_ENV=test
import pool from '../config/db.js';

export async function setupTestDB() {
  const schemaPath = path.resolve(process.cwd(), 'db/schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  
  // Wipe and rebuild
  await pool.query(`
    DROP SCHEMA public CASCADE;
    CREATE SCHEMA public;
  `);
  await pool.query(schema);
}

export async function teardownTestDB() {
  await pool.end();
}
