import { Icon } from '@/components/ui/Icon';

/** "মনে রাখো": 3-6 recap points. */
export function Recap({ points }: { points: string[] }) {
  return (
    <ul className="!list-none space-y-2 !pl-0">
      {points.map((point) => (
        <li key={point} className="flex gap-3 rounded-lg border border-line bg-surface px-4 py-2.5">
          <Icon name="check" size={20} className="mt-1 shrink-0 text-ok" />
          <span>{point}</span>
        </li>
      ))}
    </ul>
  );
}
