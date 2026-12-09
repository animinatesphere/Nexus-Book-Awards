/*
 * Entry fees, set by the admin (Admin → Settings) and stored in the settings table.
 *
 * Amounts are kept in the currency's smallest unit, like every other amount in
 * the app: USD in cents (5340 = $53.40), NGN in kobo (2000000 = ₦20,000).
 * ngnKobo = null means naira payment is switched off.
 */
import { query } from './db.js';
import { config } from './config.js';
import { paystackEnabled } from './paystack.js';
import { paymentsEnabled as flutterwaveEnabled } from './payments.js';

const DEFAULTS = { usdCents: config.feePerEntryCents, ngnKobo: null };

// Each serverless instance re-reads the price at most every 30 s, so an admin
// change reaches every visitor within half a minute.
let cache = { at: 0, value: null };
const TTL_MS = 30 * 1000;

export async function getPricing() {
  if (cache.value && Date.now() - cache.at < TTL_MS) return cache.value;
  const { rows } = await query(`SELECT value FROM settings WHERE key = 'pricing'`);
  const value = { ...DEFAULTS, ...(rows[0]?.value || {}) };
  cache = { at: Date.now(), value };
  return value;
}

export async function savePricing({ usdCents, ngnKobo }, adminId) {
  const value = { usdCents, ngnKobo: ngnKobo || null };
  await query(
    `INSERT INTO settings (key, value, updated_by, updated_at) VALUES ('pricing', $1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [JSON.stringify(value), adminId]
  );
  cache = { at: 0, value: null };
  return value;
}

/** Naira checkout is offered only when a naira price is set AND Paystack is configured. */
export const nairaAvailable = (pricing) => Boolean(pricing.ngnKobo && paystackEnabled());

/**
 * Decides currency, per-entry fee and payment provider for one entry.
 * residence is what the author picked on the form: 'NG' (based in Nigeria) or 'INTL'.
 */
export function checkoutFor(residence, pricing) {
  if (residence === 'NG' && nairaAvailable(pricing)) {
    return { currency: 'NGN', feePerEntry: pricing.ngnKobo, provider: 'paystack' };
  }
  return { currency: 'USD', feePerEntry: pricing.usdCents, provider: flutterwaveEnabled() ? 'flutterwave' : null };
}
