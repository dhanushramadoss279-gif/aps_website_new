import bcrypt from 'bcryptjs';
import { Admin, Project, Service } from '../models/index.js';
import { getSettings } from '../lib/settings.js';
import { env } from '../config/env.js';

import catalogJson from './catalog.json' with { type: 'json' };
import servicesJson from './services.json' with { type: 'json' };

const catalog = catalogJson as {
  items: { id: string; title: string; category: string; kind: 'project' | 'product'; image: string; order: number }[];
};
const services = servicesJson as Record<string, unknown>[];

/** Idempotent: only inserts what is missing, never overwrites admin edits. */
export async function seed({ log = true } = {}) {
  const say = (m: string) => log && console.log(`[seed] ${m}`);

  // Admin
  if ((await Admin.countDocuments()) === 0) {
    if (env.adminEmail && env.adminPassword) {
      if (env.adminPassword.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters');
      await Admin.create({ email: env.adminEmail.toLowerCase(), passwordHash: await bcrypt.hash(env.adminPassword, 12) });
      say(`created admin ${env.adminEmail}`);
    } else say('no admin exists – set ADMIN_EMAIL and ADMIN_PASSWORD to create one');
  }

  // Settings
  await getSettings();

  // Services
  if ((await Service.countDocuments()) === 0) {
    await Service.insertMany(services);
    say(`inserted ${services.length} services`);
  }

  // Projects / products from the original company photographs
  if ((await Project.countDocuments()) === 0) {
    const featured = new Set([
      'gates-gate5', 'glass-railings-glass-railing2', 'corten-steel-corten-steel2', 'laser-cutting-laser-cutting-2',
      'ss-railings-brass-railing', 'gates-gate3', 'architectural-lift-1', 'sculptures-sculpture1',
    ]);
    await Project.insertMany(
      catalog.items.map((i) => ({
        seedId: i.id,
        title: i.title,
        category: i.category,
        kind: i.kind,
        image: i.image,
        order: i.order,
        featured: featured.has(i.id),
      })),
    );
    say(`inserted ${catalog.items.length} gallery items`);
  }
}
