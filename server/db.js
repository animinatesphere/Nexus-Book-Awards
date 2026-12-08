import pg from 'pg';

/*
 * One connection pool per server instance. On Vercel each function instance
 * reuses this pool across requests, so we keep `max` small to avoid exhausting
 * the database's connection limit. Use your provider's *pooled* URL in production
 * (Neon: the "-pooler" host; Supabase: port 6543).
 */
let pool;

export function getPool() {
  if (!pool) {
    const raw = process.env.DATABASE_URL;
    if (!raw) throw new Error('DATABASE_URL is not set');
    // We set TLS ourselves below, so drop sslmode/channel_binding from the URL
    // (the pg driver warns about how it interprets sslmode=require).
    const url = new URL(raw);
    const wantsSsl = url.searchParams.get('sslmode') !== 'disable';
    url.searchParams.delete('sslmode');
    url.searchParams.delete('channel_binding');
    const local = /^(localhost|127\.0\.0\.1)$/.test(url.hostname);
    pool = new pg.Pool({
      connectionString: url.toString(),
      max: Number(process.env.DB_POOL_MAX || 3),
      // Remote databases (Neon, Supabase…): encrypted, and the server certificate is verified.
      ssl: local || !wantsSsl ? false : { rejectUnauthorized: true },
    });
  }
  return pool;
}

export const query = (text, params) => getPool().query(text, params);

/** Runs fn(client) inside BEGIN/COMMIT, rolling back on any error. */
export async function withTransaction(fn) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
