import { useSettings, type ThemePreference } from '@/store/settings';
import { Icon, type IconName } from './Icon';

const ORDER: ThemePreference[] = ['light', 'dark', 'system'];
const META: Record<ThemePreference, { icon: IconName; label: string }> = {
  light: { icon: 'sun', label: 'Light mode' },
  dark: { icon: 'moon', label: 'Dark mode' },
  system: { icon: 'monitorHalf', label: 'System-এর মতো' },
};

/** Cycles light → dark → system. The label says the current mode. */
export function ThemeToggle() {
  const theme = useSettings((s) => s.theme);
  const setTheme = useSettings((s) => s.setTheme);
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length] ?? 'light';
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-surface-2"
      aria-label={`Theme: ${META[theme].label}। বদলাতে চাপো।`}
      title={`Theme: ${META[theme].label}`}
    >
      <Icon name={META[theme].icon} />
    </button>
  );
}
