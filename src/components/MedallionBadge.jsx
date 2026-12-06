import React from 'react';
import { Award } from 'lucide-react';

export default function MedallionBadge({
  tier = 'Gold',
  size = 'md',
  year = '2027',
}) {
  const palettes = {
    Gold: {
      outer: 'from-[#F6E299] via-[#C59B27] to-[#8C6810]',
      inner: 'from-[#0B1C2D] to-[#162F49]',
      text: 'text-[#F6E299]',
      ring: 'border-[#F6E299]/60',
    },
    Silver: {
      outer: 'from-[#F3F4F6] via-[#9CA3AF] to-[#4B5563]',
      inner: 'from-[#0B1C2D] to-[#162F49]',
      text: 'text-[#E5E7EB]',
      ring: 'border-[#E5E7EB]/60',
    },
    Bronze: {
      outer: 'from-[#F3C6A5] via-[#B87333] to-[#6E3F14]',
      inner: 'from-[#0B1C2D] to-[#162F49]',
      text: 'text-[#F3C6A5]',
      ring: 'border-[#F3C6A5]/60',
    },
  };

  const p = palettes[tier] || palettes.Gold;

  const dimensions = {
    sm: 'w-20 h-20 text-[9px]',
    md: 'w-32 h-32 text-xs',
    lg: 'w-44 h-44 text-sm',
  }[size];

  return (
    <div
      className={`relative rounded-full bg-gradient-to-br ${p.outer} p-2 shadow-xl flex items-center justify-center select-none ${dimensions}`}
      aria-label={`Nexus Book Awards ${tier} Medallion`}
    >
      <div
        className={`w-full h-full rounded-full bg-gradient-to-b ${p.inner} border-2 ${p.ring} flex flex-col items-center justify-center text-center px-2`}
      >
        <Award className={`w-5 h-5 mb-0.5 ${p.text}`} />
        <span className={`font-serif font-bold tracking-widest uppercase leading-tight ${p.text}`}>
          Nexus Book
        </span>
        <span className="text-[0.65em] uppercase tracking-[0.2em] text-white/80">
          Awards • {year}
        </span>
        <span className={`mt-1 px-2 py-0.5 rounded-full bg-white/10 font-semibold uppercase tracking-wider text-[0.7em] ${p.text}`}>
          {tier} Medalist
        </span>
      </div>
    </div>
  );
}
