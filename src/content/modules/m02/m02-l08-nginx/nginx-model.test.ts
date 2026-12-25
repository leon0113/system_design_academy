import { describe, expect, it } from 'vitest';
import { matchLocation, shopLocations, upstreamUri, type LocationBlock } from './nginx-model';

const withCaret = shopLocations(true);
const withoutCaret = shopLocations(false);
const win = (uri: string, locs: LocationBlock[]) => matchLocation(uri, locs).winner?.id ?? null;

describe('matchLocation', () => {
  it('an exact match wins, but only for exactly that path', () => {
    expect(win('/health', withCaret)).toBe('health');
    expect(win('/health/db', withCaret)).toBe('root');
  });

  it('the longest prefix beats a shorter one', () => {
    expect(win('/api/products', withCaret)).toBe('api');
    expect(win('/api/v2/products', withCaret)).toBe('apiv2');
  });

  it('a regex beats a plain prefix, even a long one', () => {
    expect(win('/api/v2/logo.png', withCaret)).toBe('images');
    expect(win('/images/shoe.jpg', withCaret)).toBe('images');
  });

  it('^~ stops the regex check; without it the regex steals the request', () => {
    expect(win('/assets/logo.png', withCaret)).toBe('assets');
    expect(win('/assets/logo.png', withoutCaret)).toBe('images');
  });

  it('case-insensitive regex with ~*', () => {
    expect(win('/images/SHOE.JPG', withCaret)).toBe('images');
  });

  it('ignores the query string', () => {
    expect(win('/health?full=1', withCaret)).toBe('health');
  });

  it('returns no winner when nothing matches', () => {
    expect(matchLocation('/x', [{ id: 'a', modifier: '', pattern: '/api/', does: '' }]).winner).toBeNull();
  });
});

describe('upstreamUri', () => {
  const api = withCaret.find((l) => l.id === 'api');
  const v2 = withCaret.find((l) => l.id === 'apiv2');

  it('without a URI part the app gets the original path', () => {
    expect(api && upstreamUri('/api/products?page=2', api)).toBe('/api/products?page=2');
  });

  it('with a URI part the matched prefix is replaced', () => {
    expect(v2 && upstreamUri('/api/v2/products', v2)).toBe('/products');
  });

  it('a block without proxy_pass has no upstream URI', () => {
    const root = withCaret.find((l) => l.id === 'root');
    expect(root && upstreamUri('/', root)).toBeNull();
  });
});
