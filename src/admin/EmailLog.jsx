import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { PageTitle, Spinner, ErrorNote, fmtDate } from './ui';

export default function EmailLog() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/admin/emails').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <PageTitle eyebrow="Deliverability" title="Email log" />
      <p className="text-sm text-gray-500 -mt-3 mb-5">Every email the site tried to send. <strong>logged</strong> means SMTP isn’t configured yet, so the email was only printed to the server log.</p>
      <ErrorNote error={error} />
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
        {!items ? (
          <Spinner />
        ) : items.length === 0 ? (
          <p className="text-center text-sm text-gray-500 py-16">No emails yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FAF8F4] text-left text-[11px] uppercase tracking-wider text-gray-500">
                <tr><th className="px-4 py-3">When</th><th className="px-4 py-3">To</th><th className="px-4 py-3">Subject</th><th className="px-4 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtDate(m.created_at, true)}</td>
                    <td className="px-4 py-3 text-gray-700">{m.to_email}</td>
                    <td className="px-4 py-3">
                      {m.submission_id ? <Link to={`/admin/submissions/${m.submission_id}`} className="text-[#0B1C2D] hover:text-[#9E7918]">{m.subject}</Link> : m.subject}
                      {m.error && <p className="text-xs text-red-600">{m.error}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${m.status === 'sent' ? 'bg-emerald-50 text-emerald-700' : m.status === 'failed' ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-600'}`}>{m.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
