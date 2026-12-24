import { Icon, type IconName } from './Icon';

interface StepControlsProps {
  index: number;
  count: number;
  playing: boolean;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
}

function ControlButton({ icon, label, onClick, disabled }: { icon: IconName; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface text-ink hover:bg-surface-2 disabled:opacity-40"
    >
      <Icon name={icon} size={18} />
    </button>
  );
}

/** Play, Pause, Previous, Next and Reset for any step-by-step flow. */
export function StepControls({ index, count, playing, onPlayPause, onPrev, onNext, onReset }: StepControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ControlButton icon="reset" label="Reset" onClick={onReset} disabled={index === 0 && !playing} />
      <ControlButton icon="prev" label="আগের ধাপ" onClick={onPrev} disabled={index === 0} />
      <button
        type="button"
        onClick={onPlayPause}
        className="flex h-10 items-center gap-2 rounded-md bg-accent px-4 font-semibold text-surface"
        aria-label={playing ? 'Pause' : 'Play'}
      >
        <Icon name={playing ? 'pause' : 'play'} size={18} />
        {playing ? 'Pause' : 'Play'}
      </button>
      <ControlButton icon="next" label="পরের ধাপ" onClick={onNext} disabled={index >= count - 1} />
      <span className="ml-1 text-sm tabular-nums text-muted" aria-live="off">
        ধাপ {index + 1} / {count}
      </span>
    </div>
  );
}
