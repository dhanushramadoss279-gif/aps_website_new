import { z } from 'zod';
import { ENQUIRY_STATUSES } from '../models/index.js';

/** Strip spaces, dashes, brackets. Accepts Indian mobiles with optional +91 / 91 / 0 prefix. */
export function normalizeIndianMobile(raw: string): string | null {
  const digits = String(raw ?? '').replace(/[\s\-().]/g, '');
  const m = digits.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  return m ? `+91${m[1]}` : null;
}

const str = (max: number) => z.string().trim().max(max);
const optStr = (max: number) => str(max).optional().default('');

export const enquiryInput = z.object({
  name: str(100).min(2, 'Please enter your name'),
  mobile: z
    .string()
    .trim()
    .transform((v, ctx) => {
      const n = normalizeIndianMobile(v);
      if (!n) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Please enter a valid 10-digit mobile number' });
        return z.NEVER;
      }
      return n;
    }),
  email: z
    .union([z.literal(''), z.string().trim().toLowerCase().email('Please enter a valid email').max(150)])
    .optional()
    .default(''),
  service: optStr(120),
  location: optStr(200),
  message: optStr(3000),
  propertyType: optStr(60),
  budget: optStr(60),
  timeline: optStr(60),
  source: z.enum(['contact', 'quote', 'chatbot']).optional().default('contact'),
  language: z.enum(['en', 'ta']).optional().default('en'),
  // Honeypot – real users never fill this
  website: z.string().max(0, 'Spam detected').optional(),
});

export const enquiryUpdate = z
  .object({
    status: z.enum(ENQUIRY_STATUSES).optional(),
    notes: str(3000).optional(),
  })
  .refine((v) => v.status !== undefined || v.notes !== undefined, 'Nothing to update');

const boolish = z
  .union([z.boolean(), z.enum(['true', 'false'])])
  .transform((v) => v === true || v === 'true');

export const projectInput = z.object({
  title: str(150).min(2),
  category: str(60).min(1),
  kind: z.enum(['project', 'product']).optional(),
  description: str(2000).optional(),
  location: str(150).optional(),
  featured: boolish.optional(),
  published: boolish.optional(),
  order: z.coerce.number().int().min(0).max(100000).optional(),
  image: str(500).optional(),
});

export const serviceInput = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{2,80}$/, 'Slug may contain lowercase letters, numbers and dashes'),
  title: str(120).min(2),
  shortTitle: str(60).optional(),
  category: str(60).optional(),
  icon: str(40).optional(),
  summary: str(300).optional(),
  description: str(4000).optional(),
  features: z
    .union([z.array(str(120)), z.string()])
    .transform((v) =>
      (Array.isArray(v) ? v : v.split('\n'))
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12),
    )
    .optional(),
  published: boolish.optional(),
  order: z.coerce.number().int().min(0).max(100000).optional(),
  image: str(500).optional(),
});

const url = z.union([z.literal(''), z.string().trim().url().max(1000)]);
export const settingsInput = z.object({
  companyName: str(100).optional(),
  tagline: str(150).optional(),
  phone: str(30).optional(),
  whatsapp: z
    .string()
    .trim()
    .max(20)
    .regex(/^\d*$/, 'WhatsApp number: digits only incl. country code, e.g. 919876543210')
    .optional(),
  email: z.union([z.literal(''), z.string().trim().email().max(150)]).optional(),
  address: str(300).optional(),
  city: str(100).optional(),
  workingHours: str(120).optional(),
  mapEmbedUrl: url
    .refine((v) => v === '' || v.startsWith('https://www.google.com/maps/embed'), 'Use a Google Maps "Embed a map" URL')
    .optional(),
  videoUrl: url.optional(),
  social: z
    .object({ facebook: url.optional(), instagram: url.optional(), youtube: url.optional(), linkedin: url.optional() })
    .optional(),
});

export const loginInput = z.object({
  email: z.string().trim().toLowerCase().email().max(150),
  password: z.string().min(1).max(200),
});

export const changePasswordInput = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(10, 'New password must be at least 10 characters').max(200),
});
