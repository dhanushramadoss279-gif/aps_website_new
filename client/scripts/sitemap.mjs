// Generates dist/sitemap.xml and dist/robots.txt when VITE_SITE_URL is set.
import fs from 'node:fs';
const site = (process.env.VITE_SITE_URL || '').replace(/\/$/, '');
const services = JSON.parse(fs.readFileSync(new URL('../src/data/services.json', import.meta.url)));
const paths = ['/', '/about', '/services', '/projects', '/gallery', '/quote', '/contact', '/privacy-policy', '/terms', ...services.map((s) => `/services/${s.slug}`)];
let robots = 'User-agent: *\nDisallow: /admin\n';
if (site) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${site}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(new URL('../dist/sitemap.xml', import.meta.url), xml);
  robots += `Sitemap: ${site}/sitemap.xml\n`;
  console.log(`[sitemap] ${paths.length} urls`);
} else console.log('[sitemap] VITE_SITE_URL not set – skipped sitemap.xml');
fs.writeFileSync(new URL('../dist/robots.txt', import.meta.url), robots);
