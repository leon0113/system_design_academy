import { useCallback, useEffect, useState, type RefObject } from 'react';

/** Fullscreen for one element, with a CSS fallback where the Fullscreen API is missing (iOS Safari). */
export function useFullscreen(ref: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const onChange = () => setActive(document.fullscreenElement === ref.current && ref.current !== null);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [ref]);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) setActive(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  const toggle = useCallback(async () => {
    const element = ref.current;
    if (!element) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    if (active) {
      setActive(false);
      return;
    }
    if (element.requestFullscreen) {
      try {
        await element.requestFullscreen();
        return;
      } catch {
        // Fall through to the CSS fallback.
      }
    }
    setActive(true);
  }, [ref, active]);

  return { active, toggle };
}
