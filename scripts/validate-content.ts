/**
 * Checks every finished lesson against the Definition of Done rules that can be automated,
 * and checks that browser code never touches voice API secrets.
 *
 *   npm run validate
 *
 * A lesson folder is src/content/modules/<module>/<lesson>/ and must contain meta.ts.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { InterviewQuestion, LessonMeta, QuizQuestion } from '../src/lib/content-types.ts';
import type { AudioManifest, LessonNarration } from '../src/lib/narration-types.ts';
import { textHash } from './lib/voice/hash.ts';
import { applyPronunciation } from './lib/voice/pronunciation.ts';
import { allLessons, suggestedOrder } from '../src/content/curriculum.ts';
import { checkSectionLinks, checkTermsAgainstGlossary, findSecretLeaks, staleAudioScenes, validateLesson, validateNarration, type LessonFiles } from './lib/validate.ts';
import { parseGlossary } from '../src/lib/glossary.ts';

const ROOT = resolve(import.meta.dirname, '..');
const SRC_DIR = join(ROOT, 'src');
const MODULES_DIR = join(SRC_DIR, 'content', 'modules');

function subdirs(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((entry) => statSync(join(dir, entry)).isDirectory());
}

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walkFiles(full));
    else if (/\.(ts|tsx|mdx)$/.test(entry)) out.push(full);
  }
  return out;
}

async function importExport<T>(file: string, name: string): Promise<T | undefined> {
  if (!existsSync(file)) return undefined;
  const module = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
  return module[name] as T | undefined;
}

async function loadLesson(dir: string, dirName: string): Promise<LessonFiles> {
  const mdxPath = join(dir, 'index.mdx');
  return {
    dirName,
    meta: await importExport<LessonMeta>(join(dir, 'meta.ts'), 'meta'),
    mdx: existsSync(mdxPath) ? readFileSync(mdxPath, 'utf8') : undefined,
    quiz: await importExport<QuizQuestion[]>(join(dir, 'quiz.ts'), 'quiz'),
    interview: await importExport<InterviewQuestion[]>(join(dir, 'interview.ts'), 'interview'),
    hasDiagrams: existsSync(join(dir, 'diagrams.tsx')),
    hasNarration: existsSync(join(dir, 'narration.ts')),
    hasVideo: existsSync(join(dir, 'video.tsx')),
  };
}

async function main(): Promise<void> {
  const problems: string[] = [];

  // 1. Secrets never reach browser code.
  for (const file of walkFiles(SRC_DIR)) {
    problems.push(...findSecretLeaks(relative(ROOT, file), readFileSync(file, 'utf8')));
  }

  // 2. Lesson content.
  const lessonDirs: { dir: string; name: string }[] = [];
  for (const moduleName of subdirs(MODULES_DIR)) {
    for (const lessonName of subdirs(join(MODULES_DIR, moduleName))) {
      const dir = join(MODULES_DIR, moduleName, lessonName);
      if (existsSync(join(dir, 'meta.ts'))) lessonDirs.push({ dir, name: lessonName });
    }
  }
  const lessons = await Promise.all(lessonDirs.map(({ dir, name }) => loadLesson(dir, name)));
  const ids = lessons.map((lesson) => lesson.meta?.id).filter((id): id is string => Boolean(id));
  if (new Set(ids).size !== ids.length) problems.push('duplicate lesson ids found');
  const curriculumIds = new Set(suggestedOrder);

  const notes: string[] = [];
  const glossary = new Map(parseGlossary(readFileSync(join(ROOT, 'docs', 'GLOSSARY.md'), 'utf8')).map((e) => [e.term, e.meaning]));
  const writtenMdx = new Map(lessons.flatMap((l) => (l.meta && l.mdx !== undefined ? [[l.meta.id, l.mdx] as const] : [])));
  for (const [i, lesson] of lessons.entries()) {
    if (lesson.meta) for (const error of checkSectionLinks(lesson.meta, lesson.mdx ?? '', curriculumIds, writtenMdx)) problems.push(`${lesson.dirName}: ${error}`);
    const entry = allLessons.find((l) => l.id === lesson.meta?.id);
    for (const error of validateLesson(lesson, curriculumIds, entry)) problems.push(`${lesson.dirName}: ${error}`);
    for (const error of checkTermsAgainstGlossary(lesson.mdx ?? '', glossary)) problems.push(`${lesson.dirName}: ${error}`);
    if (!lesson.hasNarration) continue;
    const dir = lessonDirs[i]?.dir ?? '';
    const narration = await importExport<LessonNarration>(join(dir, 'narration.ts'), 'narration');
    if (!narration) {
      problems.push(`${lesson.dirName}: narration.ts must export "narration"`);
      continue;
    }
    for (const error of validateNarration(narration.scenes)) problems.push(`${lesson.dirName}: ${error}`);
    const manifestPath = join(ROOT, 'public', 'audio', lesson.dirName, 'manifest.json');
    if (!existsSync(manifestPath)) {
      notes.push(`${lesson.dirName}: no audio yet (video uses captions)`);
      continue;
    }
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as AudioManifest;
    const current = narration.scenes.map((scene) => ({ id: scene.id, hash: textHash(applyPronunciation(scene.text)) }));
    const stale = staleAudioScenes(current, manifest.scenes);
    if (stale.length > 0) problems.push(`${lesson.dirName}: audio is out of date for scenes ${stale.join(', ')}; run npm run voice -- ${lesson.dirName}`);
    const missing = narration.scenes.filter((scene) => !manifest.scenes.some((m) => m.id === scene.id)).map((s) => s.id);
    if (missing.length > 0) notes.push(`${lesson.dirName}: no audio for scenes ${missing.join(', ')} (captions only)`);
  }
  for (const note of notes) console.log(`note: ${note}`);

  console.log(`Checked ${lessons.length} lesson(s) and browser code for secrets.`);
  if (problems.length > 0) {
    console.error(`\n${problems.length} problem(s):\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    process.exitCode = 1;
    return;
  }
  console.log('All checks passed.');
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
