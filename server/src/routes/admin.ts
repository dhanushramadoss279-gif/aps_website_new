import { Router } from 'express';
import fs from 'node:fs';
import { Enquiry, ENQUIRY_STATUSES, Project, Service } from '../models/index.js';
import { ah, HttpError, parse, requireAdmin, upload } from '../middleware/index.js';
import { enquiryUpdate, projectInput, serviceInput, settingsInput } from '../lib/validation.js';
import { keyFromPublicUrl, sniffImage, storage } from '../lib/storage.js';
import { getSettings, publicSettings } from '../lib/settings.js';
import { toCsv } from '../lib/csv.js';

export const adminRouter = Router();
adminRouter.use(requireAdmin);

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function savePublicImage(file?: Express.Multer.File) {
  if (!file) return undefined;
  const kind = sniffImage(file.buffer);
  if (!kind) throw new HttpError(400, 'Only JPG, PNG or WEBP images are allowed');
  return (await storage.save(file.buffer, 'public', kind.ext)).url;
}

async function removeIfUploaded(url?: string | null) {
  const key = url ? keyFromPublicUrl(url) : null;
  if (key) await storage.remove(key);
}

/* ---------- Dashboard ---------- */
adminRouter.get(
  '/stats',
  ah(async (_req, res) => {
    const [byStatus, bySource, total, last7, projects, products, services, recent] = await Promise.all([
      Enquiry.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
      Enquiry.aggregate([{ $group: { _id: '$source', n: { $sum: 1 } } }]),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 864e5) } }),
      Project.countDocuments({ kind: 'project' }),
      Project.countDocuments({ kind: 'product' }),
      Service.countDocuments(),
      Enquiry.find().sort({ createdAt: -1 }).limit(6).select('name mobile service status source createdAt').lean(),
    ]);
    const statusCounts = Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s, 0]));
    for (const r of byStatus) statusCounts[r._id] = r.n;
    res.json({
      enquiries: { total, last7, byStatus: statusCounts, bySource: Object.fromEntries(bySource.map((r) => [r._id, r.n])) },
      projects,
      products,
      services,
      recent,
    });
  }),
);

/* ---------- Enquiries ---------- */
function enquiryFilter(query: Record<string, unknown>) {
  const f: Record<string, unknown> = {};
  if (typeof query.status === 'string' && (ENQUIRY_STATUSES as readonly string[]).includes(query.status))
    f.status = query.status;
  if (typeof query.source === 'string' && ['contact', 'quote', 'chatbot'].includes(query.source)) f.source = query.source;
  if (typeof query.q === 'string' && query.q.trim()) {
    const rx = new RegExp(escapeRegex(query.q.trim().slice(0, 80)), 'i');
    f.$or = [{ name: rx }, { mobile: rx }, { email: rx }, { service: rx }, { location: rx }];
  }
  return f;
}

adminRouter.get(
  '/enquiries',
  ah(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const f = enquiryFilter(req.query);
    const [items, total] = await Promise.all([
      Enquiry.find(f).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Enquiry.countDocuments(f),
    ]);
    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  }),
);

