import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic, Newspaper, Star, BookOpen, ArrowRight, Search } from 'lucide-react';
import MedallionBadge from '../components/MedallionBadge';
import BookCover, { MEDAL_LABEL } from '../components/BookCover';
import NewsletterSignup from '../components/NewsletterSignup';
import { SITE_INFO } from '../data/nexusContent';
import PageHero from '../components/PageHero';
import { Reveal, Photo } from '../components/Motion';
import { IMAGES } from '../data/images';
import { api } from '../lib/api';

const TABS = [
  { id: '', label: 'All' },
  { id: 'gold', label: 'Gold' },
  { id: 'silver', label: 'Silver' },
  { id: 'bronze', label: 'Bronze' },
];

export default function Medalists() {
  const [books, setBooks] = useState(null);
  const [error, setError] = useState('');
  const [medal, setMedal] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    api('/books?limit=200').then((d) => setBooks(d.items)).catch((e) => setError(e.message));
  }, []);

  const shown = useMemo(() => {
    if (!books) return [];
    const needle = q.trim().toLowerCase();
    return books.filter(
      (b) =>
        (!medal || b.medal === medal) &&
        (!needle || b.title.toLowerCase().includes(needle) || b.authorName.toLowerCase().includes(needle) || b.categories.some((c) => c.toLowerCase().includes(needle)))
    );
  }, [books, medal, q]);

  return (
    <div>
      <PageHero
        crumb="Medalists"
        eyebrow="Hall of literary distinction"
        title="Nexus Book Awards Medalists"
        subtitle={`Discover award-winning books and the authors behind them. Every medalist has a permanent book page, an interview on the ${SITE_INFO.podcastName} and a feature in ${SITE_INFO.magazineName}.`}
        image={IMAGES.bookstore}
        aside={
          <div className="hidden lg:flex justify-center gap-6 items-end">
            <div className="animate-float-delay"><MedallionBadge tier="Silver" size="md" /></div>
            <div className="animate-float"><MedallionBadge tier="Gold" size="lg" /></div>
            <div className="animate-float-slow"><MedallionBadge tier="Bronze" size="md" /></div>
          </div>
        }
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Reveal className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
          <div className="flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setMedal(t.id)}
                className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                  medal === t.id ? 'bg-[#0B1C2D] text-[#E2BE53] shadow-md' : 'bg-white border border-gray-300 text-gray-700 hover:border-[#0B1C2D]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="relative md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, author or category…"
              aria-label="Search medalists"
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#C59B27] focus:ring-4 focus:ring-[#C59B27]/15"
            />
          </div>
        </Reveal>

        {error && <p className="text-center text-sm text-red-700">{error}</p>}

        {!books && !error && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8 animate-pulse">
            {[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[2/3] rounded-lg bg-gray-200" />)}
          </div>
        )}

        {books && books.length === 0 && <ComingSoon />}

        {books && books.length > 0 && shown.length === 0 && (
          <p className="text-center text-gray-500 py-12">No medalists match your search.</p>
        )}

        {shown.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12 sm:gap-x-8">
            {shown.map((b, i) => (
              <Reveal key={b.slug} delay={(i % 4) * 90} className="group">
                <Link to={`/books/${b.slug}`} className="block" aria-label={`${b.title} by ${b.authorName}`}>
                  <BookCover book={b} />
                </Link>
                <div className="mt-6">
                  {b.medal && <p className="text-[11px] font-bold uppercase tracking-wider text-[#9E7918]">{MEDAL_LABEL[b.medal]}</p>}
                  <Link to={`/books/${b.slug}`}>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0B1C2D] leading-snug mt-1 group-hover:text-[#9E7918] transition-colors">{b.title}</h2>
                  </Link>
                  <p className="text-sm text-gray-600 mt-1">
                    by{' '}
                    <Link to={`/authors/${b.authorSlug}`} className="font-semibold text-[#0B1C2D] hover:text-[#9E7918] underline decoration-gray-300 underline-offset-2">
                      {b.authorName}
                    </Link>
                  </p>
                  <p className="text-xs text-gray-500 mt-2 line-clamp-1">{b.categories.map((c) => c.replace(/^Core Award: /, '')).join(' · ')}</p>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* What a medal unlocks */}
      <section className="relative isolate overflow-hidden bg-[#0B1C2D] text-white py-20">
        <img src={IMAGES.wallOfBooks} alt="" aria-hidden="true" className="absolute inset-0 -z-20 w-full h-full object-cover opacity-15" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E2BE53]">Life after the medal</p>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold mt-3">What every medalist receives</h2>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-14">
            {[
              { icon: Mic, t: 'Podcast interview', d: `Your story on the ${SITE_INFO.podcastName}, streamed on every major platform.`, img: IMAGES.podcastMic },
              { icon: Newspaper, t: 'Magazine spread', d: `A multi-page feature in ${SITE_INFO.magazineName}.`, img: IMAGES.newspapers },
              { icon: Star, t: 'Goodreads review', d: 'A professional review on our official Goodreads page.', img: IMAGES.readingHands },
              { icon: BookOpen, t: 'Permanent webpage', d: 'Synopsis, bio and purchase links that stay live.', img: IMAGES.typewriter },
            ].map((x, i) => {
              const Icon = x.icon;
              return (
                <Reveal key={x.t} delay={i * 110} className="group lift rounded-2xl overflow-hidden bg-white/5 border border-white/10">
                  <div className="h-40 overflow-hidden">
                    <Photo src={x.img} alt="" className="w-full h-full" imgClassName="transition-transform duration-700 group-hover:scale-110" />
                  </div>
                  <div className="p-6">
                    <Icon className="w-6 h-6 text-[#E2BE53]" />
                    <h3 className="font-serif text-2xl font-bold mt-3">{x.t}</h3>
                    <p className="text-sm text-white/70 mt-1 leading-relaxed">{x.d}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <Reveal className="text-center mt-14">
            <Link to="/enter" className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold uppercase tracking-wider text-sm transition-colors">
              Enter your book <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      <NewsletterSignup source="medalists" />
    </div>
  );
}

function ComingSoon() {
  return (
    <Reveal variant="zoom" className="relative overflow-hidden rounded-3xl bg-[#0B1C2D] text-white px-6 py-14 sm:p-16 text-center">
      <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#C59B27]/20 blur-3xl animate-float-slow" />
      <div className="relative">
        <div className="flex justify-center items-end mb-6">
          <div className="-mr-3 animate-float-delay"><MedallionBadge tier="Silver" size="sm" /></div>
          <div className="z-10 animate-float"><MedallionBadge tier="Gold" size="md" /></div>
          <div className="-ml-3 animate-float-slow"><MedallionBadge tier="Bronze" size="sm" /></div>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold">Our 2027 medalists will be announced here</h2>
        <p className="text-white/75 mt-3 max-w-xl mx-auto">
          As books are judged and awarded, each medalist gets a permanent page here with their cover, synopsis and author profile. Yours could be next.
        </p>
        <Link to="/enter" className="group mt-8 inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold uppercase tracking-wider text-xs transition-colors">
          Enter your book <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </Reveal>
  );
}
