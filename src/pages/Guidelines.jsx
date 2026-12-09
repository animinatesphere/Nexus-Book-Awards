import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Calendar,
  FileText,
  Headphones,
  Award,
  AlertCircle,
  Mail,
  ArrowRight,
} from 'lucide-react';
import { SUBMISSION_STEPS, DEADLINES, SITE_INFO } from '../data/nexusContent';
import MedallionBadge from '../components/MedallionBadge';
import PageHero from '../components/PageHero';
import { Reveal, Photo } from '../components/Motion';
import { IMAGES } from '../data/images';
import { usePricing, feeText } from '../lib/pricing';

export default function Guidelines() {
  const pricing = usePricing();
  return (
    <div>
      <PageHero
        crumb="Guidelines"
        eyebrow="Submission guidelines & eligibility"
        title="Everything you need to know before you enter"
        subtitle="Nexus Book Awards is an international book award recognising excellence in publishing and literary achievement. We welcome submissions from traditionally published, independently published, and self-published authors."
        image={IMAGES.openBook}
      >
        <div className="flex flex-wrap gap-4">
          <Link
            to="/enter"
            className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold uppercase tracking-wider text-xs sm:text-sm transition-colors"
          >
            Enter Online Now <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/30 hover:border-[#E2BE53] text-white hover:text-[#E2BE53] font-semibold uppercase tracking-wider text-xs sm:text-sm transition-colors"
          >
            Browse Categories
          </Link>
        </div>
      </PageHero>

      {/* Axiom-Style 7-Step Horizontal/Grid Timeline */}
      <Reveal as="section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">
            From Submission to Publication
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D] mt-1">
            The 7-Stage Award Journey
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {SUBMISSION_STEPS.map((s, i) => (
            <Reveal
              key={s.step}
              delay={(i % 4) * 100}
              className="group lift relative overflow-hidden bg-white rounded-2xl p-6 border border-gray-200/90 shadow-sm hover:border-[#C59B27]"
            >
              <span className="pointer-events-none absolute -right-2 -top-6 font-serif text-8xl font-bold text-[#F1ECE1] transition-colors group-hover:text-[#C59B27]/15">{s.step}</span>
              <div className="relative flex items-center justify-between mb-3">
                <span className="px-2.5 py-1 rounded bg-[#0B1C2D] text-[#E2BE53] font-bold text-xs tracking-wider">
                  STEP {s.step}
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold text-[#0B1C2D] mb-2">{s.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{s.description}</p>
            </Reveal>
          ))}
        </div>
      
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[IMAGES.writingDesk, IMAGES.studyBooks, IMAGES.podcastMic, IMAGES.magazineBook].map((src, i) => (
            <Reveal key={src} delay={i * 100} variant="zoom" className="group h-40 sm:h-52 rounded-2xl overflow-hidden shadow-md">
              <Photo src={src} alt="" className="w-full h-full" imgClassName="transition-transform duration-700 group-hover:scale-110" />
            </Reveal>
          ))}
        </div>
      </Reveal>

      {/* Who May Enter & Eligibility */}
      <Reveal as="section" className="bg-white py-16 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Who May Enter + How to Enter */}
          <div className="space-y-8">
            <div className="bg-[#FAF8F4] rounded-2xl p-8 border border-gray-200">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D] mb-3">
                Who May Enter
              </h2>
              <p className="text-gray-700 leading-relaxed">
                Authors, illustrators, editors, publishers, and self-publishers around the world who write and publish in <strong>English</strong> are eligible to submit their books for consideration.
              </p>
            </div>

            <div className="bg-[#FAF8F4] rounded-2xl p-8 border border-gray-200">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D] mb-3">
                How to Enter
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Authors are invited to submit their books for consideration through our website. Once you submit your entry, we'll confirm it via email and keep you updated with judging progress and results announcements.
              </p>
              <div className="p-4 rounded-lg bg-[#0B1C2D] text-white text-sm flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#E2BE53] shrink-0 mt-0.5" />
                <span>
                  Be sure to provide a valid email address and add{' '}
                  <strong className="text-[#E2BE53]">{SITE_INFO.email}</strong> to your contacts so you never miss judging updates.
                </span>
              </div>
            </div>
          </div>

          {/* Eligibility & AI Policy */}
          <div className="bg-[#FAF8F4] rounded-2xl p-8 border border-gray-200 space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B1C2D]">
              Eligibility
            </h2>
            <ul className="space-y-4 text-gray-700">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#9E7918] shrink-0 mt-0.5" />
                <span>
                  <strong>2017–2027 Copyright:</strong> Books published with a 2017–2027 copyright are eligible. While the award is for published books, an <strong>ISBN is not required</strong>.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#9E7918] shrink-0 mt-0.5" />
                <span>
                  <strong>Advance Reader Copies (ARCs):</strong> Advanced readers copies may be submitted if finished copies are not yet available.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#9E7918] shrink-0 mt-0.5" />
                <span>
                  <strong>eBooks &amp; Print Books:</strong> eBooks are eligible in all categories (including the Audiobook category), where they will be judged alongside print books.
                </span>
              </li>
            </ul>

            <div className="p-5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider text-amber-900">
                <AlertCircle className="w-4 h-4" /> Celebration of Human Creativity (AI Policy)
              </div>
              <p className="text-sm leading-relaxed">
                Nexus Book Awards are a celebration of human creativity. <strong>AI-written books are not allowed</strong>, and all other use of generative AI is discouraged and may impact our judges' final decisions.
              </p>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Fees & Quarterly Magazine Deadlines */}
      <Reveal as="section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-3xl mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">
            <Calendar className="w-4 h-4" /> 2027 Submission Schedule
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D] mt-1">
            Fees &amp; Quarterly Magazine Deadlines
          </h2>
          <p className="text-gray-700 mt-3 leading-relaxed">
            You may submit multiple books and a title in multiple categories, but an entry fee of{' '}
            <strong>{feeText(pricing)}</strong> is required for each book and each category entered. To get featured in our quarterly magazine publication, all entries must be submitted on our website by the final entry deadline of{' '}
            <strong>{SITE_INFO.finalDeadline}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DEADLINES.map((d) => (
            <div
              key={d.edition}
              className={`rounded-2xl p-6 border flex flex-col justify-between ${
                d.highlight
                  ? 'bg-[#0B1C2D] text-white border-[#C59B27] shadow-xl'
                  : 'bg-white text-[#0B1C2D] border-gray-200 shadow-sm'
              }`}
            >
              <div>
                <span
                  className={`inline-block px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider mb-4 ${
                    d.highlight
                      ? 'bg-[#C59B27] text-[#0B1C2D]'
                      : 'bg-[#F1ECE1] text-[#9E7918]'
                  }`}
                >
                  {d.status}
                </span>
                <h3 className="font-serif text-2xl font-bold leading-snug">{d.edition}</h3>
                <p
                  className={`text-lg font-bold mt-3 ${
                    d.highlight ? 'text-[#E2BE53]' : 'text-[#9E7918]'
                  }`}
                >
                  {d.deadline}
                </p>
              </div>
              <div
                className={`mt-6 pt-4 border-t flex items-center justify-between text-xs font-semibold ${
                  d.highlight ? 'border-white/15 text-white/80' : 'border-gray-100 text-gray-600'
                }`}
              >
                <span>{d.status === 'Final Entry Deadline' ? 'Last chance to enter' : 'Quarterly cycle'}</span>
                <Link
                  to="/enter"
                  className={d.highlight ? 'text-[#E2BE53] underline' : 'text-[#0B1C2D] underline'}
                >
                  Enter &gt;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* What to Submit */}
      <Reveal as="section" className="bg-[#F1ECE1]/70 py-16 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D] mb-8">
            What to Submit
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm space-y-3">
              <div className="w-11 h-11 rounded-lg bg-[#0B1C2D] text-[#E2BE53] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#0B1C2D]">General Categories</h3>
              <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
                Upload digital book files (<strong>PDF &amp; ePub only</strong>) during submission, along with author and book details, a high-definition author image and book cover, website and social media links, and contact details.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm space-y-3">
              <div className="w-11 h-11 rounded-lg bg-[#0B1C2D] text-[#E2BE53] flex items-center justify-center">
                <Headphones className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#0B1C2D]">Audiobook Categories</h3>
              <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
                Enter a <strong>gift code from your platform of choice</strong> after entry (direct audio files will not be accepted). Note: eBooks are also eligible in the Audiobook category and judged alongside print/audio entries.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-[#C59B27]/40 text-sm text-gray-700 leading-relaxed">
            <strong className="text-[#0B1C2D]">Alternative / Manual Submission Assistance:</strong> If you have an issue with your upload or online payment, please submit manually by completing your payment transfer via Western Union or your preferred payment method and emailing your PDF, payment receipt, and MTCN to{' '}
            <a href={`mailto:${SITE_INFO.email}`} className="text-[#9E7918] font-bold underline">
              {SITE_INFO.email}
            </a>{' '}
            with your <strong>book title and name</strong> as the subject line.
          </div>
        </div>
      </Reveal>

      {/* Judging Process & Medalist Packets */}
      <Reveal as="section" id="medalist-packets" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E7918]">
                Standards &amp; Recognition
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B1C2D] mt-1">
                Judging Process &amp; Medalist Packets
              </h2>
            </div>

            <p className="text-gray-700 leading-relaxed">
              Judging is based on <strong>content, originality, design, and production quality</strong>, with an emphasis on innovation and creativity. Our judging panel includes experts from the fields of writing, editing, publishing, reviewing, and book selling. Medalists for every category (<strong>Gold, Silver, and Bronze</strong>) are notified via email, and official results go live on our website.
            </p>

            <div className="bg-[#FAF8F4] rounded-xl p-6 border border-gray-200 space-y-3">
              <h3 className="font-serif text-2xl font-bold text-[#0B1C2D] flex items-center gap-2">
                <Award className="w-6 h-6 text-[#C59B27]" /> What Every Medalist &amp; Finalist Receives
              </h3>
              <ul className="space-y-2.5 text-sm text-gray-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                  <span>
                    Each medalist book receives the <strong>Nexus Medallion</strong> and <strong>one personalized award certificate</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                  <span>
                    Exclusive winner promotions in both <strong>Alákọ̀wé Book Show (podcast)</strong> and <strong>Alákọ̀wé Magazine</strong> features.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                  <span>
                    <strong>High-resolution versions of the seal artwork</strong> for book covers and promotional materials.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                  <span>
                    Each <strong>finalist book</strong> receives a <strong>free high-resolution digital seal</strong>.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center bg-[#0B1C2D] rounded-2xl p-8 text-white text-center shadow-xl">
            <div className="flex items-end justify-center mb-6">
              <div className="-mr-3 z-0 transition-transform duration-500 hover:-translate-y-2 hover:-rotate-6 animate-float-delay">
                <MedallionBadge tier="Silver" size="sm" />
              </div>
              <div className="z-10 transition-transform duration-500 hover:-translate-y-2 hover:scale-105 animate-float">
                <MedallionBadge tier="Gold" size="md" />
              </div>
              <div className="-ml-3 z-0 transition-transform duration-500 hover:-translate-y-2 hover:rotate-6 animate-float-slow">
                <MedallionBadge tier="Bronze" size="sm" />
              </div>
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#E2BE53]">
              Official Cover Seal Artwork
            </h3>
            <p className="text-sm text-white/80 mt-2 max-w-sm">
              Display your Gold, Silver, Bronze, or Finalist distinction on print jackets, digital covers, press kits, and bookstore displays.
            </p>
            <Link
              to="/enter"
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Start Your Submission <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
