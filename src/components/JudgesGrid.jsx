import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

// One shared request per page load (About and Judges pages both use it).
let cache = null;
export const loadJudges = () => (cache ??= api('/judges').then((d) => d.items).catch((e) => { cache = null; throw e; }));

function JudgeCard({ judge, dark }) {
  const [open, setOpen] = useState(false);
  const long = judge.bio.length > 260;
  return (
    <article className={`rounded-2xl overflow-hidden flex flex-col ${dark ? 'bg-[#142B42] border border-[#C59B27]/30' : 'bg-white border border-gray-200 shadow-sm lift'}`}>
      <div className="aspect-square bg-[#0B1C2D] overflow-hidden">
        {judge.photoUrl ? (
          <img src={judge.photoUrl} alt={`Portrait of ${judge.name}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-serif text-5xl font-bold text-[#E2BE53]">{initials(judge.name)}</div>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <h3 className={`font-serif text-xl font-bold ${dark ? 'text-white' : 'text-[#0B1C2D]'}`}>{judge.name}</h3>
        {judge.role && <p className={`text-xs font-bold uppercase tracking-wider mt-1 ${dark ? 'text-[#E2BE53]' : 'text-[#9E7918]'}`}>{judge.role}</p>}
        {judge.bio && (
          <>
            <p className={`text-sm leading-relaxed mt-3 whitespace-pre-line ${dark ? 'text-white/80' : 'text-gray-600'} ${open || !long ? '' : 'line-clamp-5'}`}>{judge.bio}</p>
            {long && (
              <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className={`mt-2 self-start text-xs font-bold uppercase tracking-wider ${dark ? 'text-[#E2BE53]' : 'text-[#9E7918]'} hover:underline`}
              >
                {open ? 'Show less' : 'Read full bio'}
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}

/**
 * Judges added in Admin → Judges.
 * limit: show only the first N. dark: styling for dark sections.
 * Renders nothing until loaded, and nothing at all when there are no judges,
 * unless `empty` is given (shown when the list is empty).
 */
export default function JudgesGrid({ limit, dark = false, empty = null, children }) {
  const [judges, setJudges] = useState(null);
  useEffect(() => {
    loadJudges().then(setJudges).catch(() => setJudges([]));
  }, []);
  if (!judges) return null;
  if (judges.length === 0) return empty;
  const shown = limit ? judges.slice(0, limit) : judges;
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {shown.map((j) => <JudgeCard key={j.id} judge={j} dark={dark} />)}
      </div>
      {children?.(judges)}
    </>
  );
}
