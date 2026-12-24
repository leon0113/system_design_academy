import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import type MiniSearch from 'minisearch';
import { Icon } from '@/components/ui/Icon';
import type { SearchDocument, SearchHit, SearchKind } from '@/lib/search';

const KIND_LABEL: Record<SearchKind, string> = {
  lesson: 'Lesson',
  section: 'Section',
  problem: 'Problem',
  project: 'Project',
  glossary: 'Glossary',
};

type Engine = { index: MiniSearch<SearchDocument>; run: (index: MiniSearch<SearchDocument>, query: string) => SearchHit[] };

let enginePromise: Promise<Engine> | null = null;
function loadEngine(): Promise<Engine> {
  enginePromise ??= Promise.all([import('@/lib/search'), import('@/content/search-documents')]).then(async ([searchLib, docsLib]) => {
    const docs = await docsLib.buildSearchDocuments();
    return { index: searchLib.createSearchIndex(docs), run: (index, query) => searchLib.search(index, query) };
  });
  return enginePromise;
}

/** Search across lessons, sections, problems, projects and glossary, in Bangla and English. */
export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const listId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
      void loadEngine().then(setEngine);
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const hits = useMemo(() => (engine ? engine.run(engine.index, query) : []), [engine, query]);

  const go = (hit: SearchHit | undefined) => {
    if (!hit) return;
    onClose();
    setQuery('');
    void navigate(hit.url);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="mx-auto mt-[8vh] w-[min(40rem,94vw)] rounded-xl border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-black/40"
      aria-label="Search"
    >
      <div className="flex items-center gap-2 border-b border-line px-3">
        <Icon name="search" className="text-muted" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActive((i) => Math.min(i + 1, hits.length - 1));
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActive((i) => Math.max(i - 1, 0));
            } else if (event.key === 'Enter') {
              event.preventDefault();
              go(hits[active]);
            }
          }}
          placeholder="Bangla বা English-এ লেখো, যেমন: cache, স্কেলিং, load balancer"
          className="h-12 flex-1 bg-transparent outline-none"
          role="combobox"
          aria-expanded={hits.length > 0}
          aria-controls={listId}
          aria-activedescendant={hits[active] ? `${listId}-${active}` : undefined}
          aria-label="খোঁজো"
        />
        <button type="button" onClick={onClose} className="rounded px-2 py-1 text-sm text-muted hover:bg-surface-2">
          Esc
        </button>
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-2">
        {!engine && <p className="px-2 py-3 text-muted">Search তৈরি হচ্ছে…</p>}
        {engine && query.trim() && hits.length === 0 && <p className="px-2 py-3 text-muted">"{query}" দিয়ে কিছু পাওয়া গেল না। অন্য শব্দে চেষ্টা করো।</p>}
        {engine && !query.trim() && <p className="px-2 py-3 text-muted">Lesson, section, design problem আর glossary term খোঁজা যায়।</p>}
        <ul id={listId} role="listbox" aria-label="ফলাফল">
          {hits.map((hit, i) => (
            <li key={hit.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onClick={() => go(hit)}
                onMouseMove={() => setActive(i)}
                className={`flex w-full items-start gap-3 rounded-md px-3 py-2 text-left ${i === active ? 'bg-accent-soft' : ''}`}
              >
                <span className="mt-1 shrink-0 rounded border border-line px-1.5 text-xs text-muted">{KIND_LABEL[hit.kind]}</span>
                <span className="min-w-0">
                  <span className="block font-semibold">{hit.title}</span>
                  {hit.context && <span className="block truncate text-sm text-muted">{hit.context}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
