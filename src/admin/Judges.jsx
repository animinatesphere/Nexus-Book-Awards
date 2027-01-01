import React, { useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, ImagePlus, X, Eye, EyeOff, ExternalLink, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { PageTitle, Spinner, ErrorNote, btn, input } from './ui';

const EMPTY = { name: '', role: '', bio: '', isPublished: true };
const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

/* Shrinks a chosen photo to at most 800px on its longest side before upload,
   so large phone photos upload fast and pages stay light. */
function resizePhoto(file) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error('Please choose a JPG, PNG or WebP image.'));
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 800 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      let data = canvas.toDataURL('image/webp', 0.85);
      if (!data.startsWith('data:image/webp')) data = canvas.toDataURL('image/jpeg', 0.85); // Safari can't make WebP
      resolve(data);
    };
    img.onerror = () => reject(new Error('That image could not be read. Try another file.'));
    img.src = URL.createObjectURL(file);
  });
}

function JudgeForm({ judge, onSaved, onCancel }) {
  const [form, setForm] = useState(judge ? { name: judge.name, role: judge.role || '', bio: judge.bio || '', isPublished: judge.is_published } : EMPTY);
  // photo: undefined = unchanged, null = removed, 'data:…' = new
  const [photo, setPhoto] = useState(undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);
  const preview = photo === undefined ? judge?.photoUrl : photo;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setError('');
      setPhoto(await resizePhoto(file));
    } catch (err) {
      setError(err.message);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = { ...form };
      if (photo === null) body.photo = null;
      else if (photo) body.photo = { data: photo };
      const r = judge
        ? await api(`/admin/judges/${judge.id}`, { method: 'PUT', body })
        : await api('/admin/judges', { method: 'POST', body });
      onSaved(r.judge);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="bg-white rounded-2xl border border-[#C59B27]/50 shadow-sm p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold text-[#0B1C2D]">{judge ? `Edit ${judge.name}` : 'Add a judge'}</h2>
        <button type="button" onClick={onCancel} className="text-gray-400 hover:text-[#0B1C2D]" aria-label="Close"><X className="w-5 h-5" /></button>
      </div>
      <ErrorNote error={error} />

      <div className="flex flex-col sm:flex-row gap-6">
        <div className="shrink-0 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-36 h-36 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 hover:border-[#C59B27] bg-[#FAF8F4] flex items-center justify-center"
            aria-label={preview ? 'Change photo' : 'Upload photo'}
          >
            {preview ? <img src={preview} alt="" className="w-full h-full object-cover" /> : (
              <span className="flex flex-col items-center gap-1 text-xs text-gray-500"><ImagePlus className="w-7 h-7 text-[#C59B27]" /> Upload photo</span>
            )}
          </button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="hidden" />
          <div className="flex gap-3 text-xs">
            <button type="button" onClick={() => fileRef.current?.click()} className="font-semibold text-[#9E7918] hover:underline">{preview ? 'Change' : 'Choose file'}</button>
            {preview && <button type="button" onClick={() => setPhoto(null)} className="text-gray-500 hover:text-red-600">Remove</button>}
          </div>
          <p className="text-[11px] text-gray-400 text-center w-36">Square photos look best. JPG, PNG or WebP.</p>
        </div>

        <div className="flex-1 space-y-4">
          <label className="block">
            <span className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Name *</span>
            <input value={form.name} onChange={set('name')} required minLength={2} maxLength={120} className={input} placeholder="e.g. Dr. Nneka Oluoha" />
          </label>
          <label className="block">
            <span className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Role or title <span className="font-normal normal-case text-gray-400">(optional)</span></span>
            <input value={form.role} onChange={set('role')} maxLength={120} className={input} placeholder="e.g. Author & Literary Editor" />
          </label>
          <label className="block">
            <span className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Bio</span>
            <textarea value={form.bio} onChange={set('bio')} rows={7} maxLength={3000} className={input} placeholder="A short introduction: background, books, experience…" />
            <span className="block text-right text-[11px] text-gray-400 mt-1">{form.bio.length}/3000</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={form.isPublished} onChange={set('isPublished')} className="w-4 h-4 accent-[#C59B27]" />
            Show on the website
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
        <button type="button" onClick={onCancel} className={btn.ghost}>Cancel</button>
        <button type="submit" disabled={saving} className={btn.gold}>
          {saving && <Loader2 className="w-4 h-4 animate-spin" />} {judge ? 'Save changes' : 'Add judge'}
        </button>
      </div>
    </form>
  );
}

