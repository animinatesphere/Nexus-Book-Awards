import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, CalendarDays, Award, BookOpen, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { Reveal } from './Motion';

const PERKS = [
  { icon: CalendarDays, text: 'Entry deadline reminders' },
  { icon: Award, text: 'Medalist announcements' },
  { icon: BookOpen, text: 'Alákọ̀wé Magazine features' },
];

/**
 * Newsletter signup band. `source` records where people joined (home, medalists…)
 * so the admin can see which spots work best.
 */
export default function NewsletterSignup({ source = 'home' }) {
  const [form, setForm] = useState({ name: '', email: '', website: '' });
  const [state, setState] = useState({ phase: 'idle', error: '' }); // idle | sending | done
  const [already, setAlready] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setState({ phase: 'sending', error: '' });
    try {
      const r = await api('/newsletter', {
        method: 'POST',
        body: { email: form.email.trim(), name: form.name.trim() || undefined, source, website: form.website },
      });
      setAlready(Boolean(r.alreadySubscribed));
      setState({ phase: 'done', error: '' });
    } catch (err) {
      setState({ phase: 'idle', error: err.message || 'Something went wrong. Please try again.' });
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20" aria-labelledby={`newsletter-${source}`}>
      <Reveal className="relative overflow-hidden rounded-3xl bg-[#0B1C2D] text-white px-6 py-10 sm:px-12 sm:py-14">
        <div aria-hidden="true" className="absolute -right-24 -top-24 w-72 h-72 rounded-full border border-[#C59B27]/20" />
        <div aria-hidden="true" className="absolute -right-10 -top-10 w-44 h-44 rounded-full border border-[#C59B27]/30" />

        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#E2BE53]">
              <Mail className="w-4 h-4" /> The Nexus newsletter
            </p>
            <h2 id={`newsletter-${source}`} className="font-serif text-3xl sm:text-4xl font-bold mt-3 leading-tight">
              Never miss a deadline or a winner
            </h2>
            <p className="text-white/70 mt-3 max-w-lg">
              A few emails a year with what matters to authors: when to enter, who won, and where their books are being featured.
            </p>
            <ul className="mt-6 space-y-2.5">
              {PERKS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm text-white/85">
                  <span className="w-8 h-8 rounded-full bg-white/10 text-[#E2BE53] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white/[0.06] border border-white/15 rounded-2xl p-6 sm:p-8 backdrop-blur">
            {state.phase === 'done' ? (
              <div className="text-center py-6 hero-in" role="status">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <p className="font-serif text-2xl font-bold mt-3">{already ? 'You’re already on the list' : 'You’re subscribed!'}</p>
                <p className="text-sm text-white/70 mt-2">
                  {already ? 'Thanks for checking. You’ll keep getting our updates.' : 'We’ve sent a welcome email. Check your inbox (and spam, just in case).'}
                </p>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4" noValidate={false}>
                <div>
                  <label htmlFor={`nl-name-${source}`} className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-1.5">
                    First name <span className="normal-case tracking-normal font-normal text-white/50">(optional)</span>
                  </label>
                  <input
                    id={`nl-name-${source}`}
                    type="text"
                    autoComplete="given-name"
                    maxLength={100}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:border-[#C59B27]"
                    placeholder="Ada"
                  />
                </div>
                <div>
                  <label htmlFor={`nl-email-${source}`} className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-1.5">
                    Email address
                  </label>
                  <input
                    id={`nl-email-${source}`}
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={200}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:border-[#C59B27]"
                    placeholder="you@example.com"
                  />
                </div>
                {/* Honeypot: hidden from people, bots fill it in */}
                <div className="hidden" aria-hidden="true">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={state.phase === 'sending'}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-lg bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold uppercase tracking-wider text-sm transition-colors disabled:opacity-70"
                >
                  {state.phase === 'sending' && <Loader2 className="w-4 h-4 animate-spin" />}
                  {state.phase === 'sending' ? 'Subscribing…' : 'Subscribe'}
                </button>
                {state.error && <p className="text-sm text-red-300" role="alert">{state.error}</p>}
                <p className="text-xs text-white/50 leading-relaxed">
                  No spam. Unsubscribe any time with one click. See our <Link to="/cookies" className="underline hover:text-white/80">privacy &amp; cookie policy</Link>.
                </p>
              </form>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
