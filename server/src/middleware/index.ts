import type { Request, Response, NextFunction, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { ZodError, type ZodSchema } from 'zod';
import { env } from '../config/env.js';

export const AUTH_COOKIE = 'aps_admin';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

/** Wrap async handlers so rejected promises reach the error middleware. */
export const ah =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };

export function parse<T>(schema: ZodSchema<T>, data: unknown): T {
  return schema.parse(data);
}

export interface AdminClaims {
  sub: string;
  email: string;
}

declare module 'express-serve-static-core' {
  interface Request {
    admin?: AdminClaims;
  }
}

export const requireAdmin: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) return next(new HttpError(401, 'Authentication required'));
  try {
    req.admin = jwt.verify(token, env.jwtSecret) as AdminClaims;
    next();
  } catch {
    next(new HttpError(401, 'Session expired, please log in again'));
  }
};

/** Multer in memory; files are validated by magic bytes and then handed to the storage adapter. */
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxUploadBytes, files: 3 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(new HttpError(400, 'Only JPG, PNG or WEBP images are allowed'));
  },
});

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, 'Not found'));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const i of err.issues) fields[i.path.join('.') || '_'] ??= i.message;
    return res.status(400).json({ error: 'Please check the highlighted fields', fields });
  }
  if (err instanceof multer.MulterError) {
    const msg =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Each image must be under ${Math.round(env.maxUploadBytes / 1024 / 1024)} MB`
        : err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE'
          ? 'You can attach up to 3 images'
          : err.message;
    return res.status(400).json({ error: msg });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, ...(err.details ? { details: err.details } : {}) });
  }
  const e = err as { name?: string; code?: number; message?: string };
  if (e?.name === 'CastError') return res.status(400).json({ error: 'Invalid id' });
  if (e?.code === 11000) return res.status(409).json({ error: 'A record with that value already exists' });
  if (!env.isTest) console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
}
