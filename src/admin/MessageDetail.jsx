import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, Check, RotateCcw, Copy } from 'lucide-react';
import { api, formatMoney } from '../lib/api';
import { Card, Spinner, ErrorNote, StatusBadge, PaymentBadge, fmtDate, btn } from './ui';

/* One contact-form message: the full text, the sender, and every entry they submitted. */
export default function MessageDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const load = () => api(`/admin/messages/${id}`).then(setData).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, [id]);

  if (error) return <ErrorNote error={error} />;
  if (!data) return <Spinner />;
  const { message: m, entries } = data;

  const toggle = async () => {
    await api(`/admin/messages/${m.id}`, { method: 'PATCH', body: { handled: !m.handled } });
    load();
  };
  // Reply in your email app with their message quoted underneath.
  const quoted = m.message.split('\n').map((l) => `> ${l}`).join('\n');
  const replyHref = `mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}&body=${encodeURIComponent(
    `Hi ${m.name.split(' ')[0]},\n\n\n\nOn ${fmtDate(m.created_at, true)}, ${m.name} wrote:\n${quoted}`
  )}`;
  const copyEmail = () => {
    navigator.clipboard?.writeText(m.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <Link to="/admin/messages" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#0B1C2D]">
        <ArrowLeft className="w-4 h-4" /> All messages
      </Link>

      <section className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E7918]">Contact form · {m.handled ? 'Done' : 'Open'}</p>
            <h1 className="font-serif text-3xl font-bold text-[#0B1C2D] mt-1 break-words">{m.subject}</h1>
          </div>
          <div className="flex gap-2 shrink-0">
            <a href={replyHref} className={btn.gold}><Mail className="w-4 h-4" /> Reply</a>
            <button type="button" onClick={toggle} className={btn.ghost}>
              {m.handled ? <><RotateCcw className="w-4 h-4" /> Reopen</> : <><Check className="w-4 h-4" /> Mark done</>}
            </button>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-gray-500">From</dt>
            <dd className="mt-1 text-[#0B1C2D] font-semibold">{m.name}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-bold uppercase tracking-wider text-gray-500">Email</dt>
            <dd className="mt-1 flex items-center gap-2 min-w-0">
              <a href={`mailto:${m.email}`} className="text-[#9E7918] hover:underline truncate">{m.email}</a>
              <button type="button" onClick={copyEmail} className="text-gray-400 hover:text-[#0B1C2D]" aria-label="Copy email address">
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-gray-500">Received</dt>
            <dd className="mt-1 text-gray-700">{fmtDate(m.created_at, true)}</dd>
          </div>
        </dl>

        <div className="mt-6">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Message</p>
          <div className="rounded-xl bg-[#FAF8F4] border border-gray-200 p-5 text-[15px] leading-relaxed text-gray-800 whitespace-pre-wrap break-words">
            {m.message}
          </div>
        </div>
      </section>

      <Card title={`Entries from ${m.email}`}>
        {entries.length === 0 ? (
          <p className="text-sm text-gray-500">No entries have been submitted with this email address.</p>
        ) : (
          <ul className="divide-y divide-gray-100 -my-2">
            {entries.map((s) => (
              <li key={s.id}>
                <Link to={`/admin/submissions/${s.id}`} className="flex flex-wrap items-center justify-between gap-3 py-3 -mx-2 px-2 rounded-lg hover:bg-[#FAF8F4]">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0B1C2D] truncate">{s.book_title}</p>
                    <p className="text-xs text-gray-500">{s.reference} · {s.author_name} · {fmtDate(s.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {s.checkout_pending && <span className="text-[11px] font-semibold rounded-full px-2 py-0.5 bg-amber-100 text-amber-800">Unfinished checkout</span>}
                    <PaymentBadge status={s.payment_status} />
                    <StatusBadge status={s.status} />
                    <span className="text-sm font-semibold text-[#0B1C2D] w-24 text-right">{formatMoney(s.total_cents, s.currency)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
