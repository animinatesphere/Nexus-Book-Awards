import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { api } from '../lib/api';
import { PageTitle, Spinner, ErrorNote, fmtDate, btn } from './ui';

export default function Subscribers() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/admin/subscribers').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <PageTitle eyebrow="Newsletter" title="Subscribers">
        <a href="/api/admin/subscribers?format=csv" className={btn.ghost}><Download className="w-4 h-4" /> Export CSV</a>
      </PageTitle>
      <ErrorNote error={error} />
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
        {!items ? (
          <Spinner />
        ) : items.length === 0 ? (
          <p className="text-center text-sm text-gray-500 py-16">No subscribers yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#FAF8F4] text-left text-[11px] uppercase tracking-wider text-gray-500">
              <tr><th className="px-4 py-3">Email</th><th className="px-4 py-3">Subscribed</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((s) => (
                <tr key={s.email}>
                  <td className="px-4 py-3 text-[#0B1C2D]">{s.email}</td>
                  <td className="px-4 py-3 text-gray-500">{fmtDate(s.created_at)}</td>
                  <td className="px-4 py-3">{s.unsubscribed_at ? <span className="text-gray-400">Unsubscribed</span> : <span className="text-emerald-700">Active</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
