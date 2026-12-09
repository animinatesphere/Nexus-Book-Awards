import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ArrowRight,
  Mic,
  Newspaper,
  Globe,
  Star,
  ShieldCheck,
  Plus,
  Quote,
  CalendarDays,
  FileText,
} from 'lucide-react';
import MedallionBadge from '../components/MedallionBadge';
import BookCover, { MEDAL_LABEL } from '../components/BookCover';
import { api } from '../lib/api';
import { usePricing, feeText } from '../lib/pricing';
import NewsletterSignup from '../components/NewsletterSignup';
import { Reveal, CountUp, Photo, SectionHeading } from '../components/Motion';
import { IMAGES } from '../data/images';
import {
  SITE_INFO,
  TESTIMONIALS,
  LATEST_STORIES,
  CORE_LITERARY_AWARDS,
  SUBMISSION_STEPS,
  DEADLINES,
  FAQS,
} from '../data/nexusContent';

const MARQUEE_ITEMS = [
  'Book of the Year',
  'Author of the Year',
  'Novel of the Year',
  'Cover of the Year',
  'Literary Fiction',
  'Memoir & Biography',
  "Children's Picture Books",
  'Poetry',
  'Audiobook Narration',
  'Cover Design',
  'Debut Books',
  'Book Series',
  'Self-Help',
  'Science Fiction',
];

/* Next open deadline, counted down live */
function useCountdown() {
  const upcoming = DEADLINES.map((d) => ({ ...d, date: new Date(`${d.deadline} 23:59:59`) })).find(
    (d) => d.date > new Date()
  );
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!upcoming) return null;
  const diff = Math.max(0, upcoming.date.getTime() - now);
  return {
    edition: upcoming.edition,
    deadline: upcoming.deadline,
    parts: [
      { label: 'Days', value: Math.floor(diff / 86400000) },
      { label: 'Hours', value: Math.floor((diff / 3600000) % 24) },
      { label: 'Minutes', value: Math.floor((diff / 60000) % 60) },
      { label: 'Seconds', value: Math.floor((diff / 1000) % 60) },
    ],
  };
}

