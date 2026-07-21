import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import apiRoutes from './src/routes/index.js';
import { errorMiddleware, notFoundMiddleware } from './src/middleware/errorMiddleware.js';
import { logger } from './src/utils/logger.js';

const app = express();
const PORT = process.env.PORT || 5000;

// ---------- Global middleware ----------
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// ---------- Health check ----------
app.get('/', (req, res) => {
  res.json({ Message: 'Server is LIVE' });
});

// ---------- API routes ----------
// All routes live under /api, e.g. POST /api/biometric/punch
app.use('/api', apiRoutes);

// ---------- 404 handler (no matching route) ----------
app.use(notFoundMiddleware);

// ---------- Centralized error handler (must be registered last) ----------
app.use(errorMiddleware);

app.listen(PORT, () => {
  logger.info(`Attendance Tracking Gateway running on port ${PORT}`);
});
