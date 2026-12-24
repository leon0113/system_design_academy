import { describe, expect, it } from 'vitest';
import { createSearchIndex, search, type SearchDocument } from './search.ts';

const docs: SearchDocument[] = [
  { id: 'a', kind: 'lesson', title: 'Vertical vs Horizontal Scaling', text: 'server যোগ করা, বড় machine', url: '/lessons/a', context: 'Fundamentals' },
  { id: 'b', kind: 'glossary', title: 'Cache', text: 'দ্রুত পড়ার জন্য data-র কপি', url: '/glossary#cache', context: 'Glossary' },
  { id: 'c', kind: 'section', title: 'হিসাব করে দেখি', text: 'প্রতি সেকেন্ডে 500টা request', url: '/lessons/a#calc', context: 'Vertical vs Horizontal Scaling' },
];

describe('search', () => {
  const index = createSearchIndex(docs);
  it('finds English words case-insensitively and by prefix', () => {
    expect(search(index, 'horiz')[0]?.id).toBe('a');
    expect(search(index, 'CACHE')[0]?.id).toBe('b');
  });
  it('finds Bangla words', () => {
    expect(search(index, 'সেকেন্ডে')[0]?.id).toBe('c');
    expect(search(index, 'দ্রুত')[0]?.id).toBe('b');
  });
  it('finds mixed Bangla-English queries', () => {
    expect(search(index, 'server যোগ')[0]?.id).toBe('a');
  });
  it('tolerates a small typo in longer words', () => {
    expect(search(index, 'scalng')[0]?.id).toBe('a');
  });
  it('returns nothing for empty queries', () => {
    expect(search(index, '   ')).toEqual([]);
  });
});
