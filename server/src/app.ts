import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoose from 'mongoose';
import path from 'node:path';
import fs from 'node:fs';
import { env } from './config/env.js';
import { errorHandler, HttpError, notFound } from './middleware/index.js';
import { publicRouter } from './routes/public.js';
import { authRouter } from './routes/auth.js';
import { adminRouter } from './routes/admin.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'same-site' },
      contentSecurityPolicy: env.serveClient
        ? {
            directives: {
              defaultSrc: ["'self'"],
              imgSrc: ["'self'", 'data:', 'blob:'],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com'],
              frameSrc: ['https://www.google.com', 'https://www.youtube.com', 'https://www.youtube-nocookie.com'],
              connectSrc: ["'self'"],
            },
          }
        : false,
    }),
  );
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || env.corsOrigins.includes(origin)),
      credentials: true,
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '200kb' }));
  app.use(express.urlencoded({ extended: false, limit: '200kb' }));
  app.use(cookieParser());
  if (!env.isTest) app.use(morgan(env.isProd ? 'combined' : 'dev'));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
  });

  // Fail fast with a clear 503 if the database is down, so the UI can offer WhatsApp instead.
  app.use('/api', (_req, _res, next) => {
    if (mongoose.connection.readyState !== 1)
      return next(new HttpError(503, 'Our enquiry system is temporarily unavailable. Please contact us on WhatsApp or phone.'));
    next();
  });

  app.use('/api', publicRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api', notFound);

  // Public uploads (project/service photos). Enquiry attachments are NOT served here.
  app.use('/uploads/public', express.static(path.join(env.uploadDir, 'public'), { maxAge: '30d', immutable: true }));

  if (env.serveClient && fs.existsSync(env.clientDist)) {
    app.use(express.static(env.clientDist, { maxAge: '7d', index: false }));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(env.clientDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
