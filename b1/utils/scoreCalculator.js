export function calculateReadinessScore(scores) {
  return (
    (scores.dsa_score || 0) * 0.25 +
    (scores.interview_score || 0) * 0.25 +
    (scores.communication_score || 0) * 0.20 +
    (scores.aptitude_score || 0) * 0.15 +
    (scores.resume_score || 0) * 0.10 +
    (scores.domain_score || 0) * 0.05
  );
}

export function getReadinessCategory(score) {
  if (score < 40) return 'Not Ready';
  if (score < 65) return 'Developing';
  if (score < 80) return 'Ready';
  return 'Highly Ready';
}
