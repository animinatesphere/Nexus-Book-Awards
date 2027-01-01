import { Router } from 'express';
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { query, withTransaction } from '../db.js';
import { config } from '../config.js';
import { sendEmail } from '../email.js';
import * as tpl from '../emailTemplates.js';
import { rateLimit } from '../auth.js';
import { paymentsEnabled, createCheckout, verifyTransaction, validFlutterwaveHash } from '../payments.js';
import { paystackEnabled, createPaystackCheckout, verifyPaystack, validPaystackSignature } from '../paystack.js';
import { getPricing, nairaAvailable, checkoutFor } from '../pricing.js';
import { toPublicBook, publicName, extractLinks, extractHandles, fileUrl, MEDALS } from '../publicProfile.js';
import { normaliseSocials, socialList, SOCIAL_PLATFORMS } from '../socials.js';
import { JUDGE_COLUMNS, toPublicJudge, sendPhoto } from '../judges.js';

const router = Router();

/* ───────────── File uploads (chunked into Postgres) ───────────── */

const ALLOWED_TYPES = {
  manuscript: { ext: ['.pdf', '.epub'], mime: ['application/pdf', 'application/epub+zip', 'application/octet-stream', ''] },
  cover: { ext: ['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff'], mime: ['image/jpeg', 'image/png', 'image/webp', 'image/tiff'] },
  author_photo: { ext: ['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff'], mime: ['image/jpeg', 'image/png', 'image/webp', 'image/tiff'] },
};

const uploadInit = z.object({
  kind: z.enum(['manuscript', 'cover', 'author_photo']),
  filename: z.string().trim().min(1).max(200),
  mimeType: z.string().max(100).default(''),
  size: z.number().int().positive(),
});

