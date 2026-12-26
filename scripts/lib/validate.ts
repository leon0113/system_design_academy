import type { CurriculumLesson } from '../../src/content/curriculum.ts';
import { LESSON_TEMPLATE_HEADINGS, type InterviewQuestion, type LessonMeta, type QuizQuestion } from '../../src/lib/content-types.ts';
import { headingId } from '../../src/lib/heading-id.ts';
import { mdxSectionHeadings } from '../../src/lib/mdx-text.ts';

/** Lesson ids look like m05-l22-leaderless-quorum. */
const LESSON_ID = /^m\d{2}-l\d{2}-/;

export interface LessonFiles {
  dirName: string;
  meta: LessonMeta | undefined;
  mdx: string | undefined;
  quiz: QuizQuestion[] | undefined;
  interview: InterviewQuestion[] | undefined;
  hasDiagrams: boolean;
  hasNarration: boolean;
  hasVideo: boolean;
}

/** Phrases that must never appear in finished lesson content. */
export const BANNED_PATTERNS: { pattern: RegExp; reason: string }[] = [
  { pattern: /coming soon/i, reason: 'placeholder text' },
  { pattern: /lorem ipsum/i, reason: 'placeholder text' },
  { pattern: /\bTODO\b|\bTBD\b|\bFIXME\b/, reason: 'unfinished marker' },
  { pattern: /see chapter|read the book|refer to the book|in the book/i, reason: 'the app must not send the learner to a book' },
  { pattern: /বইটি পড়ো|বইয়ে দেখো|অধ্যায় \d+ দেখো/, reason: 'the app must not send the learner to a book' },
  { pattern: /\bobviously\b/i, reason: 'teaching style: do not say "obviously"' },
  { pattern: /সহজ(?! উদাহরণ)/, reason: 'teaching style: do not call something "সহজ"' },
];

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * @param curriculumIds every id in src/content/curriculum.ts; prerequisites must be among them
 *   (they may not be written yet, so the learner can follow the suggested order later).
 * @param entry this lesson's curriculum entry; meta.ts must agree with it.
 */
