import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { api, formatMoney } from '../lib/api';
import { PageTitle, Spinner, ErrorNote, StatusBadge, PaymentBadge, STATUS_META, PAYMENT_META, fmtDate, input, btn } from './ui';
import { DEADLINES } from '../data/nexusContent';

export default function Submissions() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState(params.get('q') || '');

  const filters = Object.fromEntries(params.entries());
  const qs = params.toString();

  useEffect(() => {
    setData(null);
    api(`/admin/submissions?${qs}`).then(setData).catch((e) => setError(e.message));
  }, [qs]);

  // Debounced search box
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get('q') || '') !== q) update({ q, page: '' });
    }, 350);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  function update(patch) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) v ? next.set(k, v) : next.delete(k);
    setParams(next);
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const select = `${input} sm:w-auto`;

  return (
    <div>
      <PageTitle eyebrow="Entries" title="Submissions">
        <a href={`/api/admin/submissions.csv?${qs}`} className={btn.ghost}>
          <Download className="w-4 h-4" /> Export CSV
        </a>
      </PageTitle>

      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-4 mb-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reference, author, email or title…" className={`${input} pl-9`} />
        </div>
        <select value={filters.status || ''} onChange={(e) => update({ status: e.target.value, page: '' })} className={select}>
          <option value="">All statuses</option>
          {Object.entries(STATUS_META).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
        </select>
        <select value={filters.payment || ''} onChange={(e) => update({ payment: e.target.value, page: '' })} className={select}>
          <option value="">All payments</option>
          {Object.entries(PAYMENT_META).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
          <option value="unfinished">Unfinished checkout (never paid)</option>
        </select>
        <select value={filters.cycle || ''} onChange={(e) => update({ cycle: e.target.value, page: '' })} className={select}>
          <option value="">All cycles</option>
          {DEADLINES.map((d) => <option key={d.edition} value={d.edition}>{d.edition}</option>)}
        </select>
      </div>

      <ErrorNote error={error} />

      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
        {!data ? (
          <Spinner />
        ) : data.items.length === 0 ? (
          <p className="text-center text-sm text-gray-500 py-16">No submissions match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FAF8F4] text-left text-[11px] uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Book</th>
                  <th className="px-4 py-3 font-semibold">Author</th>
                  <th className="px-4 py-3 font-semibold">Categories</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.items.map((s) => (
                  <tr
                    key={s.id}
                    // Whole row opens the entry; the title stays a real link for keyboard and new-tab clicks.
                    onClick={(e) => {
                      if (e.target.closest('a') || window.getSelection()?.toString()) return;
                      navigate(`/admin/submissions/${s.id}`);
                    }}
                    className="cursor-pointer hover:bg-[#FAF8F4] transition-colors"
                  >
                    <td className="px-4 py-3">
                      <Link to={`/admin/submissions/${s.id}`} className="font-semibold text-[#0B1C2D] hover:text-[#9E7918]">{s.book_title}</Link>
                      <p className="text-xs text-gray-400">
                        {s.reference}
                        {s.is_published && <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">Live</span>}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-800">{s.author_name}</p>
                      <p className="text-xs text-gray-400">{s.email}</p>
                    </td>
                    <td className="px-4 py-3 max-w-[260px]">
                      <p className="truncate text-gray-700" title={s.categories.join('\n')}>{s.categories[0]}</p>
                      {s.categories.length > 1 && <p className="text-xs text-gray-400">+{s.categories.length - 1} more</p>}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0B1C2D] whitespace-nowrap">{formatMoney(s.total_cents, s.currency)}</td>
                    <td className="px-4 py-3"><PaymentBadge status={s.payment_status} /></td>
                    <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtDate(s.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.total > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-xs text-gray-500">
            <span>{data.total} submission{data.total !== 1 && 's'}</span>
            <div className="flex items-center gap-2">
              <button disabled={data.page <= 1} onClick={() => update({ page: String(data.page - 1) })} className="p-1.5 rounded border border-gray-200 disabled:opacity-40" aria-label="Previous page"><ChevronLeft className="w-4 h-4" /></button>
              <span>Page {data.page} of {pages}</span>
              <button disabled={data.page >= pages} onClick={() => update({ page: String(data.page + 1) })} className="p-1.5 rounded border border-gray-200 disabled:opacity-40" aria-label="Next page"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