router.post('/uploads', rateLimit({ key: 'upload', limit: 30, windowMs: 60 * 60 * 1000 }), async (req, res) => {
  const body = uploadInit.parse(req.body);
  const rules = ALLOWED_TYPES[body.kind];
  const ext = body.filename.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] || '';
  if (!rules.ext.includes(ext) || !rules.mime.includes(body.mimeType)) {
    return res.status(400).json({ error: `File type not allowed. Use ${rules.ext.join(', ')}` });
  }
  if (body.size > config.maxUploadBytes[body.kind]) {
    return res.status(400).json({ error: `File too large (max ${config.maxUploadBytes[body.kind] / 1024 / 1024} MB)` });
  }

  // Housekeeping: drop abandoned uploads that never got attached to an entry.
  await query(`DELETE FROM files WHERE submission_id IS NULL AND created_at < now() - interval '1 day'`);

  const totalChunks = Math.ceil(body.size / config.chunkBytes);
  const uploadToken = crypto.randomBytes(24).toString('base64url');
  const { rows } = await query(
    `INSERT INTO files (kind, filename, mime_type, size_bytes, total_chunks, upload_token)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [body.kind, body.filename, body.mimeType || 'application/octet-stream', body.size, totalChunks, uploadToken]
  );
  res.status(201).json({ fileId: rows[0].id, uploadToken, chunkSize: config.chunkBytes, totalChunks });
});

function safeEqual(a, b) {
  const x = Buffer.from(String(a ?? ''));
  const y = Buffer.from(String(b ?? ''));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

async function loadPendingFile(id, token) {
  if (!z.uuid().safeParse(id).success) return null;
  const { rows } = await query(`SELECT * FROM files WHERE id = $1`, [id]);
  const file = rows[0];
  if (!file || !safeEqual(file.upload_token, token)) return null;
  return file.submission_id ? null : file; // can't modify a file already attached to an entry
}

const chunkBody = z.object({ token: z.string(), data: z.string().min(1) });

router.put('/uploads/:id/chunks/:idx', async (req, res) => {
  const { token, data } = chunkBody.parse(req.body);
  const idx = Number(req.params.idx);
  const file = await loadPendingFile(req.params.id, token);
  if (!file) return res.status(404).json({ error: 'Upload not found' });
  if (!Number.isInteger(idx) || idx < 0 || idx >= file.total_chunks) return res.status(400).json({ error: 'Bad chunk index' });
  const buf = Buffer.from(data, 'base64');
  if (buf.length > config.chunkBytes) return res.status(400).json({ error: 'Chunk too large' });
  await query(
    `INSERT INTO file_chunks (file_id, idx, data) VALUES ($1, $2, $3)
     ON CONFLICT (file_id, idx) DO UPDATE SET data = EXCLUDED.data`,
    [file.id, idx, buf]
  );
  res.json({ ok: true });
});

router.post('/uploads/:id/complete', async (req, res) => {
  const file = await loadPendingFile(req.params.id, req.body?.token);
  if (!file) return res.status(404).json({ error: 'Upload not found' });
  const { rows } = await query(
    `SELECT count(*)::int AS n, coalesce(sum(length(data)), 0)::bigint AS bytes FROM file_chunks WHERE file_id = $1`,
    [file.id]
  );
  if (rows[0].n !== file.total_chunks || Number(rows[0].bytes) !== Number(file.size_bytes)) {
    return res.status(400).json({ error: 'Upload incomplete, please try again' });
  }
  await query(`UPDATE files SET completed = true WHERE id = $1`, [file.id]);
  res.json({ ok: true });
});

/* ───────────── Submissions ───────────── */

const optionalText = (max) => z.string().trim().max(max).optional().default('');

const submissionSchema = z
  .object({
    authorName: z.string().trim().min(2).max(150),
    penName: optionalText(150),
    subtitle: optionalText(300),
    submitterRelationship: z.enum(['author', 'agent', 'publisher', 'publicist', 'family', 'other']).default('author'),
    submitterName: optionalText(150),
    email: z.email().max(200),
    phone: optionalText(50),
    bookTitle: z.string().trim().min(1).max(300),
    publisherType: z.string().trim().min(1).max(100),
    copyrightYear: z.coerce.number().int().min(2017).max(2027),
    isbn: optionalText(40),
    editionTarget: z.string().trim().min(1).max(100),
    categories: z.array(z.string().trim().min(1).max(200)).min(1).max(30),
    synopsis: z.string().trim().min(20).max(5000),
    authorBio: z.string().trim().min(10).max(3000),
    purchaseLinks: optionalText(1000),
    websiteAndSocials: optionalText(1000),
    isAudiobook: z.boolean().default(false),
    audiobookGiftCode: optionalText(200),
    humanAuthored: z.literal(true, { error: 'You must confirm the human creativity declaration' }),
    consentPublicPage: z.boolean().default(false),
    residence: z.enum(['NG', 'INTL']).default('INTL'), // NG = based in Nigeria → naira via Paystack
    socials: z.partialRecord(z.enum(Object.keys(SOCIAL_PLATFORMS)), z.string().max(300)).optional().default({}),
    files: z
      .array(z.object({ fileId: z.uuid(), token: z.string().min(10) }))
      .max(3)
      .default([]),
  })
  .refine((d) => d.submitterRelationship === 'author' || d.submitterName, {
    message: 'Please tell us your name, since you are submitting on the author’s behalf',
    path: ['submitterName'],
  })
  .refine((d) => !d.isAudiobook || d.audiobookGiftCode, {
    message: 'Audiobook entries need a platform gift code',
    path: ['audiobookGiftCode'],
  });

router.post('/submissions', rateLimit({ key: 'submit', limit: 10, windowMs: 60 * 60 * 1000 }), async (req, res) => {
  const d = submissionSchema.parse(req.body);
  const categories = [...new Set(d.categories)];
  const checkout = checkoutFor(d.residence, await getPricing());
  const totalCents = categories.length * checkout.feePerEntry; // cents for USD, kobo for NGN
  const ipCountry = String(req.headers['x-vercel-ip-country'] || '').slice(0, 2).toUpperCase() || null;

  const { submission, files } = await withTransaction(async (db) => {
    const year = new Date().getFullYear();
    const { rows: seq } = await db.query(`SELECT nextval('submission_ref_seq') AS n`);
    const reference = `NBA-${year}-${String(seq[0].n).padStart(5, '0')}`;
    const txRef = `${reference}-${crypto.randomBytes(4).toString('hex')}`;

    const { rows } = await db.query(
      `INSERT INTO submissions (reference, author_name, email, phone, book_title, publisher_type, copyright_year, isbn,
         edition_target, categories, synopsis, author_bio, purchase_links, website_and_socials, is_audiobook,
         audiobook_gift_code, human_authored, fee_per_entry_cents, total_cents, currency, payment_tx_ref,
         consent_public_page, social_links, pen_name, subtitle, submitter_relationship, submitter_name,
         residence, ip_country, payment_provider, checkout_pending)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31)
       RETURNING *`,
      [
        reference, d.authorName, d.email, d.phone || null, d.bookTitle, d.publisherType, d.copyrightYear, d.isbn || null,
        d.editionTarget, categories, d.synopsis, d.authorBio, d.purchaseLinks || null, d.websiteAndSocials || null,
        d.isAudiobook, d.isAudiobook ? d.audiobookGiftCode : null, true, checkout.feePerEntry, totalCents,
        checkout.currency, txRef, d.consentPublicPage, JSON.stringify(normaliseSocials(d.socials)),
        d.penName || null, d.subtitle || null, d.submitterRelationship,
        d.submitterRelationship === 'author' ? null : d.submitterName || null,
        d.residence, ipCountry, checkout.provider, Boolean(checkout.provider),
      ]
    );
    const submission = rows[0];

    // Attach the files this browser uploaded (token proves ownership).
    const attached = [];
    for (const f of d.files) {
      const { rows: fr } = await db.query(
        `UPDATE files SET submission_id = $1
          WHERE id = $2 AND upload_token = $3 AND completed AND submission_id IS NULL
          RETURNING id, kind, filename, size_bytes`,
        [submission.id, f.fileId, f.token]
      );
      if (fr[0]) attached.push(fr[0]);
    }
    if (!d.isAudiobook && !attached.some((f) => f.kind === 'manuscript')) {
      const err = new Error('Please upload your PDF or ePub book file');
      err.status = 400;
      throw err;
    }

    await db.query(
      `INSERT INTO submission_events (submission_id, type, message) VALUES ($1, 'created', $2)`,
      [submission.id, `Entry ${submission.checkout_pending ? 'started' : 'submitted'} online with ${categories.length} categor${categories.length === 1 ? 'y' : 'ies'} and ${attached.length} file(s)${submission.checkout_pending ? '; waiting for payment' : ''}`]
    );
    return { submission, files: attached };
  });

  // Online payers: the entry only counts once paid, so the confirmation emails
  // are sent from markPaid. If the checkout link can't be created, fall back to
  // a normal unpaid entry that the team follows up by email.
  let paymentUrl = null;
  if (submission.checkout_pending) {
    paymentUrl = await startCheckout(submission).catch((err) => {
      console.error(`${submission.payment_provider} checkout failed:`, err.message);
      return null;
    });
    if (!paymentUrl) {
      await query(`UPDATE submissions SET checkout_pending = false WHERE id = $1`, [submission.id]);
      submission.checkout_pending = false;
    }
  }
  if (!submission.checkout_pending) await sendEntryEmails(submission, files);

  res.status(201).json({
    reference: submission.reference,
    totalCents: submission.total_cents,
    currency: submission.currency,
    categories: submission.categories,
    paymentUrl,
  });
});

/* ───────────── Payments ───────────── */

/* Entry received emails (author + team). Awaited so they finish before the
   serverless function is frozen; failures are logged, not thrown. */
async function sendEntryEmails(submission, files, adminPrefix = '') {
  const author = tpl.authorConfirmation(submission);
  const admin = tpl.adminNewSubmission(submission, files);
  await Promise.all([
    sendEmail({ to: submission.email, ...author, template: 'author_confirmation', submissionId: submission.id }),
    config.adminNotifyEmails.length
      ? sendEmail({ to: config.adminNotifyEmails, ...admin, subject: adminPrefix + admin.subject, replyTo: submission.email, template: 'admin_new_submission', submissionId: submission.id })
      : null,
  ]);
}

/* Creates a hosted checkout for the entry's current payment_tx_ref. */
function startCheckout(submission) {
  const back = `${config.appUrl}/enter/complete`;
  return submission.payment_provider === 'paystack'
    ? createPaystackCheckout({ submission, callbackUrl: `${back}?provider=paystack` })
    : createCheckout({ submission, redirectUrl: back });
}

/* Each checkout attempt has its own tx ref ("NBA-2026-00012-1a2b3c4d"), so a payment
   made on an older attempt still finds its entry through the reference prefix. */
async function findByTxRef(txRef) {
  const ref = String(txRef || '');
  const m = ref.match(/^(NBA-\d{4}-\d{5,})-[a-f0-9]{8}$/);
  const { rows } = await query(
    `SELECT * FROM submissions WHERE payment_tx_ref = $1 OR reference = $2 ORDER BY (payment_tx_ref = $1) DESC LIMIT 1`,
    [ref, m ? m[1] : null]
  );
  return rows[0] || null;
}

const paymentState = (s) => ({ paid: s.payment_status === 'paid', pending: s.checkout_pending, reference: s.reference });

/* payment: { id, provider } from the verified transaction. */
async function markPaid(submission, payment, source) {
  const { rows } = await query(
    `UPDATE submissions SET payment_status = 'paid', checkout_pending = false, payment_provider_id = $2, paid_at = now(), updated_at = now()
      WHERE id = $1 AND payment_status <> 'paid' RETURNING *`,
    [submission.id, String(payment.id)]
  );
  if (!rows[0]) return; // already marked paid (redirect + webhook both fire)
  await query(`INSERT INTO submission_events (submission_id, type, message) VALUES ($1, 'payment', $2)`, [
    submission.id,
    `Payment of ${tpl.money(rows[0].total_cents, rows[0].currency)} confirmed via ${payment.provider} (${source}, transaction ${payment.id})`,
  ]);
  if (submission.checkout_pending) {
    // First time this entry counts: send the full "entry received" emails (they show it as paid).
    const { rows: files } = await query(`SELECT id, kind, filename, size_bytes FROM files WHERE submission_id = $1`, [submission.id]);
    await sendEntryEmails(rows[0], files, '[Paid] ');
    return;
  }
  const mail = tpl.paymentReceived(rows[0]);
  await Promise.all([
    sendEmail({ to: rows[0].email, ...mail, template: 'payment_received', submissionId: submission.id }),
    config.adminNotifyEmails.length
      ? sendEmail({ to: config.adminNotifyEmails, ...mail, subject: `[Paid] ${mail.subject}`, template: 'admin_payment_received', submissionId: submission.id })
      : null,
  ]);
}

router.post('/payments/verify', async (req, res) => {
  const { txRef, transactionId } = z.object({ txRef: z.string().max(100), transactionId: z.string().max(50) }).parse(req.body);
  const submission = await findByTxRef(txRef);
  if (!submission) return res.status(404).json({ error: 'Entry not found' });
  if (submission.payment_status === 'paid') return res.json(paymentState(submission));
  if (!paymentsEnabled()) return res.status(400).json({ error: 'Online payments are not enabled' });
  const tx = await verifyTransaction(transactionId, submission).catch(() => null);
  if (!tx) return res.json(paymentState(submission));
  await markPaid(submission, { id: tx.id, provider: 'Flutterwave' }, 'redirect');
  res.json({ paid: true, reference: submission.reference });
});

router.post('/payments/webhook', async (req, res) => {
  if (!validFlutterwaveHash(req.headers['verif-hash'])) return res.status(401).end();
  const data = req.body?.data;
  if (data?.tx_ref && data?.id) {
    const s = await findByTxRef(data.tx_ref);
    if (s && s.payment_status !== 'paid') {
      const tx = await verifyTransaction(data.id, s).catch(() => null);
      if (tx) await markPaid(s, { id: tx.id, provider: 'Flutterwave' }, 'webhook');
    }
  }
  res.status(200).end();
});

/* Paystack (naira) — the author returns to /enter/complete?provider=paystack&reference=… */
router.post('/payments/paystack/verify', async (req, res) => {
  const { reference } = z.object({ reference: z.string().min(5).max(100) }).parse(req.body);
  const submission = await findByTxRef(reference);
  if (!submission) return res.status(404).json({ error: 'Entry not found' });
  if (submission.payment_status === 'paid') return res.json(paymentState(submission));
  if (!paystackEnabled()) return res.status(400).json({ error: 'Naira payments are not enabled' });
  const tx = await verifyPaystack(reference, submission).catch(() => null);
  if (!tx) return res.json(paymentState(submission));
  await markPaid(submission, { id: tx.id, provider: 'Paystack' }, 'redirect');
  res.json({ paid: true, reference: submission.reference });
});

/* Paystack webhook: set https://<your-domain>/api/payments/paystack/webhook in the Paystack dashboard. */
router.post('/payments/paystack/webhook', async (req, res) => {
  const raw = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));
  if (!validPaystackSignature(raw, req.headers['x-paystack-signature'])) return res.status(401).end();
  const event = req.body || {};
  if (event.event === 'charge.success' && event.data?.reference) {
    const ref = String(event.data.reference);
    const s = await findByTxRef(ref);
    if (s && s.payment_status !== 'paid') {
      // Re-check with Paystack's API rather than trusting the webhook body.
      const tx = await verifyPaystack(ref, s).catch(() => null);
      if (tx) await markPaid(s, { id: tx.id, provider: 'Paystack' }, 'webhook');
    }
  }
  res.status(200).end();
});

/* Payment status for the return page (e.g. after the author cancelled checkout). */
router.get('/payments/status', async (req, res) => {
  const s = await findByTxRef(String(req.query.ref || '').slice(0, 100));
  if (!s) return res.status(404).json({ error: 'Entry not found' });
  res.json(paymentState(s));
});

/* "Pay now" on the return page: a fresh checkout for an unfinished entry,
   so the author doesn't have to fill in the form again. */
router.post('/payments/retry', rateLimit({ key: 'pay-retry', limit: 20, windowMs: 60 * 60 * 1000 }), async (req, res) => {
  const { ref } = z.object({ ref: z.string().min(5).max(100) }).parse(req.body);
  const s = await findByTxRef(ref);
  if (!s) return res.status(404).json({ error: 'Entry not found' });
  if (s.payment_status === 'paid') return res.json(paymentState(s));
  if (!s.checkout_pending || !s.payment_provider) {
    return res.status(409).json({ error: 'This entry can’t be paid online any more. Please contact us and we’ll help.' });
  }
  // Providers refuse to reuse a reference that was already started, so each attempt gets a new one.
  const txRef = `${s.reference}-${crypto.randomBytes(4).toString('hex')}`;
  const { rows } = await query(`UPDATE submissions SET payment_tx_ref = $2, updated_at = now() WHERE id = $1 RETURNING *`, [s.id, txRef]);
  const paymentUrl = await startCheckout(rows[0]).catch((err) => {
    console.error(`${s.payment_provider} retry checkout failed:`, err.message);
    return null;
  });
  if (!paymentUrl) return res.status(502).json({ error: 'The payment page isn’t available right now. Please try again in a few minutes.' });
  res.json({ paid: false, paymentUrl });
});

/* Prices for the entry form, plus the visitor's country so we can preselect "based in Nigeria". */
router.get('/pricing', async (req, res) => {
  const pricing = await getPricing();
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    usd: { perEntry: pricing.usdCents, currency: 'USD', online: paymentsEnabled() },
    ngn: nairaAvailable(pricing) ? { perEntry: pricing.ngnKobo, currency: 'NGN', online: true } : null,
    country: String(req.headers['x-vercel-ip-country'] || '').slice(0, 2).toUpperCase() || null,
  });
});

/* ───────────── Contact & newsletter ───────────── */

const contactSchema = z.object({
  name: z.string().trim().min(1).max(150),
  email: z.email().max(200),
  subject: z.string().trim().min(1).max(300),
  message: z.string().trim().min(1).max(5000),
  website: z.string().optional(), // honeypot: real people leave this hidden field empty
});

router.post('/contact', rateLimit({ key: 'contact', limit: 5, windowMs: 60 * 60 * 1000 }), async (req, res) => {
  const m = contactSchema.parse(req.body);
  if (m.website) return res.json({ ok: true }); // bot
  await query(`INSERT INTO contact_messages (name, email, subject, message) VALUES ($1, $2, $3, $4)`, [
    m.name, m.email, m.subject, m.message,
  ]);
  const toAdmin = tpl.adminContactMessage(m);
  const toUser = tpl.contactAutoReply(m);
  await Promise.all([
    config.adminNotifyEmails.length
      ? sendEmail({ to: config.adminNotifyEmails, ...toAdmin, replyTo: m.email, template: 'admin_contact' })
      : null,
    sendEmail({ to: m.email, ...toUser, template: 'contact_auto_reply' }),
  ]);
  res.json({ ok: true });
});

const newsletterSchema = z.object({
  email: z.email().max(200),
  name: z.string().trim().max(100).optional(),
  source: z.string().trim().max(30).regex(/^[a-z0-9_-]*$/).optional(), // e.g. home, footer, medalists
  website: z.string().optional(), // honeypot
});

router.post('/newsletter', rateLimit({ key: 'newsletter', limit: 5, windowMs: 60 * 60 * 1000 }), async (req, res) => {
  const d = newsletterSchema.parse(req.body);
  if (d.website) return res.json({ ok: true }); // bot
  // Insert, or re-activate someone who unsubscribed earlier. "fresh" tells us whether
  // to send the welcome email (new subscriber, or coming back after unsubscribing).
  const { rows } = await query(
    `WITH prev AS (SELECT unsubscribed_at FROM newsletter_subscribers WHERE email = lower($1))
     INSERT INTO newsletter_subscribers (email, name, source) VALUES (lower($1), $2, $3)
     ON CONFLICT (email) DO UPDATE
       SET unsubscribed_at = NULL,
           name = coalesce(EXCLUDED.name, newsletter_subscribers.name)
     RETURNING unsubscribe_token, name,
       (NOT EXISTS (SELECT 1 FROM prev) OR (SELECT unsubscribed_at FROM prev) IS NOT NULL) AS fresh`,
    [d.email, d.name || null, d.source || null]
  );
  const sub = rows[0];
  if (sub.fresh) {
    const unsubscribeUrl = `${config.appUrl}/unsubscribe?token=${sub.unsubscribe_token}`;
    const mail = tpl.newsletterWelcome({ name: sub.name, unsubscribeUrl });
    await sendEmail({
      to: d.email,
      ...mail,
      template: 'newsletter_welcome',
      // Lets Gmail/Outlook show their own "Unsubscribe" button (RFC 8058 one-click).
      headers: {
        'List-Unsubscribe': `<${config.appUrl}/api/newsletter/unsubscribe?token=${sub.unsubscribe_token}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    });
  }
  res.json({ ok: true, alreadySubscribed: !sub.fresh });
});

