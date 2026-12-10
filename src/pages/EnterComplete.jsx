import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { SITE_INFO } from '../data/nexusContent';

// Payment providers send the author back here:
//   Paystack:    /enter/complete?provider=paystack&trxref=…&reference=…
//   Flutterwave: /enter/complete?status=…&tx_ref=…&transaction_id=…
// We ask our API to verify the payment with the provider before showing "paid".
export default function EnterComplete() {
  const [params] = useSearchParams();
  const [state, setState] = useState({ phase: 'checking' });
  const [retry, setRetry] = useState({ busy: false, error: '' });

  useEffect(() => {
    const show = (txRef) => (r) =>
      setState({ phase: r.paid ? 'paid' : 'unpaid', reference: r.reference, pending: r.pending, txRef });
    // Couldn't verify a payment: ask whether the entry is still waiting for one.
    const lookUp = (txRef) => {
      if (!txRef) return setState({ phase: 'unpaid' });
      api(`/payments/status?ref=${encodeURIComponent(txRef)}`)
        .then(show(txRef))
        .catch(() => setState({ phase: 'unpaid' }));
    };

    const paystackRef = params.get('reference') || params.get('trxref');
    if (params.get('provider') === 'paystack' || paystackRef) {
      if (!paystackRef) return setState({ phase: 'unpaid' });
      api('/payments/paystack/verify', { method: 'POST', body: { reference: paystackRef } })
        .then(show(paystackRef))
        .catch(() => lookUp(paystackRef));
      return;
    }
    const txRef = params.get('tx_ref');
    const transactionId = params.get('transaction_id');
    if (!txRef || !transactionId || params.get('status') === 'cancelled') return lookUp(txRef);
    api('/payments/verify', { method: 'POST', body: { txRef, transactionId } })
      .then(show(txRef))
      .catch(() => lookUp(txRef));
  }, [params]);

  // "Pay now": a fresh checkout for the saved entry (no need to fill in the form again).
  const payNow = async () => {
    setRetry({ busy: true, error: '' });
    try {
      const r = await api('/payments/retry', { method: 'POST', body: { ref: state.txRef } });
      if (r.paymentUrl) return window.location.assign(r.paymentUrl);
      if (r.paid) return setState((s) => ({ ...s, phase: 'paid' }));
      setRetry({ busy: false, error: 'Something went wrong. Please try again.' });
    } catch (err) {
      setRetry({ busy: false, error: err.message || 'Something went wrong. Please try again.' });
    }
  };

  return (
    <section className="max-w-2xl mx-auto px-4 py-24">
      <div className="bg-white rounded-2xl p-10 border border-[#C59B27]/50 shadow-xl text-center space-y-5 hero-in">
        {state.phase === 'checking' && (
          <>
            <Loader2 className="w-12 h-12 text-[#C59B27] mx-auto animate-spin" />
            <h1 className="font-serif text-3xl font-bold text-[#0B1C2D]">Confirming your payment…</h1>
          </>
        )}
        {state.phase === 'paid' && (
          <>
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto animate-float" />
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">Entry {state.reference}</p>
            <h1 className="font-serif text-4xl font-bold text-[#0B1C2D]">Payment received. Thank you!</h1>
            <p className="text-gray-600">Your entry is complete. We’ve emailed your confirmation and receipt. Our team will check in your book within a few business days.</p>
          </>
        )}
        {state.phase === 'unpaid' && state.pending && (
          <>
            <AlertCircle className="w-14 h-14 text-amber-500 mx-auto" />
            <h1 className="font-serif text-3xl font-bold text-[#0B1C2D]">Payment not completed</h1>
            <p className="text-gray-600">
              Your entry has <strong>not been submitted</strong> and you haven’t been charged. We’ve kept your details and files,
              so you can finish paying now without filling in the form again.
            </p>
            <button
              type="button"
              onClick={payNow}
              disabled={retry.busy}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C59B27] text-[#0B1C2D] text-sm font-bold uppercase tracking-wider hover:bg-[#E2BE53] disabled:opacity-60"
            >
              {retry.busy && <Loader2 className="w-4 h-4 animate-spin" />} Pay now
            </button>
            {retry.error && <p className="text-sm text-red-600" role="alert">{retry.error}</p>}
            <p className="text-xs text-gray-500">
              Having trouble paying? Write to <a href={`mailto:${SITE_INFO.email}`} className="text-[#9E7918] font-semibold">{SITE_INFO.email}</a>.
            </p>
          </>
        )}
        {state.phase === 'unpaid' && !state.pending && (
          <>
            <AlertCircle className="w-14 h-14 text-amber-500 mx-auto" />
            {state.reference && <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">Entry {state.reference}</p>}
            <h1 className="font-serif text-3xl font-bold text-[#0B1C2D]">Your entry is saved, but payment isn’t complete</h1>
            <p className="text-gray-600">
              To finish paying, write to{' '}
              <a href={`mailto:${SITE_INFO.email}`} className="text-[#9E7918] font-semibold">{SITE_INFO.email}</a> and we’ll send you a payment link.
            </p>
          </>
        )}
        <Link to="/" className="inline-block mt-2 px-6 py-3 rounded-full bg-[#0B1C2D] text-[#E2BE53] text-xs font-bold uppercase tracking-wider">Back to home</Link>
      </div>
    </section>
  );
}
