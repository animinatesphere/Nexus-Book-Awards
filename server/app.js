import express from 'express';
import { ZodError } from 'zod';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';

/*
 * The whole API is one Express app. On Vercel it runs as a single serverless
 * function (api/index.js); locally it runs as a normal server (server/dev.js).
 * One function instead of many also keeps us under Vercel Hobby's function limit.
 */
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);
// Keep the raw bytes of small requests: Paystack signs the exact body it sends.
app.use(express.json({ limit: '4mb', verify: (req, _res, buf) => { if (buf.length < 100_000) req.rawBody = buf; } })); // upload chunks are ~2.7 MB of base64

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// Central error handler: validation errors → 400 with a readable message, everything else → 500.
// Express 5 forwards errors thrown in async handlers here automatically.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const first = err.issues[0];
    return res.status(400).json({
      error: first ? `${first.path.join('.') || 'input'}: ${first.message}` : 'Invalid input',
      issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong. Please try again.' : err.message });
});

export default app;