/* Unsubscribe page asks who this token belongs to (email partly hidden). */
router.get('/newsletter/status', async (req, res) => {
  const token = z.string().regex(/^[a-f0-9]{48}$/).parse(req.query.token);
  const { rows } = await query(`SELECT email, unsubscribed_at FROM newsletter_subscribers WHERE unsubscribe_token = $1`, [token]);
  if (!rows[0]) return res.status(404).json({ error: 'This unsubscribe link is not valid.' });
  const [user, domain] = rows[0].email.split('@');
  res.json({ email: `${user.slice(0, 2)}${'•'.repeat(Math.max(1, user.length - 2))}@${domain}`, subscribed: !rows[0].unsubscribed_at });
});

/* Unsubscribe: from our page (token in body) or a mail app's one-click button (token in URL). */
router.post('/newsletter/unsubscribe', async (req, res) => {
  const token = z.string().regex(/^[a-f0-9]{48}$/).parse(req.query.token || req.body?.token);
  const { rowCount } = await query(
    `UPDATE newsletter_subscribers SET unsubscribed_at = coalesce(unsubscribed_at, now()) WHERE unsubscribe_token = $1`,
    [token]
  );
  if (!rowCount) return res.status(404).json({ error: 'This unsubscribe link is not valid.' });
  res.json({ ok: true });
});


