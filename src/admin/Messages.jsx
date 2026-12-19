import React, { useEffect, useState } from 'react';
import { Mail, Check, RotateCcw, BookOpen, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { PageTitle, Spinner, ErrorNote, fmtDate, btn } from './ui';

export default function Messages() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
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
            <article
              key={m.id}
              // Clicking the card opens the full message; buttons and links keep their own action.
              onClick={(e) => {
                if (e.target.closest('a,button') || window.getSelection()?.toString()) return;
                navigate(`/admin/messages/${m.id}`);
              }}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition cursor-pointer hover:shadow-md ${m.handled ? 'border-gray-200 opacity-60' : 'border-[#C59B27]/50'}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-serif text-xl font-bold text-[#0B1C2D] flex items-center gap-1">{m.subject} <ChevronRight className="w-4 h-4 text-gray-400" /></h2>
                  <p className="text-xs text-gray-500">{m.name} · {m.email} · {fmtDate(m.created_at, true)}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className={btn.gold}><Mail className="w-4 h-4" /> Reply</a>
                  <button onClick={() => toggle(m)} className={btn.ghost}>
                    {m.handled ? <><RotateCcw className="w-4 h-4" /> Reopen</> : <><Check className="w-4 h-4" /> Done</>}
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-700 mt-3 whitespace-pre-line line-clamp-2">{m.message}</p>
              {m.entries > 0 && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E7918] bg-[#FAF8F4] rounded-full px-2.5 py-1">
                  <BookOpen className="w-3.5 h-3.5" /> {m.entries} entr{m.entries === 1 ? 'y' : 'ies'} from this sender
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
