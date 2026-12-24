import { describe, expect, it } from 'vitest';
import { readReturnState, saveReturnPoint, takeReturnPoint } from './return-point.ts';

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

describe('return point', () => {
  it('is taken once, and only by the page it belongs to', () => {
    const storage = memory();
    saveReturnPoint({ path: '/lessons/a', title: 'A', scrollY: 1234 }, storage);
    expect(takeReturnPoint('/lessons/b', storage)).toBeNull();
    expect(takeReturnPoint('/lessons/a', storage)).toEqual({ path: '/lessons/a', title: 'A', scrollY: 1234 });
    expect(takeReturnPoint('/lessons/a', storage)).toBeNull();
  });

  it('ignores broken data', () => {
    const storage = memory();
    storage.setItem('sda-return-point', '{not json');
    expect(takeReturnPoint('/lessons/a', storage)).toBeNull();
  });

  it('reads router state safely', () => {
    expect(readReturnState({ returnTo: { path: '/lessons/a', title: 'A' } })).toEqual({ path: '/lessons/a', title: 'A' });
    expect(readReturnState(null)).toBeNull();
    expect(readReturnState({ returnTo: { path: 1 } })).toBeNull();
  });
});