export default function Judges() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | judge

  const load = () => api('/admin/judges').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const move = async (i, dir) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    await api('/admin/judges/reorder', { method: 'POST', body: { ids: next.map((j) => j.id) } }).catch((e) => setError(e.message));
  };
  const remove = async (j) => {
    if (!window.confirm(`Delete ${j.name}? This removes them from the website.`)) return;
    await api(`/admin/judges/${j.id}`, { method: 'DELETE' }).catch((e) => setError(e.message));
    load();
  };
  const saved = () => {
    setEditing(null);
    load();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageTitle eyebrow="Website" title="Judges">
        <a href="/judges" target="_blank" rel="noopener noreferrer" className={btn.ghost}><ExternalLink className="w-4 h-4" /> View page</a>
        {!editing && <button type="button" onClick={() => setEditing('new')} className={btn.gold}><Plus className="w-4 h-4" /> Add judge</button>}
      </PageTitle>
      <ErrorNote error={error} />

      {editing && <JudgeForm key={editing === 'new' ? 'new' : editing.id} judge={editing === 'new' ? null : editing} onSaved={saved} onCancel={() => setEditing(null)} />}

      {!items ? (
        <Spinner />
      ) : items.length === 0 ? (
        !editing && (
          <div className="text-center bg-white rounded-2xl border border-gray-200 py-16 px-6">
            <p className="text-gray-600">No judges yet. Add your first judge and they’ll appear on the Judges and About pages.</p>
            <button type="button" onClick={() => setEditing('new')} className={`${btn.gold} mt-4`}><Plus className="w-4 h-4" /> Add judge</button>
          </div>
        )
      ) : (
        <ul className="bg-white rounded-2xl border border-gray-200/80 shadow-sm divide-y divide-gray-100">
          {items.map((j, i) => (
            <li
              key={j.id}
              onClick={(e) => {
                if (e.target.closest('button,a')) return;
                setEditing(j);
                window.scrollTo?.({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center gap-4 p-4 cursor-pointer hover:bg-[#FAF8F4] ${j.is_published ? '' : 'opacity-60'}`}
            >
              <div className="flex flex-col">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="p-1 text-gray-400 hover:text-[#0B1C2D] disabled:opacity-20" aria-label={`Move ${j.name} up`}><ArrowUp className="w-4 h-4" /></button>
                <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="p-1 text-gray-400 hover:text-[#0B1C2D] disabled:opacity-20" aria-label={`Move ${j.name} down`}><ArrowDown className="w-4 h-4" /></button>
              </div>
              {j.photoUrl ? (
                <img src={j.photoUrl} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-[#0B1C2D] text-[#E2BE53] font-serif font-bold flex items-center justify-center shrink-0">{initials(j.name)}</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#0B1C2D] truncate">{j.name}</p>
                {j.role && <p className="text-xs text-[#9E7918] truncate">{j.role}</p>}
                <p className="text-xs text-gray-500 line-clamp-1">{j.bio || 'No bio yet'}</p>
              </div>
              <span className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold rounded-full px-2 py-0.5 ${j.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {j.is_published ? <><Eye className="w-3 h-3" /> Shown</> : <><EyeOff className="w-3 h-3" /> Hidden</>}
              </span>
              {j.is_published && (
                <a href={`/judges/${j.slug || j.id}`} target="_blank" rel="noopener noreferrer" className="p-2 text-gray-400 hover:text-[#0B1C2D]" aria-label={`View ${j.name}'s profile on the website`}><ExternalLink className="w-4 h-4" /></a>
              )}
              <button type="button" onClick={() => { setEditing(j); window.scrollTo?.({ top: 0, behavior: 'smooth' }); }} className="p-2 text-gray-400 hover:text-[#0B1C2D]" aria-label={`Edit ${j.name}`}><Pencil className="w-4 h-4" /></button>
              <button type="button" onClick={() => remove(j)} className="p-2 text-gray-400 hover:text-red-600" aria-label={`Delete ${j.name}`}><Trash2 className="w-4 h-4" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
