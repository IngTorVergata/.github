// The courses on the page: the hand-picked list in data/courses.ts, completed at build time from GitHub. A course whose
// repository is public and has a website has notes: the build reads from that site its description, the number of
// pages (sitemap.xml) and its sections (llms.txt). Every other course is "in preparazione".
import { COURSES, type Course } from '../data/courses.ts';

/** What GitHub and the course's own site say: present only when the repository is public. */
export interface Published {
  repoUrl?: string;
  language?: string;
  updated?: string;
  site?: string; // the notes; a course without it is "in preparazione"
  description?: string;
  pages?: number;
  llms?: string;
  sections?: Section[];
}
/** A section of the notes, as the course's llms.txt lists it: "[2.1 · Title](url)". */
export interface Section {
  number: string;
  title: string;
  url: string;
}
export type LoadedCourse = Course & Published;
type Headers = Record<string, string>;

export const ORG = 'IngTorVergata';

async function get(url: string | URL, headers: Headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': `${ORG}-site`, ...headers }, signal: AbortSignal.timeout(15000) });
  return res.ok ? res : null;
}

/** What the course site says about itself; every field is optional, since a site may be down or not built yet. */
async function siteFacts(site: string): Promise<Published> {
  const page = await get(site);
  const html = page ? await page.text() : '';
  const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
  const sitemap = await get(new URL('sitemap.xml', site));
  const pages = sitemap ? (await sitemap.text()).match(/<loc>/g)?.length : undefined;
  const index = await get(new URL('llms.txt', site));
  const sections = index ? [...(await index.text()).matchAll(/^- \[(\d+\.\d+) · ([^\]]+)\]\((https:\/\/[^)\s]+)\)/gm)].map(([, number, title, url]) => ({ number, title, url })) : [];
  return { description, pages, llms: index ? new URL('llms.txt', site).href : undefined, sections };
}

/** The public repository of a course, or nothing: a private or missing one reads as "not published yet". */
async function repoFacts(name: string, auth: Headers): Promise<Published> {
  const res = await get(`https://api.github.com/repos/${ORG}/${name}`, { Accept: 'application/vnd.github+json', ...auth });
  if (!res) return {};
  const r = (await res.json()) as { private: boolean; homepage: string | null; html_url: string; language: string | null; pushed_at: string };
  if (r.private) return {};
  const site = r.homepage ? (r.homepage.endsWith('/') ? r.homepage : `${r.homepage}/`) : undefined;
  return { repoUrl: r.html_url, language: r.language ?? undefined, updated: r.pushed_at, site, ...(site ? await siteFacts(site) : {}) };
}

export async function loadCourses({ token = process.env.GITHUB_TOKEN } = {}): Promise<LoadedCourse[]> {
  const auth: Headers = token ? { Authorization: `Bearer ${token}` } : {};
  // A rate-limited API must fail the build, not quietly mark every course as unpublished.
  const limit = await get('https://api.github.com/rate_limit', auth);
  if (!limit || ((await limit.json()) as { resources: { core: { remaining: number } } }).resources.core.remaining < COURSES.filter((c) => c.repo).length) throw new Error('GitHub API rate limit reached: set GITHUB_TOKEN');
  return Promise.all(COURSES.map(async (c) => ({ ...c, ...(c.repo ? await repoFacts(c.repo, auth) : {}) })));
}
