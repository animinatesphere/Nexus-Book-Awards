import React, { useEffect, useRef, useState } from 'react';

/** Shared hook: true once the element has scrolled into view (fires once). */
export function useInView(options = { threshold: 0.01, rootMargin: '0px 0px -60px 0px' }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return [ref, inView];
}

/** Fades/slides its children in when scrolled into view. variant: up | left | right | zoom */
export function Reveal({ as: Tag = 'div', variant = 'up', delay = 0, className = '', style, children, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${variant} ${inView ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Counts up from 0 to `to` when visible. */
export function CountUp({ to, duration = 1600, prefix = '', suffix = '', decimals = 0 }) {
  const [ref, inView] = useInView({ threshold: 0.4 });
  // Start at the final number so pre-rendered HTML (and search engines) show the real value;
  // the count-up animation runs from 0 once the number scrolls into view.
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (!inView) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setValue(to);
      return;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(to * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/** Image with lazy loading, a soft fade-in, and a branded gradient fallback if the photo fails. */
export function Photo({ src, alt = '', className = '', imgClassName = '', eager = false }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <div className={`overflow-hidden bg-gradient-to-br from-[#142B42] via-[#0B1C2D] to-[#2a2210] ${className}`}>
      {!failed && (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
    </div>
  );
}

/** Section eyebrow + heading used across pages. */
export function SectionHeading({ eyebrow, title, intro, align = 'left', light = false }) {
  const center = align === 'center';
  return (
    <Reveal className={`${center ? 'text-center mx-auto' : ''} max-w-3xl`}>
      {eyebrow && (
        <p className={`inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] ${light ? 'text-[#E2BE53]' : 'text-[#9E7918]'}`}>
          <span className={`h-px w-8 ${light ? 'bg-[#E2BE53]' : 'bg-[#C59B27]'}`} />
          {eyebrow}
          {center && <span className={`h-px w-8 ${light ? 'bg-[#E2BE53]' : 'bg-[#C59B27]'}`} />}
        </p>
      )}
      <h2 className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 leading-tight ${light ? 'text-white' : 'text-[#0B1C2D]'}`}>
        {title}
      </h2>
      {intro && <p className={`mt-4 text-base sm:text-lg leading-relaxed ${light ? 'text-white/75' : 'text-gray-600'}`}>{intro}</p>}
    </Reveal>
  );
}
