// Vercel entry point: every /api/* request is rewritten here (see vercel.json),
// which passes the original path as ?__path=… . We restore it so Express sees
// the same URL locally and on Vercel (e.g. /api/admin/stats).
import app from '../server/app.js';

export default function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const original = url.searchParams.get('__path');
  if (original !== null) {
    url.searchParams.delete('__path');
    const qs = url.searchParams.toString();
    req.url = `/api/${original}${qs ? `?${qs}` : ''}`;
  }
  return app(req, res);
}
