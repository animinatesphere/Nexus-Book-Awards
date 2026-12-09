import React, { useEffect, useState } from 'react';
import { ExternalLink, Globe, EyeOff, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { api } from '../lib/api';
import { Card, input, btn } from './ui';

// Keep in step with server/socials.js SOCIAL_PLATFORMS.
const SOCIALS = [
  ['website', 'Website'], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['x', 'Twitter / X'],
  ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn'], ['threads', 'Threads'],
  ['goodreads', 'Goodreads'], ['amazonAuthor', 'Amazon author page'],
];
const MEDALS = ['gold', 'silver', 'bronze'];

const fromSubmission = (s) => ({
  bookTitle: s.book_title || '',
  authorName: s.author_name || '',
  penName: s.pen_name || '',
  subtitle: s.subtitle || '',
  synopsis: s.synopsis || '',
  authorBio: s.author_bio || '',
  purchaseLinks: s.purchase_links || '',
  socials: Object.fromEntries(SOCIALS.map(([k]) => [k, s.social_links?.[k] || ''])),
});

/**
 * Controls the public book + author pages for one entry:
 * publish/unpublish, and tidy the public text before it goes live.
 */
export default function PublicPageCard({ submission: s, onSaved, onFlash }) {
  const [form, setForm] = useState(() => fromSubmission(s));
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => setForm(fromSubmission(s)), [s]);

  const isMedal = MEDALS.includes(s.status);
  const canPublish = s.status !== 'declined';

  const patch = async (body, message) => {
    setBusy(true);
    setError('');
    try {
      await api(`/admin/submissions/${s.id}`, { method: 'PATCH', body });
      onFlash?.(message);
      await onSaved?.();
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const saveDetails = (e) => {
    e.preventDefault();
    patch({ ...form, socials: form.socials }, 'Public details saved.');
  };

  const togglePublish = () => {
    if (s.is_published) {
      if (!window.confirm('Remove this book and its author page from the website?')) return;
      return patch({ isPublished: false }, 'Removed from the website.');
    }
    if (!s.consent_public_page && !window.confirm('The author did NOT tick “feature my book” on the entry form. Publish anyway?')) return;
    patch({ isPublished: true, notifyPublished: notify }, notify ? 'Published, and the author has been emailed.' : 'Published on the website.');
  };

  const setSocial = (k, v) => setForm((f) => ({ ...f, socials: { ...f.socials, [k]: v } }));

  return (
    <Card
      title="Public page"
      action={
        s.is_published ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Live
          </span>
        ) : (
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Not live</span>
        )
      }
    >
      <div className="space-y-4">
        <p className={`flex items-start gap-2 text-xs rounded-lg px-3 py-2 ${s.consent_public_page ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>
          {s.consent_public_page ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          {s.consent_public_page ? 'Author agreed to be featured if awarded.' : 'Author did not agree to a public page. Ask them before publishing.'}
        </p>

        {s.is_published && (
          <div className="flex flex-col gap-1.5 text-sm">
            <a href={`/books/${s.book_slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#9E7918] font-semibold hover:underline">
              <ExternalLink className="w-4 h-4" /> /books/{s.book_slug}
            </a>
            <a href={`/authors/${s.author_slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#9E7918] font-semibold hover:underline">
              <ExternalLink className="w-4 h-4" /> /authors/{s.author_slug}
            </a>
          </div>
        )}

        {!s.is_published && canPublish && !isMedal && (
          <p className="text-xs text-gray-500">Tip: set the status to Gold, Silver or Bronze first so the page shows the right seal.</p>
        )}

        {!s.is_published && canPublish && (
          <label className="flex items-center gap-2 text-sm text-[#0B1C2D]">
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
            Email the author a link to their page
          </label>
        )}

        <button
          type="button"
          disabled={busy || (!canPublish && !s.is_published)}
          onClick={togglePublish}
          className={`${s.is_published ? btn.ghost : btn.gold} w-full py-3 disabled:opacity-50`}
        >
          {s.is_published ? <><EyeOff className="w-4 h-4" /> Unpublish</> : <><Globe className="w-4 h-4" /> Publish to website</>}
        </button>
        {!canPublish && <p className="text-xs text-gray-500">Declined entries can't be published.</p>}

        <div className="pt-3 border-t border-gray-100">
          {!editing ? (
            <button type="button" onClick={() => setEditing(true)} className="text-xs font-semibold text-[#9E7918] hover:underline">
              Edit public text &amp; social links
            </button>
          ) : (
            <form onSubmit={saveDetails} className="space-y-3">
              <p className="text-xs text-gray-500">Fix typos or tidy the text before it goes live. Changes show on the public pages straight away.</p>
              <Labeled label="Book title"><input className={input} value={form.bookTitle} onChange={(e) => setForm({ ...form, bookTitle: e.target.value })} required /></Labeled>
              <Labeled label="Subtitle"><input className={input} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></Labeled>
              <Labeled label="Pen name (shown instead of the real name)"><input className={input} value={form.penName} onChange={(e) => setForm({ ...form, penName: e.target.value })} /></Labeled>
              <Labeled label="Author name"><input className={input} value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} required /></Labeled>
              <Labeled label="About the book"><textarea rows={5} className={input} value={form.synopsis} onChange={(e) => setForm({ ...form, synopsis: e.target.value })} /></Labeled>
              <Labeled label="About the author"><textarea rows={4} className={input} value={form.authorBio} onChange={(e) => setForm({ ...form, authorBio: e.target.value })} /></Labeled>
              <Labeled label="Purchase links"><input className={input} value={form.purchaseLinks} onChange={(e) => setForm({ ...form, purchaseLinks: e.target.value })} /></Labeled>
              <div className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-600">Social links</span>
                {SOCIALS.map(([k, label]) => (
                  <div key={k} className="flex items-center gap-2">
                    <span className="w-28 shrink-0 text-xs text-gray-500">{label}</span>
                    <input className={input} value={form.socials[k]} onChange={(e) => setSocial(k, e.target.value)} placeholder="Link or @handle" />
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={busy} className={`${btn.primary} flex-1`}>{busy ? 'Saving…' : 'Save public details'}</button>
                <button type="button" onClick={() => { setForm(fromSubmission(s)); setEditing(false); }} className={btn.ghost}>Cancel</button>
              </div>
            </form>
          )}
        </div>
        {error && <p className="text-xs text-red-700">{error}</p>}
      </div>
    </Card>
  );
}

function Labeled({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">{label}</span>
      {children}
    </label>
  );
}
