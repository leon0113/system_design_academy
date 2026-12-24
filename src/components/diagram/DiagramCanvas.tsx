import { Background, Controls, MarkerType, ReactFlow, ReactFlowProvider, useReactFlow, type NodeMouseHandler } from '@xyflow/react';
import { useEffect, useMemo, useRef } from 'react';
import { ArchNode, type ArchFlowNode } from './ArchNode';
import { GroupNode, type GroupFlowNode } from './GroupNode';
import { PacketEdge, type PacketFlowEdge } from './PacketEdge';
import type { DiagramEdge, DiagramGroup, DiagramNode, DiagramStep } from './types';

const nodeTypes = { arch: ArchNode, 'group-box': GroupNode };
const edgeTypes = { packet: PacketEdge };
/** In xyflow 13 a bare number is pixels, not a fraction, so use an explicit unit. */
const FIT_PADDING = '24px';

export interface DiagramCanvasProps {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups?: DiagramGroup[];
  step: DiagramStep | undefined;
  selectedId: string | null;
  onSelect: (id: string) => void;
  reducedMotion: boolean;
  /** Changes when the frame resizes (e.g. fullscreen), to refit the view. */
  fitKey: string;
}

function Canvas({ nodes, edges, groups = [], step, selectedId, onSelect, reducedMotion, fitKey }: DiagramCanvasProps) {
  const flow = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const hiddenNodes = useMemo(() => new Set(step?.hiddenNodes ?? []), [step]);
  const hiddenEdges = useMemo(() => new Set(step?.hiddenEdges ?? []), [step]);

  const flowNodes: (ArchFlowNode | GroupFlowNode)[] = useMemo(
    () => [
      // Groups first, so they are drawn behind the components.
      ...groups
        .filter((group) => !hiddenNodes.has(group.id))
        .map((group): GroupFlowNode => ({
          id: group.id,
          type: 'group-box',
          position: { x: group.x, y: group.y },
          width: group.width,
          height: group.height,
          style: { width: group.width, height: group.height, pointerEvents: 'none' },
          draggable: false,
          connectable: false,
          selectable: false,
          focusable: false,
          zIndex: -1,
          data: { label: group.label },
        })),
      ...nodes
        .filter((node) => !hiddenNodes.has(node.id))
        .map((node) => ({
          id: node.id,
          type: 'arch' as const,
          position: { x: node.x, y: node.y },
          draggable: false,
          connectable: false,
          ariaLabel: `${node.label}: ${node.info.what}`,
          data: {
            label: node.label,
            kind: node.type,
            active: Boolean(step?.activeNodes?.includes(node.id)),
            state: step?.states?.[node.id] ?? 'normal',
            selected: node.id === selectedId,
          },
        })),
    ],
    [nodes, groups, step, selectedId, hiddenNodes],
  );

  const flowEdges: PacketFlowEdge[] = useMemo(
    () =>
      edges
        .filter((edge) => !hiddenEdges.has(edge.id) && !hiddenNodes.has(edge.from) && !hiddenNodes.has(edge.to))
        .map((edge) => ({
          id: edge.id,
          type: 'packet' as const,
          source: edge.from,
          target: edge.to,
          sourceHandle: `s-${edge.fromSide ?? 'right'}`,
          targetHandle: `t-${edge.toSide ?? 'left'}`,
          markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
          focusable: false,
          data: {
            active: Boolean(step?.activeEdges?.includes(edge.id)),
            label: edge.label,
            dashed: edge.dashed,
            animate: !reducedMotion,
          },
        })),
    [edges, step, hiddenEdges, hiddenNodes, reducedMotion],
  );

  useEffect(() => {
    const id = window.setTimeout(() => void flow.fitView({ padding: FIT_PADDING, duration: reducedMotion ? 0 : 300 }), 50);
    return () => window.clearTimeout(id);
  }, [flow, fitKey, flowNodes.length, reducedMotion]);

  // Refit when the container width changes (font load, scrollbar, rotation), so nodes are never cut off.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void flow.fitView({ padding: FIT_PADDING, duration: 0 }), 80);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [flow]);

  const handleClick: NodeMouseHandler<ArchFlowNode | GroupFlowNode> = (_, node) => {
    if (node.type === 'arch') onSelect(node.id);
  };

  return (
    <ReactFlow
      ref={wrapperRef}
      nodes={flowNodes}
      edges={flowEdges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodeClick={handleClick}
      fitView
      fitViewOptions={{ padding: FIT_PADDING }}
      minZoom={0.3}
      maxZoom={2}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      zoomOnScroll={false}
      preventScrolling={false}
    >
      <Background gap={24} size={1} color="var(--border)" />
      <Controls showInteractive={false} position="bottom-right" />
    </ReactFlow>
  );
}

export default function DiagramCanvas(props: DiagramCanvasProps) {
  return (
    <ReactFlowProvider>
      <Canvas {...props} />
    </ReactFlowProvider>
  );
}
