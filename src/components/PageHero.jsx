import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/**
 * Photo-backed page header with slow Ken Burns zoom and staggered text entrance.
 */
export default function PageHero({ eyebrow, title, subtitle, image, crumb, children, aside }) {
  return (
    <section className="relative isolate overflow-hidden bg-[#0B1C2D] text-white">
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover animate-kenburns"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B1C2D] via-[#0B1C2D]/90 to-[#0B1C2D]/55" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B1C2D] via-transparent to-transparent" />
      <div className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-[#C59B27]/20 blur-3xl animate-float-slow" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className={aside ? 'lg:col-span-7' : 'lg:col-span-9'}>
            {crumb && (
              <nav className="hero-in flex items-center gap-1.5 text-xs text-white/60 mb-5" style={{ animationDelay: '0ms' }}>
                <Link to="/" className="hover:text-[#E2BE53] transition-colors">Home</Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-white/90">{crumb}</span>
              </nav>
            )}
            {eyebrow && (
              <p className="hero-in inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#E2BE53]" style={{ animationDelay: '80ms' }}>
                <span className="h-px w-10 bg-[#E2BE53]" /> {eyebrow}
              </p>
            )}
            <h1 className="hero-in font-serif text-4xl sm:text-5xl lg:text-6xl font-bold mt-4 leading-[1.05]" style={{ animationDelay: '160ms' }}>
              {title}
            </h1>
            {subtitle && (
              <p className="hero-in text-white/80 max-w-2xl mt-5 text-base sm:text-lg leading-relaxed" style={{ animationDelay: '260ms' }}>
                {subtitle}
              </p>
            )}
            {children && (
              <div className="hero-in mt-8" style={{ animationDelay: '360ms' }}>
                {children}
              </div>
            )}
          </div>
          {aside && (
            <div className="lg:col-span-5 hero-in" style={{ animationDelay: '300ms' }}>
              {aside}
            </div>
          )}
        </div>
      </div>
      <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#C59B27] to-transparent opacity-70" />
    </section>
  );
}
