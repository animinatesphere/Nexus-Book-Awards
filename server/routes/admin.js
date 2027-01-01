import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query } from '../db.js';
import { sendEmail } from '../email.js';
import * as tpl from '../emailTemplates.js';
import { createSessionCookie, clearSessionCookie, requireAdmin, rateLimit } from '../auth.js';
import { slugify } from '../publicProfile.js';
import { normaliseSocials, SOCIAL_PLATFORMS } from '../socials.js';
import { getPricing, savePricing } from '../pricing.js';
import { paystackEnabled } from '../paystack.js';
import { paymentsEnabled as flutterwaveEnabled } from '../payments.js';
import { judgeSchema, decodePhoto, JUDGE_COLUMNS, toAdminJudge, sendPhoto, uniqueJudgeSlug } from '../judges.js';
import { config } from '../config.js';

const router = Router();

export const STATUSES = ['received', 'screening', 'judging', 'gold', 'silver', 'bronze', 'not_awarded', 'declined'];
export const PAYMENT_STATUSES = ['unpaid', 'paid', 'refunded', 'failed'];

/* ───────────── Session ───────────── */

router.post('/login', rateLimit({ key: 'login', limit: 10, windowMs: 15 * 60 * 1000 }), async (req, res) => {
  const { email, password } = z.object({ email: z.string().trim().max(200), password: z.string().max(200) }).parse(req.body);
  const { rows } = await query(`SELECT * FROM admins WHERE lower(email) = lower($1)`, [email]);
  const admin = rows[0];
  // Compare against a dummy hash when the email is unknown so timing doesn't reveal which emails exist.
  const ok = await bcrypt.compare(password, admin?.password_hash || '$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv');
  if (!admin || !ok) return res.status(401).json({ error: 'Incorrect email or password' });
  await query(`UPDATE admins SET last_login_at = now() WHERE id = $1`, [admin.id]);
  res.setHeader('Set-Cookie', await createSessionCookie(admin));
  res.json({ id: admin.id, email: admin.email, name: admin.name });
});

router.post('/logout', (_req, res) => {
  res.setHeader('Set-Cookie', clearSessionCookie());
  res.json({ ok: true });
});

// Everything below requires a signed-in admin.
router.use(requireAdmin);

router.get('/me', (req, res) => res.json(req.admin));

/* ───────────── Dashboard ───────────── */

router.get('/stats', async (_req, res) => {
  const [totals, byStatus, byCycle, recent, daily, topCats, unread] = await Promise.all([
    query(`SELECT count(*)::int AS submissions,
                  coalesce(sum(cardinality(categories)), 0)::int AS entries,
                  coalesce(sum(total_cents) FILTER (WHERE payment_status = 'paid' AND currency = 'USD'), 0)::bigint AS paid_cents,
                  coalesce(sum(total_cents) FILTER (WHERE payment_status = 'unpaid' AND currency = 'USD'), 0)::bigint AS unpaid_cents,
                  coalesce(sum(total_cents) FILTER (WHERE payment_status = 'paid' AND currency = 'NGN'), 0)::bigint AS paid_ngn,
                  coalesce(sum(total_cents) FILTER (WHERE payment_status = 'unpaid' AND currency = 'NGN'), 0)::bigint AS unpaid_ngn,
                  count(*) FILTER (WHERE created_at > now() - interval '7 days')::int AS last_7_days,
                  (SELECT count(*) FROM submissions WHERE checkout_pending)::int AS unfinished
             FROM submissions WHERE NOT checkout_pending`),
    query(`SELECT status, count(*)::int AS n FROM submissions WHERE NOT checkout_pending GROUP BY status`),
    query(`SELECT edition_target AS cycle, count(*)::int AS n FROM submissions WHERE NOT checkout_pending GROUP BY 1 ORDER BY 2 DESC`),
    query(`SELECT id, reference, author_name, book_title, status, payment_status, total_cents, currency, created_at
             FROM submissions WHERE NOT checkout_pending ORDER BY created_at DESC LIMIT 6`),
    query(`SELECT to_char(d, 'YYYY-MM-DD') AS day, count(s.id)::int AS n
             FROM generate_series(current_date - 29, current_date, interval '1 day') d
             LEFT JOIN submissions s ON s.created_at::date = d::date AND NOT s.checkout_pending
            GROUP BY d ORDER BY d`),
    query(`SELECT c AS category, count(*)::int AS n FROM submissions, unnest(categories) c WHERE NOT checkout_pending
            GROUP BY c ORDER BY n DESC LIMIT 6`),
    query(`SELECT count(*)::int AS n FROM contact_messages WHERE NOT handled`),
  ]);
  res.json({
    totals: totals.rows[0],
    byStatus: Object.fromEntries(byStatus.rows.map((r) => [r.status, r.n])),
    byCycle: byCycle.rows,
    recent: recent.rows,
    daily: daily.rows,
    topCategories: topCats.rows,
    unreadMessages: unread.rows[0].n,
  });
});

