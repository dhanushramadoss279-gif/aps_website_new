/**
 * Site-wide configuration.
 * Live contact details come from the API (Admin → Settings). The values below are only
 * fallbacks used when the API is unreachable; set them in client/.env (VITE_*).
 * Never hard-code unverified company details here.
 */
export interface SiteSettings {
  companyName: string;
  tagline: string;
  phone: string;
  whatsapp: string; // digits incl. country code, e.g. 919876543210
  email: string;
  address: string;
  city: string;
  workingHours: string;
  mapEmbedUrl: string;
  videoUrl: string;
  social: { facebook?: string; instagram?: string; youtube?: string; linkedin?: string };
}

const e = import.meta.env;

export const FALLBACK_SETTINGS: SiteSettings = {
  companyName: 'APS Fabrication',
  tagline: 'Artisans of Precision Steel',
  phone: e.VITE_PHONE ?? '',
  whatsapp: (e.VITE_WHATSAPP ?? '').replace(/\D/g, ''),
  email: e.VITE_EMAIL ?? '',
  address: e.VITE_ADDRESS ?? '',
  city: '',
  workingHours: '',
  mapEmbedUrl: '',
  videoUrl: '',
  social: {},
};

export const SITE_URL = (e.VITE_SITE_URL ?? '').replace(/\/$/, '');

export const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Our Projects' },
  { to: '/gallery', label: 'Product Gallery' },
  { to: '/quote', label: 'Get a Quote' },
  { to: '/contact', label: 'Contact Us' },
] as const;
