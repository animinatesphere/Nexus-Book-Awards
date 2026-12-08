import React from 'react';

/*
 * Official Nexus Book Award seal (artwork in /public/images/medals).
 * A soft light sweep passes over the seal; it's clipped to the seal's shape
 * using the image itself as a CSS mask, so it never spills onto the background.
 */
const SIZES = {
  xs: 'w-14 h-14',
  sm: 'w-24 h-24',
  md: 'w-36 h-36',
  lg: 'w-48 h-48',
  xl: 'w-60 h-60 sm:w-72 sm:h-72',
};

export const MEDAL_SRC = {
  Gold: '/images/medals/gold.webp',
  Silver: '/images/medals/silver.webp',
  Bronze: '/images/medals/bronze.webp',
};

export default function MedallionBadge({ tier = 'Gold', size = 'md', shine = true, className = '' }) {
  const key = MEDAL_SRC[tier] ? tier : 'Gold';
  const small = size === 'xs' || size === 'sm';
  const src = small ? MEDAL_SRC[key].replace('.webp', '-sm.webp') : MEDAL_SRC[key];

  return (
    <div className={`relative shrink-0 select-none ${SIZES[size] || SIZES.md} ${className}`}>
      <img
        src={src}
        alt={`Nexus Book Award ${key} Winner seal`}
        width={small ? 320 : 640}
        height={small ? 320 : 640}
        loading="lazy"
        decoding="async"
        draggable="false"
        className="w-full h-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]"
      />
      {shine && (
        <span
          aria-hidden="true"
          className="medal-shine absolute inset-0"
          style={{ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` }}
        />
      )}
    </div>
  );
}
