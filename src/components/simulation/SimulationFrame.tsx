import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';

interface SimulationFrameProps {
  title: string;
  /** Short Bangla instruction: what to change and what to watch. */
  instruction: string;
  controls: ReactNode;
  children: ReactNode;
  /** What the model leaves out. Always shown, so simulated numbers are never mistaken for benchmarks. */
  simplifications: string[];
}

export function SimulationFrame({ title, instruction, controls, children, simplifications }: SimulationFrameProps) {
  return (
    <section className="wide not-prose overflow-hidden rounded-xl border border-line bg-surface" aria-label={title}>
      <header className="border-b border-line px-4 py-2">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted">{instruction}</p>
      </header>
      <div className="grid gap-0 md:grid-cols-[minmax(15rem,18rem)_1fr]">
        <div className="space-y-4 border-b border-line p-4 md:border-r md:border-b-0">{controls}</div>
        <div className="min-w-0 p-4">{children}</div>
      </div>
      <details className="border-t border-line px-4 py-2 text-sm text-muted">
        <summary className="cursor-pointer">
          <Icon name="info" size={16} className="mr-1 inline align-[-3px]" />
          এই simulation-এ বাস্তবের কী কী বাদ দেওয়া হয়েছে
        </summary>
        <ul className="mt-1 list-disc pl-5">
          {simplifications.map((item) => (
            <li key={item}>{item}</li>
          ))}
          <li>সংখ্যাগুলো একটা model থেকে আসা, আসল benchmark না।</li>
        </ul>
      </details>
    </section>
  );
}
