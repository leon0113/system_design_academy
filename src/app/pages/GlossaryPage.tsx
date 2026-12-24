import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { glossary } from '@/content/glossary';
import { findLesson } from '@/content/registry';
import { headingId } from '@/lib/heading-id';
import { PageTitle } from './common';

export function GlossaryPage() {
  const [filter, setFilter] = useState('');
  const entries = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return q ? glossary.filter((e) => e.term.toLowerCase().includes(q) || e.meaning.includes(filter.trim())) : glossary;
  }, [filter]);

  return (
    <div className="max-w-3xl">
      <PageTitle title="Glossary" subtitle="প্রতিটা technical term-এর এক লাইনের মানে। পুরো course-এ এই একই কথাগুলো ব্যবহার হয়।" />
      <input
        type="search"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Term খোঁজো…"
        aria-label="Glossary-তে খোঁজো"
        className="mb-6 h-11 w-full rounded-md border border-line bg-surface px-3"
      />
      <dl className="divide-y divide-line rounded-xl border border-line bg-surface">
        {entries.map((entry) => {
          const lesson = entry.firstTaughtIn ? findLesson(entry.firstTaughtIn) : undefined;
          return (
            <div key={entry.term} id={headingId(entry.term)} className="scroll-mt-20 px-4 py-3">
              <dt className="font-semibold">{entry.term}</dt>
              <dd>{entry.meaning}</dd>
              {lesson && (
                <dd className="text-sm">
                  <Link to={`/lessons/${lesson.id}`} className="text-accent underline">প্রথম শেখানো হয়েছে: {lesson.title}</Link>
                </dd>
              )}
            </div>
          );
        })}
        {entries.length === 0 && <p className="px-4 py-3 text-muted">কিছু পাওয়া গেল না।</p>}
      </dl>
    </div>
  );
}
