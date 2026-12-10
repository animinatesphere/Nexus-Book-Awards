/*
 * Paystack checkout for authors based in Nigeria (naira payments).
 * Enabled only when PAYSTACK_SECRET_KEY is set.
 *
 * Flow: entry saved → POST /transaction/initialize returns a hosted checkout link
 * → author pays → Paystack redirects to /enter/complete?provider=paystack&reference=…
 * → we re-verify with GET /transaction/verify/:reference (never trust the redirect alone).
 * The webhook (charge.success) does the same in case the author closes the tab early.
 * Docs: https://paystack.com/docs/payments/accept-payments/
 */
import crypto from 'node:crypto';

// PAYSTACK_API_BASE is only for automated tests (points at a fake Paystack).
const API = process.env.PAYSTACK_API_BASE || 'https://api.paystack.co';

export const paystackEnabled = () => Boolean(process.env.PAYSTACK_SECRET_KEY);

async function paystack(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(15000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.status !== true) {
    throw new Error(body.message || `Paystack error ${res.status}`);
  }
  return body.data;
}

/** Starts a payment and returns the Paystack checkout URL. Amounts are in kobo. */
export async function createPaystackCheckout({ submission, callbackUrl }) {
  const data = await paystack('/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify({
      email: submission.email,
      amount: submission.total_cents, // kobo
      currency: submission.currency, // NGN
      reference: submission.payment_tx_ref,
      callback_url: callbackUrl,
      metadata: {
        // Where Paystack sends the author if they press "Cancel payment".
        cancel_action: `${callbackUrl}&reference=${encodeURIComponent(submission.payment_tx_ref)}`,
        reference: submission.reference,
        book_title: submission.book_title,
        custom_fields: [
          { display_name: 'Entry', variable_name: 'entry', value: submission.reference },
          { display_name: 'Book', variable_name: 'book', value: submission.book_title },
        ],
      },
    }),
  });
  return data.authorization_url;
}

/** Returns the verified transaction, or null if it isn't a successful payment for this entry. */
export async function verifyPaystack(reference, submission) {
  const tx = await paystack(`/transaction/verify/${encodeURIComponent(reference)}`);
  const ok =
    tx.status === 'success' &&
    // Each "Pay now" retry gets a new ref, all starting with the entry reference.
    String(tx.reference).startsWith(`${submission.reference}-`) &&
    tx.currency === submission.currency &&
    Number(tx.amount) >= submission.total_cents;
  return ok ? tx : null;
}

/** Checks the x-paystack-signature header: HMAC-SHA512 of the raw body with the secret key. */
export function validPaystackSignature(rawBody, signature) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature || !rawBody) return false;
  const expected = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
