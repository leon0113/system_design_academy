import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useNavigationType, useParams } from 'react-router';
import { LessonContext } from '@/components/lesson/LessonContext';
import { LessonLink } from '@/components/lesson/LessonLink';
import { mdxComponents } from '@/components/lesson/mdx-components';
import { Icon } from '@/components/ui/Icon';
import { allLessons } from '@/content/curriculum';
import { findLesson, findModule, lessonLoaders, neighbours, type MdxModule } from '@/content/registry';
import type { InterviewQuestion, QuizQuestion, RecallTopic } from '@/lib/content-types';
import { readReturnState, takeReturnPoint } from '@/lib/return-point';
import { useAsync } from '@/lib/use-async';
import { useProgress } from '@/store/progress';
import { LEVEL_LABEL } from '@/lib/labels';
import { ErrorBlock, LoadingBlock, NotFoundBlock } from './common';

interface LoadedLesson {
  Content: MdxModule['default'];
  quiz: QuizQuestion[];
  interview: InterviewQuestion[];
}

async function loadLesson(id: string): Promise<LoadedLesson> {
  const [mdx, quiz, interview] = await Promise.all([
    lessonLoaders.mdx(id)?.(),
    lessonLoaders.quiz(id)?.(),
    lessonLoaders.interview(id)?.(),
  ]);
  if (!mdx) throw new Error(`Lesson ${id} has no index.mdx`);
  return { Content: mdx.default, quiz: quiz?.quiz ?? [], interview: interview?.interview ?? [] };
}

function useSectionLinks(articleRef: React.RefObject<HTMLElement | null>, ready: boolean) {
  const [links, setLinks] = useState<{ id: string; text: string }[]>([]);
  useEffect(() => {
    if (!ready || !articleRef.current) return;
    const headings = [...articleRef.current.querySelectorAll('h2[id]')];
    setLinks(headings.map((h) => ({ id: h.id, text: h.textContent ?? '' })));
  }, [ready, articleRef]);
  return links;
}

