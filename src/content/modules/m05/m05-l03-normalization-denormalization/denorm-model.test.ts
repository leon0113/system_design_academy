import { describe, expect, it } from 'vitest';
import { compareDenorm, simulateDenorm } from './denorm-model';

const base = { viewsPerSec: 200, reviewsPerSec: 0.5, totalReviews: 50000, workerEverySec: 60 };

describe('simulateDenorm', () => {
  it('computing on every view reads every review every time', () => {
    const r = simulateDenorm('compute', base);
    expect(r.rowsReadPerSec).toBe(10_000_000);
    expect(r.staleSec).toBe(0);
  });

  it('a counter reads one row per view and writes two rows per review', () => {
    const r = simulateDenorm('sameTx', base);
    expect(r.rowsReadPerSec).toBe(200);
    expect(r.rowsWrittenPerSec).toBe(1);
    expect(r.hotRowWritesPerSec).toBe(0.5);
    expect(r.crash).toBe('none');
  });

  it('two separate writes can drift after a crash', () => {
    expect(simulateDenorm('appNoTx', base).crash).toBe('drift');
  });

  it('the worker adds a recount and a delay, and repairs drift', () => {
    const r = simulateDenorm('async', base);
    expect(r.rowsReadPerSec).toBe(1033.33);
    expect(r.staleSec).toBe(60);
    expect(r.crash).toBe('self-heals');
  });

  it('the counter cuts reads by the number of reviews', () => {
    const [compute, , sameTx] = compareDenorm(base);
    expect(compute!.rowsReadPerSec / sameTx!.rowsReadPerSec).toBe(50000);
  });
});
