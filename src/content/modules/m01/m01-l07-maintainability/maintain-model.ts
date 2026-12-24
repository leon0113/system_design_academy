/**
 * Teaching models for the maintainability lesson. Minutes and counts are assumptions chosen to be
 * easy to check by hand, not measurements.
 */

export type IncidentKind = 'bad-deploy' | 'worker-crash' | 'disk-full';

export interface OpsSetup {
  alerts: boolean; // an alert reaches a phone within minutes
  dashboards: boolean; // error rate, latency, CPU and disk per service on one screen
  structuredLogs: boolean; // JSON logs with a request id, searchable in one place
  runbook: boolean; // written steps for known problems
  rollback: boolean; // one command returns to the previous version
  autoRestart: boolean; // a process manager restarts crashed processes
}

export interface IncidentTimeline {
  detect: number;
  diagnose: number;
  fix: number;
  total: number;
  selfHealed: boolean;
}

const DIAGNOSE_BASE: Record<IncidentKind, number> = { 'bad-deploy': 30, 'worker-crash': 25, 'disk-full': 35 };

/** Minutes from the start of an incident until customers are served again. */
export function incidentTimeline(kind: IncidentKind, s: OpsSetup): IncidentTimeline {
  if (kind === 'worker-crash' && s.autoRestart) {
    // The process manager brings it back before anyone notices; the cause still needs a look later.
    return { detect: 0, diagnose: 0, fix: 1, total: 1, selfHealed: true };
  }
  const detect = s.alerts ? 2 : 30;
  let diagnose = DIAGNOSE_BASE[kind];
  if (s.dashboards) diagnose *= 0.5;
  if (s.structuredLogs) diagnose *= 0.5;
  if (s.runbook) diagnose *= 0.6;
  diagnose = Math.max(2, Math.round(diagnose * 10) / 10);
  const fix = kind === 'bad-deploy' ? (s.rollback ? 2 : 25) : kind === 'worker-crash' ? 5 : s.runbook ? 5 : 15;
  return { detect, diagnose, fix, total: detect + diagnose + fix, selfHealed: false };
}

/** Features that touch payment in the shop. */
export const PAYMENT_FEATURES = ['Checkout', 'Refund', 'Webhook', 'Receipt', 'Admin report', 'Retry', 'Invoice'] as const;

export type PaymentDesign = 'scattered' | 'abstraction';

export interface ChangeCost {
  /** Files edited to add one more payment provider. */
  filesToAddProvider: number;
  /** Provider-specific branches spread across the code. */
  providerBranches: number;
  /** Tests needed so every feature works with every provider. */
  testsForCoverage: number;
}

/**
 * scattered: every feature has its own if/else per provider.
 * abstraction: features call one PaymentProvider interface; each provider is one adapter file.
 */
export function changeCost(design: PaymentDesign, providers: number): ChangeCost {
  const f = PAYMENT_FEATURES.length;
  if (design === 'scattered') {
    return { filesToAddProvider: f, providerBranches: f * providers, testsForCoverage: f * providers };
  }
  // New adapter file + one line in the provider registry.
  return { filesToAddProvider: 2, providerBranches: providers, testsForCoverage: f + providers };
}
