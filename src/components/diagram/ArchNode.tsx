import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { Icon } from '@/components/ui/Icon';
import { COMPONENT_TYPES, STATE_STYLES, type ComponentState, type ComponentType } from './component-types';

export type ArchNodeData = {
  label: string;
  kind: ComponentType;
  active: boolean;
  state: ComponentState;
  selected: boolean;
};

export type ArchFlowNode = Node<ArchNodeData, 'arch'>;

const SIDES = [
  { id: 'top', position: Position.Top },
  { id: 'right', position: Position.Right },
  { id: 'bottom', position: Position.Bottom },
  { id: 'left', position: Position.Left },
] as const;

/** Component box used in every architecture diagram: type color, icon, label, and state badge. */
export function ArchNode({ data }: NodeProps<ArchFlowNode>) {
  const type = COMPONENT_TYPES[data.kind];
  const state = STATE_STYLES[data.state];
  const ring = state?.color ?? (data.active || data.selected ? type.color : 'transparent');
  return (
    <div
      className="relative flex w-[164px] items-center gap-2 rounded-lg border-2 px-2.5 py-2 text-left shadow-sm transition-[box-shadow,opacity] duration-300"
      style={{
        borderColor: data.state === 'down' ? 'var(--error)' : type.color,
        background: data.state === 'down' ? 'var(--surface-2)' : type.soft,
        boxShadow: `0 0 0 ${data.active || state || data.selected ? 4 : 0}px ${ring}`,
        opacity: data.state === 'down' ? 0.75 : 1,
        color: 'var(--text)',
      }}
    >
      {SIDES.map((side) => (
        <Handle key={`s-${side.id}`} id={`s-${side.id}`} type="source" position={side.position} className="!h-1.5 !w-1.5 !border-0 !bg-transparent" />
      ))}
      {SIDES.map((side) => (
        <Handle key={`t-${side.id}`} id={`t-${side.id}`} type="target" position={side.position} className="!h-1.5 !w-1.5 !border-0 !bg-transparent" />
      ))}
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md" style={{ background: 'var(--surface)', color: type.color }}>
        <Icon name={type.icon} size={20} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold leading-tight">{data.label}</span>
        <span className="block truncate text-[11px] leading-tight" style={{ color: 'var(--muted)' }}>{type.label}</span>
      </span>
      {state && (
        <span
          className="absolute -top-3 right-1 rounded px-1.5 text-[10px] font-semibold leading-5"
          style={{ background: state.color, color: 'var(--surface)' }}
        >
          {state.label}
        </span>
      )}
    </div>
  );
}
