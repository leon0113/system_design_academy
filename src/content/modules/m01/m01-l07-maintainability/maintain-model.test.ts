import { describe, expect, it } from 'vitest';
import { changeCost, incidentTimeline, type OpsSetup } from './maintain-model';

const none: OpsSetup = { alerts: false, dashboards: false, structuredLogs: false, runbook: false, rollback: false, autoRestart: false };
const all: OpsSetup = { alerts: true, dashboards: true, structuredLogs: true, runbook: true, rollback: true, autoRestart: true };

describe('incidentTimeline', () => {
  it('bad deploy without any tooling takes 85 minutes', () => {
    expect(incidentTimeline('bad-deploy', none)).toMatchObject({ detect: 30, diagnose: 30, fix: 25, total: 85 });
  });
  it('bad deploy with everything takes 8.5 minutes', () => {
    expect(incidentTimeline('bad-deploy', all)).toMatchObject({ detect: 2, diagnose: 4.5, fix: 2, total: 8.5 });
  });
  it('alerts alone cut 28 minutes', () => {
    expect(incidentTimeline('bad-deploy', { ...none, alerts: true }).total).toBe(57);
  });
  it('auto restart heals a worker crash by itself', () => {
    const t = incidentTimeline('worker-crash', { ...none, autoRestart: true });
    expect(t.selfHealed).toBe(true);
    expect(t.total).toBe(1);
  });
  it('disk full with a runbook', () => {
    expect(incidentTimeline('disk-full', { ...none, runbook: true })).toMatchObject({ diagnose: 21, fix: 5, total: 56 });
  });
});

describe('changeCost', () => {
  it('with one provider the abstraction needs one more test', () => {
    expect(changeCost('scattered', 1).testsForCoverage).toBe(7);
    expect(changeCost('abstraction', 1).testsForCoverage).toBe(8);
  });
  it('with four providers: 28 vs 11 tests, 7 vs 2 files per new provider', () => {
    expect(changeCost('scattered', 4)).toEqual({ filesToAddProvider: 7, providerBranches: 28, testsForCoverage: 28 });
    expect(changeCost('abstraction', 4)).toEqual({ filesToAddProvider: 2, providerBranches: 4, testsForCoverage: 11 });
  });
});