export function validateLesson(files: LessonFiles, curriculumIds: Set<string>, entry: CurriculumLesson | undefined): string[] {
  const errors: string[] = [];
  const { meta, mdx, quiz, interview } = files;

  if (!meta) return [`missing or invalid meta.ts (must export "meta")`];
  if (meta.id !== files.dirName) errors.push(`meta.id "${meta.id}" must equal folder name "${files.dirName}"`);
  if (!ID_PATTERN.test(meta.id)) errors.push(`meta.id "${meta.id}" must be lowercase with dashes`);
  if (!meta.title.trim()) errors.push('meta.title is empty');
  if (!meta.summary.trim()) errors.push('meta.summary is empty');
  if (meta.minutes < 10 || meta.minutes > 20) errors.push(`meta.minutes is ${meta.minutes}; a lesson should take 10-20 minutes`);
  for (const prerequisite of meta.prerequisites) {
    if (!curriculumIds.has(prerequisite)) errors.push(`prerequisite "${prerequisite}" is not in the curriculum`);
  }
  if (!entry) {
    errors.push(`"${meta.id}" is not in src/content/curriculum.ts`);
  } else {
    if (entry.title !== meta.title) errors.push(`meta.title differs from curriculum ("${entry.title}")`);
    if (entry.level !== meta.level) errors.push(`meta.level differs from curriculum ("${entry.level}")`);
    if (entry.minutes !== meta.minutes) errors.push(`meta.minutes differs from curriculum (${entry.minutes})`);
    if (entry.video !== meta.hasVideo) errors.push(`meta.hasVideo differs from curriculum (${entry.video})`);
    if (entry.id.slice(0, 3) !== meta.module) errors.push(`meta.module must be "${entry.id.slice(0, 3)}"`);
    if (entry.prerequisites.join(',') !== meta.prerequisites.join(',')) errors.push('meta.prerequisites differ from curriculum');
  }

  if (mdx === undefined) {
    errors.push('missing index.mdx');
  } else {
    const skipped = new Set((meta.skippedBlocks ?? []).map((block) => block.heading));
    for (const block of meta.skippedBlocks ?? []) {
      if (!block.reason.trim()) errors.push(`skipped block "${block.heading}" needs a reason`);
    }
    let lastIndex = -1;
    for (const heading of LESSON_TEMPLATE_HEADINGS) {
      if (skipped.has(heading)) continue;
      const match = new RegExp(`^## .*${heading}`, 'm').exec(mdx);
      if (!match) {
        errors.push(`index.mdx is missing the "## ${heading}" section`);
        continue;
      }
      if (match.index < lastIndex) errors.push(`section "## ${heading}" is out of template order`);
      lastIndex = match.index;
    }
    if (!mdx.includes('<LessonQuiz')) errors.push('index.mdx must render <LessonQuiz /> (quiz block)');
    if (!mdx.includes('<InterviewQuestions')) errors.push('index.mdx must render <InterviewQuestions /> (interview block)');
    if (meta.hasVideo && !mdx.includes('<LessonVideo')) errors.push('index.mdx must render <LessonVideo /> because the lesson has a video');
    for (const link of mdx.matchAll(/<LessonLink\s+id="([^"]+)"/g)) {
      if (!curriculumIds.has(link[1] ?? '')) errors.push(`<LessonLink id="${link[1]}"> is not in the curriculum`);
      // Problems and projects are in the curriculum too, but LessonLink can only open a lesson.
      else if (!LESSON_ID.test(link[1] ?? '')) errors.push(`<LessonLink id="${link[1]}"> is not a lesson (problems and projects cannot be linked this way)`);
    }
    for (const link of mdx.matchAll(/\]\(\/lessons\/([^)#]+)/g)) {
      errors.push(`markdown link to /lessons/${link[1]}: use <LessonLink id="${link[1]}" /> so unwritten lessons never become broken links`);
    }
    for (const { pattern, reason } of BANNED_PATTERNS) {
      const found = pattern.exec(mdx);
      if (found) errors.push(`index.mdx contains "${found[0]}" (${reason})`);
    }
  }

  if (!files.hasDiagrams) errors.push('missing diagrams.tsx (every lesson needs an interactive visual)');
  if (meta.hasVideo && !files.hasNarration) errors.push('meta.hasVideo is true but narration.ts is missing');
  if (meta.hasVideo && !files.hasVideo) errors.push('meta.hasVideo is true but video.tsx is missing');

  if (!quiz) {
    errors.push('missing or invalid quiz.ts (must export "quiz")');
  } else {
    if (quiz.length < 5 || quiz.length > 8) errors.push(`quiz has ${quiz.length} questions; need 5-8`);
    for (const question of quiz) {
      const correct = question.options.filter((option) => option.correct).length;
      if (correct !== 1) errors.push(`quiz "${question.id}" must have exactly one correct option (has ${correct})`);
      if (question.options.length < 2) errors.push(`quiz "${question.id}" needs at least 2 options`);
      question.options.forEach((option, i) => {
        if (!option.explanation.trim()) errors.push(`quiz "${question.id}" option ${i + 1} has no explanation`);
      });
    }
    const ids = quiz.map((q) => q.id);
    if (new Set(ids).size !== ids.length) errors.push('quiz question ids must be unique');
  }

  if (!interview) {
    errors.push('missing or invalid interview.ts (must export "interview")');
  } else {
    if (interview.length < 5 || interview.length > 8) errors.push(`interview has ${interview.length} questions; need 5-8`);
    for (const question of interview) {
      for (const field of ['question', 'spokenAnswer', 'explanation', 'followUp'] as const) {
        if (!question[field].trim()) errors.push(`interview "${question.id}" has empty ${field}`);
      }
    }
  }

  return errors;
}

/** Browser code must never touch secrets. Returns offending lines. */
export function findSecretLeaks(fileName: string, source: string): string[] {
  const problems: string[] = [];
  const lines = source.split('\n');
  // Lesson MDX and a lesson's code.ts hold Node.js examples as text; they are displayed, never run in the browser.
  const isLessonText = fileName.endsWith('.mdx') || /[\\/]content[\\/].+[\\/]code\.ts$/.test(fileName);
  lines.forEach((line, i) => {
    if (!isLessonText && /process\.env/.test(line)) problems.push(`${fileName}:${i + 1} reads process.env`);
    if (/VITE_[A-Z_]*(KEY|SECRET|TOKEN|VOICE)/.test(line)) problems.push(`${fileName}:${i + 1} exposes a secret-like VITE_ variable`);
    if (/(FISH|ELEVENLABS)_(API_KEY|VOICE_ID)/.test(line)) problems.push(`${fileName}:${i + 1} mentions a voice API variable`);
    if (/api\.fish\.audio|api\.elevenlabs\.io/.test(line)) problems.push(`${fileName}:${i + 1} calls a voice API from the browser`);
  });
  return problems;
}

/** Narration scene ids must be unique file-name-safe slugs. */
export function validateNarration(scenes: { id: string; text: string; fallbackSeconds: number }[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const scene of scenes) {
    if (!ID_PATTERN.test(scene.id)) errors.push(`narration scene id "${scene.id}" must be lowercase with dashes`);
    if (seen.has(scene.id)) errors.push(`narration scene id "${scene.id}" is duplicated`);
    seen.add(scene.id);
    if (!scene.text.trim()) errors.push(`narration scene "${scene.id}" has no text`);
    if (!(scene.fallbackSeconds > 0)) errors.push(`narration scene "${scene.id}" needs fallbackSeconds > 0`);
  }
  return errors;
}

/** Audio is stale when a manifest hash differs from the current narration text hash. */
export function staleAudioScenes(
  current: { id: string; hash: string }[],
  manifest: { id: string; textHash: string }[],
): string[] {
  return current.filter((scene) => {
    const entry = manifest.find((m) => m.id === scene.id);
    return entry !== undefined && entry.textHash !== scene.hash;
  }).map((scene) => scene.id);
}

/**
 * Every <Term name="X">meaning</Term> in a lesson must use the glossary's wording for X,
 * so a term is explained the same way everywhere.
 */
export function checkTermsAgainstGlossary(mdx: string, glossary: ReadonlyMap<string, string>): string[] {
  const errors: string[] = [];
  for (const match of mdx.matchAll(/<Term\s+name="([^"]+)">([\s\S]*?)<\/Term>/g)) {
    const name = match[1] ?? '';
    const used = normalizeMeaning(match[2] ?? '');
    const expected = glossary.get(name);
    if (expected === undefined) errors.push(`<Term name="${name}"> is not in docs/GLOSSARY.md`);
    else if (normalizeMeaning(expected) !== used) errors.push(`<Term name="${name}"> wording differs from docs/GLOSSARY.md: "${expected}"`);
  }
  return errors;
}

