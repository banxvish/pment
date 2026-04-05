import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: 'postgresql://postgres:6677@localhost:5432/placeprep'
});

async function runSeed() {
  const hash = await bcrypt.hash('password123', 4);
  
  const user = await pool.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO NOTHING RETURNING *`,
    ['Live Student', 'student@test.com', hash, 'student']
  );
  
  if (user.rows[0]) {
    await pool.query(
      `INSERT INTO students (user_id, roll_no, department, batch_year, aptitude_score, dsa_score, communication_score, interview_score, resume_score, domain_score, weekly_trend) 
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [user.rows[0].id, '2025CS01', 'CSE', '2025', 68, 52, 85, 74, 90, 80, '{45,52,58,68}']
    );
    console.log("Seeded database!");
  }
  process.exit();
}

runSeed();
