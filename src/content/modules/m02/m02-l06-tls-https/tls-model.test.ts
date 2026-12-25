import { describe, expect, it } from 'vitest';
import { FIELDS, checkCertificate, nameMatches, visibleOnPath, type CertScenario } from './tls-model';

const good: CertScenario = { host: 'shop.example.com', certNames: ['shop.example.com', 'www.shop.example.com'], issuer: 'trusted-ca', expired: false, intermediateSent: true };

describe('nameMatches', () => {
  it('matches exact names case-insensitively', () => {
    expect(nameMatches('Shop.Example.com', 'shop.example.com')).toBe(true);
    expect(nameMatches('pay.example.com', 'shop.example.com')).toBe(false);
  });
  it('a wildcard covers exactly one label', () => {
    expect(nameMatches('api.example.com', '*.example.com')).toBe(true);
    expect(nameMatches('example.com', '*.example.com')).toBe(false);
    expect(nameMatches('a.b.example.com', '*.example.com')).toBe(false);
  });
});

describe('checkCertificate', () => {
  it('accepts a good certificate in both clients', () => {
    expect(checkCertificate(good, 'browser').ok).toBe(true);
    expect(checkCertificate(good, 'node').error).toBeNull();
  });

  it('reports a self-signed certificate', () => {
    const v = checkCertificate({ ...good, issuer: 'self-signed' }, 'node');
    expect(v.ok).toBe(false);
    expect(v.error).toBe('DEPTH_ZERO_SELF_SIGNED_CERT');
  });

  it('reports a wrong name and an expired certificate with the right codes', () => {
    expect(checkCertificate({ ...good, host: 'pay.example.com' }, 'node').error).toBe('ERR_TLS_CERT_ALTNAME_INVALID');
    expect(checkCertificate({ ...good, expired: true }, 'browser').error).toBe('NET::ERR_CERT_DATE_INVALID');
  });

  it('a missing intermediate breaks Node but the browser may cope', () => {
    const s = { ...good, intermediateSent: false };
    expect(checkCertificate(s, 'browser').ok).toBe(true);
    expect(checkCertificate(s, 'node').error).toBe('UNABLE_TO_VERIFY_LEAF_SIGNATURE');
  });
});

describe('visibleOnPath', () => {
  it('plain HTTP shows everything', () => {
    for (const f of FIELDS) expect(visibleOnPath(f.id, false, false)).toBe(true);
  });
  it('HTTPS hides path, cookies and body but not IP, size or (usually) the domain', () => {
    expect(visibleOnPath('path', true, false)).toBe(false);
    expect(visibleOnPath('cookie', true, false)).toBe(false);
    expect(visibleOnPath('body', true, false)).toBe(false);
    expect(visibleOnPath('ip', true, true)).toBe(true);
    expect(visibleOnPath('size', true, true)).toBe(true);
    expect(visibleOnPath('domain', true, false)).toBe(true);
    expect(visibleOnPath('domain', true, true)).toBe(false);
  });
});
