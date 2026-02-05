import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import repoRoutes from './routes/repoRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/repositories', repoRoutes);
app.use('/api', chatRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Codebase RAG Backend API' });
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
