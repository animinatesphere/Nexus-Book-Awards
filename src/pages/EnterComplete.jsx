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

  useEffect(() => {
    const paystackRef = params.get('reference') || params.get('trxref');
    if (params.get('provider') === 'paystack' || paystackRef) {
      if (!paystackRef) {
        setState({ phase: 'unpaid' });
        return;
      }
      api('/payments/paystack/verify', { method: 'POST', body: { reference: paystackRef } })
        .then((r) => setState({ phase: r.paid ? 'paid' : 'unpaid', reference: r.reference }))
        .catch(() => setState({ phase: 'unpaid', reference: paystackRef.split('-').slice(0, 3).join('-') }));
      return;
    }
    const txRef = params.get('tx_ref');
    const transactionId = params.get('transaction_id');
    if (!txRef || !transactionId || params.get('status') === 'cancelled') {
      setState({ phase: 'unpaid', reference: txRef?.split('-').slice(0, 3).join('-') });
      return;
    }
    api('/payments/verify', { method: 'POST', body: { txRef, transactionId } })
      .then((r) => setState({ phase: r.paid ? 'paid' : 'unpaid', reference: r.reference }))
      .catch(() => setState({ phase: 'unpaid' }));
  }, [params]);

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
        {state.phase === 'unpaid' && (
          <>
            <AlertCircle className="w-14 h-14 text-amber-500 mx-auto" />
            {state.reference && <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">Entry {state.reference}</p>}
            <h1 className="font-serif text-3xl font-bold text-[#0B1C2D]">Your entry is saved, but payment isn’t complete</h1>
            <p className="text-gray-600">
              We’ve emailed your entry confirmation. To finish paying, reply to that email or write to{' '}
              <a href={`mailto:${SITE_INFO.email}`} className="text-[#9E7918] font-semibold">{SITE_INFO.email}</a> and we’ll send a new payment link.
            </p>
          </>
        )}
        <Link to="/" className="inline-block mt-2 px-6 py-3 rounded-full bg-[#0B1C2D] text-[#E2BE53] text-xs font-bold uppercase tracking-wider">Back to home</Link>
      </div>
    </section>
  );
}
