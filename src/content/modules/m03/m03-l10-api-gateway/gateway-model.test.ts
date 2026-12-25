import { describe, expect, it } from 'vitest';
import { ALL_ON, REQUESTS, pageLoad, runGateway } from './gateway-model';

describe('gateway pipeline (same as code sample 1)', () => {
  it('everything on: each request gets the answer the sample prints', () => {
    expect(runGateway('public', ALL_ON).status).toBe('200');
    expect(runGateway('noToken', ALL_ON).status).toBe('401');
    expect(runGateway('burst', ALL_ON).status).toContain('429');
    expect(runGateway('slow', ALL_ON).status).toContain('504');
    expect(runGateway('forgedHeader', ALL_ON).status).toContain('user_7');
  });
  it('every request is safe with all features on', () => {
    for (const r of REQUESTS) expect(runGateway(r.value, ALL_ON).verdict).toBe('ok');
  });
  it('not stripping identity headers lets a user become admin', () => {
    expect(runGateway('forgedHeader', { ...ALL_ON, stripHeaders: false }).verdict).toBe('error');
  });
  it('an open service port bypasses the gateway', () => {
    expect(runGateway('direct', { ...ALL_ON, privateNetwork: false }).verdict).toBe('error');
  });
  it('turning off limits leaves warnings, not silent success', () => {
    expect(runGateway('burst', { ...ALL_ON, rateLimit: false }).verdict).toBe('warn');
    expect(runGateway('slow', { ...ALL_ON, timeout: false }).verdict).toBe('warn');
  });
});

describe('page load (same as code sample 2)', () => {
  it('300 ms mobile round trip, two rounds: 900 vs 604 ms', () => {
    expect(pageLoad(300, true)).toEqual({ app: 900, gateway: 604, appRequests: 4, gatewayRequests: 1 });
  });
  it('without a dependency the gateway saves no time, only requests', () => {
    const r = pageLoad(300, false);
    expect(r.app).toBe(500);
    expect(r.gateway).toBe(502);
  });
});
