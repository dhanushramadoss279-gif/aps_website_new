# APS Fabrication: Website, Chatbot & Admin Dashboard

A full-stack business website for **APS Fabrication – Artisans of Precision Steel**.

| Part | Stack |
|---|---|
| Frontend | React 18 · Vite 5 · TypeScript · Tailwind CSS 3 · React Router |
| Backend | Node.js · Express 4 · MongoDB (Mongoose 8) · Zod validation |
| Auth | bcrypt-hashed admin passwords · JWT in an `httpOnly`, `SameSite=Strict` cookie |
| Chatbot | 100% rule-based TypeScript engine (English + தமிழ்), **no AI API, no running cost** |

---

## 1. What's included

**Public website** (sky-blue & white theme from the reference design)
- Home: hero slider, 11 service cards, About, project gallery with filters + lightbox, Why Choose Us, CTA, contact form, footer
- About Us · Services (+ a detail page per service) · Our Projects · Product Gallery · Get a Quote (with up to 3 reference image uploads) · Contact Us (with optional Google Map) · Privacy Policy · Terms
- Sticky header, active-link indicator, mobile slide-in menu, services dropdown, smooth scrolling
- Floating WhatsApp button (bottom-left) and chatbot (bottom-right); they never overlap
- SEO: per-page titles/descriptions, Open Graph tags, LocalBusiness JSON-LD, `sitemap.xml` + `robots.txt` generated at build, lazy-loaded WebP images, code-split pages

**APS AI Assistant (chatbot)**
- Bilingual welcome, English/தமிழ் switch, auto-detects Tamil script
- Keyword rules for: about, all 11 services (main/automatic gates, SS/glass railings, laser cutting, corten, doors, furniture, architectural, sculptures, structures, interior), price, quote, projects, contact, WhatsApp, working hours, call-back, greetings
- Enquiry collection: name → mobile (validated) → service → description → location → email (optional) → confirm → submit to `/api/enquiries`
- If submission fails it says **"Your details have NOT been saved"** and offers *Send via WhatsApp* with the details pre-filled. It never fakes success.
- Typing indicator, quick replies, reset, minimize, close, conversation kept across page navigation
- AI-ready: the widget only talks to a `ChatProvider` interface (`client/src/chatbot/provider.ts`). An AI provider can be added later for unmatched questions while the enquiry flow stays rule-based.

**Admin dashboard** at `/admin`
- Login, dashboard overview (totals, last 7 days, by status, by source, recent)
- Enquiries: search, filter by status/source, detail view, status workflow (New → Contacted → Quotation Sent → In Progress → Completed / Cancelled) with history, internal notes, call/WhatsApp/email shortcuts, private reference-image viewing, delete, **Export CSV**
- Projects & Gallery: add/edit/delete photos with upload, category, featured, show/hide, order
- Services: add/edit/delete with image upload, features, order
- Settings: phone, WhatsApp, email, address, city, hours, Google Map embed, YouTube video, social links, change password

