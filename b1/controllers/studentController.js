import { query } from '../config/db.js';
import { invalidateCache } from '../services/cacheService.js';
import { calculateReadinessScore } from '../utils/scoreCalculator.js';
import { SCORE_FIELD_MAP, MAX_WEEKLY_TREND } from '../config/constants.js';

export async function getProfile(req, res, next) {
  try {
    const { rows } = await query(
      `SELECT u.name, u.email, u.university, s.*
       FROM students s JOIN users u ON s.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Student profile not found' });
    res.json({ success: true, profile: rows[0] });
  } catch (err) { next(err); }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, department, batch_year, backlogs, attendance_percent,
            internship_done, projects_count, certifications_count } = req.body;

    await query('BEGIN');
    try {
      if (name) {
        await query('UPDATE users SET name = $1, updated_at = NOW() WHERE id = $2', [name, req.user.id]);
      }

      const fields = [];
      const vals = [];
      let idx = 1;
      const maybe = (col, val) => {
        if (val !== undefined) { fields.push(`${col} = $${idx}`); vals.push(val); idx++; }
      };
      maybe('department', department);
      maybe('batch_year', batch_year);
      maybe('backlogs', backlogs);
      maybe('attendance_percent', attendance_percent);
      maybe('internship_done', internship_done);
      maybe('projects_count', projects_count);
      maybe('certifications_count', certifications_count);

      if (fields.length) {
        fields.push(`updated_at = NOW()`);
        vals.push(req.user.id);
        await query(
          `UPDATE students SET ${fields.join(', ')} WHERE user_id = $${idx}`,
          vals
        );
      }

      // Invalidate cache
      const s = await query('SELECT id FROM students WHERE user_id = $1', [req.user.id]);
      if (s.rows[0]) await invalidateCache(s.rows[0].id);

      await query('COMMIT');
    } catch (err) {
      await query('ROLLBACK');
      throw err;
    }

    // Return updated
    const { rows } = await query(
      `SELECT u.name, u.email, s.* FROM students s JOIN users u ON s.user_id = u.id WHERE u.id = $1`,
      [req.user.id]
    );
    res.json({ success: true, profile: rows[0] });
  } catch (err) { next(err); }
}

export async function submitScore(req, res, next) {
  try {
    const { type, score, details = {} } = req.body;
    const col = SCORE_FIELD_MAP[type];
    if (!col) return res.status(400).json({ error: `Invalid type: ${type}` });
    if (score < 0 || score > 100) return res.status(400).json({ error: 'Score must be 0-100' });

    const stu = await query('SELECT * FROM students WHERE user_id = $1', [req.user.id]);
    if (!stu.rows.length) return res.status(404).json({ error: 'Student not found' });
    const student = stu.rows[0];

    await query('BEGIN');
    try {
      // Insert assessment
      const aRes = await query(
        `INSERT INTO assessments (student_id, type, score, total_questions, correct_answers, time_taken_seconds, topic_breakdown)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [student.id, type, score, details.totalQuestions || null,
         details.correctAnswers || null, details.timeTakenSeconds || null,
         JSON.stringify(details.topicBreakdown || {})]
      );

      // Update score column
      await query(`UPDATE students SET ${col} = $1, updated_at = NOW() WHERE id = $2`, [score, student.id]);

      // Recalc readiness & update trend
      const fresh = await query('SELECT * FROM students WHERE id = $1', [student.id]);
      const s = fresh.rows[0];
      const newScore = calculateReadinessScore(s);
      let trend = Array.isArray(s.weekly_trend) ? [...s.weekly_trend] : [];
      trend.push(parseFloat(newScore.toFixed(1)));
      if (trend.length > MAX_WEEKLY_TREND) trend = trend.slice(-MAX_WEEKLY_TREND);

      await query(
        `UPDATE students SET readiness_score = $1, weekly_trend = $2, updated_at = NOW() WHERE id = $3`,
        [newScore, trend, student.id]
      );

      await invalidateCache(student.id);
      await query('COMMIT');

      res.json({
        success: true,
        assessment: aRes.rows[0],
        updatedScores: { [col]: score },
        newReadinessScore: parseFloat(newScore.toFixed(1)),
      });
    } catch (err) {
      await query('ROLLBACK');
      throw err;
    }
  } catch (err) { next(err); }
}

export async function getAssessments(req, res, next) {
  try {
    const stu = await query('SELECT id FROM students WHERE user_id = $1', [req.user.id]);
    if (!stu.rows.length) return res.status(404).json({ error: 'Student not found' });

    const { type, limit = 20 } = req.query;
    let sql = 'SELECT * FROM assessments WHERE student_id = $1';
    const params = [stu.rows[0].id];
    if (type) { sql += ' AND type = $2'; params.push(type); }
    sql += ` ORDER BY attempted_at DESC LIMIT $${params.length + 1}`;
    params.push(parseInt(limit));

    const { rows } = await query(sql, params);
    res.json({ success: true, assessments: rows, total: rows.length });
  } catch (err) { next(err); }
}

export async function getTrend(req, res, next) {
  try {
    const { rows } = await query(
      'SELECT weekly_trend, readiness_score FROM students WHERE user_id = $1',
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Student not found' });
    res.json({ success: true, trend: rows[0].weekly_trend || [], currentScore: rows[0].readiness_score });
  } catch (err) { next(err); }
}
