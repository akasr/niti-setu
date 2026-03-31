import express from 'express';
import { login, logout, me, refresh, signup } from '../controllers/auth.controller.js';
import { authenticateToken } from '../utils/auth.middleware.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', authenticateToken, me);

export default router;
