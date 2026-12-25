/**
 * A reverse proxy in front of the shop: routing, gateway errors and the real client IP. Pure functions.
 *
 * Simplifications (also listed in the lab):
 * - One app server behind the proxy; spreading load over many servers is the load balancing module's topic.
 * - Times are illustrative: the proxy hop costs PROXY_MS, a healthy app answers in APP_MS.
 */

export const PROXY_MS = 1;
export const APP_MS = 30;

export const CLIENT_IP = '198.51.100.23';
export const PROXY_IP = '10.0.0.2';
export const SPOOFED_IP = '192.0.2.66';

export type Upstream = 'static' | 'app' | 'none';
export type AppState = 'up' | 'down' | 'slow';
export type Trust = 'none' | 'proxy' | 'all';

/** Which part of the system answers this path. */
export function routeFor(path: string): Upstream {
  if (path === '/' || path.startsWith('/images/') || path.startsWith('/assets/')) return 'static';
  if (path.startsWith('/api/')) return 'app';
  return 'none';
}

export interface ProxyOutcome {
  status: number;
  ms: number;
  answeredBy: 'proxy' | 'app';
  /** Did the request reach the app at all? */
  reachedApp: boolean;
  reason: string;
}

export function proxyRequest(path: string, app: AppState, slowMs: number, timeoutMs: number): ProxyOutcome {
  const upstream = routeFor(path);
  if (upstream === 'static') {
    return { status: 200, ms: PROXY_MS, answeredBy: 'proxy', reachedApp: false, reason: 'Proxy নিজের disk থেকে file দিল; app জানলই না।' };
  }
  if (upstream === 'none') {
    return { status: 404, ms: PROXY_MS, answeredBy: 'proxy', reachedApp: false, reason: 'এই path-এর কোনো নিয়ম নেই; proxy নিজেই 404 দিল।' };
  }
  if (app === 'down') {
    return { status: 502, ms: PROXY_MS, answeredBy: 'proxy', reachedApp: false, reason: 'App-এর port-এ কেউ নেই (connection refused)। Proxy বলল Bad Gateway।' };
  }
  const appMs = app === 'slow' ? slowMs : APP_MS;
  if (appMs > timeoutMs) {
    return { status: 504, ms: PROXY_MS + timeoutMs, answeredBy: 'proxy', reachedApp: true, reason: `App ${timeoutMs} ms-এর মধ্যে উত্তর দেয়নি। Proxy অপেক্ষা ছেড়ে Gateway Timeout দিল; app হয়তো তখনো কাজ করছে।` };
  }
  return { status: 200, ms: PROXY_MS + appMs, answeredBy: 'app', reachedApp: true, reason: 'Proxy request app-এ পাঠাল, app-এর উত্তর ফেরত দিল।' };
}

/** The X-Forwarded-For header the app receives, after the proxy appended the address it saw. */
export function forwardedFor(clientSentSpoof: boolean): string[] {
  return clientSentSpoof ? [SPOOFED_IP, CLIENT_IP] : [CLIENT_IP];
}

/**
 * The client IP the app believes in.
 * - none: ignore the header, use the TCP peer (always the proxy).
 * - proxy: walk the list from the right, skip our own proxies, take the first address we did not add.
 * - all: take the left-most entry, which anyone can write.
 */
export function clientIp(remote: string, xff: string[], trust: Trust, trustedProxies: string[] = [PROXY_IP]): string {
  if (trust === 'none') return remote;
  const chain = [...xff, remote];
  if (trust === 'all') return chain[0] ?? remote;
  for (let i = chain.length - 1; i >= 0; i--) {
    const ip = chain[i] ?? '';
    if (!trustedProxies.includes(ip)) return ip;
  }
  return chain[0] ?? remote;
}
