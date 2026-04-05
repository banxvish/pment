import { Router } from 'express';
import auth from '../middleware/auth.js';
import { isStudent, isTPO } from '../middleware/roleCheck.js';
import { analyze, regenerate, getBatchInsight } from '../controllers/aiController.js';

const router = Router();

router.post('/analyze', auth, isStudent, analyze);
router.post('/regenerate', auth, isStudent, regenerate);
router.post('/batch-insight', auth, isTPO, getBatchInsight);

export default router;
