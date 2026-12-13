/**
 * Integration tests against a real in-memory MongoDB (mongodb-memory-server downloads
 * a mongod binary on first run). Run with: npm test
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import fs from 'node:fs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { seed } from '../src/seed/seed.js';

let mongo: MongoMemoryServer;
const app = createApp();
const agent = request.agent(app);
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await seed({ log: false });
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
  fs.rmSync('./.test-uploads', { recursive: true, force: true });
});

describe('public API', () => {
  it('health reports db connected', async () => {
    const r = await request(app).get('/api/health');
    expect(r.body).toEqual({ ok: true, db: 'connected' });
  });
  it('lists seeded services and projects', async () => {
    const s = await request(app).get('/api/services');
    expect(s.body.items).toHaveLength(11);
    const p = await request(app).get('/api/projects?kind=project');
    expect(p.body.items.length).toBeGreaterThan(40);
    const g = await request(app).get('/api/projects?kind=product');
    expect(g.body.items.every((i: { category: string }) => i.category === 'furniture')).toBe(true);
  });
  it('returns settings', async () => {
    const r = await request(app).get('/api/settings');
    expect(r.body.companyName).toBe('APS Fabrication');
  });
  it('validates enquiries', async () => {
    const r = await request(app).post('/api/enquiries').send({ name: 'A', mobile: '123' });
    expect(r.status).toBe(400);
    expect(r.body.fields.mobile).toMatch(/mobile/);
    expect(r.body.fields.name).toBeTruthy();
  });
  it('saves a JSON enquiry (chatbot) with normalised mobile', async () => {
    const r = await request(app)
      .post('/api/enquiries')
      .send({ name: 'Ravi Kumar', mobile: '98765 43210', service: 'Glass Railings', location: 'Chennai', message: 'Balcony', source: 'chatbot', language: 'ta' });
    expect(r.status).toBe(201);
    expect(r.body.reference).toHaveLength(6);
  });
  it('saves a multipart quote with an image and rejects fake images', async () => {
    const ok = await request(app)
      .post('/api/enquiries')
      .field('name', 'Priya')
      .field('mobile', '9123456780')
      .field('source', 'quote')
      .attach('images', PNG, { filename: 'ref.png', contentType: 'image/png' });
    expect(ok.status).toBe(201);
    const bad = await request(app)
      .post('/api/enquiries')
      .field('name', 'Priya')
      .field('mobile', '9123456780')
      .attach('images', Buffer.from('not an image at all'), { filename: 'x.png', contentType: 'image/png' });
    expect(bad.status).toBe(400);
  });
});

describe('admin API', () => {
  it('blocks unauthenticated access', async () => {
    expect((await request(app).get('/api/admin/enquiries')).status).toBe(401);
  });
  it('rejects wrong password', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: 'admin@test.local', password: 'wrong' });
    expect(r.status).toBe(401);
  });
  it('logs in and manages enquiries', async () => {
    const login = await agent.post('/api/auth/login').send({ email: 'admin@test.local', password: 'TestPassword123' });
    expect(login.status).toBe(200);
    expect(String(login.headers['set-cookie'])).toMatch(/HttpOnly/i);

    const stats = await agent.get('/api/admin/stats');
    expect(stats.body.enquiries.total).toBe(2);
    expect(stats.body.enquiries.byStatus.New).toBe(2);

    const list = await agent.get('/api/admin/enquiries?q=ravi');
    expect(list.body.items).toHaveLength(1);
    const id = list.body.items[0]._id;

    const upd = await agent.patch(`/api/admin/enquiries/${id}`).send({ status: 'Quotation Sent', notes: 'Sent PDF' });
    expect(upd.body.status).toBe('Quotation Sent');
    expect(upd.body.statusHistory).toHaveLength(2);

    expect((await agent.patch(`/api/admin/enquiries/${id}`).send({ status: 'Bogus' })).status).toBe(400);

    const csv = await agent.get('/api/admin/enquiries/export.csv');
    expect(csv.headers['content-type']).toMatch(/text\/csv/);
    expect(csv.text).toContain('Ravi Kumar');
    expect(csv.text).toContain('Quotation Sent');

    const withImg = (await agent.get('/api/admin/enquiries?source=quote')).body.items[0];
    const img = await agent.get(`/api/admin/enquiries/${withImg._id}/attachments/0`);
    expect(img.status).toBe(200);
    expect(img.headers['content-type']).toBe('image/png');
  });
  it('creates, updates and deletes projects with uploads', async () => {
    const c = await agent
      .post('/api/admin/projects')
      .field('title', 'New gate')
      .field('category', 'gates')
      .attach('image', PNG, { filename: 'g.png', contentType: 'image/png' });
    expect(c.status).toBe(201);
    expect(c.body.image).toMatch(/^\/uploads\/public\//);
    const pub = await request(app).get(c.body.image);
    expect(pub.status).toBe(200);
    const u = await agent.patch(`/api/admin/projects/${c.body._id}`).send({ published: 'false' });
    expect(u.body.published).toBe(false);
    expect((await agent.delete(`/api/admin/projects/${c.body._id}`)).status).toBe(200);
  });
  it('updates services and settings', async () => {
    const list = await agent.get('/api/admin/services');
    const s = list.body.items[0];
    const u = await agent.patch(`/api/admin/services/${s._id}`).send({ summary: 'Updated', features: 'A\nB' });
    expect(u.body.features).toEqual(['A', 'B']);
    const st = await agent.put('/api/admin/settings').send({ phone: '+91 90000 00000', whatsapp: '919000000000' });
    expect(st.body.whatsapp).toBe('919000000000');
    expect((await agent.put('/api/admin/settings').send({ whatsapp: '+91 abc' })).status).toBe(400);
  });
  it('logs out', async () => {
    await agent.post('/api/auth/logout');
    expect((await agent.get('/api/admin/stats')).status).toBe(401);
  });
});

describe('session endpoint', () => {
  it('returns admin null without cookie (200)', async () => {
    const r = await request(app).get('/api/auth/session');
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ admin: null });
  });
});
