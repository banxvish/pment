import { query } from '../config/db.js';

export async function getCachedReport(studentId) {
  const { rows } = await query(
    `SELECT * FROM ai_reports
     WHERE student_id = $1 AND expires_at > NOW()
     ORDER BY generated_at DESC LIMIT 1`,
    [studentId]
  );
  return rows[0] || null;
}

export async function saveReport(studentId, predictionResult, inputSnapshot) {
  const { prediction, gaps, recommendations, generated_at } = predictionResult;
  const { rows } = await query(
    `INSERT INTO ai_reports
       (student_id, readiness_score, placement_probability,
        readiness_category, placed_prediction, skill_gaps,
        recommendations, input_snapshot, generated_at, expires_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, NOW() + INTERVAL '24 hours')
     RETURNING *`,
    [
      studentId,
      prediction.readiness_score,
      prediction.placement_probability,
      prediction.readiness_category,
      prediction.placed_prediction,
      JSON.stringify(gaps),
      JSON.stringify(recommendations),
      JSON.stringify(inputSnapshot),
      generated_at || new Date().toISOString(),
    ]
  );
  return rows[0];
}

export async function invalidateCache(studentId) {
  const res = await query('DELETE FROM ai_reports WHERE student_id = $1', [studentId]);
  return res.rowCount;
}
