/**
 * Discovers written content at build time. A lesson exists in the app only when its folder has meta.ts;
 * `npm run validate` guarantees such a lesson is complete. Everything heavy is loaded lazily.
 */
import type { ComponentType } from 'react';
import type { InterviewQuestion, LessonMeta, ProblemMeta, ProjectMeta, QuizQuestion } from '@/lib/content-types';
import type { LessonNarration } from '@/lib/narration-types';
import type { LessonVideoCompositionProps } from '@/components/video/types';
import {
  allLessons,
  modules,
  problems,
  projects,
  type CurriculumLesson,
  type CurriculumModule,
  type CurriculumProblem,
  type CurriculumProject,
} from './curriculum';

export interface MdxModule {
  default: ComponentType<{ components?: Record<string, unknown> }>;
}

type Loader<T> = () => Promise<T>;

const lessonMetas = import.meta.glob<{ meta: LessonMeta }>('./modules/*/*/meta.ts', { eager: true });
const lessonMdx = import.meta.glob<MdxModule>('./modules/*/*/index.mdx');
const lessonMdxRaw = import.meta.glob<string>('./modules/*/*/index.mdx', { query: '?raw', import: 'default' });
const lessonQuiz = import.meta.glob<{ quiz: QuizQuestion[] }>('./modules/*/*/quiz.ts');
const lessonInterview = import.meta.glob<{ interview: InterviewQuestion[] }>('./modules/*/*/interview.ts');
const lessonNarration = import.meta.glob<{ narration: LessonNarration }>('./modules/*/*/narration.ts');
const lessonVideo = import.meta.glob<{ default: ComponentType<LessonVideoCompositionProps> }>('./modules/*/*/video.tsx');

const problemMetas = import.meta.glob<{ meta: ProblemMeta }>('./problems/*/meta.ts', { eager: true });
const problemMdx = import.meta.glob<MdxModule>('./problems/*/index.mdx');
const problemMdxRaw = import.meta.glob<string>('./problems/*/index.mdx', { query: '?raw', import: 'default' });
const projectMetas = import.meta.glob<{ meta: ProjectMeta }>('./projects/*/meta.ts', { eager: true });
const projectMdx = import.meta.glob<MdxModule>('./projects/*/index.mdx');
const projectMdxRaw = import.meta.glob<string>('./projects/*/index.mdx', { query: '?raw', import: 'default' });

/** "./modules/m01/m01-l01-x/meta.ts" -> "./modules/m01/m01-l01-x" */
function folderOf(path: string): string {
  return path.slice(0, path.lastIndexOf('/'));
}

function byFolder<T>(record: Record<string, T>): Map<string, T> {
  return new Map(Object.entries(record).map(([path, value]) => [folderOf(path), value]));
}

const lessonFolders = new Map(Object.entries(lessonMetas).map(([path, mod]) => [mod.meta.id, folderOf(path)]));
const problemFolders = new Map(Object.entries(problemMetas).map(([path, mod]) => [mod.meta.id, folderOf(path)]));
const projectFolders = new Map(Object.entries(projectMetas).map(([path, mod]) => [mod.meta.id, folderOf(path)]));

const metaById = new Map(Object.values(lessonMetas).map((mod) => [mod.meta.id, mod.meta]));
const problemMetaById = new Map(Object.values(problemMetas).map((mod) => [mod.meta.id, mod.meta]));
const projectMetaById = new Map(Object.values(projectMetas).map((mod) => [mod.meta.id, mod.meta]));

const mdxByFolder = byFolder(lessonMdx);
const rawByFolder = byFolder(lessonMdxRaw);
const quizByFolder = byFolder(lessonQuiz);
const interviewByFolder = byFolder(lessonInterview);
const narrationByFolder = byFolder(lessonNarration);
const videoByFolder = byFolder(lessonVideo);
const problemMdxByFolder = byFolder(problemMdx);
const problemRawByFolder = byFolder(problemMdxRaw);
const projectMdxByFolder = byFolder(projectMdx);
const projectRawByFolder = byFolder(projectMdxRaw);

