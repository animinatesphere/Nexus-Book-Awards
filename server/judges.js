/*
 * Judges: shared helpers for the admin routes (add/edit/reorder) and the public list.
 * Photos arrive as base64 from the admin form, already resized in the browser.
 */
import { z } from 'zod';

const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;

/* Admin form fields. photo: undefined = keep, null = remove, {data} = replace. */
export const judgeSchema = z.object({
  name: z.string().trim().min(2, 'Please enter the judge’s name').max(120),
  role: z.string().trim().max(120).optional().default(''),
  bio: z.string().trim().max(3000).optional().default(''),
  isPublished: z.boolean().optional().default(true),
  photo: z.object({ data: z.string().min(10).max(2_200_000) }).nullable().optional(),
});

/** Decodes the uploaded photo and works out its type from the bytes (not the file name). */
export function decodePhoto(photo) {
  const buf = Buffer.from(photo.data.replace(/^data:[^,]*,/, ''), 'base64');
  if (buf.length > MAX_PHOTO_BYTES) throw httpError('Photo is too large (max 1.5 MB after resizing)');
  let mime = null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) mime = 'image/jpeg';
  else if (buf.subarray(0, 4).toString('hex') === '89504e47') mime = 'image/png';
  else if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') mime = 'image/webp';
  if (!mime) throw httpError('Photo must be a JPG, PNG or WebP image');
  return { buf, mime };
}

function httpError(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

/* Photo URL with a version so browsers re-download it after it changes. */
const photoUrl = (j, base) =>
  j.has_photo ? `${base}/${j.id}/photo?v=${new Date(j.photo_updated_at).getTime()}` : null;

export const JUDGE_COLUMNS = `id, slug, name, role, bio, sort_order, is_published, created_at, updated_at,
  photo_updated_at, (photo IS NOT NULL) AS has_photo`;

export const toAdminJudge = (j) => ({ ...j, photoUrl: photoUrl(j, '/api/admin/judges') });
export const toPublicJudge = (j) => ({ id: j.id, slug: j.slug || j.id, name: j.name, role: j.role || '', bio: j.bio, photoUrl: photoUrl(j, '/api/judges') });

/** "Dr. Nneka Oluoha" → "dr-nneka-oluoha"; adds -2, -3… if another judge already uses it. */
export async function uniqueJudgeSlug(query, name, exceptId = null) {
  const base = name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'judge';
  const { rows } = await query(`SELECT slug FROM judges WHERE (slug = $1 OR slug LIKE $1 || '-%') AND id IS DISTINCT FROM $2`, [base, exceptId]);
  const taken = new Set(rows.map((r) => r.slug));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

/** Streams a judge photo row ({photo, photo_mime}) to the response. */
export function sendPhoto(res, row, cacheControl) {
  res.setHeader('Content-Type', row.photo_mime);
  res.setHeader('Content-Length', row.photo.length);
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(row.photo);
}
