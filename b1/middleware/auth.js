import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

export default async function auth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const token = header.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const { rows } = await query('SELECT id, name, email, role, university, is_active FROM users WHERE id = $1', [decoded.userId]);
    if (!rows.length) {
      return res.status(403).json({ error: 'User not found' });
    }
    if (!rows[0].is_active) {
      return res.status(403).json({ error: 'Account deactivated' });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    next(err);
  }
}
