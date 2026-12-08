import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Cookie, X, Check } from 'lucide-react';
import { getConsent, saveConsent, applyConsent, trackPageView, GA_ID } from '../lib/consent';

function Toggle({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${checked ? 'bg-[#C59B27]' : 'bg-gray-300'} ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
    </button>
  );
}

export default function CookieBanner() {
  const { pathname } = useLocation();
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  // Read the stored choice only in the browser (keeps server-rendered HTML identical).
  useEffect(() => {
    const consent = getConsent();
    setMounted(true);
    setShowBanner(!consent);
    setAnalytics(Boolean(consent?.analytics));
    applyConsent(consent);
    const open = () => {
      setAnalytics(Boolean(getConsent()?.analytics));
      setShowPrefs(true);
    };
    window.addEventListener('nba:cookie-settings', open);
    return () => window.removeEventListener('nba:cookie-settings', open);
  }, []);

  useEffect(() => {
    if (mounted) trackPageView(pathname);
  }, [pathname, mounted]);

  const choose = (value) => {
    saveConsent({ analytics: value });
    setAnalytics(value);
    setShowBanner(false);
    setShowPrefs(false);
  };

  if (!mounted || pathname.startsWith('/admin')) return null;

  return (
    <>
      {showBanner && !showPrefs && (
        <div role="region" aria-label="Cookie consent" className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-5 cookie-in">
          <div className="max-w-5xl mx-auto bg-[#0B1C2D] text-white rounded-2xl shadow-2xl border border-[#C59B27]/40 p-5 sm:p-6 flex flex-col md:flex-row md:items-center gap-5">
            <div className="flex items-start gap-4 flex-1">
              <span className="w-11 h-11 rounded-full bg-[#C59B27]/15 border border-[#C59B27]/50 flex items-center justify-center shrink-0">
                <Cookie className="w-5 h-5 text-[#E2BE53]" />
              </span>
              <div>
                <p className="font-serif text-xl font-bold">We value your privacy</p>
                <p className="text-sm text-white/75 mt-1 leading-relaxed">
                  We use essential cookies to make this site work.
                  {GA_ID ? ' With your permission, we’d also like to use analytics cookies to understand how visitors use the site so we can improve it.' : ' We don’t use advertising or tracking cookies.'}{' '}
                  <Link to="/cookies" className="text-[#E2BE53] underline underline-offset-2">Cookie Policy</Link>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {GA_ID ? (
                <>
                  <button onClick={() => setShowPrefs(true)} className="px-4 py-2.5 rounded-full border border-white/30 hover:border-[#E2BE53] text-xs font-bold uppercase tracking-wider">Customise</button>
                  <button onClick={() => choose(false)} className="px-4 py-2.5 rounded-full border border-white/30 hover:border-[#E2BE53] text-xs font-bold uppercase tracking-wider">Reject all</button>
                  <button onClick={() => choose(true)} className="px-5 py-2.5 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] text-xs font-bold uppercase tracking-wider">Accept all</button>
                </>
              ) : (
                <button onClick={() => choose(false)} className="px-6 py-2.5 rounded-full bg-[#C59B27] hover:bg-[#E2BE53] text-[#0B1C2D] text-xs font-bold uppercase tracking-wider">Got it</button>
              )}
            </div>
          </div>
        </div>
      )}

      {showPrefs && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-3" role="dialog" aria-modal="true" aria-labelledby="cookie-prefs-title">
          <div className="absolute inset-0 bg-[#0B1C2D]/60 backdrop-blur-sm" onClick={() => setShowPrefs(false)} />
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 sm:p-7 hero-in" style={{ animationDuration: '0.35s' }}>
            <button onClick={() => setShowPrefs(false)} className="absolute right-4 top-4 text-gray-400 hover:text-[#0B1C2D]" aria-label="Close">
              <X className="w-5 h-5" />
            </button>
            <h2 id="cookie-prefs-title" className="font-serif text-2xl font-bold text-[#0B1C2D]">Cookie settings</h2>
            <p className="text-sm text-gray-600 mt-1">Choose which cookies we can use. You can change this any time from the link in the footer.</p>

            <div className="mt-5 space-y-3">
              <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-[#FAF8F4] border border-gray-200">
                <div>
                  <p className="font-semibold text-[#0B1C2D] text-sm">Essential</p>
                  <p className="text-xs text-gray-600 mt-0.5">Needed for the site to work, e.g. remembering this choice. Always on.</p>
                </div>
                <Toggle checked disabled onChange={() => {}} label="Essential cookies (always on)" />
              </div>
              <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-[#FAF8F4] border border-gray-200">
                <div>
                  <p className="font-semibold text-[#0B1C2D] text-sm">Analytics</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {GA_ID ? 'Google Analytics: anonymous statistics about which pages are visited, so we can improve the site.' : 'Not used on this site at the moment.'}
                  </p>
                </div>
                <Toggle checked={analytics} disabled={!GA_ID} onChange={setAnalytics} label="Analytics cookies" />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button onClick={() => choose(false)} className="px-4 py-2.5 rounded-full border border-gray-300 hover:border-[#0B1C2D] text-xs font-bold uppercase tracking-wider text-[#0B1C2D]">Reject all</button>
              <button onClick={() => choose(analytics)} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0B1C2D] text-[#E2BE53] text-xs font-bold uppercase tracking-wider">
                <Check className="w-4 h-4" /> Save choices
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
