import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { SITE_INFO } from '../data/nexusContent';
import { IMAGES } from '../data/images';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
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
          <Link
            to="/enter"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold uppercase tracking-wider text-sm transition-all shadow-lg shrink-0 animate-pulse-ring hover:-translate-y-0.5"
          >
            Enter Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Main Sitemap Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Col 1: Brand & Contact */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#142B42] border border-[#C59B27] flex items-center justify-center">
                <Award className="w-5 h-5 text-[#C59B27]" />
              </div>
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
              <li>Flutterwave Secure Checkout</li>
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
                <span>Thank you for joining the Nexus literary dispatch!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full px-3.5 py-2.5 rounded bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-[#C59B27]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Sign Up for Newsletter &gt;
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© {new Date().getFullYear()} Nexus Book Awards. All rights reserved.</p>
          <p>
            Official Submissions: <span className="text-white/80">{SITE_INFO.email}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