function normalizeMeaning(text: string): string {
  return text.replace(/\s+/g, ' ').trim().replace(/[।.]$/, '');
}

/**
 * Section links to other lessons: the "recall" list in meta.ts and <LessonLink section="...">
 * in index.mdx. The target lesson must be in the curriculum. Once it is written, the section must
 * be one of its H2/H3 headings, so a link never lands on a missing anchor.
 * @param writtenMdx index.mdx source of every written lesson, by id.
 */
export function checkSectionLinks(meta: LessonMeta, mdx: string, curriculumIds: Set<string>, writtenMdx: ReadonlyMap<string, string>): string[] {
  const errors: string[] = [];
  const targets: { lesson: string; section?: string; where: string }[] = [];
  for (const topic of meta.recall ?? []) {
    if (!topic.label.trim()) errors.push(`recall entry for ${topic.lesson} has an empty label`);
    if (!meta.prerequisites.includes(topic.lesson)) errors.push(`recall "${topic.label}" points at ${topic.lesson}, which is not in prerequisites`);
    targets.push({ lesson: topic.lesson, section: topic.section, where: `recall "${topic.label}"` });
  }
  for (const link of mdx.matchAll(/<LessonLink\s+id="([^"]+)"\s+section="([^"]+)"/g)) {
    targets.push({ lesson: link[1] ?? '', section: link[2], where: `<LessonLink id="${link[1]}" section="${link[2]}">` });
  }
  for (const target of targets) {
    if (!curriculumIds.has(target.lesson)) {
      errors.push(`${target.where}: ${target.lesson} is not in the curriculum`);
      continue;
    }
    const source = writtenMdx.get(target.lesson);
    if (!target.section || source === undefined) continue;
    const wanted = headingId(target.section);
    if (!mdxSectionHeadings(source).some((heading) => headingId(heading) === wanted)) {
      errors.push(`${target.where}: ${target.lesson} has no "## ${target.section}" or "### ${target.section}" heading`);
    }
  }
  return errors;
}
