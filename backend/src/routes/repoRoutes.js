import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  indexGithubRepo,
  indexLocalRepo,
  getRepositories,
} from '../controllers/repoController.js';

const router = express.Router();

router.post('/index/github', authMiddleware, indexGithubRepo);
router.post('/index/local', authMiddleware, indexLocalRepo);
router.get('/', authMiddleware, getRepositories);

export default router;