/* ───────────── Submissions ───────────── */

function listFilters(q) {
  const where = [];
  const params = [];
  if (q.q) {
    params.push(`%${q.q}%`);
    where.push(`(reference ILIKE $${params.length} OR author_name ILIKE $${params.length} OR email ILIKE $${params.length} OR book_title ILIKE $${params.length})`);
  }
  if (q.status && STATUSES.includes(q.status)) {
    params.push(q.status);
    where.push(`status = $${params.length}`);
  }
  // Unfinished checkouts (author never paid online) aren't real entries:
  // only shown when asked for.
  if (q.payment === 'unfinished') where.push('checkout_pending');
  else where.push('NOT checkout_pending');
  if (q.payment && PAYMENT_STATUSES.includes(q.payment)) {
    params.push(q.payment);
    where.push(`payment_status = $${params.length}`);
  }
  if (q.cycle) {
    params.push(q.cycle);
    where.push(`edition_target = $${params.length}`);
  }
  return { sql: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
}

router.get('/submissions', async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = 25;
  const { sql, params } = listFilters(req.query);
  const [rows, count] = await Promise.all([
    query(
      `SELECT id, reference, author_name, email, book_title, categories, edition_target, status, payment_status,
              total_cents, currency, created_at, is_published
         FROM submissions ${sql} ORDER BY created_at DESC LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`,
      params
    ),
    query(`SELECT count(*)::int AS n FROM submissions ${sql}`, params),
  ]);
  res.json({ items: rows.rows, total: count.rows[0].n, page, pageSize });
});

