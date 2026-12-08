/*
 * Cookie consent (UK/EU GDPR + PECR style): nothing optional runs until the visitor opts in.
 * The choice is stored in a first-party cookie for 12 months, then we ask again.
 *
 * Categories:
 *  - necessary: always on (remembering this choice, admin sign-in)
 *  - analytics: Google Analytics 4, only if VITE_GA_ID is set
 */
const COOKIE = 'nba_cookie_consent';
const VERSION = 1; // bump to ask everyone again (e.g. after adding a new kind of cookie)
const MAX_AGE = 60 * 60 * 24 * 365;
const listeners = new Set();

export const GA_ID = import.meta.env.VITE_GA_ID || '';

export function getConsent() {
  if (typeof document === 'undefined') return null;
  const raw = document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return null;
  try {
    const value = JSON.parse(decodeURIComponent(raw.split('=')[1]));
    return value.v === VERSION ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent({ analytics }) {
  const value = { v: VERSION, necessary: true, analytics: Boolean(analytics), at: new Date().toISOString() };
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(value))}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax${secure}`;
  applyConsent(value);
  listeners.forEach((fn) => fn(value));
}

export function onConsentChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Lets any "Cookie settings" link re-open the preferences panel. */
export const openCookieSettings = () => window.dispatchEvent(new Event('nba:cookie-settings'));

/* ── Google Analytics with Consent Mode v2 ── */
let gaLoaded = false;

function gtag() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
}

export function applyConsent(consent) {
  if (!GA_ID || typeof window === 'undefined') return;
  const granted = consent?.analytics ? 'granted' : 'denied';
  if (!gaLoaded) {
    if (!consent?.analytics) return; // never load the script without consent
    window.gtag = gtag;
    gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('consent', 'update', { analytics_storage: granted });
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true, send_page_view: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
    gaLoaded = true;
  } else {
    gtag('consent', 'update', { analytics_storage: granted });
    if (!consent.analytics) {
      // Remove existing GA cookies when consent is withdrawn.
      document.cookie.split('; ').forEach((c) => {
        const name = c.split('=')[0];
        if (name === '_ga' || name.startsWith('_ga_')) {
          document.cookie = `${name}=; Path=/; Max-Age=0`;
          document.cookie = `${name}=; Path=/; Domain=.${location.hostname.replace(/^www\./, '')}; Max-Age=0`;
        }
      });
    }
  }
}

/** Records a page view (single-page app navigation) if analytics is allowed. */
export function trackPageView(path) {
  if (gaLoaded && getConsent()?.analytics) {
    window.gtag('event', 'page_view', { page_path: path, page_location: location.href, page_title: document.title });
  }
}
