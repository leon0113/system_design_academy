import { describe, expect, it } from 'vitest';
import { ACTIONS, methodProps, productPage, review } from './rest-model';

describe('methodProps', () => {
  it('matches the HTTP lesson table', () => {
    expect(methodProps('GET')).toEqual({ safe: true, idempotent: true, cacheable: true });
    expect(methodProps('PUT').idempotent).toBe(true);
    expect(methodProps('DELETE').idempotent).toBe(true);
    expect(methodProps('POST').idempotent).toBe(false);
    expect(methodProps('PATCH').safe).toBe(false);
  });
});

describe('ACTIONS', () => {
  it('REST shapes read with GET and change with other methods', () => {
    for (const a of ACTIONS) expect(methodProps(a.rest.method).safe).toBe(!a.changesState);
  });
  it('REST paths carry no verbs except a sub-resource action', () => {
    for (const a of ACTIONS) expect(a.rest.path).not.toMatch(/\/(get|add|create|update|remove|delete|search|increase)[A-Z]/);
  });
});

describe('review', () => {
  const byId = (id: string) => ACTIONS.find((a) => a.id === id)!;
  it('flags a state change behind GET as an error', () => {
    expect(review(byId('cancel'), 'rpc').some((f) => f.tone === 'error')).toBe(true);
    expect(review(byId('cancel'), 'rest').some((f) => f.tone === 'error')).toBe(false);
  });
  it('warns that reads over POST are not cached', () => {
    expect(review(byId('list'), 'rpc').some((f) => f.tone === 'warn' && f.text.includes('cache'))).toBe(true);
  });
  it('an increment is not safe to resend; a full PUT is', () => {
    expect(review(byId('set-qty'), 'rpc').some((f) => f.text.includes('দুবার বাড়বে'))).toBe(true);
    expect(review(byId('set-qty'), 'rest').some((f) => f.tone === 'ok' && f.text.includes('idempotent'))).toBe(true);
  });
});

describe('productPage', () => {
  it('one resource per request, awaited one by one: 8 round trips', () => {
    expect(productPage('sequential', 60, 20)).toMatchObject({ requests: 8, waves: 8, latencyMs: 640 });
  });
  it('sending independent requests together: 3 waves', () => {
    expect(productPage('parallel', 60, 20)).toMatchObject({ requests: 8, waves: 3, latencyMs: 240, transferKb: 16.4 });
  });
  it('one combined request is faster but carries unused fields', () => {
    expect(productPage('include', 60, 20)).toMatchObject({ requests: 1, latencyMs: 100, transferKb: 16.2, neededKb: 4 });
  });
  it('a page endpoint sends only what the screen shows', () => {
    expect(productPage('page', 60, 20)).toMatchObject({ requests: 1, latencyMs: 100, transferKb: 4 });
  });
});
