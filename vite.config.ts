import { defineConfig, type Plugin } from 'vite';
import { loadCourses, type LoadedCourse } from './build/courses.ts';
import { count, courseList, jsonLd, llms, plate, robots, rootSitemap, sitemap } from './build/page.ts';

/** Fills index.html with the courses read from GitHub, and writes the files beside it for crawlers and AI assistants. */
function courses(): Plugin {
  let data: Promise<LoadedCourse[]> | undefined;
  const load = () => (data ??= loadCourses());
  return {
    name: 'courses',
    async transformIndexHtml(html: string) {
      const list = await load();
      const fill = { '<!--jsonld-->': jsonLd(list), '<!--figure-->': plate(list), '<!--count-->': count(list), '<!--courses-->': courseList(list) };
      return Object.entries(fill).reduce((out, [mark, value]) => {
        if (!out.includes(mark)) throw new Error(`index.html: missing ${mark}`);
        return out.replace(mark, () => value);
      }, html);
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
});
