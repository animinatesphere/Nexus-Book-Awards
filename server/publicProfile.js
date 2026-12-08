/*
 * Turns a submission row into what the public website may show.
 * Email, phone, ISBN, gift codes, payment and admin notes are never included.
 */
export const MEDALS = ['gold', 'silver', 'bronze'];

export function slugify(text) {
  return String(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents (Alákọ̀wé → Alakowe)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'untitled';
}

const KNOWN_SITES = [
  [/amazon\./, 'Amazon'],
  [/amzn\./, 'Amazon'],
  [/barnesandnoble\./, 'Barnes & Noble'],
  [/bookshop\.org/, 'Bookshop.org'],
  [/books\.apple\.com|itunes\.apple/, 'Apple Books'],
  [/play\.google\./, 'Google Play'],
  [/kobo\./, 'Kobo'],
  [/goodreads\./, 'Goodreads'],
  [/audible\./, 'Audible'],
  [/waterstones\./, 'Waterstones'],
  [/okadabooks\./, 'OkadaBooks'],
  [/instagram\./, 'Instagram'],
  [/(^|\.)x\.com|twitter\./, 'X'],
  [/facebook\./, 'Facebook'],
  [/tiktok\./, 'TikTok'],
  [/linkedin\./, 'LinkedIn'],
  [/youtube\.|youtu\.be/, 'YouTube'],
  [/threads\.net/, 'Threads'],
];

/** Pulls safe http(s) links out of free text and labels them (e.g. "Amazon"). */
export function extractLinks(text) {
  if (!text) return [];
  const found = String(text).match(/https?:\/\/[^\s|,;<>"']+|(?:www\.)[^\s|,;<>"']+/gi) || [];
  const seen = new Set();
  const links = [];
  for (let raw of found) {
    raw = raw.replace(/[).,]+$/, '');
    let url;
    try {
      url = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(url.protocol) || seen.has(url.href)) continue;
    seen.add(url.href);
    const host = url.hostname.replace(/^www\./, '');
    const label = KNOWN_SITES.find(([re]) => re.test(host))?.[1] || host;
    links.push({ url: url.href, label });
  }
  return links;
}

/** Social handles like @nexusbooks that aren't links. */
export function extractHandles(text) {
  if (!text) return [];
  const withoutUrls = String(text).replace(/https?:\/\/\S+/g, ' ');
  return [...new Set(withoutUrls.match(/(^|\s)@[A-Za-z0-9_.]{2,30}/g)?.map((h) => h.trim()) || [])];
}

export const fileUrl = (id) => (id ? `/api/public/files/${id}` : null);

/** The name shown on the website: the pen name when the author gave one. */
export const publicName = (s) => (s.pen_name && s.pen_name.trim()) || s.author_name;

export function toPublicBook(s, files = {}) {
  return {
    slug: s.book_slug,
    title: s.book_title,
    subtitle: s.subtitle || null,
    authorName: publicName(s),
    authorSlug: s.author_slug,
    synopsis: s.synopsis,
    categories: s.categories,
    medal: MEDALS.includes(s.status) ? s.status : null,
    copyrightYear: s.copyright_year,
    publisherType: s.publisher_type,
    isAudiobook: s.is_audiobook,
    purchaseLinks: extractLinks(s.purchase_links),
    coverUrl: fileUrl(files.cover),
    authorPhotoUrl: fileUrl(files.author_photo),
    authorBio: s.author_bio,
    publishedAt: s.published_at,
  };
}
