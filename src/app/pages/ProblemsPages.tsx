import { Link, useParams } from 'react-router';
import { problemLoaders, projectLoaders, writtenProblems, writtenProjects } from '@/content/registry';
import { NotFoundBlock, PageTitle } from './common';
import { MdxDoc } from './MdxDocPage';

const DIFFICULTY = { easy: 'Easy', medium: 'Medium', hard: 'Hard', ai: 'AI' } as const;

export function ProblemsPage() {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Design Problems" subtitle="প্রতিটা problem interview-এর মতো করে সাজানো: requirement, হিসাব, API, data model, design, deep dive, আর 45 মিনিটের practice mode।" />
      <ul className="space-y-3">
        {writtenProblems.map((p) => (
          <li key={p.id}>
            <Link to={`/problems/${p.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 hover:border-accent">
              <span className="font-semibold">{p.number}. {p.title}</span>
              <span className="rounded border border-line px-2 text-sm text-muted">{DIFFICULTY[p.difficulty]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProblemPage() {
  const { problemId = '' } = useParams();
  const problem = writtenProblems.find((p) => p.id === problemId);
  if (!problem) return <NotFoundBlock what="Problem" />;
  return (
    <div>
      <PageTitle eyebrow={`Design Problem ${problem.number} · ${DIFFICULTY[problem.difficulty]}`} title={problem.title} />
      <MdxDoc id={problem.id} load={problemLoaders.mdx(problem.id)} />
    </div>
  );
}

export function ProjectsPage() {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Build Projects" subtitle="নিজে বানানোর guide: Express + TypeScript modular monolith, ধাপে ধাপে task, load test, আর interview-এ কীভাবে বলবে।" />
      <ul className="space-y-3">
        {writtenProjects.map((p) => (
          <li key={p.id}>
            <Link to={`/projects/${p.id}`} className="block rounded-xl border border-line bg-surface p-4 hover:border-accent">
              <span className="block font-semibold">{p.number}. {p.title}</span>
              <span className="text-sm text-muted">{p.focus}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProjectPage() {
  const { projectId = '' } = useParams();
  const project = writtenProjects.find((p) => p.id === projectId);
  if (!project) return <NotFoundBlock what="Project" />;
  return (
    <div>
      <PageTitle eyebrow={`Build Project ${project.number}`} title={project.title} subtitle={project.focus} />
      <MdxDoc id={project.id} load={projectLoaders.mdx(project.id)} />
    </div>
  );
}
