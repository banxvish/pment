import { query } from '../config/db.js';

export async function getAll(req, res, next) {
  try {
    let { type, page = 1, limit = 20 } = req.query;
    page = Math.max(1, parseInt(page));
    limit = Math.min(50, Math.max(1, parseInt(limit)));
    const offset = (page - 1) * limit;

    let where = ['a.is_active = TRUE'];
    let params = [];
    let idx = 1;

    // If student, filter by their department or ALL
    if (req.user.role === 'student') {
      const stu = await query('SELECT department FROM students WHERE user_id = $1', [req.user.id]);
      if (stu.rows.length) {
        where.push(`(a.target_department = 'ALL' OR a.target_department = $${idx})`);
        params.push(stu.rows[0].department);
        idx++;
      }
    }

    if (type) { where.push(`a.type = $${idx}`); params.push(type); idx++; }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';

    // Get student_id for read tracking
    let studentId = null;
    if (req.user.role === 'student') {
      const s = await query('SELECT id FROM students WHERE user_id = $1', [req.user.id]);
      studentId = s.rows[0]?.id;
    }

    let sql;
    if (studentId) {
      sql = `SELECT a.*, CASE WHEN ar.student_id IS NOT NULL THEN TRUE ELSE FALSE END as is_read
             FROM announcements a
             LEFT JOIN announcement_reads ar ON ar.announcement_id = a.id AND ar.student_id = $${idx}
             ${whereClause}
             ORDER BY a.created_at DESC LIMIT $${idx + 1} OFFSET $${idx + 2}`;
      params.push(studentId, limit, offset);
    } else {
      sql = `SELECT a.*, FALSE as is_read FROM announcements a
             ${whereClause}
             ORDER BY a.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
      params.push(limit, offset);
    }

    const { rows } = await query(sql, params);
    res.json({ success: true, announcements: rows });
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const { title, body, type = 'general', priority = 'normal', target_department = 'ALL' } = req.body;
    if (!title || !body) return res.status(400).json({ error: 'title and body are required' });

    const { rows } = await query(
      `INSERT INTO announcements (title, body, type, priority, target_department, created_by)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [title, body, type, priority, target_department, req.user.id]
    );
    res.status(201).json({ success: true, announcement: rows[0] });
  } catch (err) { next(err); }
}

export async function markRead(req, res, next) {
  try {
    const { announcement_id } = req.body;
    if (!announcement_id) return res.status(400).json({ error: 'announcement_id required' });

    const stu = await query('SELECT id FROM students WHERE user_id = $1', [req.user.id]);
    if (!stu.rows.length) return res.status(404).json({ error: 'Student not found' });

    await query(
      `INSERT INTO announcement_reads (student_id, announcement_id)
       VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [stu.rows[0].id, announcement_id]
    );
    res.json({ success: true });
  } catch (err) { next(err); }
}
