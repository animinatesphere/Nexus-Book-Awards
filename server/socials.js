/*
 * Author social profiles. The entry form asks for each platform separately;
 * people type URLs, "@handles" or bare usernames, so we normalise everything
 * to a full https:// profile link before saving.
 */
export const SOCIAL_PLATFORMS = {
  website: { label: 'Website', base: null },
  instagram: { label: 'Instagram', base: 'https://instagram.com/', host: /instagram\.com$/ },
  x: { label: 'X (Twitter)', base: 'https://x.com/', host: /(^|\.)x\.com$|twitter\.com$/ },
  facebook: { label: 'Facebook', base: 'https://facebook.com/', host: /facebook\.com$|fb\.com$/ },
  tiktok: { label: 'TikTok', base: 'https://www.tiktok.com/@', host: /tiktok\.com$/ },
  youtube: { label: 'YouTube', base: 'https://youtube.com/@', host: /youtube\.com$|youtu\.be$/ },
  linkedin: { label: 'LinkedIn', base: 'https://www.linkedin.com/in/', host: /linkedin\.com$/ },
  threads: { label: 'Threads', base: 'https://www.threads.net/@', host: /threads\.(net|com)$/ },
  goodreads: { label: 'Goodreads', base: null, host: /goodreads\.com$/ },
  amazonAuthor: { label: 'Amazon Author Page', base: null, host: /amazon\.|amzn\./ },
};

// Share links copied from apps carry tracking junk (?utm_source=qr&igsh=…).
// Social profiles never need a query string, except Facebook's profile.php?id=.
const PROFILE_ONLY = new Set(['instagram', 'x', 'tiktok', 'threads', 'linkedin', 'youtube']);
const TRACKING = /^(utm_|fbclid$|gclid$|igsh|igshid$|si$|ref$|ref_src$|mibextid$)/i;

function cleanTracking(key, url) {
  if (PROFILE_ONLY.has(key)) {
    url.search = '';
  } else if (key === 'facebook') {
    const id = url.searchParams.get('id');
    url.search = id ? `?id=${encodeURIComponent(id)}` : '';
  } else {
    for (const k of [...url.searchParams.keys()]) if (TRACKING.test(k)) url.searchParams.delete(k);
  }
  url.hash = '';
}

function normaliseOne(key, value) {
  const v = String(value || '').trim();
  if (!v) return null;
  const p = SOCIAL_PLATFORMS[key];
  // Full URL (or www./domain.tld) → keep it if it's http(s)
  if (/^https?:\/\//i.test(v) || /^www\./i.test(v) || (!p.base && /\.[a-z]{2,}/i.test(v))) {
    try {
      const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
      if (!/^https?:$/.test(url.protocol)) return null;
      cleanTracking(key, url);
      return url.href.slice(0, 300);
    } catch {
      return null;
    }
  }
  // Bare handle → build the profile URL
  const handle = v.replace(/^@+/, '').replace(/[^A-Za-z0-9_.\-]/g, '');
  if (!p.base || !handle) return null;
  return `${p.base}${handle}`.slice(0, 300);
}

/** Cleans user input into { platform: url } with only known platforms and valid links. */
export function normaliseSocials(input = {}) {
  const out = {};
  for (const key of Object.keys(SOCIAL_PLATFORMS)) {
    const url = normaliseOne(key, input[key]);
    if (url) out[key] = url;
  }
  return out;
}

/** For public pages: ordered [{ key, label, url }]. */
export function socialList(socials = {}) {
  return Object.entries(SOCIAL_PLATFORMS)
    .filter(([key]) => socials[key])
    .map(([key, p]) => ({ key, label: p.label, url: socials[key] }));
}
