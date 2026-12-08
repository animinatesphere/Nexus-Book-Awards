// Applies db/schema.sql to DATABASE_URL. Safe to run again after schema changes.
import { readFile } from 'node:fs/promises';
import { getPool } from '../server/db.js';

const sql = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');
const pool = getPool();
await pool.query(sql);
console.log('✅ Database schema is up to date');
await pool.end();
