import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, ExternalLink, ArrowRight, Award, BookOpen } from 'lucide-react';
import { api } from '../lib/api';
import { setPageMeta } from '../lib/seo';
import BookCover, { MEDAL_LABEL } from '../components/BookCover';
import MedallionBadge from '../components/MedallionBadge';
import ShareButtons from '../components/ShareButtons';
import { Reveal } from '../components/Motion';
import NotFound from './NotFound';

const TIER = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };

export default function BookPage() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    setState({ loading: true });
    api(`/books/${encodeURIComponent(slug)}`)
      .then((d) => {
        setState(d);
        const b = d.book;
        setPageMeta({
          title: `${b.title} by ${b.authorName} | Nexus Book Awards`,
          description: `${b.medal ? `${MEDAL_LABEL[b.medal]}, ` : ''}Nexus Book Awards. ${b.synopsis}`.slice(0, 155),
          image: b.coverUrl,
        });
      })
      .catch((e) => {
        setState({ error: e.status === 404 ? 'notfound' : e.message });
        if (e.status === 404) setPageMeta({ title: 'Book not found | Nexus Book Awards', description: '', noindex: true });
      });
  }, [slug]);

  if (state.error === 'notfound') return <NotFound />;
  if (state.error) return <p className="max-w-3xl mx-auto px-4 py-24 text-center text-red-700">{state.error}</p>;
  if (state.loading) return <BookSkeleton />;

  const { book, moreByAuthor } = state;

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#0B1C2D] text-white">
        {book.coverUrl && (
          <img src={book.coverUrl} alt="" aria-hidden="true" className="absolute inset-0 -z-20 w-full h-full object-cover blur-2xl scale-110 opacity-30" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B1C2D] via-[#0B1C2D]/90 to-[#0B1C2D]/70" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <nav className="hero-in flex flex-wrap items-center gap-1.5 text-xs text-white/60 mb-8">
            <Link to="/" className="hover:text-[#E2BE53]">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/medalists" className="hover:text-[#E2BE53]">Medalists</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white/90 truncate max-w-[50vw]">{book.title}</span>
          </nav>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="md:col-span-5 lg:col-span-4 hero-in group" style={{ animationDelay: '100ms' }}>
              <BookCover book={book} sealSize="md" className="max-w-[300px] mx-auto" />
            </div>
            <div className="md:col-span-7 lg:col-span-8 space-y-5">
              {book.medal && (
                <p className="hero-in inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C59B27]/15 border border-[#C59B27]/50 text-[#E2BE53] text-xs font-bold uppercase tracking-[0.18em]" style={{ animationDelay: '150ms' }}>
                  <Award className="w-4 h-4" /> Nexus Book Awards {MEDAL_LABEL[book.medal]}
                </p>
              )}
              <h1 className="hero-in font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05]" style={{ animationDelay: '200ms' }}>
                {book.title}
              </h1>
              {book.subtitle && (
                <p className="hero-in font-serif italic text-xl sm:text-2xl text-white/75 -mt-2" style={{ animationDelay: '230ms' }}>
                  {book.subtitle}
                </p>
              )}
              <p className="hero-in text-lg text-white/80" style={{ animationDelay: '260ms' }}>
                by{' '}
                <Link to={`/authors/${book.authorSlug}`} className="font-semibold text-[#E2BE53] underline decoration-[#E2BE53]/40 underline-offset-4 hover:decoration-[#E2BE53]">
                  {book.authorName}
                </Link>
              </p>
              <div className="hero-in flex flex-wrap gap-2" style={{ animationDelay: '320ms' }}>
                {book.categories.map((c) => (
                  <span key={c} className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs text-white/90">{c.replace(/^Core Award: /, '')}</span>
                ))}
              </div>
              {book.purchaseLinks.length > 0 && (
                <div className="hero-in flex flex-wrap gap-3 pt-2" style={{ animationDelay: '380ms' }}>
                  {book.purchaseLinks.map((l, i) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                        i === 0 ? 'bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D]' : 'border border-white/30 hover:border-[#E2BE53] text-white'
                      }`}
                    >
                      Buy on {l.label} <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              )}
              <div className="hero-in pt-2" style={{ animationDelay: '440ms' }}>
                <ShareButtons title={`“${book.title}” by ${book.authorName}, Nexus Book Awards`} light />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Synopsis + facts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <Reveal className="lg:col-span-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">About the book</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D] mt-2">Synopsis</h2>
          <div className="mt-5 text-gray-700 text-lg leading-relaxed whitespace-pre-line">{book.synopsis}</div>
        </Reveal>
        <Reveal delay={100} className="lg:col-span-4">
          <dl className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4 text-sm">
            {book.medal && (
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <MedallionBadge tier={TIER[book.medal]} size="xs" />
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Award</dt>
                  <dd className="font-semibold text-[#0B1C2D]">{MEDAL_LABEL[book.medal]}</dd>
                </div>
              </div>
            )}
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Categories</dt>
              <dd className="text-[#0B1C2D] mt-0.5">{book.categories.map((c) => c.replace(/^Core Award: /, '')).join(', ')}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Published</dt>
              <dd className="text-[#0B1C2D] mt-0.5">{book.copyrightYear} · {book.publisherType}</dd>
            </div>
            {book.isAudiobook && (
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Format</dt>
                <dd className="text-[#0B1C2D] mt-0.5">Audiobook</dd>
              </div>
            )}
          </dl>
        </Reveal>
      </section>

      {/* Author card */}
      <section className="paper bg-[#F1ECE1]/60 border-y border-gray-200/80 py-16">
        <Reveal className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-md p-6 sm:p-10 flex flex-col sm:flex-row gap-8 items-center sm:items-start">
            <Link to={`/authors/${book.authorSlug}`} className="shrink-0 group">
              <AuthorAvatar name={book.authorName} photoUrl={book.authorPhotoUrl} className="w-32 h-32 sm:w-40 sm:h-40" />
            </Link>
            <div className="text-center sm:text-left">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">About the author</p>
              <h2 className="font-serif text-3xl font-bold text-[#0B1C2D] mt-1">
                <Link to={`/authors/${book.authorSlug}`} className="hover:text-[#9E7918] transition-colors">{book.authorName}</Link>
              </h2>
              <p className="text-gray-700 leading-relaxed mt-3 line-clamp-5 whitespace-pre-line">{book.authorBio}</p>
              <Link
                to={`/authors/${book.authorSlug}`}
                className="group mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B1C2D] hover:text-[#9E7918]"
              >
                {moreByAuthor > 0 ? `View author page & ${moreByAuthor} more book${moreByAuthor > 1 ? 's' : ''}` : 'View author page'}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
        <Link to="/medalists" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0B1C2D] text-[#E2BE53] text-xs font-bold uppercase tracking-wider hover:bg-[#142B42]">
          <BookOpen className="w-4 h-4" /> Explore more award-winning books
        </Link>
      </section>
    </div>
  );
}

export function AuthorAvatar({ name, photoUrl, className = '' }) {
  const [failed, setFailed] = useState(false);
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return photoUrl && !failed ? (
    <img src={photoUrl} alt={name} onError={() => setFailed(true)} className={`rounded-full object-cover ring-4 ring-[#C59B27]/70 shadow-lg ${className}`} />
  ) : (
    <span className={`rounded-full bg-gradient-to-br from-[#E2BE53] to-[#9E7918] text-[#0B1C2D] font-serif font-bold text-4xl flex items-center justify-center ring-4 ring-[#C59B27]/40 ${className}`}>
      {initials}
    </span>
  );
}

function BookSkeleton() {
  return (
    <div className="bg-[#0B1C2D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 md:grid-cols-12 gap-10 animate-pulse">
        <div className="md:col-span-4 aspect-[2/3] max-w-[300px] w-full mx-auto rounded-lg bg-white/10" />
        <div className="md:col-span-8 space-y-4">
          <div className="h-5 w-48 rounded bg-white/10" />
          <div className="h-12 w-3/4 rounded bg-white/10" />
          <div className="h-5 w-40 rounded bg-white/10" />
        </div>
      </div>
    </div>
  );
}
