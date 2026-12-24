import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { allLessons } from '@/content/curriculum';
import { findLesson } from '@/content/registry';
import { headingId } from '@/lib/heading-id';
import { saveReturnPoint, type ReturnState } from '@/lib/return-point';

/**
 * Reference to another lesson by curriculum id, optionally to one section (an H2/H3 heading text).
 * A written lesson becomes a link; a lesson that is not written yet shows its title and module as
 * plain text, so there is never a broken link.
 * `plain` drops the "(M01)" suffix on an unwritten lesson, for lists that explain it once.
 *
 * Following a link from inside a lesson remembers where the learner was, so the target lesson can
 * offer "ফিরে যাও" and the browser's back button returns to the same scroll position.
 */
export function LessonLink({ id, section, plain = false, children }: { id: string; section?: string; plain?: boolean; children?: ReactNode }) {
  const location = useLocation();
  const planned = allLessons.find((lesson) => lesson.id === id);
  if (!planned) throw new Error(`LessonLink: unknown lesson id "${id}"`);
  const label = children ?? planned.title;
  const moduleId = id.slice(0, 3).toUpperCase();

  if (findLesson(id)) {
    const from = findLesson(location.pathname.match(/^\/lessons\/([^/]+)/)?.[1] ?? '');
    const to = `/lessons/${id}${section ? `#${headingId(section)}` : ''}`;
    const state: ReturnState | undefined = from && from.id !== id ? { returnTo: { path: location.pathname, title: from.title } } : undefined;
    return (
      <Link
        to={to}
        state={state}
        className="font-semibold"
        onClick={() => {
          if (state?.returnTo) saveReturnPoint({ ...state.returnTo, scrollY: window.scrollY });
        }}
      >
        {label}
      </Link>
    );
  }

  const where = section ? `${planned.title} → ${section}` : planned.title;
  return (
    <span className="font-semibold" title={`${moduleId}-এর lesson: ${where}। এখনো লেখা হয়নি।`}>
      {label}
      {!plain && <span className="font-normal text-muted"> ({moduleId})</span>}
    </span>
  );
}
