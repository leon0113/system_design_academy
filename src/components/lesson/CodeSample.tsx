import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { useSettings, type CodeLanguage } from '@/store/settings';
import { CodeBlock } from './CodeBlock';

/** The same example written in Python with FastAPI, shown as a second tab. */
export interface PythonVariant {
  code: string;
  /** Defaults to python; use bash when the Python side is a command. */
  lang?: string;
  input?: string;
  output?: string;
  /** Bangla note about what differs in Python; shown only on the Python tab. */
  note?: ReactNode;
}

interface CodeSampleProps {
  title: string;
  code: string;
  lang?: string;
  /** What goes in, e.g. a request or function arguments. */
  input?: string;
  /** What comes out. */
  output?: string;
  /** Optional Python (FastAPI) version of the same example. */
  python?: PythonVariant;
  /** Bangla: why this code is used and where it fits. */
  children: ReactNode;
}

const TABS: { id: CodeLanguage; label: string }[] = [
  { id: 'node', label: 'Node.js' },
  { id: 'python', label: 'Python (FastAPI)' },
];

/**
 * "কোডে কেমন দেখায়" block: code with its input, output, and why and where it is used.
 * With a `python` variant it shows Node.js / Python tabs; the choice is remembered for every sample.
 */
export function CodeSample({ title, code, lang = 'ts', input, output, python, children }: CodeSampleProps) {
  const language = useSettings((s) => s.codeLanguage);
  const setLanguage = useSettings((s) => s.setCodeLanguage);
  const baseId = useId();
  const showPython = Boolean(python) && language === 'python';
  const shown = showPython && python ? { code: python.code, lang: python.lang ?? 'python', input: python.input, output: python.output } : { code, lang, input, output };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next = language === 'node' ? 'python' : 'node';
    setLanguage(next);
    document.getElementById(`${baseId}-${next}`)?.focus();
  };

  return (
    <section className="wide space-y-3" aria-label={title}>
      <h3 className="!mt-0 text-lg font-semibold">{title}</h3>
      {python && (
        <div role="tablist" aria-label="কোন language-এ দেখবে" className="not-prose flex gap-1 border-b border-line">
          {TABS.map((tab) => {
            const selected = (tab.id === 'python') === showPython;
            return (
              <button
                key={tab.id}
                id={`${baseId}-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setLanguage(tab.id)}
                onKeyDown={onKeyDown}
                className={`-mb-px rounded-t-md border-b-2 px-3 py-1.5 text-sm font-semibold ${selected ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-ink'}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}
      <div id={`${baseId}-panel`} role={python ? 'tabpanel' : undefined} aria-labelledby={python ? `${baseId}-${showPython ? 'python' : 'node'}` : undefined} className="space-y-3">
        <CodeBlock code={shown.code} lang={shown.lang} />
        {(shown.input || shown.output) && (
          <div className="grid gap-3 sm:grid-cols-2">
            {shown.input && <CodeBlock code={shown.input} lang="text" title="Input" />}
            {shown.output && <CodeBlock code={shown.output} lang="text" title="Output" />}
          </div>
        )}
      </div>
      <div className="rounded-lg border border-line bg-surface px-4 py-3 [&>*+*]:mt-2">
        <p className="text-sm font-semibold text-muted">কেন আর কোথায় লাগে</p>
        {children}
        {showPython && python?.note && (
          <div className="border-t border-line pt-2 [&>*+*]:mt-2">
            <p className="text-sm font-semibold text-muted">Python-এ যা আলাদা</p>
            {python.note}
          </div>
        )}
      </div>
    </section>
  );
}
