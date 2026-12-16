import 'dotenv/config';

import express from 'express';
import cors from 'cors';


import connectDB, { ready, ping } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import prescriptionRoutes from './routes/prescriptionRoutes.js';
import medicineRoutes from './routes/medicineRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import reminderRoutes from './routes/reminderRoutes.js';
import medicalHistoryRoutes from './routes/medicalHistoryRoutes.js';

// Validate AI Keys at startup
if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY) {
  console.warn('⚠️  AI API Keys missing (GEMINI_API_KEY / GROQ_API_KEY). AI features running in fallback mode.');
}

const origin = process.env.FRONTEND_URL || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000');
if (!origin || new URL(origin).origin !== origin ||
    (process.env.NODE_ENV === 'production' && !origin.startsWith('https://'))) {
  throw new Error('Set FRONTEND_URL to the frontend origin without a trailing slash');
}
try {
  await connectDB();
} catch {
  console.error('MongoDB connection failed. Check MONGO_URI and network access.');
  process.exit(1);
}

const app = express();
if (process.env.TRUST_PROXY_HOPS) {
  if (!/^[1-9]\d*$/.test(process.env.TRUST_PROXY_HOPS)) throw new Error('Invalid proxy count');
  app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS));
}
app.use(cors({ origin: [origin] }));
app.use((req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  if (!ready()) return res.status(503).json({ status: 'unavailable' });
  next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Health Check API
app.get('/api/health', async (req, res) => {
  if (!(await ping())) return res.status(503).json({ status: 'unavailable' });
  res.json({
    status: 'healthy',
    app: 'CareTrail API',
    version: '1.0.0',
    timestamp: new Date(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/medical-history', medicalHistoryRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Server startup
const PORT = process.env.PORT || 5000;

export const server = app.listen(PORT, () => {
  console.log(
    `🚀 CareTrail Backend Server running in ${
      process.env.NODE_ENV || 'development'
    } mode on port ${server.address().port}`
  );
});
