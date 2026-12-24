import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';

type CalloutKind = 'info' | 'tip' | 'warning' | 'mistake' | 'interview';

const STYLES: Record<CalloutKind, { icon: IconName; label: string; color: string; soft: string }> = {
  info: { icon: 'info', label: 'জেনে রাখো', color: 'var(--info)', soft: 'var(--info-soft)' },
  tip: { icon: 'lightbulb', label: 'Tip', color: 'var(--ok)', soft: 'var(--ok-soft)' },
  warning: { icon: 'warning', label: 'সাবধান', color: 'var(--warn)', soft: 'var(--warn-soft)' },
  mistake: { icon: 'error', label: 'সাধারণ ভুল', color: 'var(--error)', soft: 'var(--error-soft)' },
  interview: { icon: 'user', label: 'Interview-এ', color: 'var(--accent)', soft: 'var(--accent-soft)' },
};

interface CalloutProps {
  kind?: CalloutKind;
  title?: string;
  children: ReactNode;
}

export function Callout({ kind = 'info', title, children }: CalloutProps) {
  const style = STYLES[kind];
  return (
    <aside
      className="rounded-lg border-l-4 px-4 py-3"
      style={{ borderColor: style.color, background: style.soft }}
      aria-label={title ?? style.label}
    >
      <p className="flex items-center gap-2 font-semibold" style={{ color: style.color }}>
        <Icon name={style.icon} size={18} />
        {title ?? style.label}
      </p>
      <div className="mt-1 [&>*+*]:mt-2">{children}</div>
    </aside>
  );
}
