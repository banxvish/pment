import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import generateToken from '../utils/generateToken.js';

export async function register(req, res, next) {
  try {
    const { name, email, password, role = 'student', rollNo, department, batch_year } = req.body;

    // Check existing
    const exists = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (exists.rows.length) return res.status(409).json({ error: 'Email already registered' });

    const rounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const password_hash = await bcrypt.hash(password, rounds);

    // Transaction
    await query('BEGIN');
    try {
      const userRes = await query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1,$2,$3,$4) RETURNING id, name, email, role, university`,
        [name, email, password_hash, role]
      );
      const user = userRes.rows[0];

      if (role === 'student') {
        if (!rollNo || !department || !batch_year) {
          await query('ROLLBACK');
          return res.status(400).json({ error: 'rollNo, department, batch_year required for students' });
        }
        await query(
          `INSERT INTO students (user_id, roll_no, department, batch_year)
           VALUES ($1,$2,$3,$4)`,
          [user.id, rollNo, department, batch_year]
        );
      }

      await query('COMMIT');
      const token = generateToken(user);
      res.status(201).json({ success: true, token, user });
    } catch (err) {
      await query('ROLLBACK');
      throw err;
    }
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const { rows } = await query(
      'SELECT id, name, email, role, password_hash, is_active, university FROM users WHERE email = $1',
      [email]
    );
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    if (!user.is_active) return res.status(403).json({ error: 'Account deactivated' });

    const token = generateToken(user);
    let profile = null;
    if (user.role === 'student') {
      const s = await query('SELECT * FROM students WHERE user_id = $1', [user.id]);
      profile = s.rows[0] || null;
    }

    const { password_hash: _, ...safeUser } = user;
    res.json({ success: true, token, user: safeUser, profile });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    let profile = null;
    if (req.user.role === 'student') {
      const s = await query('SELECT * FROM students WHERE user_id = $1', [req.user.id]);
      profile = s.rows[0] || null;
    }
    res.json({ success: true, user: req.user, profile });
  } catch (err) {
    next(err);
  }
}