/* ───────────── Public book & author pages ───────────── */

// Covers + author photos for each published entry, keyed by submission id.
async function filesFor(ids) {
  if (!ids.length) return {};
  const { rows } = await query(
    `SELECT DISTINCT ON (submission_id, kind) id, submission_id, kind FROM files
      WHERE submission_id = ANY($1) AND kind IN ('cover', 'author_photo') AND completed
      ORDER BY submission_id, kind, created_at DESC`,
    [ids]
  );
  const map = {};
  for (const r of rows) (map[r.submission_id] ||= {})[r.kind] = r.id;
  return map;
}

const publicCache = (res, seconds = 300) =>
  res.setHeader('Cache-Control', `public, max-age=60, s-maxage=${seconds}, stale-while-revalidate=86400`);

router.get('/books', async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 60, 200);
  const params = [];
  const where = ['is_published'];
  if (MEDALS.includes(req.query.medal)) {
    params.push(req.query.medal);
    where.push(`status = $${params.length}`);
  }
  if (req.query.q) {
    params.push(`%${String(req.query.q).slice(0, 100)}%`);
    where.push(`(book_title ILIKE $${params.length} OR coalesce(pen_name, author_name) ILIKE $${params.length})`);
  }
  const { rows } = await query(
    `SELECT * FROM submissions WHERE ${where.join(' AND ')}
      ORDER BY CASE status WHEN 'gold' THEN 0 WHEN 'silver' THEN 1 WHEN 'bronze' THEN 2 ELSE 3 END, published_at DESC
      LIMIT ${limit}`,
    params
  );
  const files = await filesFor(rows.map((r) => r.id));
  publicCache(res);
  res.json({
    items: rows.map((r) => {
      const b = toPublicBook(r, files[r.id]);
      return { slug: b.slug, title: b.title, authorName: b.authorName, authorSlug: b.authorSlug, medal: b.medal,
        categories: b.categories, coverUrl: b.coverUrl, synopsis: b.synopsis.slice(0, 220), publishedAt: b.publishedAt };
    }),
  });
});

