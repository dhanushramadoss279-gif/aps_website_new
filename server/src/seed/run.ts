import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { seed } from './seed.js';

await mongoose.connect(env.mongoUri);
await seed();
await mongoose.disconnect();
console.log('[seed] done');
