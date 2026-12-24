import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type Edge, type EdgeProps } from '@xyflow/react';

export type PacketEdgeData = { active: boolean; label?: string; dashed?: boolean; animate: boolean };
export type PacketFlowEdge = Edge<PacketEdgeData, 'packet'>;

/** Connection line. When active, a request dot travels along it (static highlight with reduced motion). */
export function PacketEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, markerEnd }: EdgeProps<PacketFlowEdge>) {
  const [path, labelX, labelY] = getSmoothStepPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, borderRadius: 10 });
  const active = Boolean(data?.active);
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={markerEnd}
        style={{
          stroke: active ? 'var(--accent)' : 'var(--muted)',
          strokeWidth: active ? 2.5 : 1.5,
          strokeDasharray: data?.dashed ? '6 5' : undefined,
          opacity: active ? 1 : 0.7,
        }}
      />
      {active && data?.animate && (
        <circle r="6" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2">
          <animateMotion dur="1.4s" repeatCount="indefinite" path={path} />
        </circle>
      )}
      {data?.label && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan pointer-events-none absolute rounded px-1.5 text-[11px] leading-5"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              background: 'var(--surface)',
              color: active ? 'var(--accent)' : 'var(--muted)',
              border: '1px solid var(--border)',
            }}
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
