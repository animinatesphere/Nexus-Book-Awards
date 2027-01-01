import { FAQS, SITE_INFO } from './nexusContent';

/*
 * One place for every page's search/social metadata.
 * Used in the browser (src/lib/seo.js) and at build time (scripts/prerender.js),
 * so Google, WhatsApp, Facebook and X all see the right title and preview.
 *
 * Set VITE_SITE_URL in Vercel once you have your own domain.
 */
export const SITE_URL = (import.meta.env?.VITE_SITE_URL || 'https://www.nexusbookawards.com').replace(/\/$/, '');
export const SITE_NAME = 'Nexus Book Awards';
export const DEFAULT_IMAGE = '/og-image.jpg';

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo/logo-512.png`,
  email: SITE_INFO.email,
  sameAs: Object.values(SITE_INFO.socials || {}),
  description: 'An international book award recognising excellence in publishing and literary achievement.',
};

const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
};

const breadcrumb = (name, path) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name, item: `${SITE_URL}${path}` },
  ],
});

export const PAGES = {
  '/': {
    title: 'Nexus Book Awards 2027 | International Book Awards for Authors',
    description:
      'Enter the 2027 Nexus Book Awards. Gold, Silver & Bronze medals in 95+ categories for traditional, indie and self-published books, plus podcast and magazine features.',
    jsonLd: [
      organization,
      website,
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace('{fee}', SITE_INFO.entryFee) } })),
      },
    ],
    priority: '1.0',
  },
  '/about': {
    title: 'About Us | Nexus Book Awards',
    description:
      'Our mission, judging panel and selection process: how Nexus Book Awards fairly recognises outstanding books, with a full refund if a book is declined at screening.',
    jsonLd: [organization, breadcrumb('About Us', '/about')],
    priority: '0.8',
  },
  '/judges': {
    title: 'Meet the Judges | Nexus Book Awards',
    description:
      'Meet the Nexus Book Awards judging panel: authors, editors, librarians, educators and book reviewers who read and assess every entry.',
    jsonLd: [organization, breadcrumb('Judges', '/judges')],
    priority: '0.7',
  },
  '/categories': {
    title: '95+ Book Award Categories | Fiction, Non-Fiction & More | Nexus',
    description:
      'Browse all 95+ Nexus Book Awards categories: literary fiction, memoir, poetry, children’s books, cover design, debut books, series and audiobook narration.',
    jsonLd: [breadcrumb('Categories', '/categories')],
    priority: '0.9',
  },
  '/guidelines': {
    title: 'Submission Guidelines & Deadlines 2027 | Nexus Book Awards',
    description:
      'Eligibility (2017–2027 copyright), entry fee, quarterly deadlines, what to submit and how judging works for the 2027 Nexus Book Awards.',
    jsonLd: [breadcrumb('Submission Guidelines', '/guidelines')],
    priority: '0.9',
  },
  '/enter': {
    title: 'Enter Your Book Online | Nexus Book Awards 2027',
    description: 'Submit your book to the 2027 Nexus Book Awards in one or more categories. Fair screening, expert judges, and a full refund if declined at initial screening.',
    jsonLd: [breadcrumb('Enter', '/enter')],
    priority: '0.9',
  },
  '/medalists': {
    title: 'Award Medalists | Nexus Book Awards',
    description:
      'Discover award-winning books and authors recognised by the Nexus Book Awards: Gold, Silver and Bronze medalists across every category.',
    jsonLd: [breadcrumb('Medalists', '/medalists')],
    priority: '0.7',
  },
  '/contact': {
    title: 'Contact Us | Nexus Book Awards',
    description:
      'Questions about categories, submissions, payments or media features? Contact the Nexus Book Awards submissions team.',
    jsonLd: [breadcrumb('Contact', '/contact')],
    priority: '0.6',
  },
  '/cookies': {
    title: 'Cookie Policy | Nexus Book Awards',
    description: 'Which cookies the Nexus Book Awards website uses, why, and how to change your choices.',
    jsonLd: [breadcrumb('Cookie Policy', '/cookies')],
    priority: '0.3',
  },
};

export const NOT_FOUND = {
  title: 'Page not found | Nexus Book Awards',
  description: 'This page doesn’t exist. Explore the Nexus Book Awards categories, guidelines and entry form.',
  noindex: true,
};

/** Pages that must never appear in search results. */
export const NOINDEX_PREFIXES = ['/admin', '/enter/complete', '/unsubscribe'];

export function seoFor(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (NOINDEX_PREFIXES.some((p) => path.startsWith(p))) return { ...NOT_FOUND, title: SITE_NAME, noindex: true, path };
  const page = PAGES[path];
  if (page) return { ...page, path };
  // Book and author pages set their own title once their data loads (see setPageMeta).
  if (/^\/(books|authors|judges)\/[^/]+$/.test(path)) {
    return { title: SITE_NAME, description: PAGES['/medalists'].description, path, dynamic: true };
  }
  return { ...NOT_FOUND, path };
}

/** The <head> tags for a page, as an HTML string (used by the prerender script). */
export function headTags(seo) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const url = `${SITE_URL}${seo.path === '/' ? '/' : seo.path}`;
  const image = `${SITE_URL}${seo.image || DEFAULT_IMAGE}`;
  return [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    seo.noindex ? `<meta name="robots" content="noindex, nofollow" />` : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Nexus Book Awards gold winner seal" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    ...(seo.jsonLd || []).map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
}
