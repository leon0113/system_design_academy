import type { ComponentState, ComponentType } from './component-types';

export interface ComponentInfo {
  /** What this component does. */
  what: string;
  /** Why it is in this design. */
  why: string;
  /** What happens if it fails. */
  ifFails: string;
}

export type Side = 'top' | 'right' | 'bottom' | 'left';

export interface DiagramNode {
  id: string;
  type: ComponentType;
  label: string;
  /** Position on a 0-based grid in pixels. */
  x: number;
  y: number;
  info: ComponentInfo;
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  fromSide?: Side;
  toSide?: Side;
  dashed?: boolean;
}

export interface DiagramStep {
  /** Bangla text describing what happens in this step. */
  text: string;
  /** Nodes highlighted in this step. */
  activeNodes?: string[];
  /** Edges with a moving request in this step. */
  activeEdges?: string[];
  /** Per-node state shown with color and a text badge. */
  states?: Record<string, ComponentState>;
  /** Edges or nodes hidden in this step (e.g. before a component is added). */
  hiddenNodes?: string[];
  hiddenEdges?: string[];
}

/**
 * A labelled boundary around components that belong together (one machine, a network, a region).
 * Coordinates use the same grid as nodes. Hide it in a step by listing its id in hiddenNodes.
 */
export interface DiagramGroup {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
