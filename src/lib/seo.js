import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { seoFor, SITE_URL, DEFAULT_IMAGE } from '../data/seo';

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Book/author pages call this once their data has loaded. */
export function setPageMeta({ title, description, image, noindex = false }) {
  document.title = title;
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  if (image) setMeta('property', 'og:image', image.startsWith('http') ? image : `${SITE_URL}${image}`);
  setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
}

/** Keeps <title>, description, canonical and social tags in sync as the visitor navigates. */
export function useSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const seo = seoFor(pathname);
    if (seo.dynamic) return; // the page sets its own tags via setPageMeta
    const url = `${SITE_URL}${seo.path}`;
    document.title = seo.title;
    setMeta('name', 'description', seo.description);
    setMeta('property', 'og:title', seo.title);
    setMeta('property', 'og:description', seo.description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', `${SITE_URL}${seo.image || DEFAULT_IMAGE}`);
    setMeta('name', 'twitter:title', seo.title);
    setMeta('name', 'twitter:description', seo.description);
    setMeta('name', 'robots', seo.noindex ? 'noindex, nofollow' : 'index, follow');

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!seo.noindex) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = url;
    } else if (canonical) {
      canonical.remove();
    }
  }, [pathname]);
}
