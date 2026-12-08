import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, ExternalLink, Award, BookOpen } from 'lucide-react';
import { api } from '../lib/api';
import { setPageMeta } from '../lib/seo';
import BookCover, { MEDAL_LABEL } from '../components/BookCover';
import ShareButtons from '../components/ShareButtons';
import { Reveal } from '../components/Motion';
import { AuthorAvatar } from './BookPage';
import NotFound from './NotFound';

export default function AuthorPage() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    setState({ loading: true });
    api(`/authors/${encodeURIComponent(slug)}`)
      .then((d) => {
        setState(d);
        setPageMeta({
          title: `${d.author.name}, Author | Nexus Book Awards`,
          description: d.author.bio.slice(0, 155),
          image: d.author.photoUrl,
        });
      })
      .catch((e) => {
        setState({ error: e.status === 404 ? 'notfound' : e.message });
        if (e.status === 404) setPageMeta({ title: 'Author not found | Nexus Book Awards', description: '', noindex: true });
      });
  }, [slug]);

  if (state.error === 'notfound') return <NotFound />;
  if (state.error) return <p className="max-w-3xl mx-auto px-4 py-24 text-center text-red-700">{state.error}</p>;
  if (state.loading)
    return (
      <div className="bg-[#0B1C2D] py-24">
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-4 animate-pulse">
          <div className="w-40 h-40 rounded-full bg-white/10" />
          <div className="h-10 w-64 rounded bg-white/10" />
        </div>
      </div>
    );

  const { author } = state;

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-[#0B1C2D] text-white">
        <div className="absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-full bg-[#C59B27]/20 blur-3xl animate-float-slow" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center">
          <nav className="hero-in flex justify-center items-center gap-1.5 text-xs text-white/60 mb-10">
            <Link to="/" className="hover:text-[#E2BE53]">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/medalists" className="hover:text-[#E2BE53]">Medalists</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white/90">{author.name}</span>
          </nav>
          <div className="hero-in mx-auto w-fit" style={{ animationDelay: '100ms' }}>
            <AuthorAvatar name={author.name} photoUrl={author.photoUrl} className="w-40 h-40 sm:w-48 sm:h-48" />
          </div>
          <p className="hero-in mt-6 text-xs font-bold uppercase tracking-[0.22em] text-[#E2BE53]" style={{ animationDelay: '160ms' }}>
            Author{author.medals > 0 && ` · ${author.medals} Nexus medal${author.medals > 1 ? 's' : ''}`}
          </p>
          <h1 className="hero-in font-serif text-4xl sm:text-6xl font-bold mt-2" style={{ animationDelay: '220ms' }}>{author.name}</h1>
          {(author.links.length > 0 || author.handles.length > 0) && (
            <div className="hero-in mt-6 flex flex-wrap justify-center gap-2" style={{ animationDelay: '300ms' }}>
              {author.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/25 hover:border-[#E2BE53] hover:text-[#E2BE53] text-xs font-semibold transition-colors">
                  {l.label} <ExternalLink className="w-3 h-3" />
                </a>
              ))}
              {author.handles.map((h) => (
                <span key={h} className="px-4 py-2 rounded-full bg-white/10 text-xs font-semibold text-white/80">{h}</span>
              ))}
            </div>
          )}
          <div className="hero-in mt-6 flex justify-center" style={{ animationDelay: '360ms' }}>
            <ShareButtons title={`${author.name}, Nexus Book Awards author`} light />
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">Biography</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D] mt-2">About {author.name.split(' ')[0]}</h2>
          <div className="mt-5 text-gray-700 text-lg leading-relaxed whitespace-pre-line first-letter:font-serif first-letter:text-6xl first-letter:font-bold first-letter:text-[#9E7918] first-letter:float-left first-letter:mr-2 first-letter:leading-[0.9]">
            {author.bio}
          </div>
        </Reveal>
      </section>

      <section className="paper bg-[#F1ECE1]/60 border-t border-gray-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex items-center gap-3 mb-10">
            <BookOpen className="w-6 h-6 text-[#9E7918]" />
            <h2 className="font-serif text-3xl font-bold text-[#0B1C2D]">
              {author.books.length === 1 ? 'Book' : 'Books'} by {author.name}
            </h2>
          </Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8">
            {author.books.map((b, i) => (
              <Reveal key={b.slug} delay={i * 90} className="group">
                <Link to={`/books/${b.slug}`} className="block">
                  <BookCover book={{ ...b, authorName: author.name }} />
                  <h3 className="font-serif text-xl font-bold text-[#0B1C2D] mt-5 group-hover:text-[#9E7918] transition-colors">{b.title}</h3>
                  {b.medal && (
                    <p className="text-xs font-semibold text-[#9E7918] mt-1 inline-flex items-center gap-1"><Award className="w-3.5 h-3.5" /> {MEDAL_LABEL[b.medal]}</p>
                  )}
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
