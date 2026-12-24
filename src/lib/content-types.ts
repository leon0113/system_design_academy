/** Shapes of lesson content files. Shared by the app and scripts/validate-content.ts. */

export type Level = 'beginner' | 'intermediate' | 'advanced';

/** Section headings every lesson's index.mdx uses, in this order (CLAUDE.md section 6). */
export const LESSON_TEMPLATE_HEADINGS = [
  'আজকের সমস্যা',
  'এক লাইনে উত্তর',
  'সহজ উদাহরণ',
  'ধাপে ধাপে',
  'হিসাব করে দেখি',
  'কোডে কেমন দেখায়',
  'Trade-off',
  'বাস্তবে কোথায় লাগে',
  'সাধারণ ভুল',
  'মনে রাখো',
  'এরপর কী',
] as const;

export type TemplateHeading = (typeof LESSON_TEMPLATE_HEADINGS)[number];

export interface LessonMeta {
  /** Curriculum id, e.g. "m01-l05-vertical-horizontal-scaling". Equals the folder name. */
  id: string;
  module: string;
  title: string;
  /** Bangla subtitle shown under the title. */
  summary: string;
  level: Level;
  prerequisites: string[];
  /**
   * The exact ideas this lesson expects the learner to remember, each pointing at the lesson and,
   * when it helps, the section (an H2 or H3 heading text) that teaches it. Shown in the lesson
   * header instead of the bare prerequisite list, so "Latency" jumps straight to the Latency part.
   */
  recall?: RecallTopic[];
  minutes: number;
  hasVideo: boolean;
  /** Template blocks left out on purpose, each with a reason. */
  skippedBlocks?: { heading: TemplateHeading; reason: string }[];
}

export interface RecallTopic {
  /** What the learner sees, e.g. "Latency". */
  label: string;
  /** Curriculum id of the lesson that teaches it. */
  lesson: string;
  /** Heading text in that lesson, e.g. "Latency". Leave out to open the lesson from the top. */
  section?: string;
}

export interface QuizOption {
  text: string;
  correct: boolean;
  /** Why this option is right or wrong. Required for every option. */
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}

export interface InterviewQuestion {
  id: string;
  level: Level;
  question: string;
  /** Short spoken answer in simple English. */
  spokenAnswer: string;
  /** Bangla explanation. */
  explanation: string;
  followUp: string;
}

/** meta.ts of a design problem page (src/content/problems/<id>/). */
export interface ProblemMeta {
  id: string;
  minutes: number;
  /** Self-check list for practice mode. */
  selfCheck: string[];
}

/** meta.ts of a build project guide (src/content/projects/<id>/). */
export interface ProjectMeta {
  id: string;
  minutes: number;
}
