import MiniSearch from 'minisearch';

export type SearchKind = 'lesson' | 'section' | 'problem' | 'project' | 'glossary';

export interface SearchDocument {
  id: string;
  kind: SearchKind;
  title: string;
  /** Extra text: lesson body, glossary meaning, module name. */
  text: string;
  url: string;
  /** Where it belongs, e.g. the lesson title for a section. */
  context: string;
}

export interface SearchHit {
  id: string;
  kind: SearchKind;
  title: string;
  url: string;
  context: string;
  score: number;
}

/** Lowercases Latin text and normalizes Bangla so composed and decomposed forms match. */
export function normalizeTerm(term: string): string {
  return term.normalize('NFC').toLowerCase();
}

/** Splits on whitespace and punctuation, including the Bangla danda. */
export function tokenize(text: string): string[] {
  return text.split(/[\s\p{P}\p{S}।]+/u).filter(Boolean);
}

export function createSearchIndex(documents: SearchDocument[]): MiniSearch<SearchDocument> {
  const index = new MiniSearch<SearchDocument>({
    fields: ['title', 'text'],
    storeFields: ['kind', 'title', 'url', 'context'],
    tokenize,
    processTerm: (term) => normalizeTerm(term),
    searchOptions: {
      boost: { title: 3 },
      prefix: true,
      fuzzy: (term) => (term.length > 4 ? 0.2 : false),
      combineWith: 'AND',
    },
  });
  index.addAll(documents);
  return index;
}

export function search(index: MiniSearch<SearchDocument>, query: string, limit = 20): SearchHit[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  return index.search(trimmed).slice(0, limit).map((result) => ({
    id: String(result.id),
    kind: result.kind as SearchKind,
    title: result.title as string,
    url: result.url as string,
    context: result.context as string,
    score: result.score,
  }));
}
