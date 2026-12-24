import { describe, expect, it } from 'vitest';
import { NO_PROTECTION, injectFault, lostOrders } from './fault-model';

const all = { redundancy: true, autoRestart: true, inputValidation: true, timeouts: true, gradualRollout: true, quickRollback: true };

describe('fault injection', () => {
  it('a dead machine is a failure only when it is the only one', () => {
    expect(injectFault('hardware', NO_PROTECTION)).toMatchObject({ served: 0, failure: true, reason: 'single-machine' });
    expect(injectFault('hardware', { ...NO_PROTECTION, redundancy: true })).toMatchObject({ served: 1, failure: false, serversHit: 1, serversTotal: 3 });
  });

  it('redundancy does not help against a bug every copy shares', () => {
    const r = injectFault('bad-input', { ...NO_PROTECTION, redundancy: true });
    expect(r).toMatchObject({ served: 0, serversHit: 3, failure: true, reason: 'all-crashed' });
    expect(injectFault('bad-input', { ...NO_PROTECTION, redundancy: true, autoRestart: true })).toMatchObject({ served: 0.6, reason: 'crash-loop', failure: true });
    expect(injectFault('bad-input', { ...NO_PROTECTION, inputValidation: true })).toMatchObject({ served: 1, failure: false });
  });

  it('a slow dependency cascades without timeouts', () => {
    expect(injectFault('slow-dependency', all).failure).toBe(false);
    expect(injectFault('slow-dependency', { ...all, timeouts: false })).toMatchObject({ served: 0.1, reason: 'cascade' });
  });

  it('gradual rollout needs more than one server, and rollback shortens the incident', () => {
    expect(injectFault('bad-config', { ...NO_PROTECTION, gradualRollout: true }).reason).toBe('all-at-once');
    expect(injectFault('bad-config', { ...NO_PROTECTION, redundancy: true, gradualRollout: true })).toMatchObject({ failure: false, serversHit: 1 });
    expect(injectFault('bad-config', NO_PROTECTION).minutes).toBe(45);
    expect(injectFault('bad-config', { ...NO_PROTECTION, quickRollback: true }).minutes).toBe(2);
  });

  it('counts lost orders', () => {
    // 20 orders over 720 minutes = 1/36 per minute; 45 minutes fully down = 1.25 orders.
    expect(lostOrders(injectFault('bad-config', NO_PROTECTION))).toBeCloseTo(1.25);
    expect(lostOrders(injectFault('hardware', NO_PROTECTION))).toBeCloseTo(60 / 36);
  });
});
