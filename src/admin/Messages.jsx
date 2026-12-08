import React, { useEffect, useState } from 'react';
import { Mail, Check, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { PageTitle, Spinner, ErrorNote, fmtDate, btn } from './ui';

export default function Messages() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const load = () => api('/admin/messages').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const toggle = async (m) => {
    await api(`/admin/messages/${m.id}`, { method: 'PATCH', body: { handled: !m.handled } });
    load();
  };

  return (
    <div>
      <PageTitle eyebrow="Contact form" title="Messages" />
      <ErrorNote error={error} />
      {!items ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="text-center text-sm text-gray-500 py-16 bg-white rounded-2xl border border-gray-200">No messages yet.</p>
      ) : (
        <div className="space-y-3">
          {items.map((m) => (
            <article key={m.id} className={`bg-white rounded-2xl border p-5 shadow-sm transition-opacity ${m.handled ? 'border-gray-200 opacity-60' : 'border-[#C59B27]/50'}`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-serif text-xl font-bold text-[#0B1C2D]">{m.subject}</h2>
                  <p className="text-xs text-gray-500">{m.name} · {m.email} · {fmtDate(m.created_at, true)}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className={btn.gold}><Mail className="w-4 h-4" /> Reply</a>
                  <button onClick={() => toggle(m)} className={btn.ghost}>
                    {m.handled ? <><RotateCcw className="w-4 h-4" /> Reopen</> : <><Check className="w-4 h-4" /> Done</>}
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-700 mt-3 whitespace-pre-line">{m.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
