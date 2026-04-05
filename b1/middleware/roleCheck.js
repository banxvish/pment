export const isStudent = (req, res, next) =>
  req.user.role === 'student' ? next() : res.status(403).json({ error: 'Student access required' });

export const isTPO = (req, res, next) =>
  req.user.role === 'tpo' ? next() : res.status(403).json({ error: 'TPO access required' });

export const isStudentOrTPO = (req, res, next) =>
  ['student', 'tpo'].includes(req.user.role) ? next() : res.status(403).json({ error: 'Unauthorized' });
