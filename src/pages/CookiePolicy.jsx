import React from 'react';
import PageHero from '../components/PageHero';
import { Reveal } from '../components/Motion';
import { IMAGES } from '../data/images';
import { SITE_INFO } from '../data/nexusContent';
import { openCookieSettings, GA_ID } from '../lib/consent';

const ROWS = [
  { name: 'nba_cookie_consent', type: 'Essential', purpose: 'Remembers your cookie choices so we don’t ask on every visit.', duration: '12 months' },
  { name: 'nba_admin', type: 'Essential', purpose: 'Keeps Nexus Book Awards staff signed in to the admin area. Not set for visitors.', duration: '12 hours' },
  ...(GA_ID
    ? [
        { name: '_ga', type: 'Analytics (optional)', purpose: 'Google Analytics: distinguishes visitors to produce anonymous usage statistics.', duration: '2 years' },
        { name: '_ga_*', type: 'Analytics (optional)', purpose: 'Google Analytics: keeps track of a visit (session).', duration: '2 years' },
      ]
    : []),
];

export default function CookiePolicy() {
  return (
    <div>
      <PageHero
        crumb="Cookie Policy"
        eyebrow="Your privacy"
        title="Cookie Policy"
        subtitle="What cookies are, which ones this website uses, and how you can control them."
        image={IMAGES.studyBooks}
      />
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10 text-gray-700 leading-relaxed">
        <Reveal className="space-y-3">
          <h2 className="font-serif text-3xl font-bold text-[#0B1C2D]">What are cookies?</h2>
          <p>Cookies are small text files a website stores in your browser. Some are essential for the site to work; others, such as analytics cookies, are optional and only used if you agree.</p>
        </Reveal>

        <Reveal className="space-y-4">
          <h2 className="font-serif text-3xl font-bold text-[#0B1C2D]">Cookies we use</h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-[#FAF8F4] text-left text-[11px] uppercase tracking-wider text-gray-500">
                <tr><th className="px-4 py-3">Cookie</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Purpose</th><th className="px-4 py-3">Duration</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {ROWS.map((r) => (
                  <tr key={r.name}>
                    <td className="px-4 py-3 font-mono text-xs text-[#0B1C2D]">{r.name}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.type}</td>
                    <td className="px-4 py-3">{r.purpose}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>We do not use advertising cookies, and we do not sell your data.</p>
        </Reveal>

        <Reveal className="space-y-3">
          <h2 className="font-serif text-3xl font-bold text-[#0B1C2D]">Third-party services</h2>
          <p>
            When you pay your entry fee, you are taken to {SITE_INFO.paymentGateway}’s secure checkout, which may set its own cookies under its own policy.
            Photos on this site are loaded from Unsplash, and fonts from Google Fonts; these services receive your IP address in order to deliver the files but are not used by us to track you.
          </p>
        </Reveal>

        <Reveal className="space-y-3">
          <h2 className="font-serif text-3xl font-bold text-[#0B1C2D]">Changing your choices</h2>
          <p>You can change or withdraw your consent at any time. You can also delete cookies in your browser settings.</p>
          <button
            type="button"
            onClick={openCookieSettings}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B1C2D] text-[#E2BE53] text-xs font-bold uppercase tracking-wider hover:bg-[#142B42]"
          >
            Open cookie settings
          </button>
        </Reveal>

        <Reveal className="space-y-3">
          <h2 className="font-serif text-3xl font-bold text-[#0B1C2D]">Contact</h2>
          <p>
            Questions about cookies or your data? Email{' '}
            <a href={`mailto:${SITE_INFO.email}`} className="text-[#9E7918] font-semibold hover:underline">{SITE_INFO.email}</a>.
          </p>
          <p className="text-sm text-gray-500">Last updated: December 2026</p>
        </Reveal>
      </section>
    </div>
  );
}
