import { Settings } from '../models/index.js';
import { env } from '../config/env.js';

export async function getSettings() {
  let s = await Settings.findOne({ key: 'site' });
  if (!s) {
    s = await Settings.create({
      key: 'site',
      phone: env.siteDefaults.phone,
      whatsapp: env.siteDefaults.whatsapp.replace(/\D/g, ''),
      email: env.siteDefaults.email,
      address: env.siteDefaults.address,
    });
  }
  return s;
}

export function publicSettings(s: Awaited<ReturnType<typeof getSettings>>) {
  const o = s.toObject();
  return {
    companyName: o.companyName,
    tagline: o.tagline,
    phone: o.phone,
    whatsapp: o.whatsapp,
    email: o.email,
    address: o.address,
    city: o.city,
    workingHours: o.workingHours,
    mapEmbedUrl: o.mapEmbedUrl,
    videoUrl: o.videoUrl,
    social: o.social,
  };
}
