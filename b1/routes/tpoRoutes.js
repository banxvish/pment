import { Router } from 'express';
import auth from '../middleware/auth.js';
import { isTPO } from '../middleware/roleCheck.js';
import { getStudents, getAnalytics, getTopStudents, getActivity, exportCSV } from '../controllers/tpoController.js';

const router = Router();
router.use(auth, isTPO);

router.get('/students', getStudents);
router.get('/analytics', getAnalytics);
router.get('/top-students', getTopStudents);
router.get('/activity', getActivity);
router.get('/export', exportCSV);

export default router;
