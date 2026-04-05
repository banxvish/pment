import { query } from '../config/db.js';
import { buildCSV } from '../utils/csvExporter.js';

export async function getStudents(req, res, next) {
  try {
    let { page = 1, limit = 10, search, department, status, sortBy = 'readiness_score', sortOrder = 'desc' } = req.query;
    page = Math.max(1, parseInt(page));
    limit = Math.min(50, Math.max(1, parseInt(limit)));
    const offset = (page - 1) * limit;

    const allowedSort = ['readiness_score', 'aptitude_score', 'dsa_score', 'name', 'roll_no', 'department'];
    if (!allowedSort.includes(sortBy)) sortBy = 'readiness_score';
    if (!['asc', 'desc'].includes(sortOrder)) sortOrder = 'desc';

    let where = [];
    let params = [];
    let idx = 1;

    if (search) {
      where.push(`(u.name ILIKE $${idx} OR s.roll_no ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }
    if (department) { where.push(`s.department = $${idx}`); params.push(department); idx++; }
    if (status === 'ready') { where.push(`s.readiness_score >= 65`); }
    else if (status === 'developing') { where.push(`s.readiness_score >= 40 AND s.readiness_score < 65`); }
    else if (status === 'at-risk') { where.push(`s.readiness_score < 40`); }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const sortCol = sortBy === 'name' ? 'u.name' : `s.${sortBy}`;

    // Count
    const countRes = await query(`SELECT COUNT(*) FROM students s JOIN users u ON s.user_id = u.id ${whereClause}`, params);
    const total = parseInt(countRes.rows[0].count);

    // Fetch
    const dataRes = await query(
      `SELECT u.name, u.email, s.* FROM students s JOIN users u ON s.user_id = u.id
       ${whereClause} ORDER BY ${sortCol} ${sortOrder}
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, limit, offset]
    );

    res.json({
      success: true,
      students: dataRes.rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) { next(err); }
}

export async function getAnalytics(req, res, next) {
  try {
    const [totalR, readyR, devR, riskR, avgR, deptR, scoresR] = await Promise.all([
      query('SELECT COUNT(*) as total FROM students'),
      query('SELECT COUNT(*) as count FROM students WHERE readiness_score >= 65'),
      query('SELECT COUNT(*) as count FROM students WHERE readiness_score >= 40 AND readiness_score < 65'),
      query('SELECT COUNT(*) as count FROM students WHERE readiness_score < 40'),
      query('SELECT AVG(readiness_score) as avg FROM students'),
      query('SELECT department, COUNT(*) as count, AVG(readiness_score) as avg_readiness FROM students GROUP BY department'),
      query(`SELECT AVG(aptitude_score) as avg_aptitude, AVG(dsa_score) as avg_dsa,
             AVG(communication_score) as avg_communication, AVG(interview_score) as avg_interview,
             AVG(resume_score) as avg_resume, AVG(domain_score) as avg_domain FROM students`),
    ]);

    const total = parseInt(totalR.rows[0].total) || 1;
    // Weak area percentages
    const weakRes = await query(
      `SELECT
         ROUND(100.0 * COUNT(*) FILTER (WHERE aptitude_score < 60) / COUNT(*), 1) as aptitude_weak,
         ROUND(100.0 * COUNT(*) FILTER (WHERE dsa_score < 60) / COUNT(*), 1) as dsa_weak,
         ROUND(100.0 * COUNT(*) FILTER (WHERE communication_score < 60) / COUNT(*), 1) as communication_weak,
         ROUND(100.0 * COUNT(*) FILTER (WHERE interview_score < 60) / COUNT(*), 1) as interview_weak,
         ROUND(100.0 * COUNT(*) FILTER (WHERE resume_score < 60) / COUNT(*), 1) as resume_weak,
         ROUND(100.0 * COUNT(*) FILTER (WHERE domain_score < 60) / COUNT(*), 1) as domain_weak
       FROM students`
    );

    res.json({
      success: true,
      analytics: {
        total_students: parseInt(totalR.rows[0].total),
        ready_count: parseInt(readyR.rows[0].count),
        developing_count: parseInt(devR.rows[0].count),
        at_risk_count: parseInt(riskR.rows[0].count),
        avg_readiness: parseFloat(parseFloat(avgR.rows[0].avg || 0).toFixed(1)),
        department_breakdown: deptR.rows,
        avg_scores: scoresR.rows[0],
        weak_area_percentages: weakRes.rows[0],
      },
    });
  } catch (err) { next(err); }
}

export async function getTopStudents(req, res, next) {
  try {
    const { rows } = await query(
      `SELECT u.name, s.roll_no, s.department, s.batch_year,
              s.readiness_score, s.placement_probability, s.readiness_category
       FROM students s JOIN users u ON s.user_id = u.id
       ORDER BY s.readiness_score DESC LIMIT 10`
    );
    res.json({ success: true, students: rows });
  } catch (err) { next(err); }
}

export async function getActivity(req, res, next) {
  try {
    const { rows } = await query(
      `SELECT a.type, a.score, a.attempted_at, u.name as student_name, s.roll_no
       FROM assessments a
       JOIN students s ON a.student_id = s.id
       JOIN users u ON s.user_id = u.id
       ORDER BY a.attempted_at DESC LIMIT 20`
    );
    res.json({ success: true, activities: rows });
  } catch (err) { next(err); }
}

export async function exportCSV(req, res, next) {
  try {
    const { rows } = await query(
      `SELECT u.name, s.* FROM students s JOIN users u ON s.user_id = u.id ORDER BY s.readiness_score DESC`
    );
    const csv = buildCSV(rows);
    const date = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=batch-report-${date}.csv`);
    res.send(csv);
  } catch (err) { next(err); }
}
