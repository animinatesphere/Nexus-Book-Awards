import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Layers, DollarSign, Clock, MessageSquare, ArrowRight } from 'lucide-react';
import { api, formatMoney } from '../lib/api';
import { Card, PageTitle, Spinner, ErrorNote, StatusBadge, PaymentBadge, STATUS_META, fmtDate } from './ui';
import { CountUp } from '../components/Motion';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <ErrorNote error={error} />;
  if (!data) return <Spinner />;

  const { totals, byStatus, daily, topCategories, recent, byCycle, unreadMessages } = data;
  const maxDaily = Math.max(1, ...daily.map((d) => d.n));
  const pipeline = ['received', 'screening', 'judging'];
  const decided = ['gold', 'silver', 'bronze', 'not_awarded', 'declined'];

  const stats = [
    { label: 'Submissions', value: totals.submissions, icon: BookOpen, note: `${totals.last_7_days} in the last 7 days` + (totals.unfinished ? ` · ${totals.unfinished} unfinished checkout${totals.unfinished === 1 ? '' : 's'} not counted` : '') },
    { label: 'Category entries', value: totals.entries, icon: Layers, note: 'One book can enter several' },
    {
      label: 'Paid (USD)', value: Number(totals.paid_cents) / 100, money: true, icon: DollarSign,
      note: `${formatMoney(Number(totals.unpaid_cents))} awaiting`
        + (Number(totals.paid_ngn) || Number(totals.unpaid_ngn)
          ? ` · Naira: ${formatMoney(Number(totals.paid_ngn), 'NGN')} paid, ${formatMoney(Number(totals.unpaid_ngn), 'NGN')} awaiting`
          : ''),
    },
    { label: 'Awaiting review', value: pipeline.reduce((n, s) => n + (byStatus[s] || 0), 0), icon: Clock, note: 'Received, screening or judging' },
  ];

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Overview" title="Dashboard">
        {unreadMessages > 0 && (
          <Link to="/admin/messages" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-[#C59B27]/50 text-xs font-semibold text-[#0B1C2D]">
            <MessageSquare className="w-4 h-4 text-[#9E7918]" /> {unreadMessages} unread message{unreadMessages > 1 && 's'}
          </Link>
        )}
      </PageTitle>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, note, money }, i) => (
          <div key={label} className="hero-in bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">{label}</p>
              <span className="w-9 h-9 rounded-lg bg-[#0B1C2D] text-[#E2BE53] flex items-center justify-center"><Icon className="w-4 h-4" /></span>
            </div>
            <p className="font-serif text-4xl font-bold text-[#0B1C2D] mt-2">
              <CountUp to={value} prefix={money ? '$' : ''} decimals={money ? 2 : 0} duration={1000} />
            </p>
            <p className="text-xs text-gray-500 mt-1">{note}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Submissions, last 30 days" className="xl:col-span-2">
          <div className="flex items-end gap-1 h-44">
            {daily.map((d) => (
              <div key={d.day} className="group relative flex-1 flex flex-col justify-end h-full">
                <div
                  className="rounded-t bg-gradient-to-t from-[#9E7918] to-[#E2BE53] transition-all duration-700 hover:opacity-80 min-h-[2px]"
                  style={{ height: `${(d.n / maxDaily) * 100}%` }}
                />
                <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#0B1C2D] px-2 py-1 text-[10px] text-white opacity-0 group-hover:opacity-100">
                  {fmtDate(d.day)}: {d.n}
                </span>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[11px] text-gray-400 mt-2">
            <span>{fmtDate(daily[0].day)}</span>
            <span>Today</span>
          </div>
        </Card>

        <Card title="Pipeline">
          <div className="space-y-3">
            {[...pipeline, ...decided].map((s) => {
              const n = byStatus[s] || 0;
              const pct = totals.submissions ? (n / totals.submissions) * 100 : 0;
              return (
                <Link key={s} to={`/admin/submissions?status=${s}`} className="block group">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700 group-hover:text-[#9E7918]">{STATUS_META[s].label}</span>
                    <span className="font-semibold text-[#0B1C2D]">{n}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-gray-100 mt-1 overflow-hidden">
                    <div className="h-full rounded-full bg-[#C59B27] transition-all duration-700" style={{ width: `${pct}%` }} />
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card
          title="Latest entries"
          className="xl:col-span-2"
          action={<Link to="/admin/submissions" className="text-xs font-bold uppercase tracking-wider text-[#9E7918] inline-flex items-center gap-1">All <ArrowRight className="w-3.5 h-3.5" /></Link>}
        >
          {recent.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">No entries yet. They’ll appear here as soon as authors submit.</p>
          ) : (
            <ul className="divide-y divide-gray-100 -my-2">
              {recent.map((s) => (
                <li key={s.id}>
                  <Link to={`/admin/submissions/${s.id}`} className="flex items-center justify-between gap-4 py-3 hover:bg-[#FAF8F4] -mx-2 px-2 rounded-lg">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0B1C2D] truncate">{s.book_title}</p>
                      <p className="text-xs text-gray-500 truncate">{s.author_name} · {s.reference} · {fmtDate(s.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <PaymentBadge status={s.payment_status} />
                      <StatusBadge status={s.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Top categories">
            {topCategories.length === 0 ? (
              <p className="text-sm text-gray-500">No data yet.</p>
            ) : (
              <ol className="space-y-2 text-sm">
                {topCategories.map((c, i) => (
                  <li key={c.category} className="flex justify-between gap-3">
                    <span className="text-gray-700 truncate"><span className="text-[#9E7918] font-bold mr-2">{i + 1}</span>{c.category}</span>
                    <span className="font-semibold text-[#0B1C2D]">{c.n}</span>
                  </li>
                ))}
              </ol>
            )}
          </Card>
          <Card title="By magazine cycle">
            {byCycle.length === 0 ? (
              <p className="text-sm text-gray-500">No data yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {byCycle.map((c) => (
                  <li key={c.cycle} className="flex justify-between gap-3">
                    <span className="text-gray-700">{c.cycle}</span>
                    <span className="font-semibold text-[#0B1C2D]">{c.n}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
