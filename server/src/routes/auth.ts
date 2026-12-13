import { Router, type CookieOptions } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { Admin } from '../models/index.js';
import { ah, AUTH_COOKIE, HttpError, parse, requireAdmin } from '../middleware/index.js';
import { changePasswordInput, loginInput } from '../lib/validation.js';
import { env } from '../config/env.js';

export const authRouter = Router();

const cookieOpts: CookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: 'strict',
  path: '/api',
};

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 1000 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
});

// Constant-time-ish dummy hash so unknown emails take as long as wrong passwords
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 10);

authRouter.post(
  '/login',
  loginLimiter,
  ah(async (req, res) => {
    const { email, password } = parse(loginInput, req.body);
    const admin = await Admin.findOne({ email });
    const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
    if (!admin || !ok) throw new HttpError(401, 'Invalid email or password');
    admin.lastLoginAt = new Date();
    await admin.save();
    const token = jwt.sign({ sub: String(admin._id), email: admin.email }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
    });
    res.cookie(AUTH_COOKIE, token, cookieOpts);
    res.json({ email: admin.email, name: admin.name });
  }),
);

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE, cookieOpts);
  res.json({ ok: true });
});

/** Always 200 – tells the admin UI whether a valid session exists (avoids 401 console noise). */
authRouter.get(
  '/session',
  ah(async (req, res) => {
    const token = req.cookies?.[AUTH_COOKIE];
    if (!token) return res.json({ admin: null });
    try {
      const claims = jwt.verify(token, env.jwtSecret) as { sub: string };
      const admin = await Admin.findById(claims.sub).lean();
      res.json({ admin: admin ? { email: admin.email, name: admin.name } : null });
    } catch {
      res.json({ admin: null });
    }
  }),
);

authRouter.get(
  '/me',
  requireAdmin,
  ah(async (req, res) => {
    const admin = await Admin.findById(req.admin!.sub).lean();
    if (!admin) throw new HttpError(401, 'Account not found');
    res.json({ email: admin.email, name: admin.name });
  }),
);

authRouter.post(
  '/change-password',
  requireAdmin,
  ah(async (req, res) => {
    const { currentPassword, newPassword } = parse(changePasswordInput, req.body);
    const admin = await Admin.findById(req.admin!.sub);
    if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash)))
      throw new HttpError(400, 'Current password is incorrect');
    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    await admin.save();
    res.json({ ok: true });
  }),
);
