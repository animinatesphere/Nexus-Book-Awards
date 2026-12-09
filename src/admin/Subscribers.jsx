import React, { useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { PageTitle, Spinner, ErrorNote, fmtDate, btn } from './ui';

const SOURCE_LABEL = { home: 'Home page', footer: 'Footer', medalists: 'Medalists page' };

export default function Subscribers() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('active'); // active | all

  const load = () => api('/admin/subscribers').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const remove = async (s) => {
    if (!window.confirm(`Delete ${s.email} from the list completely? Use this for "please delete my data" requests.`)) return;
    await api(`/admin/subscribers/${s.id}`, { method: 'DELETE' }).catch((e) => setError(e.message));
    load();
  };

  const active = items?.filter((s) => !s.unsubscribed_at) || [];
  const shown = filter === 'active' ? active : items || [];

  return (
    <div>
      <PageTitle eyebrow="Newsletter" title="Subscribers">
        <a href="/api/admin/subscribers?format=csv" className={btn.ghost}><Download className="w-4 h-4" /> Export CSV</a>
      </PageTitle>
      <ErrorNote error={error} />

      {items && (
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <p className="text-sm text-gray-600">
            <strong className="text-[#0B1C2D] text-lg">{active.length}</strong> active · {items.length - active.length} unsubscribed
          </p>
          <div className="ml-auto inline-flex rounded-lg border border-gray-200 bg-white p-1 text-xs font-semibold">
            {[['active', 'Active'], ['all', 'Everyone']].map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`px-3 py-1.5 rounded-md ${filter === k ? 'bg-[#0B1C2D] text-[#E2BE53]' : 'text-gray-600 hover:text-[#0B1C2D]'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-x-auto">
        {!items ? (
          <Spinner />
        ) : shown.length === 0 ? (
          <p className="text-center text-sm text-gray-500 py-16">No subscribers yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#FAF8F4] text-left text-[11px] uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Signed up on</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {shown.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 text-[#0B1C2D]">{s.email}</td>
                  <td className="px-4 py-3 text-gray-600">{s.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{SOURCE_LABEL[s.source] || s.source || '—'}</td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtDate(s.created_at)}</td>
                  <td className="px-4 py-3">{s.unsubscribed_at ? <span className="text-gray-400">Unsubscribed</span> : <span className="text-emerald-700">Active</span>}</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => remove(s)} className="text-gray-400 hover:text-red-600" aria-label={`Delete ${s.email}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