**Company assets**
- 80 original project photos (49 duplicates removed from the ZIP), sorted into 11 categories and converted to WebP (≈14 MB → 2.6 MB). Every photo is used and none repeats in the gallery.
- Official logo in the header (horizontal layout made from the logo's own artwork), footer, admin, mobile menu and favicons

---

## 2. ⚠️ Before going live: fill in your real details

No contact details were invented. Until you add them, the phone, email, address and WhatsApp button are **hidden**.

1. Start the site, log in at `/admin`, open **Settings**, and enter phone, WhatsApp (digits with country code, e.g. `919876543210`), email, address, city, working hours, map and social links.
2. The homepage **Watch Video** button appears only after you add a YouTube URL in Settings.
3. Review the **Privacy Policy** and **Terms** text (`client/src/pages/Legal.tsx`).
4. The "Why Choose Us" lines and service descriptions are general wording. Adjust them if needed in Admin → Services or `client/src/pages/Home.tsx`.

---

## 3. Local setup

Requirements: **Node.js 18.18+** (20 LTS recommended) and **MongoDB 6+** (local, Docker, or MongoDB Atlas).

```bash
# 1. Install everything
npm run install:all

# 2. Configure the backend
cp server/.env.example server/.env      # then edit values (see section 4)
# optional: cp client/.env.example client/.env

# 3. Start MongoDB (if you don't have one running)
docker run -d --name aps-mongo -p 27017:27017 -v aps-mongo:/data/db mongo:7

# 4. Run frontend + backend together
npm run dev
```

- Website: http://localhost:5173
- API: http://localhost:5000/api/health
- Admin: http://localhost:5173/admin (log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`)

On first start the server automatically creates the admin account, the 11 services, all 80 gallery items and an empty settings record. It never overwrites later edits. `npm run seed` does the same on demand.

> If the API or database is down, the public site still shows services and the gallery from bundled data. Forms show a clear error with a WhatsApp fallback.

---

## 4. Environment variables

### `server/.env`

| Variable | Required | Example / default | Notes |
|---|---|---|---|
| `NODE_ENV` | | `development` | `production` on the live server |
| `PORT` | | `5000` | |
| `MONGODB_URI` | ✅ | `mongodb://127.0.0.1:27017/aps_fabrication` | Atlas: `mongodb+srv://user:pass@cluster/aps_fabrication` |
| `JWT_SECRET` | ✅ (prod) | 64+ random chars | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. The server refuses to start in production with a weak value. |
| `JWT_EXPIRES_IN` | | `8h` | Admin session length |
| `ADMIN_EMAIL` | ✅ first run | `admin@yourdomain.com` | Used only to create the first admin |
| `ADMIN_PASSWORD` | ✅ first run | min 10 chars | Change it later in Admin → Settings |
| `CORS_ORIGINS` | | `http://localhost:5173` | Comma-separated; only needed if the frontend is on a different domain |
| `UPLOAD_DIR` | | `./uploads` | Admin photos (`uploads/public`, served publicly) and enquiry images (`uploads/enquiries`, admin-only) |
| `MAX_UPLOAD_MB` | | `5` | Per image |
| `SERVE_CLIENT` | | `false` | `true` = Express also serves the built React app |
| `CLIENT_DIST` | | `../client/dist` | |
| `SITE_PHONE`, `SITE_WHATSAPP`, `SITE_EMAIL`, `SITE_ADDRESS` | | | Optional initial values for Settings |

### `client/.env` (optional)

| Variable | Notes |
|---|---|
| `VITE_SITE_URL` | e.g. `https://www.yourdomain.com`. Enables `sitemap.xml` and canonical URLs at build. |
| `VITE_PHONE`, `VITE_WHATSAPP`, `VITE_EMAIL`, `VITE_ADDRESS` | Fallbacks used only when the API can't be reached |
| `VITE_API_PROXY` | Dev only; where Vite forwards `/api` (default `http://localhost:5000`) |
| `VITE_API_BASE` | Only if the API is on a different origin in production |

---

## 5. Database

MongoDB collections (created automatically):

| Collection | Purpose |
|---|---|
| `enquiries` | Contact, quote and chatbot enquiries: name, mobile (normalised to `+91XXXXXXXXXX`), email, service, location, message, property type, budget, timeline, attachments, source, language, status, notes, status history |
| `projects` | Gallery items: title, category, kind (`project` / `product`), image, description, location, featured, published, order |
| `services` | Service pages and cards |
| `settings` | One document with contact info, map, video, social links |
| `admins` | Admin accounts (bcrypt hashes) |

Back up with `mongodump --uri "$MONGODB_URI"`, and also back up the `uploads/` folder.

---

## 6. API overview

| Method & path | Auth | Purpose |
|---|---|---|
| `GET /api/health` | – | Status + DB connection |
| `GET /api/settings` · `/api/services` · `/api/services/:slug` · `/api/projects?kind=&category=` | – | Public data |
| `POST /api/enquiries` | – | JSON or multipart (`images`, max 3). Validated, rate-limited (10 / 15 min / IP), honeypot spam trap, images checked by file signature. |
| `POST /api/auth/login` · `logout` · `GET session` · `GET me` · `POST change-password` | – / admin | Login is rate-limited |
| `GET /api/admin/stats` | admin | Dashboard numbers |
| `GET/PATCH/DELETE /api/admin/enquiries[/:id]`, `GET /api/admin/enquiries/export.csv`, `GET /api/admin/enquiries/:id/attachments/:i` | admin | Enquiry management. CSV is formula-injection safe and opens in Excel with Tamil text intact. |
| `GET/POST/PATCH/DELETE /api/admin/projects[/:id]` · `/api/admin/services[/:id]` | admin | Multipart with `image` |
| `GET/PUT /api/admin/settings` | admin | Site settings |

When the database is unavailable every `/api` route returns **503** with a friendly message, never a hanging request.

---

## 7. Testing

```bash
npm test
```

- `client`: 29 chatbot tests (intent matching in English and Tamil, the required gate/glass-railing examples, full enquiry flow and validation, failure path never claiming success, WhatsApp fallback, cancel/reset, empty messages)
- `server`: unit tests (mobile validation, CSV safety, image sniffing) and **API integration tests** against a real in-memory MongoDB (`mongodb-memory-server` downloads a MongoDB binary on first run, so internet is needed once): enquiry validation, JSON and multipart submissions, fake-image rejection, admin auth, enquiry search/status/notes/CSV/attachments, project upload/update/delete, services, settings, logout.

---

## 8. Deployment

### Option A: Docker (simplest)
```bash
cp server/.env.example server/.env   # set JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
docker compose up -d --build         # website + API + MongoDB on :5000
```
Put it behind HTTPS (Nginx, Caddy, Cloudflare). The admin cookie is marked `Secure` in production, so **admin login needs HTTPS** (plain `localhost` works for testing).

### Option B: Node server / VPS (PM2)
```bash
npm run install:all
VITE_SITE_URL=https://www.yourdomain.com npm run build
cd server && NODE_ENV=production SERVE_CLIENT=true pm2 start dist/index.js --name aps
```
Point Nginx at port 5000, enable HTTPS (e.g. Certbot), and set `client_max_body_size 20m;` for uploads.

### Option C: Split hosting
- Frontend (`client/dist`) on Netlify/Vercel/static hosting with an SPA fallback to `index.html`, plus a rewrite of `/api/*` and `/uploads/*` to your API domain (keeps the admin cookie same-site)
- Backend on Render/Railway/VPS with `CORS_ORIGINS=https://www.yourdomain.com`
- MongoDB on Atlas

Uploaded images live on disk (`UPLOAD_DIR`). On platforms with temporary disks, attach a persistent volume, or implement the `StorageAdapter` interface in `server/src/lib/storage.ts` for S3 or Cloudinary.

---

## 9. Project structure

```
client/                     React app
  public/images/<category>/ optimised company photos (WebP) + logo
  src/pages/                Home, About, Services, ServiceDetail, Projects, Gallery, Quote, Contact, Legal
  src/components/           layout (Header, Footer, WhatsApp), ui (forms, grid, lightbox), chat widget
  src/chatbot/              engine.ts (rules & flow) · intents.ts (EN/TA answers) · provider.ts (AI-ready interface) · tests
  src/admin/                dashboard, enquiries, projects, services, settings
  src/data/                 catalog.json (gallery) · services.json · categories
server/
  src/models/               Mongoose schemas
  src/routes/               public, auth, admin
  src/lib/                  validation, storage adapter, settings, CSV
  src/seed/                 first-run data
  tests/                    unit + API integration tests
```

### Editing chatbot answers
All replies are in `client/src/chatbot/intents.ts`. Each intent has English/Tamil keywords and an English/Tamil answer. Add a keyword to an intent's `keywords` list to make it match more phrasings, then run `npm --prefix client test`.
