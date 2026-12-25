import { defineConfig, type Plugin } from 'vite';
import { loadCourses, type LoadedCourse } from './build/courses.ts';
import { count, courseList, firstCourse, jsonLd, levelNav, llms, path, plate, robots, rootSitemap, sitemap, state } from './build/page.ts';

/** Fills the pages with the courses read from GitHub, and writes the files beside it for crawlers and AI assistants. */
function courses(): Plugin {
  let data: Promise<LoadedCourse[]> | undefined;
  const load = () => (data ??= loadCourses());
  return {
    name: 'courses',
    async transformIndexHtml(html: string) {
      const list = await load();
      const fill: Record<string, (c: LoadedCourse[]) => string> = { jsonld: jsonLd, figure: plate, state, first: firstCourse, path, count, levels: levelNav, courses: courseList };
      return html.replace(/<!--(\w+)-->/g, (mark, name: string) => {
        if (!fill[name]) throw new Error(`unknown placeholder ${mark}`);
        return fill[name](list);
      });
    },
    async generateBundle() {
      const list = await load();
      const files = { 'robots.txt': robots(), 'sitemap.xml': sitemap(list), 'sitemap-root.xml': rootSitemap(), 'llms.txt': llms(list) };
      for (const [fileName, source] of Object.entries(files)) this.emitFile({ type: 'asset', fileName, source });
    },
  };
}

export default defineConfig({
  base: './', // relative URLs: the build works at the domain root and under any path
  plugins: [courses()],
  build: { rolldownOptions: { input: ['index.html', 'corsi/index.html'] } },
});
