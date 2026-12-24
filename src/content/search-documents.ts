import { headingId } from '@/lib/heading-id';
import { mdxHeadings, mdxToPlainText } from '@/lib/mdx-text';
import type { SearchDocument } from '@/lib/search';
import { glossary } from './glossary';
import { lessonLoaders, problemLoaders, projectLoaders, writtenLessons, writtenModules, writtenProblems, writtenProjects } from './registry';

/** Builds search documents for everything written. Loads raw MDX lazily (only when search opens). */
export async function buildSearchDocuments(): Promise<SearchDocument[]> {
  const docs: SearchDocument[] = [];

  for (const module of writtenModules) {
    docs.push({ id: `module:${module.id}`, kind: 'lesson', title: `${module.id.toUpperCase()} ${module.title}`, text: module.titleBn, url: `/modules/${module.id}`, context: 'Module' });
  }

  const lessonTexts = await Promise.all(
    writtenLessons.map(async (lesson) => {
      const load = lessonLoaders.raw(lesson.id);
      return { lesson, raw: load ? await load() : '' };
    }),
  );
  for (const { lesson, raw } of lessonTexts) {
    const module = writtenModules.find((m) => m.id === lesson.moduleId);
    docs.push({
      id: `lesson:${lesson.id}`,
      kind: 'lesson',
      title: lesson.title,
      text: `${lesson.meta.summary} ${mdxToPlainText(raw)}`,
      url: `/lessons/${lesson.id}`,
      context: module ? `${module.id.toUpperCase()} ${module.title}` : '',
    });
    for (const heading of mdxHeadings(raw)) {
      docs.push({
        id: `section:${lesson.id}:${heading}`,
        kind: 'section',
        title: heading,
        text: '',
        url: `/lessons/${lesson.id}#${headingId(heading)}`,
        context: lesson.title,
      });
    }
  }

  const problemTexts = await Promise.all(writtenProblems.map(async (p) => ({ p, raw: (await problemLoaders.raw(p.id)?.()) ?? '' })));
  for (const { p, raw } of problemTexts) {
    docs.push({ id: `problem:${p.id}`, kind: 'problem', title: p.title, text: mdxToPlainText(raw), url: `/problems/${p.id}`, context: 'Design Problem' });
  }
  const projectTexts = await Promise.all(writtenProjects.map(async (p) => ({ p, raw: (await projectLoaders.raw(p.id)?.()) ?? '' })));
  for (const { p, raw } of projectTexts) {
    docs.push({ id: `project:${p.id}`, kind: 'project', title: p.title, text: `${p.focus} ${mdxToPlainText(raw)}`, url: `/projects/${p.id}`, context: 'Build Project' });
  }

  for (const entry of glossary) {
    docs.push({ id: `glossary:${entry.term}`, kind: 'glossary', title: entry.term, text: entry.meaning, url: `/glossary#${headingId(entry.term)}`, context: 'Glossary' });
  }
  return docs;
}
