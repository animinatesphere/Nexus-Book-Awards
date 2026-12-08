import React, { useState } from 'react';
import { Link2, Check } from 'lucide-react';

/** Share links for a page: WhatsApp, X, Facebook, LinkedIn and copy-to-clipboard. */
export default function ShareButtons({ title, light = false }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const text = encodeURIComponent(title);
  const u = encodeURIComponent(url);
  const links = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${text}%20${u}` },
    { label: 'X', href: `https://twitter.com/intent/tweet?text=${text}&url=${u}` },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  ];
  const cls = light
    ? 'border-white/25 text-white hover:border-[#E2BE53] hover:text-[#E2BE53]'
    : 'border-gray-300 text-[#0B1C2D] hover:border-[#0B1C2D]';
  return (
    <div className="flex flex-wrap items-center gap-2">
      {links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${cls}`}>
          {l.label}
        </a>
      ))}
      <button
        type="button"
        onClick={() => navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${cls}`}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy link'}
      </button>
    </div>
  );
}