async function loadBook(slug) {
  const { rows } = await query(`SELECT * FROM submissions WHERE book_slug = $1 AND is_published`, [String(slug).slice(0, 120)]);
  if (!rows[0]) return null;
  const files = await filesFor([rows[0].id]);
  return toPublicBook(rows[0], files[rows[0].id]);
}

async function loadAuthor(slug) {
  const { rows } = await query(
    `SELECT * FROM submissions WHERE author_slug = $1 AND is_published ORDER BY published_at DESC`,
    [String(slug).slice(0, 120)]
  );
  if (!rows.length) return null;
  const files = await filesFor(rows.map((r) => r.id));
  const books = rows.map((r) => toPublicBook(r, files[r.id]));
  const latest = rows[0];
  const photoId = rows.map((r) => files[r.id]?.author_photo).find(Boolean);
  return {
    slug: latest.author_slug,
    name: publicName(latest),
    bio: latest.author_bio,
    photoUrl: fileUrl(photoId),
    // Structured per-platform links from the form; older entries fall back to the free-text field.
    links: Object.keys(latest.social_links || {}).length
      ? socialList(latest.social_links)
      : extractLinks(latest.website_and_socials),
    handles: Object.keys(latest.social_links || {}).length ? [] : extractHandles(latest.website_and_socials),
    medals: books.filter((b) => b.medal).length,
    books: books.map(({ slug, title, medal, coverUrl, categories, copyrightYear }) => ({ slug, title, medal, coverUrl, categories, copyrightYear })),
  };
}

