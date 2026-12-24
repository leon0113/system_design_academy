import type { Node, NodeProps } from '@xyflow/react';

export type GroupNodeData = { label: string };
export type GroupFlowNode = Node<GroupNodeData, 'group-box'>;

/**
 * A dashed boundary drawn behind components that live together, such as "one machine" or later a
 * network or a region. It has no fill, so edges inside it stay visible, and it is not clickable.
 */
export function GroupNode({ data }: NodeProps<GroupFlowNode>) {
  return (
    <div className="pointer-events-none h-full w-full rounded-2xl border-2 border-dashed border-muted/60">
      <span className="absolute -top-3 left-4 rounded bg-surface px-2 text-xs font-semibold text-muted">{data.label}</span>
    </div>
  );
}
