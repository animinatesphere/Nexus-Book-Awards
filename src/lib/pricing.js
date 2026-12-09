import { useEffect, useState } from 'react';
import { api, formatMoney } from './api';

/*
 * Entry prices come from the admin (Admin → Settings & prices) via /api/pricing.
 * DEFAULT_PRICING is what pages show before that loads (and in the prerendered
 * HTML), so keep it close to the real price.
 */
export const DEFAULT_PRICING = {
  usd: { perEntry: 5340, currency: 'USD', online: false },
  ngn: null, // { perEntry: kobo, currency: 'NGN', online: true } when naira payment is on
  country: null, // visitor's country from Vercel, e.g. 'NG'
  loaded: false,
};

let pending = null;
function loadPricing() {
  if (!pending) {
    pending = api('/pricing')
      .then((p) => ({ ...p, loaded: true }))
      .catch(() => {
        pending = null; // try again next time
        return DEFAULT_PRICING;
      });
  }
  return pending;
}

export function usePricing() {
  const [pricing, setPricing] = useState(DEFAULT_PRICING);
  useEffect(() => {
    let alive = true;
    loadPricing().then((p) => alive && setPricing(p));
    return () => {
      alive = false;
    };
  }, []);
  return pricing;
}

/** "$53.40 per category entry (₦20,000 for authors based in Nigeria)" style text. */
export function feeText(pricing, { short = false } = {}) {
  const usd = formatMoney(pricing.usd.perEntry, 'USD');
  if (!pricing.ngn) return usd;
  const ngn = formatMoney(pricing.ngn.perEntry, 'NGN');
  return short ? `${usd} / ${ngn}` : `${usd} (or ${ngn} for authors based in Nigeria)`;
}
