import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

export async function seedTestData() {
  const hash = await bcrypt.hash('password123', 4);
  
  // Create TPO
  const tpoRes = await pool.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING *`,
    ['Dr. TPO', 'tpo@test.com', hash, 'tpo']
  );

  // Create Student
  const studentUserRes = await pool.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING *`,
    ['Test Student', 'student@test.com', hash, 'student']
  );

  const studentProfileRes = await pool.query(
    `INSERT INTO students (user_id, roll_no, department, batch_year, aptitude_score, dsa_score) 
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [studentUserRes.rows[0].id, '2025CS01', 'CSE', '2025', 40, 50]
  );

  return { tpo: tpoRes.rows[0], student: studentUserRes.rows[0], profile: studentProfileRes.rows[0] };
}
