import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ChevronDown, ArrowRight } from 'lucide-react';
import { SITE_INFO } from '../data/nexusContent';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `relative text-sm font-medium tracking-wide transition-colors py-2 after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:bg-[#C59B27] after:transition-all after:duration-300 ${isActive ? 'after:w-full' : 'after:w-0 hover:after:w-full'} ${
      isActive
        ? 'text-[#C59B27] font-semibold'
        : 'text-[#0B1C2D] hover:text-[#C59B27]'
    }`;

  return (
    <header className={`sticky top-0 z-50 w-full transition-shadow duration-300 ${scrolled ? 'shadow-lg' : 'shadow-sm'}`}>
      {/* Axiom-style Top Announcement Bar */}
      <div className={`bg-[#0B1C2D] text-white text-xs sm:text-sm px-4 border-b border-white/10 overflow-hidden transition-all duration-300 ${scrolled ? 'max-h-0 py-0 opacity-0' : 'max-h-24 py-2.5 opacity-100'}`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p className="text-white/90">
            <span className="inline-block px-2 py-0.5 mr-2 rounded bg-[#C59B27] text-[#0B1C2D] font-bold text-[11px] uppercase tracking-wider">
              2027 Entries Open
            </span>
            Next deadline for <strong className="text-[#E2BE53]">{SITE_INFO.magazineName}</strong> is{' '}
            <strong className="underline decoration-[#C59B27]">{SITE_INFO.nextDeadlineShort}</strong>.
          </p>
          <Link
            to="/enter"
            className="inline-flex items-center gap-1 font-semibold text-[#E2BE53] hover:text-white transition-colors shrink-0"
          >
            Enter Now <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <nav className="bg-white/95 backdrop-blur-md border-b border-gray-200/80">
        <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-all duration-300 ${scrolled ? 'h-16' : 'h-20'}`}>
          {/* Brand Crest */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/images/logo/logo-192.webp"
              alt="Nexus Book Awards logo"
              width="56"
              height="56"
              className={`${scrolled ? 'w-12 h-12' : 'w-14 h-14'} shrink-0 drop-shadow-md group-hover:scale-105 transition-all duration-300`}
            />
            <div>
              <span className="block font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#0B1C2D] leading-none">
                NEXUS
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9E7918] mt-1">
                Book Awards
              </span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-7">
            <NavLink to="/enter" className={navLinkClass}>
              Enter
            </NavLink>
            <NavLink to="/categories" className={navLinkClass}>
              Categories (95+)
            </NavLink>
            <NavLink to="/guidelines" className={navLinkClass}>
              Guidelines
            </NavLink>
            <NavLink to="/medalists" className={navLinkClass}>
              Medalists
            </NavLink>

            {/* About Dropdown */}
            <div className="relative group">
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 text-sm font-medium tracking-wide py-2 transition-colors ${
                    isActive
                      ? 'text-[#C59B27] font-semibold'
                      : 'text-[#0B1C2D] hover:text-[#C59B27]'
                  }`
                }
              >
                About Us <ChevronDown className="w-4 h-4 opacity-70" />
              </NavLink>
              <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute left-0 top-full pt-1 w-60">
                <div className="bg-white rounded-lg shadow-xl border border-gray-100 py-2 text-sm">
                  <Link
                    to="/about"
                    className="block px-4 py-2.5 text-gray-700 hover:bg-[#FAF8F4] hover:text-[#0B1C2D] font-medium"
                  >
                    Our Mission & Judges
                  </Link>
                  <Link
                    to="/judges"
                    className="block px-4 py-2.5 text-gray-700 hover:bg-[#FAF8F4] hover:text-[#0B1C2D] font-medium"
                  >
                    Meet the Judges
                  </Link>
                  <Link
                    to="/about#modus-operandi"
                    className="block px-4 py-2.5 text-gray-700 hover:bg-[#FAF8F4] hover:text-[#0B1C2D] font-medium"
                  >
                    Modus Operandi & Winner Perks
                  </Link>
                  <Link
                    to="/about#selection-process"
                    className="block px-4 py-2.5 text-gray-700 hover:bg-[#FAF8F4] hover:text-[#0B1C2D] font-medium"
                  >
                    Selection & Review Timeline
                  </Link>
                  <Link
                    to="/guidelines#medalist-packets"
                    className="block px-4 py-2.5 text-gray-700 hover:bg-[#FAF8F4] hover:text-[#0B1C2D] font-medium"
                  >
                    Medalist Packets & Seals
                  </Link>
                </div>
              </div>
            </div>

            <NavLink to="/contact" className={navLinkClass}>
              Contact Us
            </NavLink>
          </div>

          {/* Primary CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/enter"
              className="px-5 py-2.5 rounded-full bg-[#C59B27] hover:bg-[#0B1C2D] text-[#0B1C2D] hover:text-[#E2BE53] font-bold text-sm tracking-wide uppercase transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-0.5"
            >
              Submit Your Book
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-md text-[#0B1C2D] hover:bg-gray-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-gray-200 px-4 pt-3 pb-6 space-y-2 hero-in" style={{ animationDuration: '0.4s' }}>
            {[
              { to: '/', label: 'Home' },
              { to: '/enter', label: 'Enter Awards' },
              { to: '/categories', label: 'Categories (95+)' },
              { to: '/guidelines', label: 'Submission Guidelines' },
              { to: '/medalists', label: 'Medalists & Showcase' },
              { to: '/about', label: 'About Us & Modus Operandi' },
              { to: '/judges', label: 'Meet the Judges' },
              { to: '/contact', label: 'Contact Us' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-md text-base font-medium ${
                    isActive
                      ? 'bg-[#FAF8F4] text-[#9E7918] font-semibold'
                      : 'text-[#0B1C2D] hover:bg-gray-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3">
              <Link
                to="/enter"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center py-3 rounded bg-[#0B1C2D] text-[#E2BE53] font-bold uppercase tracking-wider text-sm"
              >
                Enter Your Book
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
