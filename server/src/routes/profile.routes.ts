import express from 'express';
import { createProfile, getMyProfile } from '../controllers/profile.controller.js';

const router = express.Router();

router.get('/me', getMyProfile);
router.post('/', createProfile);

export default router;
