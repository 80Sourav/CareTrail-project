import { authLimit } from '../middleware/limits.js';
import express from 'express';
import { registerUser, loginUser, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', authLimit, registerUser);
router.post('/login', authLimit, loginUser);
router.get('/me', protect, getMe);

export default router;
