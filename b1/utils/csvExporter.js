const HEADERS = [
  'Roll No', 'Name', 'Department', 'Batch', 'Aptitude', 'DSA',
  'Communication', 'Interview', 'Resume', 'Domain', 'Backlogs',
  'Attendance', 'Internship Done', 'Projects', 'Certifications',
  'Readiness Score', 'Placement Probability', 'Category',
];

function esc(val) {
  const s = String(val ?? '');
  return s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildCSV(students) {
  const lines = [HEADERS.join(',')];
  for (const s of students) {
    lines.push([
      esc(s.roll_no), esc(s.name), esc(s.department), esc(s.batch_year),
      s.aptitude_score, s.dsa_score, s.communication_score,
      s.interview_score, s.resume_score, s.domain_score,
      s.backlogs, s.attendance_percent, s.internship_done ? 'Yes' : 'No',
      s.projects_count, s.certifications_count,
      (s.readiness_score || 0).toFixed(1),
      (s.placement_probability || 0).toFixed(1),
      esc(s.readiness_category),
    ].join(','));
  }
  return lines.join('\n');
}
