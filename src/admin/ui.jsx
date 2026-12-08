import React from 'react';

export const STATUS_META = {
  received: { label: 'Received', cls: 'bg-slate-100 text-slate-700 ring-slate-200' },
  screening: { label: 'Screening', cls: 'bg-sky-50 text-sky-700 ring-sky-200' },
  judging: { label: 'Judging', cls: 'bg-violet-50 text-violet-700 ring-violet-200' },
  gold: { label: 'Gold', cls: 'bg-amber-50 text-amber-800 ring-amber-300' },
  silver: { label: 'Silver', cls: 'bg-gray-100 text-gray-700 ring-gray-300' },
  bronze: { label: 'Bronze', cls: 'bg-orange-50 text-orange-800 ring-orange-200' },
  not_awarded: { label: 'Not awarded', cls: 'bg-stone-100 text-stone-600 ring-stone-200' },
  declined: { label: 'Declined', cls: 'bg-red-50 text-red-700 ring-red-200' },
};

export const PAYMENT_META = {
  unpaid: { label: 'Unpaid', cls: 'bg-yellow-50 text-yellow-800 ring-yellow-200' },
  paid: { label: 'Paid', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  refunded: { label: 'Refunded', cls: 'bg-blue-50 text-blue-700 ring-blue-200' },
  failed: { label: 'Failed', cls: 'bg-red-50 text-red-700 ring-red-200' },
};

export function Badge({ meta }) {
  if (!meta) return null;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ring-1 ring-inset whitespace-nowrap ${meta.cls}`}>
      {meta.label}
    </span>
  );
}

export const StatusBadge = ({ status }) => <Badge meta={STATUS_META[status]} />;
export const PaymentBadge = ({ status }) => <Badge meta={PAYMENT_META[status]} />;

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`bg-white rounded-2xl border border-gray-200/80 shadow-sm ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
          {title && <h2 className="font-serif text-xl font-bold text-[#0B1C2D]">{title}</h2>}
          {action}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function PageTitle({ eyebrow, title, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div>
        {eyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9E7918]">{eyebrow}</p>}
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D]">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export const fmtDate = (d, withTime = false) =>
  new Date(d).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });

export const fmtBytes = (n) =>
  n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-gray-500">
      <span className="w-5 h-5 rounded-full border-2 border-[#C59B27] border-t-transparent animate-spin" />
      {label}
    </div>
  );
}

export function ErrorNote({ error }) {
  if (!error) return null;
  return <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{error}</p>;
}

export const btn = {
  primary:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1C2D] text-[#E2BE53] text-xs font-bold uppercase tracking-wider hover:bg-[#142B42] transition-colors disabled:opacity-60',
  gold:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C59B27] text-[#0B1C2D] text-xs font-bold uppercase tracking-wider hover:bg-[#E2BE53] transition-colors disabled:opacity-60',
  ghost:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-[#0B1C2D] text-xs font-bold uppercase tracking-wider hover:border-[#0B1C2D] transition-colors disabled:opacity-60',
};

export const input =
  'w-full px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#C59B27] focus:ring-4 focus:ring-[#C59B27]/15';
