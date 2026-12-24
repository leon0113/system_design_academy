export interface GlossaryEntry {
  term: string;
  meaning: string;
  firstTaughtIn: string | null;
}

const LESSON_ID = /`?([a-z]\d{2}-l\d{2}-[a-z0-9-]+|p\d{2}-[a-z0-9-]+)`?/;

/** Parses the table in docs/GLOSSARY.md. Rows without a term are skipped. */
export function parseGlossary(markdown: string): GlossaryEntry[] {
  const entries: GlossaryEntry[] = [];
  for (const line of markdown.split('\n')) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
    const [term, meaning, first] = cells;
    if (!term || !meaning || term === 'Term' || /^-+$/.test(term)) continue;
    const match = first ? LESSON_ID.exec(first) : null;
    entries.push({ term, meaning, firstTaughtIn: match?.[1] ?? null });
  }
  return entries.sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
}
