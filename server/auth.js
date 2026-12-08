import { SignJWT, jwtVerify } from 'jose';

/*
 * Admin sessions: a signed JWT in an httpOnly cookie. httpOnly means page
 * JavaScript can't read it (protects against XSS stealing the session);
 * SameSite=Lax stops other sites from sending it with forms (CSRF).
 */
const COOKIE = 'nba_admin';
const MAX_AGE_SEC = 60 * 60 * 12; // 12 hours

function secret() {
  const s = process.env.ADMIN_JWT_SECRET;
  if (!s || s.length < 32) throw new Error('ADMIN_JWT_SECRET must be set (32+ characters)');
  return new TextEncoder().encode(s);
}

export async function createSessionCookie(admin) {
  const token = await new SignJWT({ email: admin.email, name: admin.name })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(admin.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SEC}s`)
    .sign(secret());
  const secure = process.env.NODE_ENV === 'production' || (process.env.APP_URL || '').startsWith('https');
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE_SEC}${secure ? '; Secure' : ''}`;
}

export const clearSessionCookie = () => `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;

function readCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

/** Express middleware: rejects the request unless a valid admin session cookie is present. */
export async function requireAdmin(req, res, next) {
  const token = readCookie(req, COOKIE);
  if (!token) return res.status(401).json({ error: 'Not signed in' });
  try {
    const { payload } = await jwtVerify(token, secret());
    req.admin = { id: payload.sub, email: payload.email, name: payload.name };
    next();
  } catch {
    res.status(401).json({ error: 'Session expired, please sign in again' });
  }
}

/*
 * Basic in-memory rate limiter (per IP + key). On Vercel each instance has its
 * own memory, so this slows down casual abuse rather than guaranteeing a limit.
 */
const hits = new Map();
export function rateLimit({ key, limit, windowMs }) {
  return (req, res, next) => {
    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    const id = `${key}:${ip}`;
    const now = Date.now();
    const entry = hits.get(id);
    if (!entry || now > entry.reset) {
      hits.set(id, { count: 1, reset: now + windowMs });
      return next();
    }
    if (++entry.count > limit) {
      res.setHeader('Retry-After', Math.ceil((entry.reset - now) / 1000));
      return res.status(429).json({ error: 'Too many requests, please try again shortly' });
    }
    next();
  };
}
