import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

/**
 * Storage adapter. The default writes to local disk (UPLOAD_DIR).
 * To move to S3 / Cloudinary later, implement this interface and swap `storage` below.
 */
export interface StorageAdapter {
  /** Save a file and return its key and (for public folders) a URL. */
  save(buf: Buffer, folder: 'public' | 'enquiries', ext: string): Promise<{ key: string; url: string }>;
  remove(key: string): Promise<void>;
  /** Absolute path for a private key (local adapter only). */
  resolve(key: string): string;
}

const ALLOWED_FOLDERS = new Set(['public', 'enquiries']);

class LocalStorage implements StorageAdapter {
  constructor(private root: string) {}

  async save(buf: Buffer, folder: 'public' | 'enquiries', ext: string) {
    if (!ALLOWED_FOLDERS.has(folder)) throw new Error('Invalid folder');
    const dir = path.join(this.root, folder);
    await fs.mkdir(dir, { recursive: true });
    const name = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${ext}`;
    await fs.writeFile(path.join(dir, name), buf);
    const key = `${folder}/${name}`;
    return { key, url: folder === 'public' ? `/uploads/${key}` : '' };
  }

  resolve(key: string) {
    const abs = path.resolve(this.root, key);
    if (!abs.startsWith(this.root + path.sep)) throw new Error('Invalid key');
    return abs;
  }

  async remove(key: string) {
    try {
      await fs.unlink(this.resolve(key));
    } catch {
      /* already gone */
    }
  }
}

export const storage: StorageAdapter = new LocalStorage(env.uploadDir);

/** Map a public URL (/uploads/public/xyz.webp) back to a storage key, if it was uploaded by us. */
export function keyFromPublicUrl(url: string): string | null {
  const m = url.match(/^\/uploads\/(public\/[A-Za-z0-9._-]+)$/);
  return m ? m[1] : null;
}

/** Detect image type from magic bytes so we never trust the client-supplied MIME type. */
export function sniffImage(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { ext: 'png', mime: 'image/png' };
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP')
    return { ext: 'webp', mime: 'image/webp' };
  return null;
}
