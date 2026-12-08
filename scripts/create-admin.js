// Creates (or resets the password of) an admin user.
// Usage: npm run admin:create -- you@example.com "Your Name" "a-strong-password"
import bcrypt from 'bcryptjs';
import { getPool } from '../server/db.js';

const [email, name, password] = process.argv.slice(2);
if (!email || !name || !password) {
  console.error('Usage: npm run admin:create -- <email> "<name>" "<password>"');
  process.exit(1);
}
if (password.length < 10) {
  console.error('Use a password of at least 10 characters.');
  process.exit(1);
}

const pool = getPool();
const hash = await bcrypt.hash(password, 12);
await pool.query(
  `INSERT INTO admins (email, name, password_hash) VALUES (lower($1), $2, $3)
   ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash`,
  [email, name, hash]
);
console.log(`✅ Admin ready: ${email}`);
await pool.end();
