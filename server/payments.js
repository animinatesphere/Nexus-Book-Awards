/*
 * Flutterwave Standard checkout. Enabled only when FLW_SECRET_KEY is set;
 * otherwise entries are saved as "unpaid" and the team collects payment manually.
 *
 * Flow: create entry → POST /v3/payments returns a hosted checkout link → author pays
 * → Flutterwave redirects to /enter/complete?tx_ref=…&transaction_id=…
 * → we re-verify the transaction with Flutterwave's API (never trust the redirect alone).
 * The webhook does the same verification in case the author closes the tab early.
 */
const API = 'https://api.flutterwave.com/v3';

export const paymentsEnabled = () => Boolean(process.env.FLW_SECRET_KEY);

async function flw(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.FLW_SECRET_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.status !== 'success') {
    throw new Error(body.message || `Flutterwave error ${res.status}`);
  }
  return body.data;
}

export async function createCheckout({ submission, redirectUrl }) {
  const data = await flw('/payments', {
    method: 'POST',
    body: JSON.stringify({
      tx_ref: submission.payment_tx_ref,
      amount: (submission.total_cents / 100).toFixed(2),
      currency: submission.currency,
      redirect_url: redirectUrl,
      customer: { email: submission.email, name: submission.author_name, phonenumber: submission.phone || undefined },
      customizations: {
        title: 'Nexus Book Awards',
        description: `${submission.reference}: ${submission.categories.length} category entr${submission.categories.length === 1 ? 'y' : 'ies'}`,
      },
      meta: { reference: submission.reference },
    }),
  });
  return data.link;
}

/** Returns the verified transaction, or null if it isn't a successful payment for this entry. */
export async function verifyTransaction(transactionId, submission) {
  const tx = await flw(`/transactions/${encodeURIComponent(transactionId)}/verify`);
  const ok =
    tx.status === 'successful' &&
    String(tx.tx_ref).startsWith(`${submission.reference}-`) &&
    tx.currency === submission.currency &&
    Math.round(Number(tx.amount) * 100) >= submission.total_cents;
  return ok ? tx : null;
}
