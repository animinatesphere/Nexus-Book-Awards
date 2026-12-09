/*
 * Runs after `vite build`. For every public page it renders the React app to
 * HTML and writes e.g. dist/about.html with that page's title, description,
 * social tags and structured data. Search engines and link previews (WhatsApp,
 * Facebook, X) then get real content instead of an empty <div id="root">.
 * Also writes sitemap.xml, robots.txt and spa.html (the shell for admin/404).
 */
import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const ssrDir = fileURLToPath(new URL('../dist-ssr/', import.meta.url));
const { render, PAGES, seoFor, headTags, SITE_URL } = await import(`${ssrDir}entry-server.js`);

const template = await readFile(`${dist}index.html`, 'utf8');
const HEAD = /<!--app-head-->[\s\S]*?<!--\/app-head-->/;

for (const path of Object.keys(PAGES)) {
  const html = template
    .replace(HEAD, headTags(seoFor(path)))
    .replace('<!--app-html-->', render(path));
  const file = path === '/' ? 'index.html' : `${path.slice(1)}.html`;
  await writeFile(`${dist}${file}`, html);
  console.log(`  prerendered ${path.padEnd(12)} → dist/${file}`);
}

// Shell for client-only routes (admin, payment return, unknown URLs). Not indexed.
await writeFile(
  `${dist}spa.html`,
  template.replace(HEAD, '<title>Nexus Book Awards</title>\n    <meta name="robots" content="noindex" />').replace('<!--app-html-->', '')
);

const today = new Date().toISOString().slice(0, 10);
await writeFile(
  `${dist}sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.entries(PAGES)
  .map(([p, m]) => `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod><priority>${m.priority}</priority></url>`)
  .join('\n')}
</urlset>
`
);

await writeFile(
  `${dist}robots.txt`,
  `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/
Disallow: /enter/complete
Disallow: /unsubscribe

Sitemap: ${SITE_URL}/sitemap.xml
Sitemap: ${SITE_URL}/sitemap-books.xml
`
);

await rm(ssrDir, { recursive: true, force: true });
console.log('  wrote spa.html, sitemap.xml, robots.txt');
