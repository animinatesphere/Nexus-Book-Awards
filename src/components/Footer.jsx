import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, ArrowRight, Instagram, Facebook } from 'lucide-react';
import { SITE_INFO } from '../data/nexusContent';
import { IMAGES } from '../data/images';
import MedallionBadge from './MedallionBadge';
import { api } from '../lib/api';
import { openCookieSettings } from '../lib/consent';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [already, setAlready] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot

  const [error, setError] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError('');
    try {
      const r = await api('/newsletter', { method: 'POST', body: { email: email.trim(), source: 'footer', website } });
      setAlready(Boolean(r.alreadySubscribed));
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <footer className="bg-[#0B1C2D] text-white">
      {/* Axiom-inspired "Ready to Enter?" Pre-Footer CTA Band */}
      <div className="relative isolate overflow-hidden border-y border-[#C59B27]/30">
        <img src={IMAGES.libraryAisle} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-20 w-full h-full object-cover animate-kenburns" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B1C2D] via-[#0B1C2D]/90 to-[#0B1C2D]/70" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E2BE53] mb-1">
              2027 International Submissions Open
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-white">
              Ready to enter your book?
            </h2>
            <p className="text-white/75 text-sm sm:text-base mt-1 max-w-xl">
              Open to traditionally published, independently published, and self-published authors worldwide (2017–2027 copyright).
            </p>
          </div>
          <div className="flex items-center gap-6 shrink-0">
          <div className="hidden md:block animate-float">
            <MedallionBadge tier="Gold" size="sm" />
          </div>
          <Link
            to="/enter"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold uppercase tracking-wider text-sm transition-all shadow-lg shrink-0 animate-pulse-ring hover:-translate-y-0.5"
          >
            Enter Now <ArrowRight className="w-4 h-4" />
          </Link>
          </div>
        </div>
      </div>

      {/* Main Sitemap Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Col 1: Brand & Contact */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/images/logo/logo-192.webp" alt="Nexus Book Awards logo" width="64" height="64" loading="lazy" className="w-16 h-16 shrink-0" />
              <div>
                <span className="block font-serif text-xl font-bold tracking-tight text-white leading-none">
                  NEXUS
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E2BE53] mt-1">
                  Book Awards
                </span>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed mb-4">
              An international book award recognising excellence in publishing and literary achievement across 95+ categories.
            </p>
            <a
              href={`mailto:${SITE_INFO.email}`}
              className="inline-flex items-center gap-2 text-sm text-[#E2BE53] hover:underline"
            >
              <Mail className="w-4 h-4" /> {SITE_INFO.email}
            </a>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={SITE_INFO.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Nexus Book Awards on Instagram"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-white/20 text-sm text-white/85 hover:border-[#E2BE53] hover:text-[#E2BE53] transition-colors"
              >
                <Instagram className="w-4 h-4" /> @nexusbookawards
              </a>
              <a
                href={SITE_INFO.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Nexus Book Awards on Facebook"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-white/20 text-sm text-white/85 hover:border-[#E2BE53] hover:text-[#E2BE53] transition-colors"
              >
                <Facebook className="w-4 h-4" /> Facebook
              </a>
            </div>
          </div>

          {/* Col 2: Site Map */}
          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#E2BE53] mb-4">
              Site Map
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/" className="hover:text-[#E2BE53] transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#E2BE53] transition-colors">About Us & Mission</Link></li>
              <li><Link to="/categories" className="hover:text-[#E2BE53] transition-colors">Award Categories</Link></li>
              <li><Link to="/guidelines" className="hover:text-[#E2BE53] transition-colors">Submission Guidelines</Link></li>
              <li><Link to="/medalists" className="hover:text-[#E2BE53] transition-colors">Award Medalists</Link></li>
              <li><Link to="/enter" className="hover:text-[#E2BE53] transition-colors">Enter Your Book</Link></li>
              <li><Link to="/contact" className="hover:text-[#E2BE53] transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Col 3: Literary Media & Partners */}
          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#E2BE53] mb-4">
              Media & Recognition
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>Alákọ̀wé Magazine (Quarterly Feature)</li>
              <li>Alákọ̀wé Book Show (Podcast)</li>
              <li>Official Goodreads Editorial Reviews</li>
              <li>Permanent Author & Book Webpages</li>
              <li>Secure Online Checkout (Paystack in Nigeria)</li>
              <li>Gold, Silver & Bronze Medallions</li>
            </ul>
          </div>

          {/* Col 4: Connect / Newsletter */}
          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#E2BE53] mb-4">
              Connect
            </h3>
            <p className="text-sm text-white/75 mb-4">
              Receive quarterly updates on Alákọ̀wé Magazine releases, entry deadlines, and medalist announcements.
            </p>
            {subscribed ? (
              <div className="p-3 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{already ? 'You’re already subscribed. Thank you!' : 'You’re subscribed! Check your inbox for a welcome email.'}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for the newsletter"
                  className="w-full px-3.5 py-2.5 rounded bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-[#C59B27]"
                />
                <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Sign Up for Newsletter &gt;
                </button>
                {error && <p className="text-xs text-red-300">{error}</p>}
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <p>© {new Date().getFullYear()} Nexus Book Awards. All rights reserved.</p>
            <Link to="/cookies" className="hover:text-[#E2BE53] transition-colors">Cookie Policy</Link>
            <button type="button" onClick={openCookieSettings} className="hover:text-[#E2BE53] transition-colors">Cookie settings</button>
          </div>
          <p>
            Official Submissions: <span className="text-white/80">{SITE_INFO.email}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