const csvCell = (v) => {
  const s = Array.isArray(v) ? v.join('; ') : v instanceof Date ? v.toISOString() : String(v ?? '');
  // Prefix formula-like values so spreadsheets don't execute them.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

router.get('/submissions.csv', async (req, res) => {
  const { sql, params } = listFilters(req.query);
  const { rows } = await query(
    `SELECT reference, created_at, author_name, pen_name, submitter_relationship, submitter_name, email, phone,
            book_title, subtitle, publisher_type, copyright_year, isbn,
            edition_target, categories, status, payment_status, currency, total_cents, payment_provider,
            residence, ip_country, paid_at
       FROM submissions ${sql} ORDER BY created_at DESC`,
    params
  );
  const cols = Object.keys(rows[0] || { reference: '' });
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="nexus-submissions-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(csv);
});

const uuidParam = (id) => z.uuid().parse(id);

router.get('/submissions/:id', async (req, res) => {
  const id = uuidParam(req.params.id);
  const [sub, files, events, emails] = await Promise.all([
    query(`SELECT * FROM submissions WHERE id = $1`, [id]),
    query(`SELECT id, kind, filename, mime_type, size_bytes, created_at FROM files WHERE submission_id = $1 ORDER BY kind`, [id]),
    query(
      `SELECT e.id, e.type, e.message, e.created_at, a.name AS admin_name
         FROM submission_events e LEFT JOIN admins a ON a.id = e.admin_id
        WHERE e.submission_id = $1 ORDER BY e.created_at DESC`,
      [id]
    ),
    query(`SELECT id, to_email, subject, template, status, error, created_at FROM email_log WHERE submission_id = $1 ORDER BY created_at DESC`, [id]),
  ]);
  if (!sub.rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json({ submission: sub.rows[0], files: files.rows, events: events.rows, emails: emails.rows });
});

const updateSchema = z.object({
  status: z.enum(STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  adminNotes: z.string().max(10000).optional(),
  note: z.string().trim().max(2000).optional(), // adds a timeline entry
  notifyAuthor: z.boolean().optional(),
  message: z.string().trim().max(5000).optional(), // personal message included in the status email
  // Public page
  isPublished: z.boolean().optional(),
  notifyPublished: z.boolean().optional(),
  bookTitle: z.string().trim().min(1).max(300).optional(),
  authorName: z.string().trim().min(2).max(150).optional(),
  penName: z.string().trim().max(150).optional(),
  subtitle: z.string().trim().max(300).optional(),
  synopsis: z.string().trim().min(20).max(5000).optional(),
  authorBio: z.string().trim().min(10).max(3000).optional(),
  purchaseLinks: z.string().trim().max(1000).optional(),
  websiteAndSocials: z.string().trim().max(1000).optional(),
  socials: z.partialRecord(z.enum(Object.keys(SOCIAL_PLATFORMS)), z.string().max(300)).optional(),
});

/* Picks a unique slug, adding -2, -3… if taken. */
async function uniqueSlug(column, base, excludeId, sameAuthorEmail) {
  if (column === 'author_slug' && sameAuthorEmail) {
    // Same author (same email) keeps one author page across all their books.
    const { rows } = await query(
      `SELECT author_slug FROM submissions WHERE lower(email) = lower($1) AND author_slug IS NOT NULL AND id <> $2 LIMIT 1`,
      [sameAuthorEmail, excludeId]
    );
    if (rows[0]) return rows[0].author_slug;
  }
  for (let n = 1; n < 500; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const { rows } = await query(
      column === 'author_slug'
        ? `SELECT 1 FROM submissions WHERE author_slug = $1 AND id <> $2 AND lower(email) <> lower($3) LIMIT 1`
        : `SELECT 1 FROM submissions WHERE book_slug = $1 AND id <> $2 LIMIT 1`,
      column === 'author_slug' ? [slug, excludeId, sameAuthorEmail] : [slug, excludeId]
    );
    if (!rows[0]) return slug;
  }
  return `${base}-${Date.now()}`;
}

router.patch('/submissions/:id', async (req, res) => {
  const id = uuidParam(req.params.id);
  const body = updateSchema.parse(req.body);
  const { rows: before } = await query(`SELECT * FROM submissions WHERE id = $1`, [id]);
  const prev = before[0];
  if (!prev) return res.status(404).json({ error: 'Not found' });

  const sets = [];
  const params = [id];
  const set = (col, val) => {
    params.push(val);
    sets.push(`${col} = $${params.length}`);
  };
  if (body.status && body.status !== prev.status) set('status', body.status);
  if (body.paymentStatus && body.paymentStatus !== prev.payment_status) {
    set('payment_status', body.paymentStatus);
    if (body.paymentStatus === 'paid' && !prev.paid_at) sets.push('paid_at = now()');
    if (body.paymentStatus === 'paid') sets.push('checkout_pending = false'); // paid by other means → a real entry
  }
  if (body.adminNotes !== undefined) set('admin_notes', body.adminNotes);
  const editable = {
    bookTitle: 'book_title', authorName: 'author_name', penName: 'pen_name', subtitle: 'subtitle',
    synopsis: 'synopsis', authorBio: 'author_bio',
    purchaseLinks: 'purchase_links', websiteAndSocials: 'website_and_socials',
  };
  const edited = [];
  for (const [key, col] of Object.entries(editable)) {
    if (body[key] !== undefined && body[key] !== (prev[col] || '')) {
      set(col, body[key] || null);
      edited.push(key);
    }
  }
  if (body.socials !== undefined) {
    const next = normaliseSocials(body.socials);
    if (JSON.stringify(next) !== JSON.stringify(prev.social_links || {})) {
      set('social_links', JSON.stringify(next));
      edited.push('socials');
    }
  }
  if (body.isPublished !== undefined && body.isPublished !== prev.is_published) {
    if (body.isPublished && prev.status === 'declined') {
      return res.status(400).json({ error: 'Declined entries cannot be published' });
    }
    set('is_published', body.isPublished);
    if (body.isPublished) {
      if (!prev.published_at) sets.push('published_at = now()');
      // Slugs are set once, so shared links keep working even if the title is edited later.
      if (!prev.book_slug) set('book_slug', await uniqueSlug('book_slug', slugify(body.bookTitle || prev.book_title), id));
      if (!prev.author_slug) set('author_slug', await uniqueSlug('author_slug', slugify(body.penName || prev.pen_name || body.authorName || prev.author_name), id, prev.email));
    }
  }

  let updated = prev;
  if (sets.length) {
    const { rows } = await query(`UPDATE submissions SET ${sets.join(', ')}, updated_at = now() WHERE id = $1 RETURNING *`, params);
    updated = rows[0];
  }

  const log = (type, message) =>
    query(`INSERT INTO submission_events (submission_id, admin_id, type, message) VALUES ($1, $2, $3, $4)`, [id, req.admin.id, type, message]);
  if (updated.status !== prev.status) await log('status', `Status changed from ${prev.status} to ${updated.status}`);
  if (updated.payment_status !== prev.payment_status)
    await log('payment', `Payment marked ${updated.payment_status} (was ${prev.payment_status})`);
  if (body.note) await log('note', body.note);
  if (edited.length) await log('note', `Public details edited: ${edited.join(', ')}`);
  if (updated.is_published !== prev.is_published)
    await log('status', updated.is_published ? `Published on the website at /books/${updated.book_slug}` : 'Removed from the website');

  if (body.notifyPublished && updated.is_published && !prev.is_published) {
    const mail = tpl.bookPagePublished(updated);
    const result = await sendEmail({ to: updated.email, ...mail, template: 'book_page_published', submissionId: id });
    await log('email', `"Your book page is live" email ${result.status}`);
  }

  if (body.notifyAuthor && updated.status !== prev.status) {
    const mail = tpl.statusUpdate(updated, updated.status, body.message);
    const result = await sendEmail({ to: updated.email, ...mail, template: `status_${updated.status}`, submissionId: id });
    await log('email', `Status email "${mail.subject}" ${result.status}`);
  }

  res.json({ submission: updated });
});

/* ───────────── Settings: entry prices ───────────── */

router.get('/settings', async (_req, res) => {
  const pricing = await getPricing();
  res.json({
    pricing,
    payments: {
      paystack: paystackEnabled(),
      flutterwave: flutterwaveEnabled(),
      paystackWebhookUrl: `${config.appUrl}/api/payments/paystack/webhook`,
      flutterwaveWebhookUrl: `${config.appUrl}/api/payments/webhook`,
      flutterwaveWebhookHash: Boolean(process.env.FLW_WEBHOOK_HASH),
    },
  });
});

const pricingSchema = z.object({
  usdCents: z.number().int().min(100).max(10_000_000),
  ngnKobo: z.number().int().min(10_000).max(1_000_000_000).nullable(), // ₦100 – ₦10m; null turns naira off
});

router.put('/settings/pricing', async (req, res) => {
  const body = pricingSchema.parse(req.body);
  const pricing = await savePricing(body, req.admin.id);
  res.json({ pricing });
});

/* Resend the confirmation email (e.g. the author says it never arrived). */
router.post('/submissions/:id/resend-confirmation', async (req, res) => {
  const id = uuidParam(req.params.id);
  const { rows } = await query(`SELECT * FROM submissions WHERE id = $1`, [id]);
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  const mail = tpl.authorConfirmation(rows[0]);
  const result = await sendEmail({ to: rows[0].email, ...mail, template: 'author_confirmation', submissionId: id });
  await query(`INSERT INTO submission_events (submission_id, admin_id, type, message) VALUES ($1, $2, 'email', $3)`, [
    id, req.admin.id, `Confirmation email re-sent (${result.status})`,
  ]);
  res.json(result);
});

router.delete('/submissions/:id', async (req, res) => {
  const id = uuidParam(req.params.id);
  await query(`DELETE FROM submissions WHERE id = $1`, [id]); // files, chunks, events cascade
  res.json({ ok: true });
});

/* Streams a file back from its Postgres chunks. */
router.get('/files/:id/download', async (req, res) => {
  const id = uuidParam(req.params.id);
  const { rows } = await query(`SELECT * FROM files WHERE id = $1 AND submission_id IS NOT NULL`, [id]);
  const file = rows[0];
  if (!file) return res.status(404).json({ error: 'Not found' });
  const inline = req.query.inline === '1' && /^image\/|^application\/pdf$/.test(file.mime_type);
  res.setHeader('Content-Type', file.mime_type);
  res.setHeader('Content-Length', file.size_bytes);
  res.setHeader('Content-Disposition', `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(file.filename)}`);
  res.setHeader('Cache-Control', 'private, max-age=300');
  for (let i = 0; i < file.total_chunks; i++) {
    const { rows: c } = await query(`SELECT data FROM file_chunks WHERE file_id = $1 AND idx = $2`, [id, i]);
    if (!c[0]) break;
    res.write(c[0].data);
  }
  res.end();
});

/* ───────────── Messages & subscribers ───────────── */

router.get('/messages', async (_req, res) => {
  // entries = how many submissions came from the same email (paid or not, excluding unfinished checkouts).
  const { rows } = await query(
    `SELECT m.*, (SELECT count(*) FROM submissions s WHERE lower(s.email) = lower(m.email) AND NOT s.checkout_pending)::int AS entries
       FROM contact_messages m ORDER BY m.handled, m.created_at DESC LIMIT 200`
  );
  res.json({ items: rows });
});

router.get('/messages/:id', async (req, res) => {
  const id = uuidParam(req.params.id);
  const { rows } = await query(`SELECT * FROM contact_messages WHERE id = $1`, [id]);
  if (!rows[0]) return res.status(404).json({ error: 'Message not found' });
  const { rows: entries } = await query(
    `SELECT id, reference, book_title, author_name, status, payment_status, total_cents, currency, created_at, checkout_pending
       FROM submissions WHERE lower(email) = lower($1) ORDER BY created_at DESC LIMIT 50`,
    [rows[0].email]
  );
  res.json({ message: rows[0], entries });
});

router.patch('/messages/:id', async (req, res) => {
  const id = uuidParam(req.params.id);
  const { handled } = z.object({ handled: z.boolean() }).parse(req.body);
  await query(`UPDATE contact_messages SET handled = $2 WHERE id = $1`, [id, handled]);
  res.json({ ok: true });
});

/* ───────────── Judges ───────────── */

router.get('/judges', async (_req, res) => {
  const { rows } = await query(`SELECT ${JUDGE_COLUMNS} FROM judges ORDER BY sort_order, created_at`);
  res.json({ items: rows.map(toAdminJudge) });
});

router.post('/judges', async (req, res) => {
  const d = judgeSchema.parse(req.body);
  const photo = d.photo ? decodePhoto(d.photo) : null;
  const { rows } = await query(
    `INSERT INTO judges (name, role, bio, is_published, photo, photo_mime, photo_updated_at, sort_order, slug)
     VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $5::bytea IS NULL THEN NULL ELSE now() END,
             (SELECT coalesce(max(sort_order), 0) + 1 FROM judges), $7)
     RETURNING ${JUDGE_COLUMNS}`,
    [d.name, d.role || null, d.bio, d.isPublished, photo?.buf || null, photo?.mime || null, await uniqueJudgeSlug(query, d.name)]
  );
  res.status(201).json({ judge: toAdminJudge(rows[0]) });
});

router.put('/judges/:id', async (req, res) => {
  const id = uuidParam(req.params.id);
  const d = judgeSchema.parse(req.body);
  // The profile link follows the name (set when the name changes, or if it was never set).
  const { rows: cur } = await query(`SELECT name, slug FROM judges WHERE id = $1`, [id]);
  if (!cur[0]) return res.status(404).json({ error: 'Judge not found' });
  const slug = cur[0].slug && cur[0].name === d.name ? cur[0].slug : await uniqueJudgeSlug(query, d.name, id);
  const params = [id, d.name, d.role || null, d.bio, d.isPublished, slug];
  let photoSql = '';
  if (d.photo === null) photoSql = ', photo = NULL, photo_mime = NULL, photo_updated_at = NULL';
  else if (d.photo) {
    const p = decodePhoto(d.photo);
    params.push(p.buf, p.mime);
    photoSql = ', photo = $7, photo_mime = $8, photo_updated_at = now()';
  }
  const { rows } = await query(
    `UPDATE judges SET name = $2, role = $3, bio = $4, is_published = $5, slug = $6, updated_at = now()${photoSql}
      WHERE id = $1 RETURNING ${JUDGE_COLUMNS}`,
    params
  );
  if (!rows[0]) return res.status(404).json({ error: 'Judge not found' });
  res.json({ judge: toAdminJudge(rows[0]) });
});

/* Body: { ids: [...] } in the new display order. */
router.post('/judges/reorder', async (req, res) => {
  const { ids } = z.object({ ids: z.array(z.uuid()).max(500) }).parse(req.body);
  await query(
    `UPDATE judges j SET sort_order = o.pos FROM unnest($1::uuid[]) WITH ORDINALITY AS o(id, pos) WHERE j.id = o.id`,
    [ids]
  );
  res.json({ ok: true });
});

router.delete('/judges/:id', async (req, res) => {
  const id = uuidParam(req.params.id);
  await query(`DELETE FROM judges WHERE id = $1`, [id]);
  res.json({ ok: true });
});

/* Photo preview in admin (works for hidden judges too). */
router.get('/judges/:id/photo', async (req, res) => {
  const id = uuidParam(req.params.id);
  const { rows } = await query(`SELECT photo, photo_mime FROM judges WHERE id = $1 AND photo IS NOT NULL`, [id]);
  if (!rows[0]) return res.status(404).end();
  sendPhoto(res, rows[0], 'private, max-age=3600');
});

router.delete('/subscribers/:id', async (req, res) => {
  const id = uuidParam(req.params.id);
  await query(`DELETE FROM newsletter_subscribers WHERE id = $1`, [id]);
  res.json({ ok: true });
});

router.get('/subscribers', async (req, res) => {
  const { rows } = await query(`SELECT id, email, name, source, created_at, unsubscribed_at FROM newsletter_subscribers ORDER BY created_at DESC`);
  if (req.query.format === 'csv') {
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="nexus-subscribers.csv"');
    return res.send(['email,name,source,subscribed_at,unsubscribed_at', ...rows.map((r) => [r.email, r.name || '', r.source || '', r.created_at.toISOString(), r.unsubscribed_at?.toISOString() || ''].map(csvCell).join(','))].join('\n'));
  }
  res.json({ items: rows });
});

router.get('/emails', async (_req, res) => {
  const { rows } = await query(`SELECT * FROM email_log ORDER BY created_at DESC LIMIT 200`);
  res.json({ items: rows });
});

export default router;
