import { FlowDiagram } from '@/components/diagram/FlowDiagram';
import { LazyLineChart } from '@/components/simulation/LazyLineChart';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { Calc } from './Calc';
import { Callout } from './Callout';
import { CodeBlock } from './CodeBlock';
import { CodeSample } from './CodeSample';
import { InterviewQuestions, LessonQuiz, LessonVideo } from './lesson-blocks';
import { LessonLink } from './LessonLink';
import { Anchor, H2, H3, Pre, Table } from './mdx-elements';
import { Recap } from './Recap';
import { Term } from './Term';
import { TradeoffTable } from './TradeoffTable';

/** Components available in every lesson, problem and project MDX file without importing them. */
export const mdxComponents = {
  pre: Pre,
  h2: H2,
  h3: H3,
  a: Anchor,
  table: Table,
  Callout,
  CodeBlock,
  CodeSample,
  TradeoffTable,
  Recap,
  Term,
  Calc,
  FlowDiagram,
  SimulationFrame,
  LazyLineChart,
  LessonQuiz,
  InterviewQuestions,
  LessonVideo,
  LessonLink,
};