router.get('/books/:slug', async (req, res) => {
  const book = await loadBook(req.params.slug);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  const { rows } = await query(
    `SELECT count(*)::int AS n FROM submissions WHERE author_slug = $1 AND is_published AND book_slug <> $2`,
    [book.authorSlug, book.slug]
  );
  publicCache(res);
  res.json({ book, moreByAuthor: rows[0].n });
});

router.get('/authors/:slug', async (req, res) => {
  const author = await loadAuthor(req.params.slug);
  if (!author) return res.status(404).json({ error: 'Author not found' });
  publicCache(res);
  res.json({ author });
});

/* Judges shown on the website (hidden ones are left out). */
router.get('/judges', async (_req, res) => {
  const { rows } = await query(`SELECT ${JUDGE_COLUMNS} FROM judges WHERE is_published ORDER BY sort_order, created_at`);
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60, stale-while-revalidate=600');
  res.json({ items: rows.map(toPublicJudge) });
});

/* One judge's profile (by slug, or id for older links), plus the rest of the panel. */
router.get('/judges/:slug', async (req, res) => {
  const key = String(req.params.slug).slice(0, 120);
  const byId = z.uuid().safeParse(key).success;
  const { rows } = await query(
    `SELECT ${JUDGE_COLUMNS} FROM judges WHERE is_published AND ${byId ? 'id = $1' : 'slug = $1'}`,
    [key]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Judge not found' });
  const { rows: others } = await query(
    `SELECT ${JUDGE_COLUMNS} FROM judges WHERE is_published AND id <> $1 ORDER BY sort_order, created_at LIMIT 8`,
    [rows[0].id]
  );
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60, stale-while-revalidate=600');
  res.json({ judge: toPublicJudge(rows[0]), others: others.map(toPublicJudge) });
});

router.get('/judges/:id/photo', async (req, res) => {
  if (!z.uuid().safeParse(req.params.id).success) return res.status(404).end();
  const { rows } = await query(`SELECT photo, photo_mime FROM judges WHERE id = $1 AND is_published AND photo IS NOT NULL`, [req.params.id]);
  if (!rows[0]) return res.status(404).end();
  // The URL carries ?v=<last change>, so it can be cached for a long time.
  sendPhoto(res, rows[0], 'public, max-age=31536000, immutable');
});

/* Covers and author photos of published entries only. Book files are never public. */
router.get('/public/files/:id', async (req, res) => {
  if (!z.uuid().safeParse(req.params.id).success) return res.status(404).end();
  const { rows } = await query(
    `SELECT f.* FROM files f JOIN submissions s ON s.id = f.submission_id
      WHERE f.id = $1 AND s.is_published AND f.kind IN ('cover', 'author_photo') AND f.completed`,
    [req.params.id]
  );
  const file = rows[0];
  if (!file || !/^image\//.test(file.mime_type)) return res.status(404).end();
  res.setHeader('Content-Type', file.mime_type);
  res.setHeader('Content-Length', file.size_bytes);
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, immutable');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  for (let i = 0; i < file.total_chunks; i++) {
    const { rows: c } = await query(`SELECT data FROM file_chunks WHERE file_id = $1 AND idx = $2`, [file.id, i]);
    if (!c[0]) break;
    res.write(c[0].data);
  }
  res.end();
});

/* Sitemap of published book and author pages (static pages live in /sitemap.xml). */
router.get('/sitemap-books.xml', async (_req, res) => {
  const { rows } = await query(
    `SELECT book_slug, author_slug, coalesce(updated_at, published_at) AS mod FROM submissions WHERE is_published ORDER BY published_at DESC`
  );
  const authors = new Map();
  const urls = rows.map((r) => {
    if (!authors.has(r.author_slug) || authors.get(r.author_slug) < r.mod) authors.set(r.author_slug, r.mod);
    return `  <url><loc>${config.appUrl}/books/${r.book_slug}</loc><lastmod>${new Date(r.mod).toISOString().slice(0, 10)}</lastmod></url>`;
  });
  for (const [slug, mod] of authors) urls.push(`  <url><loc>${config.appUrl}/authors/${slug}</loc><lastmod>${new Date(mod).toISOString().slice(0, 10)}</lastmod></url>`);
  const { rows: judges } = await query(`SELECT slug, updated_at FROM judges WHERE is_published AND slug IS NOT NULL`);
  for (const j of judges) urls.push(`  <url><loc>${config.appUrl}/judges/${j.slug}</loc><lastmod>${new Date(j.updated_at).toISOString().slice(0, 10)}</lastmod></url>`);
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  publicCache(res, 3600);
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
});

/*
 * Share previews: on Vercel, /books/:slug and /authors/:slug are routed here first.
 * We return the normal app page with this book's title, description and cover in
 * the <head>, so WhatsApp/Facebook/X/Google show a proper preview. The React app
 * then loads as usual.
 */
const escAttr = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The page shell (dist/spa.html) is read from disk when it was bundled with the
// function, otherwise fetched from the site once and kept for 10 minutes.
let shellCache = { html: '', at: 0 };
async function loadShell(req) {
  if (shellCache.html && Date.now() - shellCache.at < 10 * 60 * 1000) return shellCache.html;
  let html = await readFile(path.join(process.cwd(), 'dist', 'spa.html'), 'utf8').catch(() => '');
  if (!html) {
    const local = /^http:\/\/(localhost|127\.0\.0\.1)/.test(config.appUrl);
    const origin = local ? `${req.protocol}://${req.headers.host}` : config.appUrl;
    const r = await fetch(`${origin}/spa.html`, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(`Could not load page shell (${r.status})`);
    html = await r.text();
  }
  shellCache = { html, at: Date.now() };
  return html;
}

async function shellWithHead(req, head) {
  const shell = await loadShell(req);
  return shell.replace(/<title>[\s\S]*?<meta name="robots" content="noindex" \/>/, head);
}

function headFor({ title, description, path, image, jsonLd, type = 'website' }) {
  const url = `${config.appUrl}${path}`;
  const img = image ? `${config.appUrl}${image}` : `${config.appUrl}/og-image.jpg`;
  return [
    `<title>${escAttr(title)}</title>`,
    `<meta name="description" content="${escAttr(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="Nexus Book Awards" />`,
    `<meta property="og:title" content="${escAttr(title)}" />`,
    `<meta property="og:description" content="${escAttr(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escAttr(title)}" />`,
    `<meta name="twitter:description" content="${escAttr(description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

const clip = (s, n = 155) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const MEDAL_LABEL = { gold: 'Gold Medalist', silver: 'Silver Medalist', bronze: 'Bronze Medalist' };

router.get('/og/books/:slug', async (req, res) => {
  const book = await loadBook(req.params.slug);
  if (!book) {
    res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(await shellWithHead(req, '<title>Book not found | Nexus Book Awards</title>\n    <meta name="robots" content="noindex" />'));
  }
  const medal = book.medal ? `${MEDAL_LABEL[book.medal]}, ` : '';
  const html = await shellWithHead(req, headFor({
    title: `${book.title} by ${book.authorName} | Nexus Book Awards`,
    description: clip(`${medal}Nexus Book Awards. ${book.synopsis}`),
    path: `/books/${book.slug}`,
    image: book.coverUrl,
    type: 'book',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Book',
      name: book.title,
      author: { '@type': 'Person', name: book.authorName, url: `${config.appUrl}/authors/${book.authorSlug}` },
      description: book.synopsis,
      image: book.coverUrl ? `${config.appUrl}${book.coverUrl}` : undefined,
      copyrightYear: book.copyrightYear,
      award: book.medal ? `Nexus Book Awards ${MEDAL_LABEL[book.medal]}: ${book.categories.join(', ')}` : undefined,
      url: `${config.appUrl}/books/${book.slug}`,
    },
  }));
  publicCache(res);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

router.get('/og/authors/:slug', async (req, res) => {
  const author = await loadAuthor(req.params.slug);
  if (!author) {
    res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(await shellWithHead(req, '<title>Author not found | Nexus Book Awards</title>\n    <meta name="robots" content="noindex" />'));
  }
  const html = await shellWithHead(req, headFor({
    title: `${author.name}, Author | Nexus Book Awards`,
    description: clip(author.bio),
    path: `/authors/${author.slug}`,
    image: author.photoUrl || author.books.find((b) => b.coverUrl)?.coverUrl,
    type: 'profile',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: author.name,
      description: author.bio,
      image: author.photoUrl ? `${config.appUrl}${author.photoUrl}` : undefined,
      sameAs: author.links.map((l) => l.url),
      url: `${config.appUrl}/authors/${author.slug}`,
    },
  }));
  publicCache(res);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

router.get('/health', async (_req, res) => {
  await query('SELECT 1');
  res.json({ ok: true, payments: paymentsEnabled(), paystack: paystackEnabled(), email: Boolean(process.env.RESEND_API_KEY || process.env.SMTP_HOST) });
});

export default router;