export function LessonPage() {
  const { lessonId = '' } = useParams();
  const lesson = findLesson(lessonId);
  const state = useAsync(lessonId, () => loadLesson(lessonId));
  const articleRef = useRef<HTMLElement>(null);
  const sections = useSectionLinks(articleRef, state.status === 'ready');
  const location = useLocation();
  const navigationType = useNavigationType();
  const visit = useProgress((s) => s.visit);

  useEffect(() => {
    if (lesson) visit(lesson.id);
  }, [lesson, visit]);

  // Content loads lazily, so the router's own scroll restoration runs before the page is tall
  // enough. Once the lesson is ready: coming back from a prerequisite restores the saved position;
  // otherwise a #section in the URL scrolls to that heading.
  useEffect(() => {
    if (state.status !== 'ready') return;
    const returning = navigationType === 'POP' || (location.state as { returning?: boolean } | null)?.returning === true;
    const point = returning ? takeReturnPoint(location.pathname) : null;
    if (point) {
      window.scrollTo({ top: point.scrollY });
      return;
    }
    if (!location.hash) return;
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  }, [state.status, location.hash, location.pathname, location.state, navigationType]);

  if (!lesson) return <NotFoundBlock what="Lesson" />;
  const module = findModule(lesson.moduleId);
  const { prev, next } = neighbours(lesson.id);

  return (
    <div className="flex gap-10">
      <div className="min-w-0 flex-1">
        <ReturnBar />
        <header className="mb-8 max-w-prose">
          <p className="text-sm font-semibold text-muted">
            <Link to={`/modules/${lesson.moduleId}`} className="hover:text-ink">
              {lesson.moduleId.toUpperCase()} · {module?.titleBn}
            </Link>
          </p>
          <h1 className="mt-1 text-3xl leading-tight font-bold sm:text-[2.1rem]">{lesson.title}</h1>
          <p className="mt-3 text-lg text-muted">{lesson.meta.summary}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span>{LEVEL_LABEL[lesson.level]}</span>
            <span>প্রায় {lesson.minutes} মিনিট</span>
            {lesson.video && <span>Video আছে</span>}
            <BookmarkButton id={lesson.id} />
          </p>
          {lesson.meta.recall && lesson.meta.recall.length > 0 ? (
            <RecallList topics={lesson.meta.recall} />
          ) : lesson.prerequisites.length > 0 && (
            <p className="mt-3 text-sm">
              <span className="text-muted">আগে জানা থাকলে ভালো: </span>
              {lesson.prerequisites.map((id, i) => (
                <span key={id}>
                  {i > 0 && ', '}
                  <LessonLink id={id} />
                </span>
              ))}
            </p>
          )}
        </header>

        {state.status === 'loading' && <LoadingBlock />}
        {state.status === 'error' && <ErrorBlock />}
        {state.status === 'ready' && (
          <LessonContext.Provider value={{ lessonId: lesson.id, title: lesson.title, quiz: state.value.quiz, interview: state.value.interview }}>
            <article ref={articleRef} className="prose-lesson">
              <state.value.Content components={mdxComponents} />
            </article>
          </LessonContext.Provider>
        )}

        <div className="mt-12 max-w-prose space-y-6">
          <CompleteToggle id={lesson.id} />
          <Notes key={lesson.id} id={lesson.id} />
          <nav className="grid gap-3 sm:grid-cols-2" aria-label="আগের আর পরের lesson">
            {prev ? (
              <Link to={`/lessons/${prev.id}`} className="rounded-xl border border-line bg-surface p-3 hover:border-accent">
                <span className="flex items-center gap-1 text-sm text-muted"><Icon name="arrowLeft" size={16} /> আগের lesson</span>
                <span className="font-semibold">{prev.title}</span>
              </Link>
            ) : <span />}
            {next && (
              <Link to={`/lessons/${next.id}`} className="rounded-xl border border-line bg-surface p-3 text-right hover:border-accent">
                <span className="flex items-center justify-end gap-1 text-sm text-muted">পরের lesson <Icon name="arrowRight" size={16} /></span>
                <span className="font-semibold">{next.title}</span>
              </Link>
            )}
          </nav>
        </div>
      </div>

      {sections.length > 0 && (
        <aside className="sticky top-20 hidden h-fit w-56 shrink-0 xl:block" aria-label="এই lesson-এর অংশগুলো">
          <p className="mb-2 text-sm font-semibold text-muted">এই lesson-এ</p>
          <ul className="space-y-1 border-l border-line text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="-ml-px block border-l-2 border-transparent py-0.5 pl-3 text-muted hover:border-accent hover:text-ink">
                  {s.text}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}

/** Shown after following a prerequisite link: one click back to the exact place. */
function ReturnBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = readReturnState(location.state);
  if (!returnTo) return null;
  const goBack = () => {
    // history.state.idx is React Router's position in this tab's history; 0 means nothing to go back to.
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(returnTo.path, { state: { returning: true } });
  };
  return (
    <div className="return-bar sticky top-14 z-20 -mx-1 mb-4 max-w-prose px-1 pt-2">
      <button
        type="button"
        onClick={goBack}
        className="flex w-full items-center gap-2 rounded-xl border border-accent bg-accent-soft px-3 py-2 text-left text-sm font-semibold text-accent shadow-sm hover:bg-surface"
      >
        <Icon name="arrowLeft" size={18} />
        <span className="min-w-0">
          ফিরে যাও: <span className="break-words">{returnTo.title}</span>
          <span className="block text-xs font-normal text-muted">যেখানে পড়ছিলে, ঠিক সেখানেই ফিরবে</span>
        </span>
      </button>
    </div>
  );
}

/** The ideas this lesson expects you to remember, each linking to the exact section that teaches it. */
function RecallList({ topics }: { topics: RecallTopic[] }) {
  const unwritten = topics.filter((topic) => !findLesson(topic.lesson));
  return (
    <div className="mt-4 rounded-xl border border-line bg-surface p-3 text-sm">
      <p className="font-semibold text-muted">আগে জানা থাকলে ভালো (মনে না থাকলে চাপো, পড়ে আবার এখানে ফিরতে পারবে):</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {topics.map((topic) => (
          <li
            key={`${topic.lesson}#${topic.section ?? ''}#${topic.label}`}
            className={
              findLesson(topic.lesson)
                ? 'rounded-md border border-accent bg-bg px-2 py-0.5 text-accent [&_a]:underline [&_a]:underline-offset-2'
                : 'rounded-md border border-dashed border-line px-2 py-0.5 text-muted'
            }
          >
            <LessonLink id={topic.lesson} section={topic.section} plain>
              {topic.label}
            </LessonLink>
          </li>
        ))}
      </ul>
      {unwritten.length > 0 && (
        <p className="mt-2 text-xs text-muted">
          Link ছাড়া topic-গুলোর lesson এখনো লেখা হয়নি:{' '}
          {[...new Set(unwritten.map((topic) => topic.lesson))]
            .map((id) => {
              const planned = allLessons.find((lesson) => lesson.id === id);
              return `${planned?.title ?? id} (${id.slice(0, 3).toUpperCase()})`;
            })
            .join(', ')}
          । লেখা হলেই এগুলো সরাসরি সেই অংশে নিয়ে যাবে।
        </p>
      )}
    </div>
  );
}

function BookmarkButton({ id }: { id: string }) {
  const bookmarked = useProgress((s) => s.bookmarks.includes(id));
  const toggle = useProgress((s) => s.toggleBookmark);
  return (
    <button type="button" onClick={() => toggle(id)} aria-pressed={bookmarked} className="flex items-center gap-1 rounded-md border border-line px-2 py-0.5 hover:bg-surface-2">
      <Icon name="bookmark" size={16} className={bookmarked ? 'fill-current text-accent' : ''} />
      {bookmarked ? 'Bookmark করা আছে' : 'Bookmark'}
    </button>
  );
}

function CompleteToggle({ id }: { id: string }) {
  const done = useProgress((s) => Boolean(s.completed[id]));
  const mark = useProgress((s) => s.markComplete);
  return (
    <button
      type="button"
      onClick={() => mark(id, !done)}
      aria-pressed={done}
      className="flex w-full items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 font-semibold"
      style={{ borderColor: done ? 'var(--ok)' : 'var(--accent)', background: done ? 'var(--ok-soft)' : 'var(--accent-soft)', color: done ? 'var(--ok)' : 'var(--accent)' }}
    >
      <Icon name={done ? 'check' : 'circle'} />
      {done ? 'এই lesson শেষ করেছ (আবার বাকি করতে চাপো)' : 'এই lesson শেষ করেছি'}
    </button>
  );
}

function Notes({ id }: { id: string }) {
  const saved = useProgress((s) => s.notes[id] ?? '');
  const setNote = useProgress((s) => s.setNote);
  const [draft, setDraft] = useState(saved);
  const [status, setStatus] = useState('');

  return (
    <section aria-labelledby="notes-heading" className="rounded-xl border border-line bg-surface p-4">
      <h2 id="notes-heading" className="flex items-center gap-2 font-semibold">
        <Icon name="note" size={18} /> আমার note
      </h2>
      <textarea
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          setStatus('');
        }}
        onBlur={() => {
          if (draft !== saved) {
            setNote(id, draft);
            setStatus('Save হয়েছে');
          }
        }}
        rows={4}
        className="mt-2 w-full rounded-md border border-line bg-bg p-2"
        placeholder="এই lesson থেকে নিজের ভাষায় যা মনে রাখতে চাও…"
        aria-label="এই lesson-এর note"
      />
      <p className="text-sm text-muted" aria-live="polite">{status || 'লেখা শেষ করে বাইরে চাপলেই save হবে।'}</p>
    </section>
  );
}