adminRouter.get(
  '/enquiries/export.csv',
  ah(async (req, res) => {
    const items = await Enquiry.find(enquiryFilter(req.query)).sort({ createdAt: -1 }).limit(20000).lean();
    const csv = toCsv(
      ['Date', 'Reference', 'Name', 'Mobile', 'Email', 'Service', 'Location', 'Property type', 'Budget', 'Timeline', 'Message', 'Source', 'Language', 'Status', 'Notes', 'Attachments'],
      items.map((e) => [
        e.createdAt,
        String(e._id).slice(-6).toUpperCase(),
        e.name,
        e.mobile,
        e.email,
        e.service,
        e.location,
        e.propertyType,
        e.budget,
        e.timeline,
        e.message,
        e.source,
        e.language,
        e.status,
        e.notes,
        e.attachments?.length ?? 0,
      ]),
    );
    const stamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="aps-enquiries-${stamp}.csv"`);
    res.send(csv);
  }),
);

adminRouter.get(
  '/enquiries/:id',
  ah(async (req, res) => {
    const e = await Enquiry.findById(req.params.id).lean();
    if (!e) throw new HttpError(404, 'Enquiry not found');
    res.json(e);
  }),
);

adminRouter.patch(
  '/enquiries/:id',
  ah(async (req, res) => {
    const data = parse(enquiryUpdate, req.body);
    const e = await Enquiry.findById(req.params.id);
    if (!e) throw new HttpError(404, 'Enquiry not found');
    if (data.status && data.status !== e.status) {
      e.status = data.status;
      e.statusHistory.push({ status: data.status, at: new Date(), by: req.admin!.email });
    }
    if (data.notes !== undefined) e.notes = data.notes;
    await e.save();
    res.json(e.toObject());
  }),
);

adminRouter.delete(
  '/enquiries/:id',
  ah(async (req, res) => {
    const e = await Enquiry.findByIdAndDelete(req.params.id);
    if (!e) throw new HttpError(404, 'Enquiry not found');
    await Promise.all((e.attachments ?? []).map((a) => (a.key ? storage.remove(a.key) : null)));
    res.json({ ok: true });
  }),
);

/** Private enquiry attachments are only served to logged-in admins. */
adminRouter.get(
  '/enquiries/:id/attachments/:index',
  ah(async (req, res) => {
    const e = await Enquiry.findById(req.params.id).lean();
    const a = e?.attachments?.[Number(req.params.index)];
    if (!a?.key) throw new HttpError(404, 'Attachment not found');
    const abs = storage.resolve(a.key);
    if (!fs.existsSync(abs)) throw new HttpError(404, 'File missing');
    res.setHeader('Content-Type', a.mime ?? 'application/octet-stream');
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.sendFile(abs);
  }),
);

/* ---------- Projects & gallery ---------- */
adminRouter.get(
  '/projects',
  ah(async (req, res) => {
    const f: Record<string, unknown> = {};
    if (req.query.kind === 'project' || req.query.kind === 'product') f.kind = req.query.kind;
    if (typeof req.query.category === 'string' && req.query.category) f.category = req.query.category;
    res.json({ items: await Project.find(f).sort({ category: 1, order: 1, createdAt: -1 }).lean() });
  }),
);

adminRouter.post(
  '/projects',
  upload.single('image'),
  ah(async (req, res) => {
    const data = parse(projectInput, req.body);
    const image = (await savePublicImage(req.file)) ?? data.image;
    if (!image) throw new HttpError(400, 'Please upload a project photograph');
    const p = await Project.create({ ...data, image, kind: data.kind ?? (data.category === 'furniture' ? 'product' : 'project') });
    res.status(201).json(p);
  }),
);

adminRouter.patch(
  '/projects/:id',
  upload.single('image'),
  ah(async (req, res) => {
    const data = parse(projectInput.partial(), req.body);
    const p = await Project.findById(req.params.id);
    if (!p) throw new HttpError(404, 'Project not found');
    const newImage = await savePublicImage(req.file);
    if (newImage) {
      await removeIfUploaded(p.image);
      data.image = newImage;
    } else delete data.image;
    p.set(data);
    await p.save();
    res.json(p);
  }),
);

adminRouter.delete(
  '/projects/:id',
  ah(async (req, res) => {
    const p = await Project.findByIdAndDelete(req.params.id);
    if (!p) throw new HttpError(404, 'Project not found');
    await removeIfUploaded(p.image);
    res.json({ ok: true });
  }),
);

/* ---------- Services ---------- */
adminRouter.get(
  '/services',
  ah(async (_req, res) => {
    res.json({ items: await Service.find().sort({ order: 1 }).lean() });
  }),
);

adminRouter.post(
  '/services',
  upload.single('image'),
  ah(async (req, res) => {
    const data = parse(serviceInput, req.body);
    const image = (await savePublicImage(req.file)) ?? data.image ?? '';
    res.status(201).json(await Service.create({ ...data, image }));
  }),
);

adminRouter.patch(
  '/services/:id',
  upload.single('image'),
  ah(async (req, res) => {
    const data = parse(serviceInput.partial(), req.body);
    const s = await Service.findById(req.params.id);
    if (!s) throw new HttpError(404, 'Service not found');
    const newImage = await savePublicImage(req.file);
    if (newImage) {
      await removeIfUploaded(s.image);
      data.image = newImage;
    } else delete data.image;
    s.set(data);
    await s.save();
    res.json(s);
  }),
);

adminRouter.delete(
  '/services/:id',
  ah(async (req, res) => {
    const s = await Service.findByIdAndDelete(req.params.id);
    if (!s) throw new HttpError(404, 'Service not found');
    await removeIfUploaded(s.image);
    res.json({ ok: true });
  }),
);

/* ---------- Settings ---------- */
adminRouter.get(
  '/settings',
  ah(async (_req, res) => {
    res.json(publicSettings(await getSettings()));
  }),
);

adminRouter.put(
  '/settings',
  ah(async (req, res) => {
    const data = parse(settingsInput, req.body);
    const s = await getSettings();
    s.set(data);
    await s.save();
    res.json(publicSettings(s));
  }),
);
