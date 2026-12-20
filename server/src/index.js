import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import applicationRoutes from './routes/applicationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { connectDatabase } from './config/db.js';

const serverDir = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(serverDir, '../.env') });

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(morgan('dev'));
app.get('/api/health', (_req, res) => res.json({ success: true, message: 'CareerTrack API is healthy' }));
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((error, _req, res, _next) => {
  if (error.name === 'ValidationError') return res.status(400).json({ success: false, message: Object.values(error.errors).map((item) => item.message).join('. ') });
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid application id' });
  if (error.code === 11000) return res.status(409).json({ success: false, message: 'An account with this email already exists' });
  console.error(error);
  res.status(500).json({ success: false, message: 'Something went wrong on the server' });
});

connectDatabase()
  .then(() => app.listen(port, () => console.log(`CareerTrack API listening on port ${port}`)))
  .catch((error) => {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  });
