import { lazy, Suspense, useEffect, useReducer, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { StepControls } from '@/components/ui/StepControls';
import { useFullscreen } from '@/lib/use-fullscreen';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { COMPONENT_TYPES } from './component-types';
import { initialStepper, stepperReducer } from './stepper';
import type { DiagramEdge, DiagramGroup, DiagramNode, DiagramStep } from './types';

const DiagramCanvas = lazy(() => import('./DiagramCanvas'));

interface FlowDiagramProps {
  title: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  /** Dashed boundaries such as "one machine", drawn behind the components. */
  groups?: DiagramGroup[];
  /** Steps of a request flow. With one step the diagram is static but still clickable. */
  steps?: DiagramStep[];
  height?: number;
  /** Milliseconds per step while playing. */
  stepMs?: number;
}

/**
 * Interactive architecture diagram: click a component to learn what it does, why it is there and
 * what happens if it fails; play the request flow step by step with Bangla text for each step.
 */
export function FlowDiagram({ title, nodes, edges, groups, steps, height = 360, stepMs = 2800 }: FlowDiagramProps) {
  const allSteps = steps && steps.length > 0 ? steps : [{ text: 'কোনো component-এ চাপ দিয়ে দেখো সেটা কী করে।' }];
  const [stepper, dispatch] = useReducer(stepperReducer, allSteps.length, initialStepper);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const { active: fullscreen, toggle: toggleFullscreen } = useFullscreen(frameRef);
  const reducedMotion = useReducedMotion();
  const step = allSteps[stepper.index];
  const selected = nodes.find((node) => node.id === selectedId) ?? null;
  const hasFlow = allSteps.length > 1;

  useEffect(() => {
    if (!stepper.playing) return;
    const id = window.setTimeout(() => dispatch({ type: 'tick' }), stepMs);
    return () => window.clearTimeout(id);
  }, [stepper.playing, stepper.index, stepMs]);

  const visibleNodes = nodes.filter((node) => !step?.hiddenNodes?.includes(node.id));

  return (
    <figure
      ref={frameRef}
      className={`wide not-prose overflow-hidden rounded-xl border border-line bg-surface ${fullscreen ? 'fixed inset-0 z-50 flex flex-col rounded-none' : ''}`}
      aria-label={title}
    >
      <figcaption className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
        <span className="font-semibold">{title}</span>
        <button
          type="button"
          onClick={() => void toggleFullscreen()}
          className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-surface-2"
          aria-label={fullscreen ? 'Full screen বন্ধ করো' : 'Full screen'}
          title={fullscreen ? 'Full screen বন্ধ করো' : 'Full screen'}
        >
          <Icon name={fullscreen ? 'collapse' : 'expand'} size={18} />
        </button>
      </figcaption>

      <div className={fullscreen ? 'min-h-0 flex-1' : ''} style={fullscreen ? undefined : { height }}>
        <Suspense fallback={<div className="flex h-full items-center justify-center text-muted">Diagram load হচ্ছে…</div>}>
          <DiagramCanvas
            nodes={nodes}
            edges={edges}
            groups={groups}
            step={step}
            selectedId={selectedId}
            onSelect={setSelectedId}
            reducedMotion={reducedMotion}
            fitKey={fullscreen ? 'full' : 'inline'}
          />
        </Suspense>
      </div>

      <div className="space-y-3 border-t border-line px-4 py-3">
        <p className="min-h-[3.6em] rounded-md bg-surface-2 px-3 py-2" aria-live="polite">
          {hasFlow && <span className="mr-2 font-semibold text-accent">ধাপ {stepper.index + 1}:</span>}
          {step?.text}
        </p>
        {hasFlow && (
          <StepControls
            index={stepper.index}
            count={stepper.count}
            playing={stepper.playing}
            onPlayPause={() => dispatch({ type: 'toggle' })}
            onPrev={() => dispatch({ type: 'prev' })}
            onNext={() => dispatch({ type: 'next' })}
            onReset={() => dispatch({ type: 'reset' })}
          />
        )}
        <div>
          <p className="text-sm text-muted">Component-এ চাপ দিলে বিস্তারিত দেখাবে:</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {visibleNodes.map((node) => {
              const type = COMPONENT_TYPES[node.type];
              const isSelected = node.id === selectedId;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(isSelected ? null : node.id)}
                  aria-pressed={isSelected}
                  className="flex items-center gap-1.5 rounded-md border-2 px-2 py-1 text-sm"
                  style={{ borderColor: isSelected ? type.color : 'var(--border)', background: isSelected ? type.soft : undefined }}
                >
                  <Icon name={type.icon} size={16} className="shrink-0" />
                  {node.label}
                </button>
              );
            })}
          </div>
        </div>
        {selected && (
          <div className="rounded-lg border-2 p-3" style={{ borderColor: COMPONENT_TYPES[selected.type].color }} aria-live="polite">
            <p className="flex items-center gap-2 font-semibold">
              <Icon name={COMPONENT_TYPES[selected.type].icon} size={18} />
              {selected.label}
              <span className="text-sm font-normal text-muted">({COMPONENT_TYPES[selected.type].label})</span>
            </p>
            <dl className="mt-2 grid gap-2 sm:grid-cols-3">
              <div>
                <dt className="text-sm font-semibold text-muted">কী করে</dt>
                <dd>{selected.info.what}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-muted">কেন আছে</dt>
                <dd>{selected.info.why}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-error">Fail করলে</dt>
                <dd>{selected.info.ifFails}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </figure>
  );
}
