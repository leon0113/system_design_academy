import { describe, expect, it } from 'vitest';
import { LESSON_TEMPLATE_HEADINGS, type InterviewQuestion, type LessonMeta, type QuizQuestion } from '../../src/lib/content-types.ts';
import type { CurriculumLesson } from '../../src/content/curriculum.ts';
import { checkSectionLinks, checkTermsAgainstGlossary, findSecretLeaks, staleAudioScenes, validateLesson, validateNarration, type LessonFiles } from './validate.ts';

const quizQuestion = (id: string): QuizQuestion => ({
  id,
  question: 'q',
  options: [
    { text: 'a', correct: true, explanation: 'why a' },
    { text: 'b', correct: false, explanation: 'why not b' },
  ],
});
const interviewQuestion = (id: string): InterviewQuestion => ({
  id, level: 'beginner', question: 'q', spokenAnswer: 'a', explanation: 'b', followUp: 'c',
});

function validLesson(): LessonFiles {
  return {
    dirName: 'm01-l01-sample',
    meta: {
      id: 'm01-l01-sample', module: 'm01', title: 'Sample', summary: 's', level: 'beginner',
      prerequisites: [], minutes: 15, hasVideo: false,
    },
    mdx: LESSON_TEMPLATE_HEADINGS.map((h) => `## ${h}\n\nটেক্সট।\n`).join('\n') + '\n<InterviewQuestions />\n<LessonQuiz />\n',
    quiz: ['1', '2', '3', '4', '5'].map(quizQuestion),
    interview: ['1', '2', '3', '4', '5'].map(interviewQuestion),
    hasDiagrams: true,
    hasNarration: false,
    hasVideo: false,
  };
}

const entry: CurriculumLesson = {
  id: 'm01-l01-sample', title: 'Sample', level: 'beginner', minutes: 15, prerequisites: [], video: false, sources: [],
};
const ids = new Set(['m01-l01-sample', 'm01-l00-earlier']);

describe('validateLesson', () => {
  it('passes a complete lesson', () => {
    expect(validateLesson(validLesson(), ids, entry)).toEqual([]);
  });
  it('flags a missing template section', () => {
    const lesson = validLesson();
    lesson.mdx = lesson.mdx?.replace('## সাধারণ ভুল', '## অন্য কিছু');
    expect(validateLesson(lesson, ids, entry)).toContain('index.mdx is missing the "## সাধারণ ভুল" section');
  });
  it('allows a skipped section with a reason', () => {
    const lesson = validLesson();
    lesson.mdx = lesson.mdx?.replace('## কোডে কেমন দেখায়', '## অন্য');
    lesson.meta!.skippedBlocks = [{ heading: 'কোডে কেমন দেখায়', reason: 'pure theory lesson' }];
    expect(validateLesson(lesson, ids, entry)).toEqual([]);
  });
  it('flags placeholders, book references and banned words', () => {
    const lesson = validLesson();
    lesson.mdx += '\nComing soon. See chapter 5. এটা খুব সহজ।';
    const errors = validateLesson(lesson, ids, entry).join('\n');
    expect(errors).toContain('placeholder');
    expect(errors).toContain('book');
    expect(errors).toContain('সহজ');
  });
  it('flags quiz problems', () => {
    const lesson = validLesson();
    lesson.quiz = [quizQuestion('1')];
    lesson.quiz[0]!.options[1]!.explanation = '';
    const errors = validateLesson(lesson, ids, entry).join('\n');
    expect(errors).toContain('need 5-8');
    expect(errors).toContain('has no explanation');
  });
  it('flags unknown prerequisites and missing video files', () => {
    const lesson = validLesson();
    lesson.meta!.prerequisites = ['m00-missing'];
    lesson.meta!.hasVideo = true;
    const errors = validateLesson(lesson, ids, entry).join('\n');
    expect(errors).toContain('m00-missing');
    expect(errors).toContain('narration.ts is missing');
    expect(errors).toContain('hasVideo differs');
  });
  it('accepts prerequisites that are in the curriculum but not written yet', () => {
    const lesson = validLesson();
    lesson.meta!.prerequisites = ['m01-l00-earlier'];
    const errors = validateLesson(lesson, ids, { ...entry, prerequisites: ['m01-l00-earlier'] });
    expect(errors).toEqual([]);
  });
  it('checks lesson references', () => {
    const lesson = validLesson();
    lesson.mdx += '\n<LessonLink id="m01-l00-earlier" /> <LessonLink id="m99-l01-nope" /> [x](/lessons/m01-l00-earlier)';
    const errors = validateLesson(lesson, ids, entry);
    expect(errors).toContain('<LessonLink id="m99-l01-nope"> is not in the curriculum');
    expect(errors.some((e) => e.startsWith('markdown link to /lessons/m01-l00-earlier'))).toBe(true);
    expect(errors).toHaveLength(2);
  });
  it('rejects LessonLink to a problem page even though it is in the curriculum', () => {
    const lesson = validLesson();
    lesson.mdx += '\n<LessonLink id="p05-key-value-store" />';
    const errors = validateLesson(lesson, new Set([...ids, 'p05-key-value-store']), entry);
    expect(errors).toEqual(['<LessonLink id="p05-key-value-store"> is not a lesson (problems and projects cannot be linked this way)']);
  });
  it('flags a lesson missing from the curriculum', () => {
    expect(validateLesson(validLesson(), ids, undefined).join('\n')).toContain('not in src/content/curriculum.ts');
  });
});

