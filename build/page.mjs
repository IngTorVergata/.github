// The HTML and text that depend on the courses: the course list, the figure plate, the structured data, and the files
// at the root of the site for search engines and AI assistants (robots.txt, sitemap.xml, llms.txt).
import { cabinetSvg, DRAWERS } from '../src/cabinet.js';
import { ORG } from './courses.mjs';

export const SITE = 'https://ingtorvergata.github.io/';
const GITHUB = `https://github.com/${ORG}`;
export const SUMMARY =
  'Appunti dei corsi di Ingegneria dell’Università di Roma Tor Vergata, un sito per corso: teoria in italiano, esercizi svolti e codice. Progetto di studio indipendente, non affiliato all’università.';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const date = (iso) => new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/** The facts under a course name: language, pages, last update. */
const meta = (c) => [c.language, c.pages && plural(c.pages, 'pagina', 'pagine'), `aggiornato il ${date(c.updated)}`].filter(Boolean).join(' · ');
const withNotes = (courses) => courses.filter((c) => c.site);
// shortcut: one drawer per course with notes, up to 12; a thirteenth course needs a taller catalogue in cabinet.js
const codes = (courses) => withNotes(courses).slice(0, DRAWERS).map((c) => c.code);

export function courseList(courses) {
  if (!courses.length) return '<p class="empty">Nessun corso pubblicato per ora.</p>';
  return courses
    .map(
      (c) => `<article class="course" data-course="${esc(c.code)}"${c.site ? ` data-readout="${esc([c.code, c.pages && plural(c.pages, 'pagina', 'pagine')].filter(Boolean).join(' · '))}"` : ''}>
          <span class="holder" aria-hidden="true">${esc(c.code)}</span>
          <div class="course-body">
            <h3>${esc(c.name)}</h3>
            ${c.description ? `<p>${esc(c.description)}</p>` : ''}
            <p class="meta">${esc(meta(c))}</p>
          </div>
          <div class="course-actions">
            ${c.site ? `<a class="btn primary" href="${esc(c.site)}">Apri gli appunti</a>` : '<span class="soon">Appunti in preparazione</span>'}
            <a class="btn" href="${esc(c.repo)}">Codice su GitHub</a>
          </div>
        </article>`,
    )
    .join('\n        ');
}

export function plate(courses) {
  const first = withNotes(courses)[0];
  const readout = first ? [first.code, first.pages && plural(first.pages, 'pagina', 'pagine')].filter(Boolean).join(' · ') : 'nessun cassetto aperto';
  return `<figure class="plate iso" data-theme="light" data-reveal>
          <div class="plate-corners" aria-hidden="true">
            <span data-corner="fig">Fig. 1</span><span data-corner="title">Schedario dei corsi</span>
            <span data-corner="hint">Passa su un corso per aprirne il cassetto</span><span data-corner="readout" data-readout>${esc(readout)}</span>
          </div>
          ${cabinetSvg(codes(courses))}
        </figure>`;
}

export const count = (courses) => (withNotes(courses).length ? plural(withNotes(courses).length, 'corso con appunti', 'corsi con appunti') : 'Nessun corso con appunti per ora');

export function jsonLd(courses) {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', name: ORG, url: SITE, logo: `${SITE}og.png`, sameAs: [GITHUB] },
      { '@type': 'WebSite', name: ORG, url: SITE, inLanguage: 'it', description: SUMMARY },
      {
        '@type': 'ItemList',
        name: 'Corsi con appunti',
        itemListElement: withNotes(courses).map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: { '@type': 'LearningResource', name: c.name, description: c.description, url: c.site, inLanguage: 'it', educationalLevel: 'università', learningResourceType: 'appunti con esercizi svolti', provider: { '@type': 'Organization', name: ORG, url: SITE } },
        })),
      },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

/** llms.txt (https://llmstxt.org): the organization and its courses, with each course's own llms.txt. */
export function llms(courses) {
  const list = withNotes(courses).map((c) => `- [${c.name}](${c.site}): ${c.description ?? meta(c)}${c.llms ? ` Indice per assistenti AI: ${c.llms}` : ''}`);
  return [`# ${ORG}`, '', `> ${SUMMARY}`, '', `Sorgenti: ${GITHUB}`, '', '## Corsi', '', ...(list.length ? list : ['Nessun corso pubblicato per ora.']), ''].join('\n');
}

export const sitemap = (courses) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE}sitemap-root.xml</loc></sitemap>\n${withNotes(courses)
    .filter((c) => c.pages)
    .map((c) => `  <sitemap><loc>${c.site}sitemap.xml</loc></sitemap>`)
    .join('\n')}\n</sitemapindex>\n`;
export const rootSitemap = () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}</loc></url>\n</urlset>\n`;
// robots.txt only counts at the root of the domain, which is this site: it speaks for every course under it.
export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`;
