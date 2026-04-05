import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { testConnection } from './config/db.js';
import errorHandler from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import tpoRoutes from './routes/tpoRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ──────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/tpo', tpoRoutes);
app.use('/api/announcements', announcementRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), environment: process.env.NODE_ENV });
});

// 404
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use(errorHandler);

export { app };

// ── Start ───────────────────────────────────────────────────────────
async function start() {
  console.log('═'.repeat(60));
  console.log('  PlacePrep AI — Backend API');
  console.log('═'.repeat(60));

  const dbOk = await testConnection();

  console.log(`  Port        : ${PORT}`);
  console.log(`  Environment : ${process.env.NODE_ENV}`);
  console.log(`  Database    : ${dbOk ? 'Connected' : 'FAILED'}`);
  console.log(`  ML Service  : ${process.env.ML_SERVICE_URL}`);
  console.log(`  CORS Origin : ${process.env.CORS_ORIGIN}`);
  console.log('═'.repeat(60));

  app.listen(PORT, () => {
    console.log(`\n  Server running on http://localhost:${PORT}\n`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  start();
}
