import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MailX, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../lib/api';

// Linked from every newsletter email: /unsubscribe?token=…
// Asks before unsubscribing, so email security scanners that "click" links don't do it by accident.
export default function Unsubscribe() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [state, setState] = useState({ phase: 'loading' }); // loading | confirm | done | invalid
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!/^[a-f0-9]{48}$/.test(token)) return setState({ phase: 'invalid' });
    api(`/newsletter/status?token=${token}`)
      .then((r) => setState({ phase: r.subscribed ? 'confirm' : 'done', email: r.email }))
      .catch(() => setState({ phase: 'invalid' }));
  }, [token]);

  const unsubscribe = async () => {
    setBusy(true);
    try {
      await api('/newsletter/unsubscribe', { method: 'POST', body: { token } });
      setState((s) => ({ ...s, phase: 'done' }));
    } catch {
      setState({ phase: 'invalid' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="max-w-xl mx-auto px-4 py-24">
      <div className="bg-white rounded-2xl p-10 border border-gray-200 shadow-xl text-center space-y-5 hero-in">
        {state.phase === 'loading' && <Loader2 className="w-10 h-10 text-[#C59B27] mx-auto animate-spin" />}

        {state.phase === 'confirm' && (
          <>
            <MailX className="w-12 h-12 text-[#9E7918] mx-auto" />
            <h1 className="font-serif text-3xl font-bold text-[#0B1C2D]">Unsubscribe from the newsletter?</h1>
            <p className="text-gray-600">
              <strong>{state.email}</strong> will stop receiving Nexus Book Awards newsletters. Emails about any book you’ve entered will still reach you.
            </p>
            <button
              type="button"
              onClick={unsubscribe}
              disabled={busy}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0B1C2D] text-[#E2BE53] text-xs font-bold uppercase tracking-wider disabled:opacity-60"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />} Yes, unsubscribe me
            </button>
          </>
        )}

        {state.phase === 'done' && (
          <>
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h1 className="font-serif text-3xl font-bold text-[#0B1C2D]">You’re unsubscribed</h1>
            <p className="text-gray-600">
              {state.email ? <><strong>{state.email}</strong> won’t receive our newsletter any more.</> : 'You won’t receive our newsletter any more.'} Changed your mind? You can sign up again at the bottom of any page.
            </p>
          </>
        )}

        {state.phase === 'invalid' && (
          <>
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
            <h1 className="font-serif text-3xl font-bold text-[#0B1C2D]">This link doesn’t work</h1>
            <p className="text-gray-600">
              It may be incomplete. Use the unsubscribe link in your most recent email, or write to{' '}
              <a href="mailto:submission@nexusbookawards.com" className="text-[#9E7918] font-semibold">submission@nexusbookawards.com</a> and we’ll remove you.
            </p>
          </>
        )}

        <Link to="/" className="inline-block text-xs font-bold uppercase tracking-wider text-[#9E7918] hover:text-[#0B1C2D]">Back to home</Link>
      </div>
    </section>
  );
}
