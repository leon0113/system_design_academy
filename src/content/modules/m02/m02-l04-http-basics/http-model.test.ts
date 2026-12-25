import { describe, expect, it } from 'vitest';
import { rawRequest, rawResponse, shopRespond, waterfall, type ShopRequest } from './http-model';

const base: ShopRequest = { method: 'GET', path: '/api/products', auth: false, jsonContentType: true, validBody: true, ifNoneMatch: false, app: 'up' };

describe('shopRespond', () => {
  it('serves the product list with an ETag, and 304 when the client already has it', () => {
    const first = shopRespond(base);
    expect(first.status).toBe(200);
    expect(first.headers).toContainEqual(['ETag', '"v7"']);
    const again = shopRespond({ ...base, ifNoneMatch: true });
    expect(again.status).toBe(304);
    expect(again.body).toBe('');
  });

  it('uses 404 for a missing product and 405 with Allow for a wrong method', () => {
    expect(shopRespond({ ...base, path: '/api/products/999' }).status).toBe(404);
    const wrong = shopRespond({ ...base, method: 'DELETE' });
    expect(wrong.status).toBe(405);
    expect(wrong.headers).toContainEqual(['Allow', 'GET']);
  });

  it('walks an order request through 401, 415, 422 and 201', () => {
    const post: ShopRequest = { ...base, method: 'POST', path: '/api/orders' };
    expect(shopRespond(post).status).toBe(401);
    expect(shopRespond({ ...post, auth: true, jsonContentType: false }).status).toBe(415);
    expect(shopRespond({ ...post, auth: true, validBody: false }).status).toBe(422);
    const created = shopRespond({ ...post, auth: true });
    expect(created.status).toBe(201);
    expect(created.headers).toContainEqual(['Location', '/api/orders/43']);
  });

  it('separates 401 (who are you) from 403 (not allowed)', () => {
    const del: ShopRequest = { ...base, method: 'DELETE', path: '/api/orders/42' };
    expect(shopRespond(del).status).toBe(401);
    expect(shopRespond({ ...del, auth: true }).status).toBe(403);
  });

  it('lets the load balancer answer 502 and 504 when the app is down or slow', () => {
    const down = shopRespond({ ...base, app: 'down' });
    expect(down.status).toBe(502);
    expect(down.from).toBe('load balancer');
    expect(shopRespond({ ...base, app: 'slow' }).status).toBe(504);
  });

  it('builds raw request and response text with correct Content-Length', () => {
    const req = rawRequest({ ...base, method: 'POST', path: '/api/orders', auth: true });
    expect(req).toContain('POST /api/orders HTTP/1.1\nHost: shop.example.com');
    expect(req).toContain('Content-Length: 23');
    const res = rawResponse(shopRespond({ ...base, path: '/api/products/7' }));
    expect(res.startsWith('HTTP/1.1 200 OK\nContent-Type: application/json\nContent-Length: 33')).toBe(true);
  });
});

describe('waterfall', () => {
  it('matches the lesson: 60 files over 6 connections take 10 round trips', () => {
    const w = waterfall(60, 6, 70);
    expect(w.rounds).toBe(10);
    expect(w.totalMs).toBe(700);
    expect(w.lanes[0]).toEqual([1, 7, 13, 19, 25, 31, 37, 43, 49, 55]);
  });

  it('one connection means one round trip per file', () => {
    expect(waterfall(60, 1, 70).totalMs).toBe(4200);
  });
});
