/**
 * Certificate checks and "what can someone on the path see" for the TLS lesson. Pure functions.
 *
 * Simplifications (also listed in the labs):
 * - Revocation (OCSP / CRL) is left out.
 * - A browser can sometimes fetch a missing intermediate certificate by itself; Node.js, Python and curl do not.
 */

export type Issuer = 'trusted-ca' | 'self-signed' | 'unknown-ca';
export type Client = 'browser' | 'node';

export interface CertScenario {
  /** The name the user asked for. */
  host: string;
  /** Names written in the certificate (subjectAltName). */
  certNames: string[];
  issuer: Issuer;
  expired: boolean;
  intermediateSent: boolean;
}

export interface CheckLine {
  id: 'chain' | 'name' | 'dates';
  ok: boolean;
  text: string;
}

export interface CertVerdict {
  checks: CheckLine[];
  ok: boolean;
  /** What the client shows or throws. */
  error: string | null;
}

/** RFC 6125 style: a wildcard covers exactly one left-most label. */
export function nameMatches(host: string, pattern: string): boolean {
  const h = host.toLowerCase();
  const p = pattern.toLowerCase();
  if (!p.startsWith('*.')) return h === p;
  const rest = p.slice(2);
  const dot = h.indexOf('.');
  return dot > 0 && h.slice(dot + 1) === rest;
}

export function checkCertificate(s: CertScenario, client: Client): CertVerdict {
  let chainOk = s.issuer === 'trusted-ca';
  let chainText =
    s.issuer === 'trusted-ca'
      ? 'Chain একটা বিশ্বস্ত root CA পর্যন্ত পৌঁছায়।'
      : s.issuer === 'self-signed'
        ? 'Certificate নিজেই নিজেকে sign করেছে; কোনো বিশ্বস্ত CA এর পক্ষে কথা দেয়নি।'
        : 'যে CA sign করেছে, সে এই device-এর বিশ্বস্ত তালিকায় নেই।';
  if (chainOk && !s.intermediateSent) {
    if (client === 'browser') {
      chainText = 'Server intermediate certificate পাঠায়নি; browser নিজে খুঁজে এনে chain মিলিয়েছে (সব browser পারে না)।';
    } else {
      chainOk = false;
      chainText = 'Server intermediate certificate পাঠায়নি; Node.js নিজে খুঁজে আনে না, তাই root পর্যন্ত chain মেলে না।';
    }
  }
  const nameOk = s.certNames.some((n) => nameMatches(s.host, n));
  const checks: CheckLine[] = [
    { id: 'chain', ok: chainOk, text: chainText },
    {
      id: 'name',
      ok: nameOk,
      text: nameOk ? `${s.host} certificate-এর নামের তালিকায় আছে।` : `${s.host} certificate-এর নামের তালিকায় নেই (${s.certNames.join(', ')})।`,
    },
    { id: 'dates', ok: !s.expired, text: s.expired ? 'Certificate-এর মেয়াদ শেষ।' : 'আজকের তারিখ certificate-এর মেয়াদের মধ্যে।' },
  ];
  const ok = checks.every((c) => c.ok);
  let error: string | null = null;
  if (!ok) {
    if (!chainOk) {
      if (client === 'browser') error = 'NET::ERR_CERT_AUTHORITY_INVALID';
      else error = s.issuer === 'self-signed' ? 'DEPTH_ZERO_SELF_SIGNED_CERT' : s.issuer === 'unknown-ca' ? 'SELF_SIGNED_CERT_IN_CHAIN' : 'UNABLE_TO_VERIFY_LEAF_SIGNATURE';
    } else if (!nameOk) {
      error = client === 'browser' ? 'NET::ERR_CERT_COMMON_NAME_INVALID' : 'ERR_TLS_CERT_ALTNAME_INVALID';
    } else {
      error = client === 'browser' ? 'NET::ERR_CERT_DATE_INVALID' : 'CERT_HAS_EXPIRED';
    }
  }
  return { checks, ok, error };
}

export type Field = 'ip' | 'domain' | 'path' | 'cookie' | 'body' | 'size';

export const FIELDS: { id: Field; label: string; example: string }[] = [
  { id: 'ip', label: 'কোন IP-তে যাচ্ছে', example: '203.0.113.10:443' },
  { id: 'domain', label: 'Domain', example: 'shop.example.com' },
  { id: 'path', label: 'Path আর query', example: '/api/orders?coupon=EID50' },
  { id: 'cookie', label: 'Cookie আর Authorization', example: 'session=a7f3…' },
  { id: 'body', label: 'Body', example: '{"card":"4111…","cvv":"123"}' },
  { id: 'size', label: 'কত বড়, কখন', example: '≈ 2.1 KB, 14:05:32' },
];

/** Who on the path can read each field. */
export function visibleOnPath(field: Field, https: boolean, encryptedDnsAndEch: boolean): boolean {
  if (!https) return true;
  if (field === 'ip' || field === 'size') return true;
  if (field === 'domain') return !encryptedDnsAndEch;
  return false;
}
