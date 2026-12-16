import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { databaseReady } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import prescriptionRoutes from './routes/prescriptionRoutes.js';
import medicineRoutes from './routes/medicineRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import reminderRoutes from './routes/reminderRoutes.js';
import medicalHistoryRoutes from './routes/medicalHistoryRoutes.js';

function frontendOrigin() {
  const configured = process.env.FRONTEND_URL?.trim();
  if (!configured && process.env.NODE_ENV !== 'production') return 'http://localhost:3000';
  if (URL.canParse(configured)) {
    const url = new URL(configured);
    if (['http:', 'https:'].includes(url.protocol) && url.pathname === '/' &&
        !url.username && !url.password && !url.search && !url.hash) {
      return url.origin;
    }
  }
  throw new Error('Set FRONTEND_URL to the frontend origin, e.g. https://caretrail.example.com');
}

export function createApp() {
  const app = express();
  const origin = frontendOrigin();

  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    // Health probes and non-browser API clients may have no Origin header.
    if (req.headers.origin && req.headers.origin !== origin) {
      return res.status(403).json({ success: false, message: 'Origin not allowed' });
    }
    next();
  });
  app.use(cors({ origin }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', async (req, res) => {
    const ready = await databaseReady();
    res.status(ready ? 200 : 503).json({
      status: ready ? 'healthy' : 'unavailable',
      app: 'CareTrail API',
      version: '1.0.0',
      timestamp: new Date(),
    });
  });

  app.use('/api', (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database unavailable' });
    }
    next();
  });
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/prescriptions', prescriptionRoutes);
  app.use('/api/medicines', medicineRoutes);
  app.use('/api/appointments', appointmentRoutes);
  app.use('/api/reminders', reminderRoutes);
  app.use('/api/medical-history', medicalHistoryRoutes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
