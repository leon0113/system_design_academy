/**
 * Where the learner was before jumping to a prerequisite, so "ফিরে যাও" (or the browser's back
 * button) lands on the same spot even though lesson content loads lazily.
 */
export interface ReturnPoint {
  path: string;
  title: string;
  scrollY: number;
}

const KEY = 'sda-return-point';

export function saveReturnPoint(point: ReturnPoint, storage: Pick<Storage, 'setItem'> = sessionStorage): void {
  try {
    storage.setItem(KEY, JSON.stringify(point));
  } catch {
    // Storage can be full or blocked; returning still works, only without the exact scroll position.
  }
}

/** Returns and clears the saved point if it belongs to `path`; otherwise leaves it alone. */
export function takeReturnPoint(path: string, storage: Pick<Storage, 'getItem' | 'removeItem'> = sessionStorage): ReturnPoint | null {
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return null;
    const point = JSON.parse(raw) as Partial<ReturnPoint>;
    if (point.path !== path || typeof point.scrollY !== 'number') return null;
    storage.removeItem(KEY);
    return { path: point.path, title: String(point.title ?? ''), scrollY: point.scrollY };
  } catch {
    return null;
  }
}

/** Router state carried to the prerequisite page, used to show the "ফিরে যাও" bar. */
export interface ReturnState {
  returnTo?: { path: string; title: string };
}

export function readReturnState(state: unknown): ReturnState['returnTo'] | null {
  if (!state || typeof state !== 'object' || !('returnTo' in state)) return null;
  const returnTo = (state as ReturnState).returnTo;
  return returnTo && typeof returnTo.path === 'string' && typeof returnTo.title === 'string' ? returnTo : null;
}
