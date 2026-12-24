import { useId, type ReactNode } from 'react';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  format?: (value: number) => string;
}

/** Range input with a visible value. Works with mouse, touch and arrow keys. */
export function Slider({ label, value, min, max, step = 1, unit, onChange, format }: SliderProps) {
  const id = useId();
  const shown = format ? format(value) : value.toLocaleString('en-US');
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">{label}</label>
        <output htmlFor={id} className="font-mono text-sm tabular-nums">
          {shown}
          {unit ? ` ${unit}` : ''}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1 h-8 w-full cursor-pointer accent-[var(--accent)]"
      />
    </div>
  );
}

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  description?: string;
}

export function Toggle({ label, checked, onChange, description }: ToggleProps) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative mt-1 h-6 w-11 shrink-0 rounded-full border border-line transition-colors"
        style={{ background: checked ? 'var(--accent)' : 'var(--surface-2)' }}
      >
        <span
          className="absolute top-0.5 h-[18px] w-[18px] rounded-full bg-surface shadow transition-[left]"
          style={{ left: checked ? '22px' : '2px' }}
        />
      </button>
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-semibold">
          {label}: {checked ? 'চালু' : 'বন্ধ'}
        </span>
        {description && <span className="block text-sm text-muted">{description}</span>}
      </label>
    </div>
  );
}

interface ChoiceProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** Segmented single choice (radio group). */
export function Choice<T extends string>({ label, value, options, onChange }: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {options.map((option) => (
          <label
            key={option.value}
            className="cursor-pointer rounded-md border-2 px-2.5 py-1 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2"
            style={{ borderColor: value === option.value ? 'var(--accent)' : 'var(--border)', background: value === option.value ? 'var(--accent-soft)' : undefined }}
          >
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} className="sr-only" />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SimButton({ children, onClick, variant = 'secondary' }: { children: ReactNode; onClick: () => void; variant?: 'primary' | 'secondary' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        variant === 'primary'
          ? 'rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-surface'
          : 'rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-semibold hover:bg-surface-2'
      }
    >
      {children}
    </button>
  );
}

type Tone = 'neutral' | 'ok' | 'warn' | 'error';
const TONES: Record<Tone, { color: string; soft: string; word: string }> = {
  neutral: { color: 'var(--text)', soft: 'var(--surface-2)', word: '' },
  ok: { color: 'var(--ok)', soft: 'var(--ok-soft)', word: 'ঠিক আছে' },
  warn: { color: 'var(--warn)', soft: 'var(--warn-soft)', word: 'চাপে আছে' },
  error: { color: 'var(--error)', soft: 'var(--error-soft)', word: 'সমস্যা' },
};

/** A labelled number. Tone adds color and a word, never color alone. */
export function Readout({ label, value, unit, tone = 'neutral' }: { label: string; value: string; unit?: string; tone?: Tone }) {
  const style = TONES[tone];
  return (
    <div className="rounded-lg px-3 py-2" style={{ background: style.soft }}>
      <p className="text-xs text-muted">{label}</p>
      <p className="flex flex-wrap items-baseline gap-x-1 font-mono text-lg font-semibold tabular-nums" style={{ color: style.color }}>
        <span>{value}</span>
        {unit && <span className="text-sm font-normal">{unit}</span>}
      </p>
      {style.word && <p className="text-xs font-semibold" style={{ color: style.color }}>{style.word}</p>}
    </div>
  );
}
