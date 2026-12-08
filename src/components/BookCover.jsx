import React, { useState } from 'react';
import MedallionBadge from './MedallionBadge';

const TIER = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };
const FALLBACK_BG = [
  'from-[#0B1C2D] via-[#1B3654] to-[#0E2439]',
  'from-[#2C241D] via-[#4A3B2C] to-[#1F1914]',
  'from-[#3A1D28] via-[#592B3B] to-[#261219]',
  'from-[#14362B] via-[#1E5241] to-[#0D241C]',
];

/** A book cover: the uploaded cover image, or a typographic stand-in, plus the medal seal. */
export default function BookCover({ book, className = '', sealSize = 'sm', showSeal = true, tilt = true }) {
  const [failed, setFailed] = useState(false);
  const bg = FALLBACK_BG[(book.title?.length || 0) % FALLBACK_BG.length];
  return (
    <div className={`relative ${className}`}>
      <div
        className={`${tilt ? 'book-3d' : ''} relative aspect-[2/3] rounded-r-lg rounded-l-sm overflow-hidden shadow-[12px_16px_30px_-10px_rgba(11,28,45,0.55)] bg-gradient-to-br ${bg}`}
      >
        {book.coverUrl && !failed ? (
          <img
            src={book.coverUrl}
            alt={`Cover of ${book.title}`}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 p-5 flex flex-col justify-end text-white">
            <div className="h-px w-10 bg-[#E2BE53] mb-3" />
            <p className="font-serif text-xl font-bold leading-snug">{book.title}</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/70 mt-2">{book.authorName}</p>
          </div>
        )}
        <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/35 to-transparent" />
      </div>
      {showSeal && book.medal && (
        <div className="absolute -right-3 -bottom-3 rotate-[-8deg] transition-transform duration-500 group-hover:rotate-0 group-hover:scale-110">
          <MedallionBadge tier={TIER[book.medal]} size={sealSize} />
        </div>
      )}
    </div>
  );
}

export const MEDAL_LABEL = { gold: 'Gold Medalist', silver: 'Silver Medalist', bronze: 'Bronze Medalist' };
