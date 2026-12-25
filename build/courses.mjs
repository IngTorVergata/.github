// The courses on the page, read at build time from GitHub: every public repository of the organization is a course,
// its description is the course name and its homepage is the site with the notes. From each site the build also
// reads the description, the number of pages (sitemap.xml) and whether it offers llms.txt.
export const ORG = 'IngTorVergata';
const SKIP = (name) => name === '.github' || name.toLowerCase() === `${ORG.toLowerCase()}.github.io`;

async function get(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': `${ORG}-site`, ...headers }, signal: AbortSignal.timeout(15000) });
  return res.ok ? res : null;
}

/** What the course site says about itself; every field is optional, since a site may be down or not built yet. */
async function siteFacts(site) {
  const page = await get(site);
  const html = page ? await page.text() : '';
  const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
  const sitemap = await get(new URL('sitemap.xml', site));
  const pages = sitemap ? (await sitemap.text()).match(/<loc>/g)?.length : undefined;
  const llms = (await get(new URL('llms.txt', site))) ? new URL('llms.txt', site).href : undefined;
  return { description, pages, llms };
}

export async function loadCourses({ token = process.env.GITHUB_TOKEN } = {}) {
  const auth = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await get(`https://api.github.com/orgs/${ORG}/repos?type=public&per_page=100`, { Accept: 'application/vnd.github+json', ...auth });
  if (!res) throw new Error(`GitHub API: cannot list the repositories of ${ORG} (rate limit? set GITHUB_TOKEN)`);
  const repos = (await res.json()).filter((r) => !r.private && !r.fork && !r.archived && !SKIP(r.name));
  const courses = await Promise.all(
    repos.map(async (r) => {
      const site = r.homepage ? (r.homepage.endsWith('/') ? r.homepage : `${r.homepage}/`) : undefined;
      return {
        code: r.name.toUpperCase(),
        name: r.description || r.name,
        repo: r.html_url,
        site,
        language: r.language ?? undefined,
        updated: r.pushed_at,
        ...(site ? await siteFacts(site) : {}),
      };
    }),
  );
  // Courses with notes first, then by name.
  return courses.sort((a, b) => Number(!a.site) - Number(!b.site) || a.name.localeCompare(b.name, 'it'));
}
