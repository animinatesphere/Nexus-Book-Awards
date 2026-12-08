# Nexus Book Awards — React + Tailwind CSS Website

Inspired by the editorial layout and structure of Axiom Book Awards, tailored completely with the official **Nexus Book Awards** content.

## Pages Included
- **Home (`/`)**: Announcement bar, dark navy & gold hero banner with 2027 Medallion crest, 3-pillar cards (*Medalists, Guidelines, Categories*), *Why Nexus Book Awards?*, *Modus Operandi* perks, *Award Medalists* showcase, *What Entrants Are Saying*, and *Latest Stories*.
- **About Us (`/about`)**: *Celebrating Literary Excellence*, *Our Mission*, full *Modus Operandi* ($53.40 Flutterwave processing fee, *Alákọ̀wé Book Show* podcast, *Alákọ̀wé Magazine* feature, permanent webpage, Goodreads review, medallion & certificates), *Our Selection Process* (with full refund policy), *Review Timeline* (3–4 weeks), *Final Decision & Notification* (summary report + 3 judge comments), and *Our Judges*.
- **Categories (`/categories`)**: Searchable and filterable directory of the **Core Literary Awards** plus all **95 numbered categories** across Art, Fiction, Children's Books, Non-Fiction, Cover Design, Debut Books, Book Series, and Audiobooks.
- **Submission Guidelines (`/guidelines`)**: 7-stage submission timeline, *Who May Enter*, *Eligibility* (2017–2027 copyright, ARCs, eBooks, strict human-creativity / no AI-written books policy), *Fees & Quarterly Magazine Deadlines* (Feb 28, May 30, Aug 31, Nov 30, 2027), *What to Submit* (PDF/ePub, HD cover & author photo, audiobook gift codes, manual Western Union fallback), *Judging Process*, and *Medalist Packets*.
- **Enter Online (`/enter`)**: Multi-category nomination form with dynamic $53.40/entry calculator, Flutterwave checkout summary, file upload fields, human-creativity attestation, and manual submission instructions.
- **Medalists (`/medalists`)**: Showcase of award-winning titles and an interactive preview of the permanent Author & Book Webpage.
- **Contact Us (`/contact`)**: Direct inquiries to `submission@nexusbookawards.com` and manual submission support.

## Quick Start
```bash
npm install
npm run dev
```
# Nexus-Book-Awards

---

## Backend (API, database, emails, admin)

```
api/index.js          Vercel entry: every /api/* request lands here
server/app.js         Express app (routes, error handling)
server/routes/        public.js (uploads, entries, payments, contact) · admin.js (dashboard API)
server/email*.js      SMTP sending + branded email templates
server/payments.js    Flutterwave checkout + verification (optional)
db/schema.sql         PostgreSQL tables (re-runnable)
src/admin/            Admin dashboard UI at /admin
```

**What happens when an author submits**
1. Files upload in 2 MB chunks straight into Postgres (keeps every request under Vercel's 4.5 MB limit).
2. The entry is saved with a reference like `NBA-2026-00001`.
3. The author gets a confirmation email; everyone in `ADMIN_NOTIFY_EMAILS` gets a "new entry" email with a link to the admin.
4. If `FLW_SECRET_KEY` is set, the author is sent to Flutterwave to pay; payment is verified server-side and both sides get a "payment received" email.

### Run locally
1. Create a free Postgres database (e.g. [Neon](https://neon.tech)) and copy its connection string.
2. `cp .env.example .env.local` and fill in `DATABASE_URL` and `ADMIN_JWT_SECRET` (`openssl rand -base64 48`).
3. `npm run db:migrate` to create the tables.
4. `npm run admin:create -- you@example.com "Your Name" "a-long-password"`
5. `npm run dev` starts the site (5173) and the API (3001). Admin is at http://localhost:5173/admin

Leave `SMTP_HOST` empty locally and emails are printed in the terminal instead of sent.

### Deploy on Vercel
Add every variable from `.env.example` in **Vercel → Project → Settings → Environment Variables** (set `APP_URL` to your live URL and use the database's *pooled* connection string), then redeploy. Run `npm run db:migrate` and `npm run admin:create` once from your computer against the production `DATABASE_URL`.

### Email (SMTP)
Any SMTP provider works. For the domain mailbox `submission@nexusbookawards.com`, use the SMTP settings from your email host (Zoho, Google Workspace, cPanel…). Set up SPF and DKIM for the domain so emails don't land in spam.