export interface WrittenLesson extends CurriculumLesson {
  meta: LessonMeta;
  moduleId: string;
}

/** Written lessons in suggested order. */
export const writtenLessons: WrittenLesson[] = allLessons.flatMap((lesson) => {
  const meta = metaById.get(lesson.id);
  return meta ? [{ ...lesson, meta, moduleId: lesson.id.slice(0, 3) }] : [];
});

export interface WrittenModule extends Omit<CurriculumModule, 'lessons'> {
  lessons: WrittenLesson[];
  totalPlanned: number;
}

/** Modules with at least one written lesson, in order. */
export const writtenModules: WrittenModule[] = modules.flatMap((module) => {
  const lessons = writtenLessons.filter((lesson) => lesson.moduleId === module.id);
  return lessons.length > 0 ? [{ ...module, lessons, totalPlanned: module.lessons.length }] : [];
});

export const writtenProblems: (CurriculumProblem & { meta: ProblemMeta })[] = problems.flatMap((problem) => {
  const meta = problemMetaById.get(problem.id);
  return meta ? [{ ...problem, meta }] : [];
});

export const writtenProjects: (CurriculumProject & { meta: ProjectMeta })[] = projects.flatMap((project) => {
  const meta = projectMetaById.get(project.id);
  return meta ? [{ ...project, meta }] : [];
});

export function findLesson(id: string): WrittenLesson | undefined {
  return writtenLessons.find((lesson) => lesson.id === id);
}

export function findModule(id: string): WrittenModule | undefined {
  return writtenModules.find((module) => module.id === id);
}

export function neighbours(id: string): { prev?: WrittenLesson; next?: WrittenLesson } {
  const index = writtenLessons.findIndex((lesson) => lesson.id === id);
  if (index === -1) return {};
  return { prev: writtenLessons[index - 1], next: writtenLessons[index + 1] };
}

function loaderFor<T>(map: Map<string, Loader<T>>, folders: Map<string, string>, id: string): Loader<T> | undefined {
  const folder = folders.get(id);
  return folder ? map.get(folder) : undefined;
}

export const lessonLoaders = {
  mdx: (id: string) => loaderFor(mdxByFolder, lessonFolders, id),
  raw: (id: string) => loaderFor(rawByFolder, lessonFolders, id),
  quiz: (id: string) => loaderFor(quizByFolder, lessonFolders, id),
  interview: (id: string) => loaderFor(interviewByFolder, lessonFolders, id),
  narration: (id: string) => loaderFor(narrationByFolder, lessonFolders, id),
  video: (id: string) => loaderFor(videoByFolder, lessonFolders, id),
};

export const problemLoaders = {
  mdx: (id: string) => loaderFor(problemMdxByFolder, problemFolders, id),
  raw: (id: string) => loaderFor(problemRawByFolder, problemFolders, id),
};

export const projectLoaders = {
  mdx: (id: string) => loaderFor(projectMdxByFolder, projectFolders, id),
  raw: (id: string) => loaderFor(projectRawByFolder, projectFolders, id),
};

/** Loads every written lesson's interview questions, for Interview Practice. */
export async function loadAllInterviewQuestions(): Promise<{ lesson: WrittenLesson; question: InterviewQuestion }[]> {
  const result = await Promise.all(
    writtenLessons.map(async (lesson) => {
      const load = lessonLoaders.interview(lesson.id);
      if (!load) return [];
      const mod = await load();
      return mod.interview.map((question) => ({ lesson, question }));
    }),
  );
  return result.flat();
}

/** Loads every written lesson's quiz, for the review list. */
export async function loadQuizzes(ids: string[]): Promise<Map<string, QuizQuestion[]>> {
  const entries = await Promise.all(
    ids.map(async (id) => {
      const load = lessonLoaders.quiz(id);
      return [id, load ? (await load()).quiz : []] as const;
    }),
  );
  return new Map(entries);
}
