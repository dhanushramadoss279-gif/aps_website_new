import mongoose from 'mongoose';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { seed } from './seed/seed.js';

mongoose.set('strictQuery', true);
// Don't queue queries while disconnected – the API answers 503 instead.
mongoose.set('bufferCommands', false);

async function connectWithRetry(attempt = 1): Promise<void> {
  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
    console.log('[db] connected');
    await seed();
  } catch (err) {
    const wait = Math.min(30, attempt * 5);
    console.error(`[db] connection failed (${(err as Error).message}); retrying in ${wait}s`);
    setTimeout(() => void connectWithRetry(attempt + 1), wait * 1000);
  }
}

const app = createApp();
const server = app.listen(env.port, () => {
  console.log(`[api] APS Fabrication server on http://localhost:${env.port} (${env.nodeEnv})`);
});
void connectWithRetry();

function shutdown() {
  server.close(() => {
    void mongoose.disconnect().finally(() => process.exit(0));
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
