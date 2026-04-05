import { query } from '../config/db.js';
import * as mlService from '../services/mlService.js';
import * as cacheService from '../services/cacheService.js';

export async function analyze(req, res, next) {
  try {
    const stu = await query(
      `SELECT s.*, u.name FROM students s JOIN users u ON s.user_id = u.id WHERE u.id = $1`,
      [req.user.id]
    );
    if (!stu.rows.length) return res.status(404).json({ error: 'Student not found' });
    const student = stu.rows[0];

    // Check cache
    const cached = await cacheService.getCachedReport(student.id);
    if (cached) {
      return res.json({
        success: true, cached: true,
        data: {
          prediction: {
            readiness_score: cached.readiness_score,
            placement_probability: cached.placement_probability,
            readiness_category: cached.readiness_category,
            placed_prediction: cached.placed_prediction,
          },
          gaps: cached.skill_gaps,
          recommendations: cached.recommendations,
          generated_at: cached.generated_at,
        },
      });
    }

    // Check ML health
    const healthy = await mlService.checkMLHealth();
    if (!healthy) return res.status(503).json({ error: 'ML service unavailable. Try again later.' });

    // Build input
    const input = {
      aptitude_score: student.aptitude_score,
      dsa_score: student.dsa_score,
      communication_score: student.communication_score,
      interview_score: student.interview_score,
      resume_score: student.resume_score,
      domain_score: student.domain_score,
      backlogs: student.backlogs,
      attendance_percent: student.attendance_percent,
      internship_done: student.internship_done,
      projects_count: student.projects_count,
      certifications_count: student.certifications_count,
      department: student.department,
    };

    const mlResult = await mlService.predictStudent(input);
    const data = mlResult.data || mlResult;

    // Save cache
    await cacheService.saveReport(student.id, data, input);

    // Update student record
    const p = data.prediction;
    await query(
      `UPDATE students SET readiness_score=$1, placement_probability=$2,
       readiness_category=$3, placed_prediction=$4, last_predicted_at=NOW(), updated_at=NOW()
       WHERE id=$5`,
      [p.readiness_score, p.placement_probability, p.readiness_category, p.placed_prediction, student.id]
    );

    res.json({ success: true, cached: false, data });
  } catch (err) { next(err); }
}

export async function regenerate(req, res, next) {
  try {
    const stu = await query('SELECT id FROM students WHERE user_id = $1', [req.user.id]);
    if (!stu.rows.length) return res.status(404).json({ error: 'Student not found' });
    await cacheService.invalidateCache(stu.rows[0].id);

    // Re-run analysis (delegate to analyze with cache cleared)
    return analyze(req, res, next);
  } catch (err) { next(err); }
}

export async function getBatchInsight(req, res, next) {
  try {
    const { rows: students } = await query(
      `SELECT s.*, u.name FROM students s JOIN users u ON s.user_id = u.id`
    );
    if (!students.length) return res.json({ success: true, batch_summary: { total: 0 } });

    const formatted = students.map(s => ({
      student_id: s.id,
      aptitude_score: s.aptitude_score, dsa_score: s.dsa_score,
      communication_score: s.communication_score, interview_score: s.interview_score,
      resume_score: s.resume_score, domain_score: s.domain_score,
      backlogs: s.backlogs, attendance_percent: s.attendance_percent,
      internship_done: s.internship_done, projects_count: s.projects_count,
      certifications_count: s.certifications_count, department: s.department,
    }));

    let batchResult;
    try {
      batchResult = await mlService.predictBatch(formatted);
    } catch {
      // If ML service down, compute from DB data
      const total = students.length;
      const ready = students.filter(s => s.readiness_score >= 65).length;
      const developing = students.filter(s => s.readiness_score >= 40 && s.readiness_score < 65).length;
      const atRisk = students.filter(s => s.readiness_score < 40).length;
      const avg = students.reduce((a, s) => a + (s.readiness_score || 0), 0) / total;

      return res.json({
        success: true,
        batch_summary: { total, ready_count: ready, developing_count: developing,
          at_risk_count: atRisk, average_readiness: parseFloat(avg.toFixed(1)),
          common_gaps: [], note: 'Computed from cached DB scores (ML service unavailable)' },
        generated_at: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      batch_summary: batchResult.batch_summary,
      generated_at: new Date().toISOString(),
    });
  } catch (err) { next(err); }
}
