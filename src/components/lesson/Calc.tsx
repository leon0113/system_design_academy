/** "হিসাব করে দেখি": one calculation step per row, so every step is visible. */
export interface CalcStep {
  label: string;
  expression?: string;
  result: string;
}

export function Calc({ steps, title }: { steps: CalcStep[]; title?: string }) {
  return (
    <div className="wide overflow-x-auto rounded-lg border border-line bg-surface">
      {title && <p className="border-b border-line px-4 py-2 font-semibold">{title}</p>}
      <ol className="!m-0 !list-none divide-y divide-line !pl-0">
        {steps.map((step, i) => (
          <li key={`${i}-${step.label}`} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[1.6rem_1fr_auto] sm:items-baseline sm:gap-3">
            <span className="text-sm text-muted">{i + 1}.</span>
            <span>
              {step.label}
              {step.expression && <code className="ml-2 font-mono text-sm">{step.expression}</code>}
            </span>
            <span className="font-mono font-semibold tabular-nums sm:text-right">{step.result}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
