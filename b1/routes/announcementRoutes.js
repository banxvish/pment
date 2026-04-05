import { Router } from 'express';
import auth from '../middleware/auth.js';
import { isTPO, isStudent } from '../middleware/roleCheck.js';
import { getAll, create, markRead } from '../controllers/announcementController.js';

const router = Router();

router.get('/', auth, getAll);
router.post('/', auth, isTPO, create);
router.post('/read', auth, isStudent, markRead);

export default router;
