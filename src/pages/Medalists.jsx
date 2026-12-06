import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ExternalLink, Mic, Newspaper, Star, BookOpen, ArrowRight } from 'lucide-react';
import MedallionBadge from '../components/MedallionBadge';
import { FEATURED_MEDALISTS, SITE_INFO } from '../data/nexusContent';
import PageHero from '../components/PageHero';
import { Reveal, Photo } from '../components/Motion';
import { IMAGES } from '../data/images';

export default function Medalists() {
  const [selectedBook, setSelectedBook] = useState(FEATURED_MEDALISTS[0]);

  return (
    <div>
      <PageHero
        crumb="Medalists"
        eyebrow="Hall of literary distinction"
        title="Nexus Book Awards Medalists"
        subtitle={`Every awarded title receives a permanent book and author webpage, an official Goodreads editorial review, an interview on the ${SITE_INFO.podcastName}, and a multi-page feature in ${SITE_INFO.magazineName}.`}
        image={IMAGES.bookstore}
        aside={
          <div className="hidden lg:flex justify-center gap-6 items-end">
            <div className="animate-float-delay"><MedallionBadge tier="Silver" size="md" /></div>
            <div className="animate-float"><MedallionBadge tier="Gold" size="lg" /></div>
            <div className="animate-float-slow"><MedallionBadge tier="Bronze" size="md" /></div>
          </div>
        }
      />

      {/* Interactive Permanent Author & Book Webpage Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">
            Permanent Digital Showcase
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D] mt-1">
            Featured Medalist Spotlights
          </h2>
        </div>

        {/* Selector Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          {FEATURED_MEDALISTS.map((book, i) => {
            const active = selectedBook.title === book.title;
            return (
              <Reveal key={book.title} delay={i * 90}>
                <button
                  onClick={() => setSelectedBook(book)}
                  className={`group w-full text-left rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
                    active ? 'border-[#C59B27] shadow-xl -translate-y-1' : 'border-transparent hover:border-[#C59B27]/50 hover:-translate-y-1'
                  }`}
                >
                  <div className="relative h-44 overflow-hidden">
                    <Photo src={book.coverImg} alt="" className="absolute inset-0" imgClassName="mix-blend-luminosity opacity-70 transition-transform duration-700 group-hover:scale-110" />
                    <div className={`absolute inset-0 bg-gradient-to-br ${book.coverBg} opacity-75`} />
                    <div className="relative h-full p-4 flex flex-col justify-between text-white">
                      <span className={`self-start px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${active ? 'bg-[#C59B27] text-[#0B1C2D]' : 'bg-white/20'}`}>
                        {book.medal}
                      </span>
                      <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug">{book.title}</h3>
                    </div>
                  </div>
                  <div className={`px-4 py-3 text-xs ${active ? 'bg-[#0B1C2D] text-[#E2BE53]' : 'bg-white text-gray-500'}`}>by {book.author}</div>
                </button>
              </Reveal>
            );
          })}
        </div>

        {/* Detailed Author & Book Webpage Card (Demonstrates Modus Operandi Permanent Webpage) */}
        <Reveal variant="zoom" className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
          <div key={selectedBook.title} className="grid grid-cols-1 lg:grid-cols-12 hero-in">
            <div className="lg:col-span-4 relative isolate p-10 text-white flex flex-col items-center justify-center text-center overflow-hidden">
              <img src={selectedBook.coverImg} alt="" aria-hidden="true" className="absolute inset-0 -z-20 w-full h-full object-cover animate-kenburns" />
              <div className={`absolute inset-0 -z-10 bg-gradient-to-br ${selectedBook.coverBg} opacity-90`} />
              <MedallionBadge
                tier={selectedBook.medal.includes('Silver') ? 'Silver' : 'Gold'}
                size="md"
                year={selectedBook.year}
              />
              <h3 className="font-serif text-3xl font-bold mt-6">{selectedBook.title}</h3>
              <p className="text-sm text-[#E2BE53] mt-1 font-medium">by {selectedBook.author}</p>
              <p className="text-xs text-white/70 mt-2">{selectedBook.category}</p>
            </div>

            <div className="lg:col-span-8 p-8 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E7918]">
                  Permanent Author &amp; Book Webpage
                </span>
                <span className="text-xs text-gray-500">Official Nexus Archive • {selectedBook.year}</span>
              </div>

              <div>
                <h4 className="font-serif text-xl font-bold text-[#0B1C2D] mb-2">Book Synopsis</h4>
                <p className="text-gray-700 leading-relaxed">{selectedBook.synopsis}</p>
              </div>

              <div>
                <h4 className="font-serif text-xl font-bold text-[#0B1C2D] mb-2">
                  About {selectedBook.author}
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Recognised by the Nexus Book Awards judging panel for narrative depth, originality, and literary craft. Featured in {SITE_INFO.magazineName} and interviewed on the {SITE_INFO.podcastName}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-lg bg-[#FAF8F4] border border-gray-200 flex items-center gap-2.5 text-xs font-semibold text-[#0B1C2D]">
                  <Star className="w-4 h-4 text-[#C59B27] shrink-0" />
                  <span>Official Goodreads Review Published</span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#FAF8F4] border border-gray-200 flex items-center gap-2.5 text-xs font-semibold text-[#0B1C2D]">
                  <Mic className="w-4 h-4 text-[#C59B27] shrink-0" />
                  <span>Alákọ̀wé Book Show Episode</span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#FAF8F4] border border-gray-200 flex items-center gap-2.5 text-xs font-semibold text-[#0B1C2D]">
                  <Newspaper className="w-4 h-4 text-[#C59B27] shrink-0" />
                  <span>Alákọ̀wé Magazine Spread</span>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap gap-3">
                <Link
                  to="/enter"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-[#0B1C2D] text-[#E2BE53] font-bold text-xs uppercase tracking-wider hover:bg-[#142B42] transition-colors"
                >
                  Submit Your Book for 2027 <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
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
    </div>
  );
}
