import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { Enquiry, Project, Service } from '../models/index.js';
import { ah, HttpError, parse, upload } from '../middleware/index.js';
import { enquiryInput } from '../lib/validation.js';
import { sniffImage, storage } from '../lib/storage.js';
import { getSettings, publicSettings } from '../lib/settings.js';
import { env } from '../config/env.js';

export const publicRouter = Router();

publicRouter.get(
  '/settings',
  ah(async (_req, res) => {
    res.set('Cache-Control', 'public, max-age=60');
    res.json(publicSettings(await getSettings()));
  }),
);

publicRouter.get(
  '/services',
  ah(async (_req, res) => {
    const items = await Service.find({ published: true }).sort({ order: 1, title: 1 }).lean();
    res.set('Cache-Control', 'public, max-age=60');
    res.json({ items });
  }),
);

publicRouter.get(
  '/services/:slug',
  ah(async (req, res) => {
    const item = await Service.findOne({ slug: String(req.params.slug).toLowerCase(), published: true }).lean();
    if (!item) throw new HttpError(404, 'Service not found');
    res.json(item);
  }),
);

publicRouter.get(
  '/projects',
  ah(async (req, res) => {
    const q: Record<string, unknown> = { published: true };
    if (req.query.kind === 'project' || req.query.kind === 'product') q.kind = req.query.kind;
    if (typeof req.query.category === 'string' && /^[a-z0-9-]{1,60}$/.test(req.query.category))
      q.category = req.query.category;
    if (req.query.featured === 'true') q.featured = true;
    const limit = Math.min(Number(req.query.limit) || 500, 500);
    const items = await Project.find(q).sort({ featured: -1, order: 1, createdAt: -1 }).limit(limit).lean();
    res.set('Cache-Control', 'public, max-age=60');
    res.json({ items });
  }),
);

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 1000 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many enquiries from this device. Please try again later or contact us on WhatsApp.' },
});

publicRouter.post(
  '/enquiries',
  enquiryLimiter,
  upload.array('images', 3),
  ah(async (req, res) => {
    const data = parse(enquiryInput, req.body);
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const attachments = [];
    for (const f of files) {
      const kind = sniffImage(f.buffer);
      if (!kind) throw new HttpError(400, 'Only JPG, PNG or WEBP images are allowed');
      const saved = await storage.save(f.buffer, 'enquiries', kind.ext);
      attachments.push({ key: saved.key, originalName: f.originalname.slice(0, 120), size: f.size, mime: kind.mime });
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { website, ...clean } = data;
    const doc = await Enquiry.create({
      ...clean,
      attachments,
      statusHistory: [{ status: 'New', by: clean.source }],
    });
    res.status(201).json({ ok: true, id: doc._id, reference: String(doc._id).slice(-6).toUpperCase() });
  }),
);
