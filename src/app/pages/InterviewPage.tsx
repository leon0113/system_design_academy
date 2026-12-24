import { useMemo, useState } from 'react';
import { InterviewCard } from '@/components/quiz/InterviewList';
import { Choice } from '@/components/simulation/controls';
import { Icon } from '@/components/ui/Icon';
import { loadAllInterviewQuestions, writtenModules } from '@/content/registry';
import type { Level } from '@/lib/content-types';
import { shuffle } from '@/lib/shuffle';
import { useAsync } from '@/lib/use-async';
import { ErrorBlock, LoadingBlock, PageTitle } from './common';

type LevelFilter = Level | 'all';

export function InterviewPage() {
  const state = useAsync('all-interview', loadAllInterviewQuestions);
  const [moduleId, setModuleId] = useState('all');
  const [level, setLevel] = useState<LevelFilter>('all');
  const [seed, setSeed] = useState(0);

  const questions = useMemo(() => {
    if (state.status !== 'ready') return [];
    const filtered = state.value.filter(
      (item) => (moduleId === 'all' || item.lesson.moduleId === moduleId) && (level === 'all' || item.question.level === level),
    );
    return shuffle(filtered).slice(0, 5);
    // `seed` forces a new random set.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, moduleId, level, seed]);

  return (
    <div className="max-w-3xl">
      <PageTitle
        title="Interview Practice"
        subtitle="Random ৫টা প্রশ্ন। আগে নিজে জোরে উত্তর বলো, তারপর খুলে মিলিয়ে নাও।"
      />
      {state.status === 'loading' && <LoadingBlock />}
      {state.status === 'error' && <ErrorBlock />}
      {state.status === 'ready' && state.value.length === 0 && (
        <p className="text-muted">Lesson পড়া শুরু করলে তার interview প্রশ্নগুলো এখানে practice করতে পারবে।</p>
      )}
      {state.status === 'ready' && state.value.length > 0 && (
        <>
          <div className="mb-6 space-y-4 rounded-xl border border-line bg-surface p-4">
            <Choice
              label="Module"
              value={moduleId}
              options={[{ value: 'all', label: 'সব' }, ...writtenModules.map((m) => ({ value: m.id, label: `${m.id.toUpperCase()} ${m.titleBn}` }))]}
              onChange={setModuleId}
            />
            <Choice<LevelFilter>
              label="Level"
              value={level}
              options={[
                { value: 'all', label: 'সব' },
                { value: 'beginner', label: 'Easy' },
                { value: 'intermediate', label: 'Medium' },
                { value: 'advanced', label: 'Hard' },
              ]}
              onChange={setLevel}
            />
            <button type="button" onClick={() => setSeed((s) => s + 1)} className="flex items-center gap-2 rounded-md bg-accent px-3 py-1.5 font-semibold text-surface">
              <Icon name="shuffle" size={18} /> নতুন প্রশ্ন
            </button>
          </div>
          {questions.length === 0 ? (
            <p className="text-muted">এই filter-এ কোনো প্রশ্ন নেই। Filter বদলে দেখো।</p>
          ) : (
            <div className="space-y-3">
              {questions.map((item, i) => (
                <InterviewCard key={`${item.lesson.id}:${item.question.id}`} number={i + 1} question={item.question} context={item.lesson.title} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
