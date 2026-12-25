// The HTML and text that depend on the courses: the list by degree level and year (corsi/), the figure plate and the
// overview of the home page, the structured data, and the files at the root of the site for search engines and AI assistants (robots.txt, sitemap.xml, llms.txt).
import { cabinetSvg, DRAWERS } from '../src/cabinet.ts';
import { ORG, type LoadedCourse as C } from './courses.ts';

export const SITE = 'https://ingtorvergata.github.io/';
const GITHUB = `https://github.com/${ORG}`;
export const SUMMARY =
  'Appunti dei corsi di Ingegneria dell’Università di Roma Tor Vergata, un sito per corso: teoria in italiano, esercizi svolti e codice. Progetto di studio indipendente, non affiliato all’università.';

const esc = (s: unknown) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const date = (iso: string) => new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const hasNotes = (c: C) => Boolean(c.site);
const status = (c: C) => (hasNotes(c) ? (c.pages ? plural(c.pages, 'pagina', 'pagine') : 'appunti disponibili') : 'in preparazione');
const LEVELS: [C['level'], string][] = [
  ['triennale', 'Triennale'],
  ['magistrale', 'Magistrale'],
];
/** The courses by level and year, skipping the empty ones. */
const plan = (courses: C[]) =>
  LEVELS.map(([level, title]) => {
    const inLevel = courses.filter((c) => c.level === level);
    const years = [...new Set(inLevel.map((c) => c.year))].sort().map((y) => ({ y, id: `${level}-${y}`, list: inLevel.filter((c) => c.year === y) }));
    return { level, title, years };
  }).filter((l) => l.years.length);

/** Every course opens in a new tab: its notes when they exist, the university's page until then. */
const NEW_TAB = 'target="_blank" rel="noopener"';
const ARROW = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg><span class="sr">(si apre in una nuova scheda)</span>';
const courseUrl = (c: C) => c.site ?? c.official;
const facts = (c: C) => [`${c.cfu} CFU`, c.degrees.join(', '), c.note].filter(Boolean).join(' · ');

/** A course with notes: a full card; the main link covers it, the code link stays on top. */
const card = (c: C) => `<li class="course">
                <span class="holder" aria-hidden="true">${esc(c.code)}</span>
                <div class="course-body">
                  <h4><a class="course-link" href="${esc(courseUrl(c))}" ${NEW_TAB}>${esc(c.name)} ${ARROW}</a></h4>
                  ${c.description ? `<p>${esc(c.description)}</p>` : ''}
                  <p class="meta">${esc([facts(c), c.pages && plural(c.pages, 'pagina', 'pagine'), c.updated && `aggiornato il ${date(c.updated)}`].filter(Boolean).join(' · '))}</p>
                </div>
                ${c.repoUrl ? `<a class="btn course-code" href="${esc(c.repoUrl)}" ${NEW_TAB}>Codice ${ARROW}</a>` : ''}
              </li>`;

/** A course in preparation: the whole row opens the university's page (its own, or the list of the degree). */
const row = (c: C) => `<li><a class="planned" href="${esc(courseUrl(c))}" ${NEW_TAB}>
                <span class="holder" aria-hidden="true">${esc(c.code)}</span>
                <span class="planned-text"><span class="planned-name">${esc(c.name)}</span> <span class="planned-meta">${esc(facts(c))}</span></span>
                <span class="planned-go">${c.official.includes('/insegnamento/') ? 'Programma ufficiale' : 'Elenco insegnamenti'} ${ARROW}</span>
              </a></li>`;

/** corsi/: every course, by level and year. */
export const courseList = (courses: C[]) =>
  plan(courses)
    .map(
      ({ level, title, years }) => `<section class="level" id="${level}" aria-labelledby="${level}-title">
          <h2 id="${level}-title">${title}</h2>
          ${years
            .map(({ y, id, list }) => {
              const ready = list.filter(hasNotes), planned = list.filter((c) => !hasNotes(c));
              return `<div class="year" id="${id}">
            <h3>${y}° anno</h3>
            <div>
              ${ready.length ? `<ul class="course-list">${ready.map(card).join('\n              ')}</ul>` : ''}
              ${planned.length ? `<ul class="planned-list">\n              ${planned.map(row).join('\n              ')}\n              </ul>` : ''}
            </div>
          </div>`;
            })
            .join('\n          ')}
        </section>`,
    )
    .join('\n        ');

/** corsi/: jump links to each level. */
export const levelNav = (courses: C[]) =>
  plan(courses)
    .map(({ level, title, years }) => `<a class="btn" href="#${level}">${title} <span class="quiet">${years.reduce((n, y) => n + y.list.length, 0)}</span></a>`)
    .join('\n            ');

