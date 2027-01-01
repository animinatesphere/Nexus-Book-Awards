import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  FileCheck2,
  Scale,
  Users,
  ArrowRight,
} from 'lucide-react';
import { MODUS_OPERANDI_BENEFITS, SITE_INFO } from '../data/nexusContent';
import JudgesGrid from '../components/JudgesGrid';
import PageHero from '../components/PageHero';
import { Reveal, Photo, CountUp } from '../components/Motion';
import { IMAGES } from '../data/images';

const BENEFIT_IMAGES = {
  podcast: IMAGES.studioMic,
  magazine: IMAGES.magazineBook,
  webpage: IMAGES.typewriter,
  reviews: IMAGES.readingHands,
  medallion: IMAGES.booksPile,
};

export default function About() {
  return (
    <div>
      <PageHero
        crumb="About Us"
        eyebrow="About Nexus Book Awards"
        title="Celebrating Literary Excellence"
        subtitle="An international book award recognising excellence in publishing and literary achievement across traditionally published, independently published, and self-published authors."
        image={IMAGES.libraryAisle}
      />

      {/* About Us & Our Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <Reveal variant="left" className="lg:col-span-6 space-y-6">
            <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">
              <span className="h-px w-8 bg-[#C59B27]" /> Who we are
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#0B1C2D] leading-tight">
              A home for books that deserve to be seen
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Nexus Book Awards is an international book award recognising excellence in publishing and literary achievement. The awards welcome submissions from traditionally published, independently published and self-published authors, providing recognition for exceptional books across the literary community.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Our categories span a wide range of genres, including Fiction, Nonfiction, Poetry, Picture Books, Memoir &amp; Biography, Self-Help and more. We welcome works from both emerging and established authors, as well as publishers submitting titles on behalf of their writers.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-4">
              {[
                { n: 95, s: '+', l: 'Categories' },
                { n: 4, s: '', l: 'Magazine issues / yr' },
                { n: 3, s: '', l: 'Medal tiers' },
              ].map((x) => (
                <div key={x.l} className="border-l-2 border-[#C59B27] pl-4">
                  <span className="block font-serif text-4xl font-bold text-[#0B1C2D]">
                    <CountUp to={x.n} suffix={x.s} />
                  </span>
                  <span className="text-xs uppercase tracking-wider text-gray-500">{x.l}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal variant="right" className="lg:col-span-6 relative h-[480px] sm:h-[540px]">
            <div className="absolute right-0 top-0 w-[72%] h-[70%] rounded-2xl overflow-hidden shadow-xl">
              <Photo src={IMAGES.shelfHand} alt="Choosing a book from a shelf" className="w-full h-full" />
            </div>
            <div className="absolute left-0 bottom-0 w-[60%] h-[52%] rounded-2xl overflow-hidden shadow-xl ring-8 ring-[#FAF8F4]">
              <Photo src={IMAGES.sunReading} alt="Reading in sunlight" className="w-full h-full" />
            </div>
            <div className="absolute right-4 bottom-10 max-w-[260px] bg-[#0B1C2D] text-white rounded-2xl p-6 shadow-2xl animate-float-slow">
              <h3 className="font-serif text-2xl font-bold">Our Mission</h3>
              <p className="text-xs text-white/75 leading-relaxed mt-2">
                To recognise and honour outstanding books across all genres and forms of publishing, through a fair and distinguished awards programme.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-20 relative rounded-3xl overflow-hidden">
          <Photo src={IMAGES.wallOfBooks} alt="" className="absolute inset-0" />
          <div className="absolute inset-0 bg-[#0B1C2D]/85" />
          <blockquote className="relative px-8 sm:px-16 py-14 text-center text-white max-w-4xl mx-auto">
            <p className="font-serif text-2xl sm:text-3xl lg:text-4xl leading-snug italic">
              “We seek to celebrate books of exceptional quality, acknowledge the achievements of their authors, and provide meaningful recognition that advances their standing within the literary community.”
            </p>
            <footer className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-[#E2BE53]">The Nexus Book Awards mission</footer>
          </blockquote>
        </Reveal>
      </section>

      {/* Modus Operandi */}
      <section id="modus-operandi" className="bg-white py-16 sm:py-20 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">
              How It Works &amp; Author Benefits
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D] mt-1">
              Modus Operandi
            </h2>
            <p className="text-gray-700 mt-3 leading-relaxed">
              All authors are invited to nominate their books through our website. Each entry carries a processing fee (see the{' '}
              <Link to="/guidelines" className="text-[#9E7918] font-semibold hover:underline">Submission Guidelines</Link>), paid securely through{' '}
              <strong>{SITE_INFO.paymentGateway}</strong>. The processing fee supports the promotional, administrative and operational aspects of Nexus Book Awards and covers the following:
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {MODUS_OPERANDI_BENEFITS.map((item, idx) => (
              <Reveal
                key={item.id}
                delay={(idx % 2) * 120}
                className={`group lift rounded-2xl overflow-hidden bg-[#FAF8F4] border border-gray-200/90 hover:border-[#C59B27] flex flex-col sm:flex-row ${idx === MODUS_OPERANDI_BENEFITS.length - 1 ? 'md:col-span-2' : ''}`}
              >
                <div className="relative sm:w-2/5 h-48 sm:h-auto overflow-hidden shrink-0">
                  <Photo src={BENEFIT_IMAGES[item.id]} alt="" className="absolute inset-0" imgClassName="transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-[#0B1C2D]/60 to-transparent" />
                  <span className="absolute left-4 top-4 font-serif text-5xl font-bold text-white/90 drop-shadow">0{idx + 1}</span>
                </div>
                <div className="p-7">
                  <div className="flex items-center justify-between mb-3 gap-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#9E7918]">{item.subtitle}</span>
                    <Award className="w-5 h-5 text-[#0B1C2D] transition-transform group-hover:rotate-12" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-[#0B1C2D] mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-700 leading-relaxed">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Selection Process, Review Timeline, Final Decision & Judges */}
      <section id="selection-process" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Our Selection Process */}
          <Reveal variant="left" className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#0B1C2D] text-[#E2BE53] flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D]">
                Our Selection Process
              </h2>
            </div>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
              All books submitted to Nexus Book Awards are reviewed through a structured selection process. Each submission first undergoes an initial screening to confirm that the book meets our minimum standards for quality, originality, and content.
            </p>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
              This preliminary review may include an assessment of sample chapters available through online retailers such as Amazon or other booksellers, as well as selected portions of the submitted ebook. The purpose of this stage is to determine whether the work qualifies to proceed further in the evaluation process.
            </p>
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm">
              <strong>Full Refund Policy:</strong> Nexus Book Awards reserves the right to decline a submission at the initial screening stage at its sole discretion. If a book does not meet our standards, the author will be notified by email, and the processing fee will be refunded in full.
            </div>
            <div className="h-44 rounded-xl overflow-hidden">
              <Photo src={IMAGES.studyBooks} alt="Books being reviewed" className="w-full h-full" />
            </div>
          </Reveal>

          {/* Review Timeline & Final Decision */}
          <Reveal variant="right" className="space-y-8">
            <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#0B1C2D] text-[#E2BE53] flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D]">
                  Review Timeline
                </h2>
              </div>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                Because of our selection process and our commitment to giving each book fair and thoughtful consideration, the review period at Nexus Book Awards may take up to <strong>four weeks</strong>. Our aim, however, is to complete reviews within <strong>three weeks</strong> whenever possible.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#0B1C2D] text-[#E2BE53] flex items-center justify-center">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D]">
                  Final Decision &amp; Notification
                </h2>
              </div>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                Once a final decision has been made on whether a book will receive a Nexus Book Award Medallion, the author will be notified by email. This notification will include a <strong>summary report</strong> outlining the ratings used in reaching the final decision.
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                The decision is final, and no additional feedback will be provided beyond the decision and the summary report. The summary report will include <strong>three selected comments from our judges</strong>.
              </p>
            </div>
          </Reveal>
        </div>

        {/* Our Judges */}
        <Reveal variant="zoom" className="relative isolate overflow-hidden bg-[#0B1C2D] text-white rounded-3xl p-8 sm:p-12">
          <img src={IMAGES.openBookLibrary} alt="" aria-hidden="true" className="absolute inset-0 -z-10 w-full h-full object-cover opacity-15" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-[#E2BE53] text-xs font-bold uppercase tracking-[0.2em]">
                <Users className="w-4 h-4" /> Independent Evaluation Panel
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold">Our Judges</h2>
              <p className="text-white/85 leading-relaxed">
                Our panel of judges come from a wide range of backgrounds. Some are authors, while others have professional experience in areas related to books and writing, including editing, librarianship, filmmaking and education. Many are professional book reviewers who simply enjoy books and read extensively.
              </p>
              <p className="text-white/80 leading-relaxed">
                Our panel of judges represent the wider reading public and may assess a book based on readability, engagement, and whether it is a title they would recommend to others with similar interests, rather than on technical or academic criteria alone. Our goal is to highlight books our judges believe deserve attention while ensuring that the process is fair, respectful, and never harmful to an author's reputation or work.
              </p>
            </div>
            <div className="lg:col-span-4 bg-[#142B42] border border-[#C59B27]/40 rounded-xl p-6 space-y-3">
              <h3 className="font-serif text-xl font-bold text-[#E2BE53]">
                Panel Backgrounds
              </h3>
              {[
                'Published Authors',
                'Professional Book Editors',
                'Librarians & Educators',
                'Filmmakers & Storytellers',
                'Dedicated Book Reviewers',
              ].map((role, i) => (
                <div key={role} className="flex items-center gap-2 text-sm text-white/90 hero-in" style={{ animationDelay: `${i * 120}ms` }}>
                  <CheckCircle2 className="w-4 h-4 text-[#C59B27] shrink-0" />
                  <span>{role}</span>
                </div>
              ))}
              <div className="pt-3">
                <Link
                  to="/enter"
                  className="inline-flex items-center justify-center gap-2 w-full py-3 rounded bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Submit Your Book <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Judges added in Admin → Judges (hidden until at least one exists) */}
        <JudgesGrid limit={4}>
          {(all) => (
            <div className="mt-8 text-center">
              <Link to="/judges" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#9E7918] hover:text-[#0B1C2D]">
                {all.length > 4 ? `Meet all ${all.length} judges` : 'Meet the judges'} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </JudgesGrid>
      </section>
    </div>
  );
}
