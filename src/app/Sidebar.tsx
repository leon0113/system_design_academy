import { NavLink, useParams } from 'react-router';
import { Icon, type IconName } from '@/components/ui/Icon';
import { writtenModules, writtenProblems, writtenProjects } from '@/content/registry';
import { useProgress } from '@/store/progress';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2.5 rounded-md px-2.5 py-1.5 ${isActive ? 'bg-accent-soft font-semibold text-accent' : 'hover:bg-surface-2'}`;

function NavItem({ to, icon, children, onNavigate }: { to: string; icon: IconName; children: string; onNavigate?: () => void }) {
  return (
    <NavLink to={to} end className={linkClass} onClick={onNavigate}>
      <Icon name={icon} size={18} />
      {children}
    </NavLink>
  );
}

/** Main navigation: pages, then modules with their written lessons and completion marks. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const completed = useProgress((s) => s.completed);
  const { lessonId } = useParams();

  return (
    <nav aria-label="মূল navigation" className="space-y-6 text-[0.95rem]">
      <div className="space-y-0.5">
        <NavItem to="/" icon="hexagon" onNavigate={onNavigate}>Home</NavItem>
        {writtenProblems.length > 0 && <NavItem to="/problems" icon="loadBalancer" onNavigate={onNavigate}>Design Problems</NavItem>}
        {writtenProjects.length > 0 && <NavItem to="/projects" icon="gear" onNavigate={onNavigate}>Build Projects</NavItem>}
        <NavItem to="/interview" icon="user" onNavigate={onNavigate}>Interview Practice</NavItem>
        <NavItem to="/glossary" icon="note" onNavigate={onNavigate}>Glossary</NavItem>
        <NavItem to="/progress" icon="check" onNavigate={onNavigate}>Progress</NavItem>
      </div>

      {writtenModules.map((module) => {
        const done = module.lessons.filter((l) => completed[l.id]).length;
        return (
          <section key={module.id} aria-labelledby={`nav-${module.id}`}>
            <NavLink
              to={`/modules/${module.id}`}
              id={`nav-${module.id}`}
              onClick={onNavigate}
              className={({ isActive }) => `block rounded-md px-2.5 py-1 text-sm font-semibold uppercase tracking-wide ${isActive ? 'text-accent' : 'text-muted hover:text-ink'}`}
            >
              {module.id.toUpperCase()} · {module.titleBn}
              <span className="ml-1 font-normal normal-case tracking-normal">
                ({done}/{module.lessons.length})
              </span>
            </NavLink>
            <ul className="mt-1 space-y-0.5">
              {module.lessons.map((lesson) => {
                const isDone = Boolean(completed[lesson.id]);
                return (
                  <li key={lesson.id}>
                    <NavLink
                      to={`/lessons/${lesson.id}`}
                      onClick={onNavigate}
                      aria-current={lesson.id === lessonId ? 'page' : undefined}
                      className={({ isActive }) =>
                        `flex items-start gap-2 rounded-md px-2.5 py-1.5 leading-snug ${isActive ? 'bg-accent-soft font-semibold text-accent' : 'hover:bg-surface-2'}`
                      }
                    >
                      <Icon
                        name={isDone ? 'check' : 'circle'}
                        size={16}
                        className={`mt-1 shrink-0 ${isDone ? 'text-ok' : 'text-muted'}`}
                        label={isDone ? 'শেষ' : 'বাকি'}
                      />
                      <span>{lesson.title}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </nav>
  );
}
