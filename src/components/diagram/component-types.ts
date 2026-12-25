import type { IconName } from '@/components/ui/Icon';

/**
 * One visual identity per component type, used by every diagram, simulation and video in the app.
 * Color is never the only signal: each type also has an icon and a label.
 */
export interface ComponentTypeStyle {
  label: string;
  icon: IconName;
  /** CSS variable names: main color and soft background. */
  color: string;
  soft: string;
}

export const COMPONENT_TYPES = {
  user: { label: 'User', icon: 'user', color: 'var(--c-client)', soft: 'var(--c-client-soft)' },
  client: { label: 'Client', icon: 'client', color: 'var(--c-client)', soft: 'var(--c-client-soft)' },
  server: { label: 'Server', icon: 'server', color: 'var(--c-server)', soft: 'var(--c-server-soft)' },
  service: { label: 'Service', icon: 'hexagon', color: 'var(--c-server)', soft: 'var(--c-server-soft)' },
  database: { label: 'Database', icon: 'database', color: 'var(--c-database)', soft: 'var(--c-database-soft)' },
  cache: { label: 'Cache', icon: 'cache', color: 'var(--c-cache)', soft: 'var(--c-cache-soft)' },
  queue: { label: 'Queue', icon: 'queue', color: 'var(--c-queue)', soft: 'var(--c-queue-soft)' },
  stream: { label: 'Stream', icon: 'stream', color: 'var(--c-queue)', soft: 'var(--c-queue-soft)' },
  loadBalancer: { label: 'Load Balancer', icon: 'loadBalancer', color: 'var(--c-lb)', soft: 'var(--c-lb-soft)' },
  gateway: { label: 'API Gateway', icon: 'gateway', color: 'var(--c-lb)', soft: 'var(--c-lb-soft)' },
  cdn: { label: 'CDN', icon: 'globe', color: 'var(--c-network)', soft: 'var(--c-network-soft)' },
  router: { label: 'Router', icon: 'router', color: 'var(--c-network)', soft: 'var(--c-network-soft)' },
  proxy: { label: 'Proxy', icon: 'proxy', color: 'var(--c-lb)', soft: 'var(--c-lb-soft)' },
  dns: { label: 'DNS', icon: 'signpost', color: 'var(--c-network)', soft: 'var(--c-network-soft)' },
  disk: { label: 'Local Disk', icon: 'disk', color: 'var(--c-storage)', soft: 'var(--c-storage-soft)' },
  storage: { label: 'Object Storage', icon: 'bucket', color: 'var(--c-storage)', soft: 'var(--c-storage-soft)' },
  worker: { label: 'Worker', icon: 'gear', color: 'var(--c-worker)', soft: 'var(--c-worker-soft)' },
  external: { label: 'External Service', icon: 'cloud', color: 'var(--c-external)', soft: 'var(--c-external-soft)' },
  llm: { label: 'LLM', icon: 'chip', color: 'var(--c-ai)', soft: 'var(--c-ai-soft)' },
  vectorDb: { label: 'Vector DB', icon: 'grid', color: 'var(--c-ai)', soft: 'var(--c-ai-soft)' },
  security: { label: 'Security', icon: 'shield', color: 'var(--c-security)', soft: 'var(--c-security-soft)' },
} as const satisfies Record<string, ComponentTypeStyle>;

export type ComponentType = keyof typeof COMPONENT_TYPES;

/** Runtime state of a component in a diagram or simulation. Shown with color AND a text badge. */
export type ComponentState = 'normal' | 'active' | 'busy' | 'overloaded' | 'down';

export const STATE_STYLES: Record<ComponentState, { label: string; color: string; soft: string } | null> = {
  normal: null,
  active: { label: 'কাজ করছে', color: 'var(--info)', soft: 'var(--info-soft)' },
  busy: { label: 'ব্যস্ত', color: 'var(--warn)', soft: 'var(--warn-soft)' },
  overloaded: { label: 'Overloaded', color: 'var(--error)', soft: 'var(--error-soft)' },
  down: { label: 'বন্ধ', color: 'var(--error)', soft: 'var(--error-soft)' },
};
