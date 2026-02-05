import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { askQuestion, getChatHistory, getStatus } from '../controllers/chatController.js';

const router = express.Router();

router.post('/ask', authMiddleware, askQuestion);
router.get('/history/:repoId', authMiddleware, getChatHistory);
router.get('/status', getStatus);

export default router;