export default function Home() {
  const [selectedEdition, setSelectedEdition] = useState('all');
  // Real medalists published from the admin. Loaded after hydration, so the
  // prerendered page shows the invitation card until books arrive.
  const [medalists, setMedalists] = useState([]);
  const pricing = usePricing();
  useEffect(() => {
    api('/books?limit=8').then((d) => setMedalists(d.items || [])).catch(() => {});
  }, []);
  const [openFaq, setOpenFaq] = useState(0);
  const countdown = useCountdown();

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO */}
      <section className="relative isolate bg-[#0B1C2D] text-white overflow-hidden">
        <img
          src={IMAGES.libraryHall}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover animate-kenburns"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B1C2D] via-[#0B1C2D]/92 to-[#0B1C2D]/60" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B1C2D] via-transparent to-[#0B1C2D]/40" />
        <div className="absolute -left-32 top-10 -z-10 h-96 w-96 rounded-full bg-[#C59B27]/20 blur-3xl animate-float-slow" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32 lg:pt-28 lg:pb-40">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
            <div className="lg:col-span-7 space-y-7">
              <div
                className="hero-in inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur border border-[#C59B27]/40 text-[#E2BE53] text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ animationDelay: '0ms' }}
              >
                International Literary Recognition
              </div>

              <h1
                className="hero-in font-serif text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.02] tracking-tight"
                style={{ animationDelay: '120ms' }}
              >
                <span className="block font-sans text-sm sm:text-base font-bold uppercase tracking-[0.25em] text-[#E2BE53] mb-4">
                  2027 Nexus Book Awards
                </span>
                Where great books
                <br />
                earn their <span className="text-shimmer italic">medal.</span>
              </h1>

              <p
                className="hero-in text-lg sm:text-xl text-white/80 max-w-2xl leading-relaxed"
                style={{ animationDelay: '240ms' }}
              >
                The 2027 Nexus Book Awards celebrate literary excellence across traditional, independent and
                self-published books worldwide. Enter before the next quarterly deadline on{' '}
                <span className="text-[#E2BE53] font-semibold">{SITE_INFO.nextDeadlineShort}</span>.
              </p>

              <div className="hero-in flex flex-wrap items-center gap-4" style={{ animationDelay: '360ms' }}>
                <Link
                  to="/enter"
                  className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold uppercase tracking-wider text-sm transition-all shadow-lg shadow-[#C59B27]/30 animate-pulse-ring"
                >
                  Enter Your Book
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-full border border-white/30 hover:border-[#E2BE53] hover:bg-white/5 text-white hover:text-[#E2BE53] font-semibold uppercase tracking-wider text-sm transition-colors"
                >
                  Explore 95+ Categories
                </Link>
              </div>

              <div
                className="hero-in flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-white/75"
                style={{ animationDelay: '480ms' }}
              >
                {[
                  `${SITE_INFO.copyrightRange} copyright eligible`,
                  'Gold, Silver & Bronze medals',
                  'Full refund if declined at screening',
                ].map((t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C59B27]" /> {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Hero visual: floating photo collage + medallion */}
            <div className="lg:col-span-5 relative h-[440px] sm:h-[500px] hero-in" style={{ animationDelay: '300ms' }}>
              <div className="absolute right-0 top-0 w-[68%] h-[72%] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/15 animate-float">
                <Photo src={IMAGES.bookGlasses} alt="Open book with reading glasses" className="w-full h-full" eager />
              </div>
              <div className="absolute left-0 bottom-0 w-[58%] h-[58%] rounded-2xl overflow-hidden shadow-2xl ring-4 ring-[#0B1C2D] animate-float-delay">
                <Photo src={IMAGES.colourStack} alt="Stack of hardback books" className="w-full h-full" eager />
              </div>
              <div className="absolute left-[30%] top-[30%] z-10">
                <div className="relative">
                  <div className="absolute -inset-5 rounded-full border border-dashed border-[#E2BE53]/50 animate-spin-slow" />
                  <MedallionBadge tier="Gold" size="lg" year="2027" />
                </div>
              </div>
              <div className="absolute right-2 bottom-6 z-10 bg-white text-[#0B1C2D] rounded-xl shadow-xl px-4 py-3 flex items-center gap-3 animate-float-slow">
                <div className="w-9 h-9 rounded-full bg-[#0B1C2D] flex items-center justify-center">
                  <Mic className="w-4 h-4 text-[#E2BE53]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9E7918]">Winners featured on</p>
                  <p className="font-serif text-base font-bold leading-none">{SITE_INFO.podcastName}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COUNTDOWN + STATS (overlapping hero) */}
      <section className="relative z-10 -mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal variant="zoom" className="bg-white rounded-2xl shadow-2xl border border-gray-100 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          <div className="lg:col-span-5 bg-gradient-to-br from-[#142B42] to-[#0B1C2D] text-white p-7 sm:p-8">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E2BE53]">
              <CalendarDays className="w-4 h-4" /> Next deadline
            </p>
            {countdown ? (
              <>
                <p className="font-serif text-2xl font-bold mt-1">
                  {countdown.edition} · {countdown.deadline}
                </p>
                <div className="grid grid-cols-4 gap-2 mt-5">
                  {countdown.parts.map((p) => (
                    <div key={p.label} className="rounded-lg bg-white/10 border border-white/10 py-3 text-center">
                      <span suppressHydrationWarning className="block font-serif text-3xl font-bold text-[#E2BE53] tabular-nums">
                        {String(p.value).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-white/60">{p.label}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="font-serif text-2xl font-bold mt-1">Final deadline: {SITE_INFO.finalDeadline}</p>
            )}
          </div>
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-gray-100">
            {[
              { n: 95, s: '+', label: 'Award categories' },
              { n: 4, s: '', label: 'Quarterly magazine issues' },
              { n: 3, s: '–4 wks', label: 'Review period' },
              { n: 100, s: '%', label: 'Human-authored books' },
            ].map((stat) => (
              <div key={stat.label} className="p-6 flex flex-col justify-center text-center">
                <span className="font-serif text-4xl font-bold text-[#0B1C2D]">
                  <CountUp to={stat.n} suffix={stat.s} />
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 mt-1">{stat.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 3. MARQUEE */}
      <section className="py-10 marquee-pause" aria-label="Featured categories">
        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex w-max animate-marquee">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <span key={i} className="flex items-center gap-6 px-6 font-serif text-2xl sm:text-3xl text-[#0B1C2D]/70 whitespace-nowrap">
                {item}
                <Award className="w-5 h-5 text-[#C59B27]" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 4. THREE PILLARS with photos */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Medalists',
              description:
                'Explore award-winning books and the authors, illustrators, editors and publishers behind distinguished literary work.',
              link: '/medalists',
              icon: Award,
              img: IMAGES.shelfHand,
            },
            {
              title: 'Guidelines',
              description: `Open to books published ${SITE_INFO.copyrightRange}. Entries are judged on content, originality, design and production quality.`,
              link: '/guidelines',
              icon: ShieldCheck,
              img: IMAGES.writingDesk,
            },
            {
              title: 'Categories',
              description:
                'Over 95 categories across Fiction, Non-Fiction, Children’s, Art, Cover Design, Debut, Series and Audiobooks.',
              link: '/categories',
              icon: BookOpen,
              img: IMAGES.wallOfBooks,
            },
          ].map((pillar, i) => {
            const Icon = pillar.icon;
            return (
              <Reveal key={pillar.title} delay={i * 120}>
                <Link
                  to={pillar.link}
                  className="group lift block h-full bg-white rounded-2xl overflow-hidden border border-gray-200/80 hover:border-[#C59B27]"
                >
                  <div className="relative h-48 overflow-hidden">
                    <Photo
                      src={pillar.img}
                      alt=""
                      className="w-full h-full"
                      imgClassName="transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1C2D]/80 via-[#0B1C2D]/10 to-transparent" />
                    <div className="absolute left-5 bottom-4 flex items-center gap-3">
                      <span className="w-10 h-10 rounded-lg bg-[#C59B27] text-[#0B1C2D] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="font-serif text-2xl font-bold text-white">{pillar.title}</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-sm text-gray-600 leading-relaxed">{pillar.description}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#9E7918] group-hover:text-[#0B1C2D] uppercase tracking-wider transition-colors">
                      Learn more <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 5. WHY NEXUS — photo collage + narrative */}
      <section className="paper bg-[#F1ECE1]/60 border-y border-gray-200/80 py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <Reveal variant="left" className="lg:col-span-5 relative h-[460px] sm:h-[520px]">
            <div className="absolute left-0 top-0 w-[78%] h-[80%] rounded-2xl overflow-hidden shadow-xl">
              <Photo src={IMAGES.openBookLibrary} alt="Open book in a library" className="w-full h-full" />
            </div>
            <div className="absolute right-0 bottom-0 w-[55%] h-[50%] rounded-2xl overflow-hidden shadow-xl ring-8 ring-[#F6F2E9]">
              <Photo src={IMAGES.coffeeReading} alt="Reading with coffee" className="w-full h-full" />
            </div>
            <div className="absolute left-6 bottom-6 bg-[#0B1C2D] text-white rounded-xl p-5 shadow-2xl max-w-[230px] animate-float-slow">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E2BE53]">Inclusive by design</p>
              <p className="font-serif text-xl font-bold leading-snug mt-1">Traditional, indie & self-published</p>
            </div>
          </Reveal>

          <div className="lg:col-span-7 space-y-6">
            <SectionHeading
              eyebrow="Celebrating literary excellence"
              title="Why Nexus Book Awards?"
              intro="An international book award recognising excellence in publishing and literary achievement, with real editorial coverage behind every medal."
            />
            <Reveal delay={100}>
              <p className="text-gray-700 leading-relaxed">
                Our mission is to recognise and honour outstanding books across all genres and forms of publishing.
                Through a fair and distinguished awards programme, we celebrate books of exceptional quality, acknowledge
                the achievements of their authors, and provide recognition that advances their standing within the
                literary community.
              </p>
            </Reveal>
            <Reveal delay={150} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { t: 'Full refund', d: 'if a book is declined at initial screening' },
                { t: 'Real readers', d: 'judged by authors, editors, librarians and reviewers' },
                { t: 'Media reach', d: 'via Alákọ̀wé Magazine & Book Show' },
              ].map((x) => (
                <div key={x.t} className="rounded-xl bg-white border border-gray-200 p-4">
                  <CheckCircle2 className="w-5 h-5 text-[#C59B27]" />
                  <p className="font-serif text-xl font-bold text-[#0B1C2D] mt-2">{x.t}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{x.d}</p>
                </div>
              ))}
            </Reveal>

            <div className="pt-2">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0B1C2D] mb-3">Core literary honours</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CORE_LITERARY_AWARDS.map((award, i) => (
                  <Reveal
                    key={award.title}
                    delay={i * 90}
                    className="group p-4 rounded-xl bg-white/70 border border-[#C59B27]/30 hover:bg-[#0B1C2D] hover:border-[#0B1C2D] transition-colors duration-300 flex items-start gap-3"
                  >
                    <Award className="w-5 h-5 text-[#9E7918] group-hover:text-[#E2BE53] shrink-0 mt-0.5 transition-colors" />
                    <div>
                      <h4 className="font-serif text-lg font-bold text-[#0B1C2D] group-hover:text-white leading-snug transition-colors">
                        {award.title}
                      </h4>
                      <p className="text-xs text-gray-600 group-hover:text-white/70 mt-0.5 transition-colors">
                        {award.description}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BENEFITS — photo bento grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <SectionHeading
          align="center"
          eyebrow="Beyond the medallion"
          title="Recognition that keeps working for your book"
          intro="Every awarded book is celebrated across our podcast, magazine, website and Goodreads, so the recognition keeps reaching new readers long after the announcement."
        />

        <div className="mt-14 grid grid-cols-1 md:grid-cols-6 gap-5 auto-rows-[260px]">
          {[
            {
              icon: Mic,
              title: 'Author spotlight interview',
              desc: `A featured conversation on the ${SITE_INFO.podcastName}, on YouTube, Spotify, Apple Podcasts and Amazon.`,
              img: IMAGES.podcastMic,
              span: 'md:col-span-4 md:row-span-1',
            },
            {
              icon: Newspaper,
              title: 'Magazine feature',
              desc: `A multi-page feature in the quarterly ${SITE_INFO.magazineName}.`,
              img: IMAGES.newspapers,
              span: 'md:col-span-2',
            },
            {
              icon: Award,
              title: 'Medallion & certificate',
              desc: 'Gold, Silver or Bronze cover seal artwork plus a personalised certificate.',
              img: IMAGES.booksPile,
              span: 'md:col-span-2',
            },
            {
              icon: Globe,
              title: 'Permanent author webpage',
              desc: 'Synopsis, biography, purchase links and contact details, live for good.',
              img: IMAGES.typewriter,
              span: 'md:col-span-2',
            },
            {
              icon: Star,
              title: 'Goodreads editorial review',
              desc: 'A professionally written review on our official Goodreads page.',
              img: IMAGES.readingHands,
              span: 'md:col-span-2',
            },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <Reveal
                key={item.title}
                delay={i * 90}
                className={`group relative rounded-2xl overflow-hidden shadow-md ${item.span}`}
              >
                <Photo
                  src={item.img}
                  alt=""
                  className="absolute inset-0"
                  imgClassName="transition-transform duration-[1200ms] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1C2D] via-[#0B1C2D]/60 to-[#0B1C2D]/10" />
                <div className="relative h-full p-6 flex flex-col justify-end text-white">
                  <span className="w-11 h-11 rounded-lg bg-[#C59B27] text-[#0B1C2D] flex items-center justify-center mb-3 transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-6">
                    <Icon className="w-5 h-5" />
                  </span>
                  <h3 className="font-serif text-2xl font-bold">{item.title}</h3>
                  <p className="text-sm text-white/80 mt-1 max-w-md leading-relaxed">{item.desc}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-5 rounded-2xl border border-[#C59B27]/40 bg-[#FAF8F4] p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <span className="w-11 h-11 rounded-lg bg-[#0B1C2D] text-[#E2BE53] flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </span>
          <p className="text-sm text-gray-700 leading-relaxed flex-1">
            <strong className="text-[#0B1C2D]">Every entrant gets a judges’ summary report:</strong> the final decision email
            includes the ratings used and three selected comments from our panel.
          </p>
          <Link to="/about#modus-operandi" className="text-xs font-bold uppercase tracking-wider text-[#9E7918] hover:text-[#0B1C2D] whitespace-nowrap">
            How it works →
          </Link>
        </Reveal>
      </section>

      {/* 6b. THE SEAL — tiers + on-cover mockup */}
      <section className="relative isolate overflow-hidden paper bg-[#F1ECE1]/60 border-y border-gray-200/80 py-20 lg:py-28">
        <div className="absolute -left-40 top-1/3 -z-10 h-[28rem] w-[28rem] rounded-full bg-[#E2BE53]/25 blur-3xl animate-float-slow" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <div className="lg:col-span-6 space-y-8">
            <SectionHeading
              eyebrow="The Nexus seal"
              title="A mark of distinction readers recognise"
              intro="Medalists in every category receive Gold, Silver or Bronze seal artwork in high resolution, ready for print jackets, eBook covers, press kits and bookstore displays."
            />
            <div className="grid grid-cols-3 gap-3 sm:gap-6">
              {[
                { tier: 'Gold', label: 'Gold Medalist' },
                { tier: 'Silver', label: 'Silver Medalist' },
                { tier: 'Bronze', label: 'Bronze Medalist' },
              ].map((m, i) => (
                <Reveal key={m.tier} delay={i * 140} variant="zoom" className="group text-center">
                  <div className="mx-auto w-fit transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-6">
                    <MedallionBadge tier={m.tier} size="md" className="!w-24 !h-24 sm:!w-36 sm:!h-36" />
                  </div>
                  <p className="font-serif text-lg sm:text-xl font-bold text-[#0B1C2D] mt-3">{m.label}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="flex flex-wrap gap-4">
              <Link
                to="/enter"
                className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold uppercase tracking-wider text-xs transition-colors"
              >
                Enter to win a seal <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/guidelines#medalist-packets"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#0B1C2D]/25 hover:border-[#0B1C2D] text-[#0B1C2D] font-semibold uppercase tracking-wider text-xs transition-colors"
              >
                What medalists receive
              </Link>
            </Reveal>
          </div>

          {/* Book cover mockup wearing the seal */}
          <Reveal variant="right" className="lg:col-span-6 flex justify-center">
            <div className="group relative">
              <div className="book-3d relative w-64 sm:w-80 aspect-[2/3] rounded-r-xl rounded-l-sm overflow-hidden shadow-[24px_30px_60px_-20px_rgba(0,0,0,0.7)]">
                <Photo src={IMAGES.sunReading} alt="" className="absolute inset-0" imgClassName="opacity-55 mix-blend-luminosity" />
                <div className="absolute inset-0 bg-gradient-to-br from-[#0E2439]/90 via-[#1B3654]/70 to-[#0B1C2D]/95" />
                <div className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/50 to-transparent" />
                <div className="relative h-full p-7 flex flex-col justify-between text-white">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#E2BE53]">A Novel</p>
                    <h3 className="font-serif text-3xl sm:text-4xl font-bold leading-tight mt-3">Your Book Title Here</h3>
                  </div>
                  <p className="text-xs uppercase tracking-[0.25em] text-white/80">Your Name</p>
                </div>
                <div className="absolute right-4 bottom-12 sm:bottom-14 rotate-[-8deg] transition-transform duration-500 group-hover:rotate-0 group-hover:scale-110">
                  <MedallionBadge tier="Gold" size="sm" className="sm:!w-28 sm:!h-28" />
                </div>
              </div>
              <p className="text-center text-xs text-gray-500 mt-6">Illustration: how the seal sits on a front cover</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. JOURNEY TIMELINE */}
      <section className="relative isolate bg-[#0B1C2D] text-white py-20 lg:py-28 overflow-hidden">
        <img src={IMAGES.libraryShelves} alt="" aria-hidden="true" className="absolute inset-0 -z-20 w-full h-full object-cover opacity-15" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0B1C2D] via-[#0B1C2D]/90 to-[#0B1C2D]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            light
            align="center"
            eyebrow="From manuscript to medal"
            title="Your entry, step by step"
            intro="A transparent seven-stage journey, from check-in to your podcast interview and magazine feature."
          />
          <Reveal className="relative mt-16">
            <div className="hidden lg:block absolute top-7 left-[7%] right-[7%] h-px bg-white/15">
              <div className="grow-x h-full bg-gradient-to-r from-[#C59B27] to-[#E2BE53]" />
            </div>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-8 lg:gap-4">
              {SUBMISSION_STEPS.map((s, i) => (
                <li key={s.step} className="relative text-center lg:px-1" style={{ transitionDelay: `${i * 80}ms` }}>
                  <div className="mx-auto w-14 h-14 rounded-full bg-[#142B42] border-2 border-[#C59B27] flex items-center justify-center font-serif text-xl font-bold text-[#E2BE53] relative z-10 transition-transform hover:scale-110">
                    {s.step}
                  </div>
                  <h3 className="font-serif text-lg font-bold mt-4 leading-snug">{s.title}</h3>
                  <p className="text-xs text-white/60 mt-2 leading-relaxed line-clamp-4">{s.description}</p>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal className="text-center mt-14">
            <Link
              to="/guidelines"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#E2BE53]/60 text-[#E2BE53] hover:bg-[#E2BE53] hover:text-[#0B1C2D] font-bold uppercase tracking-wider text-xs transition-colors"
            >
              Read the full guidelines <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 8. MEDALISTS (live from published entries) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <SectionHeading eyebrow="Celebrating distinguished works" title="Award medalists" />
          <Reveal className="flex flex-wrap items-center gap-2">
            {medalists.length > 0 &&
              ['all', 'gold', 'silver', 'bronze']
                .filter((t) => t === 'all' || medalists.some((b) => b.medal === t))
                .map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setSelectedEdition(tab)}
                    className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                      selectedEdition === tab
                        ? 'bg-[#0B1C2D] text-[#E2BE53] shadow-md'
                        : 'bg-white border border-gray-300 text-gray-700 hover:border-[#0B1C2D]'
                    }`}
                  >
                    {tab === 'all' ? 'All' : tab}
                  </button>
                ))}
            <Link to="/medalists" className="ml-2 text-xs font-bold uppercase tracking-wider text-[#9E7918] hover:text-[#0B1C2D]">
              View all →
            </Link>
          </Reveal>
        </div>

        {medalists.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12 sm:gap-x-8">
            {medalists
              .filter((b) => selectedEdition === 'all' || b.medal === selectedEdition)
              .slice(0, 4)
              .map((b, i) => (
                <Reveal key={b.slug} delay={i * 100} className="group">
                  <Link to={`/books/${b.slug}`} className="block" aria-label={`${b.title} by ${b.authorName}`}>
                    <BookCover book={b} />
                  </Link>
                  <div className="mt-6">
                    {b.medal && <p className="text-[11px] font-bold uppercase tracking-wider text-[#9E7918]">{MEDAL_LABEL[b.medal]}</p>}
                    <Link to={`/books/${b.slug}`}>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0B1C2D] leading-snug mt-1 group-hover:text-[#9E7918] transition-colors">{b.title}</h3>
                    </Link>
                    <p className="text-sm text-gray-600 mt-1">
                      by{' '}
                      <Link to={`/authors/${b.authorSlug}`} className="font-semibold text-[#0B1C2D] hover:text-[#9E7918] underline decoration-gray-300 underline-offset-2">
                        {b.authorName}
                      </Link>
                    </p>
                  </div>
                </Reveal>
              ))}
          </div>
        ) : (
          <Reveal className="relative overflow-hidden rounded-3xl bg-[#0B1C2D] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center gap-10">
            <div className="flex -space-x-6 shrink-0">
              <MedallionBadge tier="Silver" size="md" className="rotate-[-8deg]" />
              <MedallionBadge tier="Gold" size="lg" shine className="relative z-10" />
              <MedallionBadge tier="Bronze" size="md" className="rotate-[8deg]" />
            </div>
            <div className="text-center md:text-left">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E2BE53]">The first medalists are being judged</p>
              <h3 className="font-serif text-3xl sm:text-4xl font-bold mt-2 leading-tight">Your book could be the first on this shelf.</h3>
              <p className="text-white/70 mt-3 max-w-xl">
                Every honoured book gets its own page here, with your cover, synopsis and a link to your author profile.
              </p>
              <Link
                to="/enter"
                className="inline-flex items-center gap-2 mt-6 px-7 py-3.5 rounded-full bg-[#C59B27] text-[#0B1C2D] font-bold uppercase tracking-wider text-xs hover:bg-[#E2BE53] transition-colors"
              >
                Enter your book <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>
        )}
      </section>

      {/* 9. TESTIMONIALS */}
      <section className="relative isolate overflow-hidden py-20 lg:py-28">
        <img src={IMAGES.bookstore} alt="" aria-hidden="true" className="absolute inset-0 -z-20 w-full h-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-[#0B1C2D]/90" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading light align="center" eyebrow="Author voices" title="What entrants are saying" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14">
            {TESTIMONIALS.map((t, i) => (
              <Reveal
                key={t.author}
                delay={i * 120}
                className="lift relative bg-white/[0.06] backdrop-blur-md border border-white/15 rounded-2xl p-7 flex flex-col justify-between text-white"
              >
                <Quote className="absolute right-6 top-6 w-10 h-10 text-[#C59B27]/30" />
                <div>
                  <div className="flex gap-1 text-[#E2BE53] mb-4">
                    {[...Array(5)].map((_, k) => (
                      <Star key={k} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="font-serif text-lg text-white/90 leading-relaxed italic">“{t.quote}”</p>
                </div>
                <div className="mt-6 pt-5 border-t border-white/10 flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#E2BE53] to-[#9E7918] text-[#0B1C2D] font-bold flex items-center justify-center">
                    {t.author
                      .split(' ')
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                  <div>
                    <p className="font-semibold text-white">{t.author}</p>
                    <p className="text-xs text-[#E2BE53]">{t.badge}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. LATEST STORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="flex items-end justify-between mb-12 gap-6">
          <SectionHeading eyebrow="Editorial & podcast highlights" title="Latest stories" />
          <Reveal>
            <Link to="/about#modus-operandi" className="text-xs font-bold uppercase tracking-wider text-[#9E7918] hover:text-[#0B1C2D] whitespace-nowrap">
              Explore media perks →
            </Link>
          </Reveal>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {LATEST_STORIES.map((story, i) => (
            <Reveal key={story.title} delay={i * 110} as="article" className="group lift bg-white rounded-2xl overflow-hidden border border-gray-200/80 flex flex-col">
              <div className="relative h-52 overflow-hidden">
                <Photo src={story.image} alt="" className="w-full h-full" imgClassName="transition-transform duration-700 group-hover:scale-110" />
                <span className="absolute left-4 top-4 px-2.5 py-1 rounded-full bg-white/95 text-[#9E7918] text-[11px] font-bold uppercase tracking-wider">
                  {story.tag}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="font-serif text-2xl font-bold text-[#0B1C2D] leading-snug group-hover:text-[#9E7918] transition-colors">
                  {story.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mt-3 flex-1">{story.excerpt}</p>
                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-400">{story.date}</span>
                  <Link to="/guidelines" className="font-bold text-[#0B1C2D] hover:text-[#9E7918] uppercase tracking-wider inline-flex items-center gap-1">
                    Read more <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 11. FAQ */}
      <section className="paper bg-[#F1ECE1]/60 border-t border-gray-200/80 py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <SectionHeading eyebrow="Good to know" title="Frequently asked questions" />
            <Reveal delay={100} className="relative h-64 rounded-2xl overflow-hidden shadow-lg hidden lg:block">
              <Photo src={IMAGES.studyBooks} alt="Open books on a desk" className="w-full h-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1C2D]/85 to-transparent" />
              <div className="absolute left-6 bottom-6 right-6 text-white">
                <p className="font-serif text-2xl font-bold">Still have a question?</p>
                <Link to="/contact" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#E2BE53] hover:underline">
                  Contact the submissions desk <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-7 space-y-3">
            {FAQS.map((f, i) => {
              const open = openFaq === i;
              return (
                <Reveal key={f.q} delay={i * 60} className={`rounded-xl border bg-white transition-colors ${open ? 'border-[#C59B27] shadow-md' : 'border-gray-200'}`}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : i)}
                    aria-expanded={open}
                    className="w-full flex items-center justify-between gap-4 text-left px-6 py-5"
                  >
                    <span className="font-serif text-xl font-bold text-[#0B1C2D]">{f.q}</span>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${open ? 'bg-[#0B1C2D] text-[#E2BE53] rotate-45' : 'bg-[#F1ECE1] text-[#9E7918]'}`}>
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <div className="overflow-hidden">
                      <p className="px-6 pb-5 text-sm text-gray-600 leading-relaxed">{f.a.replace('{fee}', feeText(pricing))}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. NEWSLETTER */}
      <NewsletterSignup source="home" />
    </div>
  );
}
