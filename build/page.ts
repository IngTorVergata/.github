// The HTML and text that depend on the courses: the list by degree level and year, the figure plate, the structured
// data, and the files at the root of the site for search engines and AI assistants (robots.txt, sitemap.xml, llms.txt).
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
const readout = (c: C) => (hasNotes(c) ? [c.code, c.pages && plural(c.pages, 'pagina', 'pagine')].filter(Boolean).join(' · ') : `${c.code} · in preparazione`);
const LEVELS: [C['level'], string][] = [
  ['triennale', 'Triennale'],
  ['magistrale', 'Magistrale'],
];

/** A course with notes: a full card with its description, facts and links. */
const card = (c: C) => `<article class="course" data-course="${esc(c.code)}" data-readout="${esc(readout(c))}">
              <span class="holder" aria-hidden="true">${esc(c.code)}</span>
              <div class="course-body">
                <h5>${esc(c.name)}</h5>
                ${c.description ? `<p>${esc(c.description)}</p>` : ''}
                <p class="meta">${esc([`${c.cfu} CFU`, c.degrees.join(', '), c.language, c.pages && plural(c.pages, 'pagina', 'pagine'), c.updated && `aggiornato il ${date(c.updated)}`].filter(Boolean).join(' · '))}</p>
              </div>
              <div class="course-actions">
                <a class="btn primary" href="${esc(c.site)}">Apri gli appunti</a>
                ${c.repoUrl ? `<a class="btn" href="${esc(c.repoUrl)}">Codice su GitHub</a>` : ''}
              </div>
            </article>`;

/** A course in preparation: one row with the facts and the official course page. */
const row = (c: C) => `<li class="planned" data-course="${esc(c.code)}" data-readout="${esc(readout(c))}" tabindex="0">
                <span class="holder" aria-hidden="true">${esc(c.code)}</span>
                <span class="planned-name">${esc(c.name)}</span>
                <span class="planned-meta">${esc([`${c.cfu} CFU`, c.degrees.join(', '), c.note].filter(Boolean).join(' · '))}</span>
                <a class="planned-link" href="${esc(c.official)}">Programma ufficiale</a>
              </li>`;

export function courseList(courses: C[]) {
  return LEVELS.map(([level, title]) => {
    const inLevel = courses.filter((c) => c.level === level);
    if (!inLevel.length) return '';
    const years = [...new Set(inLevel.map((c) => c.year))].sort();
    return `<section class="level" aria-labelledby="level-${level}">
          <h3 id="level-${level}">${title}</h3>
          ${years
            .map((y) => {
              const list = inLevel.filter((c) => c.year === y);
              const ready = list.filter(hasNotes), planned = list.filter((c) => !hasNotes(c));
              return `<div class="year">
            <h4 class="year-title">${y}° anno</h4>
            ${ready.map(card).join('\n            ')}
            ${planned.length ? `<ul class="planned-list">\n              ${planned.map(row).join('\n              ')}\n            </ul>` : ''}
          </div>`;
            })
            .join('\n          ')}
        </section>`;
  }).join('\n        ');
}

// shortcut: one drawer per course, up to 36; a thirty-seventh course needs a bigger catalogue in cabinet.ts
const drawers = (courses: C[]) => courses.slice(0, DRAWERS).map((c) => ({ code: c.code, notes: hasNotes(c) }));

export function plate(courses: C[]) {
  const first = courses.find(hasNotes) ?? courses[0];
  return `<figure class="plate iso" data-theme="light" data-reveal>
          <div class="plate-corners" aria-hidden="true">
            <span data-corner="fig">Fig. 1</span><span data-corner="title">Schedario dei corsi</span>
            <span data-corner="hint">Passa su un corso per aprirne il cassetto</span><span data-corner="readout" data-readout>${esc(first ? readout(first) : '')}</span>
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
  return [`# ${ORG}`, '', `> ${SUMMARY}`, '', `Sorgenti: ${GITHUB}`, '', '## Corsi con appunti', '', ...(ready.length ? ready : ['Nessuno per ora.']), '', '## Optional', '', 'Corsi con appunti in preparazione:', '', ...planned, ''].join('\n');
}

export const sitemap = (courses: C[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE}sitemap-root.xml</loc></sitemap>\n${courses
    .filter((c) => hasNotes(c) && c.pages)
    .map((c) => `  <sitemap><loc>${c.site}sitemap.xml</loc></sitemap>`)
    .join('\n')}\n</sitemapindex>\n`;
export const rootSitemap = () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}</loc></url>\n</urlset>\n`;
// robots.txt only counts at the root of the domain, which is this site: it speaks for every course under it.
export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`;
