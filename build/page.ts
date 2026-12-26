// The HTML and text that depend on the courses: the list by degree level and year (corsi/), the captions and the
// desktop of the home page, the structured data, and the files at the root of the site for search engines and AI assistants (robots.txt, sitemap.xml, llms.txt).
import { AREAS } from '../data/areas.ts';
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

/** Home: what each area gives to the mascot on its way. */
export const captions = () => AREAS.map((a) => `<div class="caption" data-caption><p>${a.name}</p><p class="caption-gift">${a.gift}</p><p class="caption-why">${a.why}</p></div>`).join('\n            ');

/** Home: the desktop at the end of the journey, an icon per course; those with notes are in colour. */
export const desktop = (courses: C[]) =>
  plan(courses)
    .map(
      ({ level, title, years }) => `<section class="folder" data-level="${level}">
              <h3>${title}</h3>
              <ul>
                ${years
                  .flatMap((y) => y.list)
                  .map((c) => `<li><a class="icon" href="${esc(courseUrl(c))}" ${NEW_TAB} data-code="${esc(c.code)}" data-name="${esc(c.name)}"${hasNotes(c) ? ' data-notes' : ''}><span class="file" aria-hidden="true">${esc(c.code)}</span><span class="icon-name">${esc(c.name)}</span><span class="icon-status">${status(c)}</span><span class="sr">(si apre in una nuova scheda)</span></a></li>`)
                  .join('\n                ')}
              </ul>
            </section>`,
    )
    .join('\n            ');

/** Home: the film of the city (src/film.ts); at its end every area is a switch, with the courses about it. */
export const film = (courses: C[]) => `<dialog class="film iso" aria-labelledby="film-titolo">
      <h2 class="sr" id="film-titolo">Una città, cinque saperi</h2>
      <svg class="city" aria-hidden="true"></svg>
      <div class="film-text">
        <p class="film-caption" role="status"></p>
        <div class="film-end" hidden>
          <p class="film-ask">Prova a toglierne uno.</p>
          <div class="switches">${AREAS.map((a) => `<button type="button" aria-pressed="true" data-area="${a.id}">${a.name}</button>`).join('')}</div>
          ${AREAS.map((a) => {
            const links = courses.filter((c) => c.area === a.id).map((c) => `<a href="${esc(courseUrl(c))}" ${NEW_TAB}>${esc(c.name)}<span class="sr"> (si apre in una nuova scheda)</span></a>`);
            return `<p class="film-courses" data-courses="${a.id}" hidden>Si impara in: ${links.join(', ')}.</p>`;
          }).join('\n          ')}
        </div>
      </div>
      <div class="film-bar"><button type="button" data-play>Pausa</button><input type="range" min="0" max="1" step="0.001" value="0" aria-label="Avanzamento" /><button type="button" data-close>Chiudi</button></div>
    </dialog>`;

/** Home: what can be read today, with its links, and what is coming, in one sentence. */
export function state(courses: C[]) {
  const ready = courses.filter(hasNotes), planned = courses.length - ready.length;
  const names = new Intl.ListFormat('it').format(ready.map((c) => `<a class="text-link" href="${esc(courseUrl(c))}" ${NEW_TAB}>${esc(c.name)}<span class="sr"> (si apre in una nuova scheda)</span></a>`));
  return [names && `Oggi puoi leggere ${names}.`, planned && (planned === 1 ? 'Un altro corso è in preparazione.' : `Altri ${planned} corsi sono in preparazione.`)].filter(Boolean).join(' ');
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
