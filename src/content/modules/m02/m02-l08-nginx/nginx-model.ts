/**
 * How Nginx picks a `location` block, and what URI `proxy_pass` sends to the app. Pure functions.
 *
 * Rules (from the Nginx docs for `location` and `proxy_pass`):
 * 1. An exact match (`=`) wins at once.
 * 2. Otherwise remember the longest matching prefix.
 * 3. If that prefix has `^~`, it wins; regexes are not checked.
 * 4. Otherwise regexes (`~` case-sensitive, `~*` case-insensitive) are checked in file order; the first match wins.
 * 5. If no regex matches, the remembered longest prefix wins.
 *
 * Simplifications: nested locations and named locations (@name) are left out; the query string is ignored, as Nginx does.
 */

export type Modifier = '=' | '^~' | '' | '~' | '~*';

export interface LocationBlock {
  id: string;
  modifier: Modifier;
  pattern: string;
  /** What the block does, in Bangla. */
  does: string;
  /** For proxy blocks: the proxy_pass target. A URI part (anything after host:port) changes what the app receives. */
  proxyPass?: string;
}

export interface MatchResult {
  winner: LocationBlock | null;
  /** Each step of the decision, in Bangla. */
  steps: string[];
}

function regexMatches(loc: LocationBlock, path: string): boolean {
  return new RegExp(loc.pattern, loc.modifier === '~*' ? 'i' : '').test(path);
}

export function matchLocation(uri: string, locations: LocationBlock[]): MatchResult {
  const path = uri.split('?')[0] ?? uri;
  const steps: string[] = [];

  const exact = locations.find((l) => l.modifier === '=' && l.pattern === path);
  if (exact) {
    steps.push(`"= ${exact.pattern}" হুবহু মিলেছে, তাই এটাই; আর কিছু দেখা হয় না।`);
    return { winner: exact, steps };
  }
  steps.push('কোনো "=" block হুবহু মেলেনি।');

  let longest: LocationBlock | null = null;
  for (const l of locations) {
    if ((l.modifier === '' || l.modifier === '^~') && path.startsWith(l.pattern)) {
      if (!longest || l.pattern.length > longest.pattern.length) longest = l;
    }
  }
  if (longest) steps.push(`সবচেয়ে লম্বা মেলা prefix: "${longest.pattern}"। এটা মনে রাখা হলো।`);
  else steps.push('কোনো prefix মেলেনি।');

  if (longest?.modifier === '^~') {
    steps.push('এই prefix-এ "^~" আছে, তাই regex আর দেখা হয় না। এটাই।');
    return { winner: longest, steps };
  }

  for (const l of locations) {
    if ((l.modifier === '~' || l.modifier === '~*') && regexMatches(l, path)) {
      steps.push(`Regex "${l.modifier} ${l.pattern}" মিলেছে (file-এ প্রথম মেলা regex), তাই এটাই জিতল${longest ? `, "${longest.pattern}" হারল` : ''}।`);
      return { winner: l, steps };
    }
  }
  if (locations.some((l) => l.modifier === '~' || l.modifier === '~*')) steps.push('কোনো regex মেলেনি।');

  if (longest) {
    steps.push(`তাই মনে রাখা prefix "${longest.pattern}"-ই জিতল।`);
    return { winner: longest, steps };
  }
  steps.push('কোনো block মেলেনি: Nginx 404 দেবে।');
  return { winner: null, steps };
}

/**
 * The URI the app receives.
 * - proxy_pass without a URI part (http://app): the original URI, unchanged.
 * - proxy_pass with a URI part (http://app/ or http://app/v2/): the matched location prefix is replaced by that part.
 */
export function upstreamUri(uri: string, loc: LocationBlock): string | null {
  if (!loc.proxyPass) return null;
  const afterScheme = loc.proxyPass.replace(/^https?:\/\//, '');
  const slash = afterScheme.indexOf('/');
  if (slash === -1) return uri;
  const replacement = afterScheme.slice(slash);
  return replacement + uri.slice(loc.pattern.length);
}

/** The example server used in the lab. */
export function shopLocations(assetsCaret: boolean): LocationBlock[] {
  return [
    { id: 'health', modifier: '=', pattern: '/health', does: 'Load balancer-এর health check-এর জন্য সরাসরি 200, app-এ যায় না।' },
    { id: 'assets', modifier: assetsCaret ? '^~' : '', pattern: '/assets/', does: 'React build-এর hash করা file, এক বছরের cache।' },
    { id: 'images', modifier: '~*', pattern: '\\.(png|jpg|webp)$', does: 'যেকোনো জায়গার ছবি: 30 দিনের cache।' },
    { id: 'api', modifier: '', pattern: '/api/', does: 'Node.js app-এ পাঠায়।', proxyPass: 'http://shop_app' },
    { id: 'apiv2', modifier: '', pattern: '/api/v2/', does: 'নতুন v2 service-এ পাঠায়।', proxyPass: 'http://shop_v2/' },
    { id: 'root', modifier: '', pattern: '/', does: 'বাকি সব React Router-এর page: index.html।' },
  ];
}
