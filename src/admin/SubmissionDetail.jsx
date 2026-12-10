import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FileText, Image as ImageIcon, Mail, Send, Trash2, CheckCircle2 } from 'lucide-react';
import { api, formatMoney } from '../lib/api';
import {
  Card, Spinner, ErrorNote, StatusBadge, PaymentBadge, STATUS_META, PAYMENT_META, fmtDate, fmtBytes, input, btn,
} from './ui';
import PublicPageCard from './PublicPageCard';

const SUBMITTER_LABEL = { agent: 'literary agent', publisher: 'publisher', publicist: 'publicist', family: 'family member', other: 'on the author’s behalf' };

const AUTHOR_EMAIL_STATUSES = ['screening', 'judging', 'gold', 'silver', 'bronze', 'not_awarded', 'declined'];

export default function SubmissionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState('');
  const [form, setForm] = useState({ status: '', paymentStatus: '', notifyAuthor: true, message: '', note: '', adminNotes: '' });

  const load = () =>
    api(`/admin/submissions/${id}`)
      .then((d) => {
        setData(d);
        setForm((f) => ({ ...f, status: d.submission.status, paymentStatus: d.submission.payment_status, adminNotes: d.submission.admin_notes || '' }));
      })
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error && !data) return <ErrorNote error={error} />;
  if (!data) return <Spinner />;

  const { submission: s, files, events, emails } = data;
  const statusChanged = form.status !== s.status;
  const canEmail = statusChanged && AUTHOR_EMAIL_STATUSES.includes(form.status);
  const cover = files.find((f) => f.kind === 'cover');
  const photo = files.find((f) => f.kind === 'author_photo');

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api(`/admin/submissions/${id}`, {
        method: 'PATCH',
        body: {
          status: form.status,
          paymentStatus: form.paymentStatus,
          adminNotes: form.adminNotes,
          note: form.note || undefined,
          notifyAuthor: canEmail && form.notifyAuthor,
          message: form.message || undefined,
        },
      });
      setForm((f) => ({ ...f, note: '', message: '' }));
      setFlash(canEmail && form.notifyAuthor ? 'Saved, and the author has been emailed.' : 'Saved.');
      setTimeout(() => setFlash(''), 4000);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const resend = async () => {
    const r = await api(`/admin/submissions/${id}/resend-confirmation`, { method: 'POST' }).catch((e) => ({ error: e.message }));
    setFlash(r.error ? `Could not resend: ${r.error}` : `Confirmation email ${r.status}.`);
    load();
  };

  const remove = async () => {
    if (!window.confirm(`Delete ${s.reference} “${s.book_title}” and its files permanently? This cannot be undone.`)) return;
    await api(`/admin/submissions/${id}`, { method: 'DELETE' });
    navigate('/admin/submissions');
  };

  const Field = ({ label, children }) =>
    children ? (
      <div>
        <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-400">{label}</dt>
        <dd className="text-sm text-gray-800 mt-0.5 whitespace-pre-line break-words">{children}</dd>
      </div>
    ) : null;

  return (
    <div className="space-y-6">
      <Link to="/admin/submissions" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-[#0B1C2D]">
        <ArrowLeft className="w-4 h-4" /> All submissions
      </Link>

      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0B1C2D] text-white p-6 sm:p-8 flex flex-col sm:flex-row gap-6">
        {cover ? (
          <img src={`/api/admin/files/${cover.id}/download?inline=1`} alt="Book cover" className="w-28 h-40 object-cover rounded-md shadow-xl ring-1 ring-white/20 shrink-0" />
        ) : (
          <div className="w-28 h-40 rounded-md bg-white/10 flex items-center justify-center shrink-0"><ImageIcon className="w-8 h-8 text-white/30" /></div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E2BE53]">{s.reference}</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-1 leading-tight">{s.book_title}</h1>
          {s.subtitle && <p className="font-serif italic text-white/70 text-lg">{s.subtitle}</p>}
          <p className="text-white/70 mt-1">by {s.author_name} · submitted {fmtDate(s.created_at, true)}</p>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <StatusBadge status={s.status} />
            <PaymentBadge status={s.payment_status} />
            {s.checkout_pending && (
              <span className="text-xs font-semibold rounded-full px-2.5 py-1 bg-amber-100 text-amber-800">
                Unfinished checkout: not counted as an entry until paid
              </span>
            )}
            <span className="text-sm font-semibold text-[#E2BE53] ml-1">{formatMoney(s.total_cents, s.currency)}</span>
          </div>
        </div>
        <div className="flex sm:flex-col gap-2 shrink-0">
          <a href={`mailto:${s.email}?subject=${encodeURIComponent(`Your Nexus Book Awards entry ${s.reference}`)}`} className={btn.gold}><Mail className="w-4 h-4" /> Email author</a>
          <button onClick={resend} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-white/25 text-xs font-bold uppercase tracking-wider hover:border-[#E2BE53]"><Send className="w-4 h-4" /> Resend confirmation</button>
        </div>
      </div>

      {flash && (
        <p className="flex items-center gap-2 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 hero-in">
          <CheckCircle2 className="w-4 h-4" /> {flash}
        </p>
      )}
      <ErrorNote error={error} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <Card title="Entry details">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              <Field label="Author">{s.author_name}</Field>
              <Field label="Pen name (shown publicly)">{s.pen_name}</Field>
              <Field label="Submitted by">
                {s.submitter_relationship && s.submitter_relationship !== 'author'
                  ? `${s.submitter_name || 'Unknown'} (${SUBMITTER_LABEL[s.submitter_relationship] || s.submitter_relationship})`
                  : 'The author'}
              </Field>
              <Field label="Email"><a href={`mailto:${s.email}`} className="text-[#9E7918] hover:underline">{s.email}</a></Field>
              <Field label="Phone">{s.phone}</Field>
              <Field label="Publishing path">{s.publisher_type}</Field>
              <Field label="Copyright year">{String(s.copyright_year)}</Field>
              <Field label="ISBN">{s.isbn}</Field>
              <Field label="Magazine cycle">{s.edition_target}</Field>
              <Field label="Based in">
                {s.residence === 'NG' ? 'Nigeria' : s.residence === 'INTL' ? 'Outside Nigeria' : null}
                {s.residence && s.ip_country && ((s.residence === 'NG') !== (s.ip_country === 'NG'))
                  ? ` (note: submitted from ${s.ip_country})` : ''}
              </Field>
              <Field label="Payment method">{{ paystack: 'Paystack (naira)', flutterwave: 'Flutterwave' }[s.payment_provider] || (s.payment_provider === null ? 'Manual / not online' : null)}</Field>
              <Field label="Audiobook">{s.is_audiobook ? `Yes, gift code: ${s.audiobook_gift_code}` : 'No'}</Field>
              <Field label="Purchase links">{s.purchase_links}</Field>
              <Field label="Website & socials">
                {Object.keys(s.social_links || {}).length > 0
                  ? Object.entries(s.social_links).map(([k, url]) => (
                      <a key={k} href={url} target="_blank" rel="noreferrer" className="block text-[#9E7918] hover:underline truncate">{url}</a>
                    ))
                  : s.website_and_socials}
              </Field>
              <Field label="Public page consent">{s.consent_public_page ? 'Yes, may be featured if awarded' : 'No'}</Field>
            </dl>
            <div className="mt-5 pt-5 border-t border-gray-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Categories ({s.categories.length} × {formatMoney(s.fee_per_entry_cents, s.currency)})</p>
              <div className="flex flex-wrap gap-2">
                {s.categories.map((c) => <span key={c} className="px-2.5 py-1 rounded-full bg-[#F1ECE1] text-xs text-[#0B1C2D]">{c}</span>)}
              </div>
            </div>
          </Card>

          <Card title="About the book & author">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Field label="About the book">{s.synopsis}</Field>
              <div className="flex gap-4">
                {photo && <img src={`/api/admin/files/${photo.id}/download?inline=1`} alt="Author" className="w-20 h-20 rounded-full object-cover ring-2 ring-[#C59B27] shrink-0" />}
                <Field label="About the author">{s.author_bio}</Field>
              </div>
            </div>
          </Card>

          <Card title="Files">
            {files.length === 0 ? (
              <p className="text-sm text-gray-500">No files uploaded.</p>
            ) : (
              <ul className="divide-y divide-gray-100 -my-2">
                {files.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-lg bg-[#FAF8F4] border border-gray-200 flex items-center justify-center shrink-0">
                        {f.kind === 'manuscript' ? <FileText className="w-5 h-5 text-[#9E7918]" /> : <ImageIcon className="w-5 h-5 text-[#9E7918]" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B1C2D] truncate">{f.filename}</p>
                        <p className="text-xs text-gray-400">{{ manuscript: 'Book file', cover: 'Cover', author_photo: 'Author photo' }[f.kind]} · {fmtBytes(f.size_bytes)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {/^image\/|pdf$/.test(f.mime_type) && (
                        <a href={`/api/admin/files/${f.id}/download?inline=1`} target="_blank" rel="noreferrer" className={btn.ghost}>View</a>
                      )}
                      <a href={`/api/admin/files/${f.id}/download`} className={btn.primary}><Download className="w-4 h-4" /> Download</a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Emails sent">
            {emails.length === 0 ? (
              <p className="text-sm text-gray-500">No emails yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {emails.map((m) => (
                  <li key={m.id} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-gray-800 truncate">{m.subject}</p>
                      <p className="text-xs text-gray-400">to {m.to_email} · {fmtDate(m.created_at, true)}{m.error && ` · ${m.error}`}</p>
                    </div>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${m.status === 'sent' ? 'bg-emerald-50 text-emerald-700' : m.status === 'failed' ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-600'}`}>{m.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Right column: actions + timeline */}
        <div className="space-y-6">
          <Card title="Update entry">
            <form onSubmit={save} className="space-y-4">
              <label className="block">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Status</span>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={input}>
                  {Object.entries(STATUS_META).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
                </select>
              </label>

              {canEmail && (
                <div className="rounded-xl bg-[#FAF8F4] border border-[#C59B27]/40 p-3 space-y-3 hero-in" style={{ animationDuration: '0.4s' }}>
                  <label className="flex items-center gap-2 text-sm text-[#0B1C2D] font-medium">
                    <input type="checkbox" checked={form.notifyAuthor} onChange={(e) => setForm({ ...form, notifyAuthor: e.target.checked })} />
                    Email the author about this change
                  </label>
                  {form.notifyAuthor && (
                    <textarea
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Optional personal message, e.g. the summary report and judges’ comments"
                      className={input}
                    />
                  )}
                </div>
              )}

              <label className="block">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Payment</span>
                <select value={form.paymentStatus} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })} className={input}>
                  {Object.entries(PAYMENT_META).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Add a timeline note</span>
                <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. Assigned to judge panel B" className={input} />
              </label>

              <label className="block">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Internal notes</span>
                <textarea rows={4} value={form.adminNotes} onChange={(e) => setForm({ ...form, adminNotes: e.target.value })} placeholder="Only visible to the admin team" className={input} />
              </label>

              <button type="submit" disabled={saving} className={`${btn.primary} w-full py-3`}>
                {saving ? 'Saving…' : canEmail && form.notifyAuthor ? 'Save & email author' : 'Save changes'}
              </button>
            </form>
          </Card>

          <PublicPageCard
            submission={s}
            onSaved={load}
            onFlash={(m) => { setFlash(m); setTimeout(() => setFlash(''), 4000); }}
          />

          <Card title="Timeline">
            <ol className="relative border-l border-gray-200 ml-2 space-y-4">
              {events.map((e) => (
                <li key={e.id} className="ml-4">
                  <span className={`absolute -left-[5px] mt-1.5 w-2.5 h-2.5 rounded-full ${e.type === 'status' ? 'bg-[#C59B27]' : e.type === 'payment' ? 'bg-emerald-500' : e.type === 'email' ? 'bg-sky-500' : 'bg-gray-300'}`} />
                  <p className="text-sm text-gray-800">{e.message}</p>
                  <p className="text-xs text-gray-400">{fmtDate(e.created_at, true)}{e.admin_name && ` · ${e.admin_name}`}</p>
                </li>
              ))}
            </ol>
          </Card>

          <button onClick={remove} className="inline-flex items-center gap-2 text-xs font-semibold text-red-600 hover:text-red-800">
            <Trash2 className="w-4 h-4" /> Delete this entry
          </button>
        </div>
      </div>
    </div>
  );
}