/** Home: the years as links into the course page, each with the names of its courses. */
export const path = (courses: C[]) =>
  plan(courses)
    .map(
      ({ title, years }) => `<div class="path-level">
            <h3>${title}</h3>
            <ul>
              ${years.map(({ y, id, list }) => `<li><a href="./corsi/#${id}"><span class="path-year">${y}° anno</span> <span class="path-names">${esc(list.map((c) => c.name).join(', '))}</span></a></li>`).join('\n              ')}
            </ul>
          </div>`,
    )
    .join('\n          ');

/** Home: what can be read today and what is coming, in one sentence. */
export function state(courses: C[]) {
  const ready = courses.filter(hasNotes), planned = courses.length - ready.length;
  const names = new Intl.ListFormat('it').format(ready.map((c) => c.name));
  return esc([names && `Oggi puoi leggere ${names}.`, planned && (planned === 1 ? 'Un altro corso è in preparazione.' : `Altri ${planned} corsi sono in preparazione.`)].filter(Boolean).join(' '));
}

/** Home: the secondary action, the first course with notes. */
export function firstCourse(courses: C[]) {
  const c = courses.find(hasNotes);
  return c ? `<a class="btn" href="${esc(courseUrl(c))}" ${NEW_TAB}>Leggi ${esc(c.code)} ${ARROW}</a>` : '';
}

// shortcut: one drawer per course, up to 36; a thirty-seventh course needs a bigger catalogue in cabinet.ts
const drawers = (courses: C[]) => courses.slice(0, DRAWERS).map((c) => ({ code: c.code, notes: hasNotes(c), name: c.name, href: courseUrl(c), status: status(c) }));

export function plate(courses: C[]) {
  const first = courses.find(hasNotes) ?? courses[0];
  return `<figure class="plate iso" data-theme="light" data-reveal>
          <div class="plate-corners" aria-hidden="true">
            <span data-corner="title">Schedario dei corsi</span><span data-corner="hint">Un cassetto apre il suo corso</span>
            <span data-corner="name" data-readout="name">${esc(first?.name ?? '')}</span><span data-corner="status" data-readout="status">${esc(first ? status(first) : '')}</span>
          </div>
          ${cabinetSvg(drawers(courses))}
        </figure>`;
}

export function count(courses: C[]) {
  const ready = courses.filter(hasNotes).length, planned = courses.length - ready;
  return [ready && plural(ready, 'corso con appunti', 'corsi con appunti'), planned && `${planned} in preparazione`].filter(Boolean).join(', ');
}

export function jsonLd(courses: C[]) {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', name: ORG, url: SITE, logo: `${SITE}og.png`, sameAs: [GITHUB] },
      { '@type': 'WebSite', name: ORG, url: SITE, inLanguage: 'it', description: SUMMARY },
      {
        '@type': 'ItemList',
        name: 'Corsi con appunti',
        itemListElement: courses.filter(hasNotes).map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'LearningResource',
            name: c.name,
            description: c.description,
            url: c.site,
            inLanguage: 'it',
            educationalLevel: c.level === 'magistrale' ? 'laurea magistrale' : 'laurea triennale',
            learningResourceType: 'appunti con esercizi svolti',
            provider: { '@type': 'Organization', name: ORG, url: SITE },
          },
        })),
      },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

/** llms.txt (https://llmstxt.org): the organization, its courses with notes (and their llms.txt), the ones coming. */
export function llms(courses: C[]) {
  const ready = courses.filter(hasNotes).map((c) => `- [${c.name}](${c.site}): ${c.description ?? `${c.cfu} CFU, ${c.year}° anno ${c.level}`}${c.llms ? ` Indice per assistenti AI: ${c.llms}` : ''}`);
  const planned = courses.filter((c) => !hasNotes(c)).map((c) => `- ${c.name} (${c.year}° anno ${c.level}, ${c.cfu} CFU): programma ufficiale ${c.official}`);
  return [`# ${ORG}`, '', `> ${SUMMARY}`, '', `Tutti i corsi: ${SITE}corsi/ · Sorgenti: ${GITHUB}`, '', '## Corsi con appunti', '', ...(ready.length ? ready : ['Nessuno per ora.']), '', '## Optional', '', 'Corsi con appunti in preparazione:', '', ...planned, ''].join('\n');
}

export const sitemap = (courses: C[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE}sitemap-root.xml</loc></sitemap>\n${courses
    .filter((c) => hasNotes(c) && c.pages)
    .map((c) => `  <sitemap><loc>${c.site}sitemap.xml</loc></sitemap>`)
    .join('\n')}\n</sitemapindex>\n`;
export const rootSitemap = () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}</loc></url>\n  <url><loc>${SITE}corsi/</loc></url>\n</urlset>\n`;
// robots.txt only counts at the root of the domain, which is this site: it speaks for every course under it.
export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`;
