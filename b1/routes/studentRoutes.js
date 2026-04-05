import { Router } from 'express';
import auth from '../middleware/auth.js';
import { isStudent } from '../middleware/roleCheck.js';
import { getProfile, updateProfile, submitScore, getAssessments, getTrend } from '../controllers/studentController.js';

const router = Router();
router.use(auth, isStudent);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/scores', submitScore);
router.get('/assessments', getAssessments);
router.get('/trend', getTrend);

export default router;
