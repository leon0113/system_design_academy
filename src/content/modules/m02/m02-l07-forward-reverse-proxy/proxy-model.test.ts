import { describe, expect, it } from 'vitest';
import { APP_MS, CLIENT_IP, PROXY_IP, PROXY_MS, SPOOFED_IP, clientIp, forwardedFor, proxyRequest, routeFor } from './proxy-model';

describe('routeFor', () => {
  it('sends static paths to the proxy, /api/ to the app, the rest nowhere', () => {
    expect(routeFor('/')).toBe('static');
    expect(routeFor('/images/shoe.jpg')).toBe('static');
    expect(routeFor('/api/products')).toBe('app');
    expect(routeFor('/admin')).toBe('none');
    expect(routeFor('/apix')).toBe('none');
  });
});

describe('proxyRequest', () => {
  it('serves static files without touching the app, even when the app is down', () => {
    const r = proxyRequest('/images/shoe.jpg', 'down', 0, 1000);
    expect(r).toMatchObject({ status: 200, answeredBy: 'proxy', reachedApp: false, ms: PROXY_MS });
  });

  it('returns 502 at once when nothing listens on the app port', () => {
    expect(proxyRequest('/api/products', 'down', 0, 1000)).toMatchObject({ status: 502, ms: PROXY_MS });
  });

  it('returns 504 after exactly the timeout when the app is slower than the timeout', () => {
    expect(proxyRequest('/api/products', 'slow', 2000, 1000)).toMatchObject({ status: 504, ms: PROXY_MS + 1000, reachedApp: true });
  });

  it('waits for a slow app that is still within the timeout', () => {
    expect(proxyRequest('/api/products', 'slow', 800, 1000)).toMatchObject({ status: 200, ms: PROXY_MS + 800, answeredBy: 'app' });
  });

  it('a healthy app answers in APP_MS plus the proxy hop', () => {
    expect(proxyRequest('/api/products', 'up', 0, 1000).ms).toBe(APP_MS + PROXY_MS);
  });
});

describe('clientIp', () => {
  it('without trust every user looks like the proxy', () => {
    expect(clientIp(PROXY_IP, forwardedFor(false), 'none')).toBe(PROXY_IP);
  });

  it('trusting only our proxy finds the real client, even if the client wrote its own header', () => {
    expect(clientIp(PROXY_IP, forwardedFor(false), 'proxy')).toBe(CLIENT_IP);
    expect(clientIp(PROXY_IP, forwardedFor(true), 'proxy')).toBe(CLIENT_IP);
  });

  it('trusting everyone lets the client choose its IP', () => {
    expect(clientIp(PROXY_IP, forwardedFor(true), 'all')).toBe(SPOOFED_IP);
  });

  it('skips several trusted proxies from the right', () => {
    expect(clientIp('10.0.0.3', [CLIENT_IP, '10.0.0.2'], 'proxy', ['10.0.0.2', '10.0.0.3'])).toBe(CLIENT_IP);
  });
});