describe('findSecretLeaks', () => {
  it('finds secret access in browser code', () => {
    expect(findSecretLeaks('a.ts', 'const k = process.env.X;')).toHaveLength(1);
    expect(findSecretLeaks('a.ts', 'import.meta.env.VITE_FISH_API_KEY')).not.toHaveLength(0);
    expect(findSecretLeaks('a.ts', 'fetch("https://api.elevenlabs.io/v1")')).toHaveLength(1);
    expect(findSecretLeaks('a.ts', 'const x = 1;')).toHaveLength(0);
  });
});

describe('lesson blocks in MDX', () => {
  it('requires quiz, interview and (with video) video blocks', () => {
    const lesson = validLesson();
    lesson.mdx = lesson.mdx!.replace('<LessonQuiz />', '').replace('<InterviewQuestions />', '');
    lesson.meta!.hasVideo = true;
    lesson.hasNarration = true;
    lesson.hasVideo = true;
    const errors = validateLesson(lesson, ids, { ...entry, video: true }).join('\n');
    expect(errors).toContain('<LessonQuiz />');
    expect(errors).toContain('<InterviewQuestions />');
    expect(errors).toContain('<LessonVideo />');
  });
});

describe('narration checks', () => {
  it('flags bad and duplicate scene ids', () => {
    const errors = validateNarration([
      { id: 'Intro', text: 'x', fallbackSeconds: 3 },
      { id: 'a', text: 'x', fallbackSeconds: 3 },
      { id: 'a', text: '', fallbackSeconds: 0 },
    ]).join('\n');
    expect(errors).toContain('"Intro"');
    expect(errors).toContain('duplicated');
    expect(errors).toContain('no text');
    expect(errors).toContain('fallbackSeconds');
  });
  it('finds stale audio only for scenes whose text changed', () => {
    expect(staleAudioScenes(
      [{ id: 'a', hash: 'new' }, { id: 'b', hash: 'same' }, { id: 'c', hash: 'x' }],
      [{ id: 'a', textHash: 'old' }, { id: 'b', textHash: 'same' }],
    )).toEqual(['a']);
  });
});

describe('checkTermsAgainstGlossary', () => {
  const glossary = new Map([['Load Balancer', 'যে component request ভাগ করে দেয়।']]);
  it('accepts the glossary wording, with or without the final dari', () => {
    expect(checkTermsAgainstGlossary('<Term name="Load Balancer">যে component request ভাগ করে দেয়</Term>', glossary)).toEqual([]);
  });
  it('flags unknown terms and different wording', () => {
    const errors = checkTermsAgainstGlossary('<Term name="Cache">x</Term> <Term name="Load Balancer">অন্য কথা</Term>', glossary);
    expect(errors).toHaveLength(2);
    expect(errors[0]).toContain('not in docs/GLOSSARY.md');
    expect(errors[1]).toContain('wording differs');
  });
});

describe('findSecretLeaks in lesson text', () => {
  it('allows process.env in displayed MDX code but still flags voice variables', () => {
    expect(findSecretLeaks('a.mdx', 'const n = process.env.WEB_CONCURRENCY;')).toEqual([]);
    expect(findSecretLeaks('a.mdx', 'FISH_API_KEY')).toHaveLength(1);
    expect(findSecretLeaks('src/content/modules/m01/x/code.ts', 'process.env.PORT')).toEqual([]);
    expect(findSecretLeaks('src/content/modules/m01/x/code.ts', 'api.elevenlabs.io')).toHaveLength(1);
    expect(findSecretLeaks('a.tsx', 'process.env.X')).toHaveLength(1);
  });
});

describe('checkSectionLinks', () => {
  const ids = new Set(['m01-l05-a', 'm01-l10-b', 'm01-l11-c']);
  const meta: LessonMeta = {
    id: 'm01-l11-c',
    module: 'm01',
    title: 'C',
    summary: 's',
    level: 'beginner',
    prerequisites: ['m01-l05-a', 'm01-l10-b'],
    minutes: 10,
    hasVideo: false,
    recall: [
      { label: 'Latency', lesson: 'm01-l05-a', section: 'Latency' },
      { label: 'p95', lesson: 'm01-l05-a', section: 'p95 আর p99' },
      { label: 'DB', lesson: 'm01-l10-b' },
    ],
  };

  it('accepts sections of unwritten lessons, to be checked once they are written', () => {
    expect(checkSectionLinks(meta, '', ids, new Map())).toEqual([]);
  });

  it('finds H2 and H3 headings in a written target, ignoring inline markup', () => {
    const target = '## ধাপে ধাপে\n\n### **Latency**\n\n### p95 আর p99\n';
    expect(checkSectionLinks(meta, '', ids, new Map([['m01-l05-a', target]]))).toEqual([]);
  });

  it('reports a missing section, an unknown lesson and a recall outside prerequisites', () => {
    const broken: LessonMeta = { ...meta, recall: [...(meta.recall ?? []), { label: 'X', lesson: 'm09-zz', section: 'X' }] };
    const errors = checkSectionLinks(broken, '<LessonLink id="m01-l10-b" section="Nope" />', ids, new Map([['m01-l05-a', '## Latency\n'], ['m01-l10-b', '## Yes\n']]));
    expect(errors).toEqual([
      'recall "X" points at m09-zz, which is not in prerequisites',
      'recall "p95": m01-l05-a has no "## p95 আর p99" or "### p95 আর p99" heading',
      'recall "X": m09-zz is not in the curriculum',
      '<LessonLink id="m01-l10-b" section="Nope">: m01-l10-b has no "## Nope" or "### Nope" heading',
    ]);
  });
});
