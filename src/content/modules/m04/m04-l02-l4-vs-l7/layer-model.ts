// Pure model: how an L4 and an L7 load balancer split the same traffic,
// and what each one can see. Numbers follow code sample 3.

export type Scenario = 'apps' | 'browsers';

/** Requests per second of each client. Each client holds one connection. */
export function clientRates(scenario: Scenario): number[] {
  if (scenario === 'apps') return [400, 300, 100, 100, 50, 50];
  // 60 browsers, 1 to 10 requests per second, many short connections
  return Array.from({ length: 60 }, (_, i) => 1 + ((i * 7) % 10));
}

export interface SplitInput {
  scenario: Scenario;
  /** Servers in the pool now */
  servers: number;
  /** Servers when the connections were opened */
  initialServers: number;
  /** Clients have reconnected since the pool changed */
  reconnected: boolean;
}

export interface Split {
  l4: number[];
  l7: number[];
  total: number;
  /** Busiest server divided by the fair share */
  l4Imbalance: number;
}

export function split(input: SplitInput): Split {
  const rates = clientRates(input.scenario);
  const total = rates.reduce((a, b) => a + b, 0);
  // Browsers open new connections all the time, so they spread over the current pool anyway
  const spreadOver = input.reconnected || input.scenario === 'browsers' ? input.servers : Math.min(input.initialServers, input.servers);
  const l4 = new Array<number>(input.servers).fill(0);
  rates.forEach((rps, i) => {
    const s = i % spreadOver;
    l4[s] = (l4[s] ?? 0) + rps;
  });
  const l7 = new Array<number>(input.servers).fill(total / input.servers);
  return { l4, l7, total, l4Imbalance: Math.max(...l4) / (total / input.servers) };
}

/* ------------------------------------------------------------------ */
/* What each load balancer can see and do                               */
/* ------------------------------------------------------------------ */

export type LbKind = 'l4' | 'l4tls' | 'l7';

export const LB_KINDS: { value: LbKind; label: string }[] = [
  { value: 'l4', label: 'L4, সাধারণ HTTP' },
  { value: 'l4tls', label: 'L4, HTTPS সোজা server পর্যন্ত (TLS passthrough)' },
  { value: 'l7', label: 'L7, HTTPS load balancer-এ খোলা' },
];

export type Visibility = 'yes' | 'no' | 'partly';

export interface Field {
  id: string;
  label: string;
  seen: Record<LbKind, Visibility>;
  note: string;
}

export const FIELDS: Field[] = [
  { id: 'ip', label: 'Client-এর IP আর port', seen: { l4: 'yes', l4tls: 'yes', l7: 'yes' }, note: 'সবাই দেখে, কারণ এটা IP আর TCP header-এ।' },
  { id: 'sni', label: 'TLS-এর host নাম (SNI)', seen: { l4: 'no', l4tls: 'partly', l7: 'yes' }, note: 'TLS-এর শুরুর বার্তায় খোলা লেখা থাকে; কিছু L4 এটা পড়ে domain অনুযায়ী পাঠায়।' },
  { id: 'path', label: 'URL path (/api/orders)', seen: { l4: 'partly', l4tls: 'no', l7: 'yes' }, note: 'সাধারণ HTTP-তে byte-এ লেখা থাকে, কিন্তু L4 সেটা পড়ে না; HTTPS-এ encrypted।' },
  { id: 'headers', label: 'Header আর cookie', seen: { l4: 'partly', l4tls: 'no', l7: 'yes' }, note: 'L7-ই শুধু পড়ে, বদলায়, যোগ করে (X-Forwarded-For, request id)।' },
  { id: 'status', label: 'Response-এর status (500, 503)', seen: { l4: 'no', l4tls: 'no', l7: 'yes' }, note: 'L7 500 দেখে অন্য server-এ আবার চেষ্টা করতে পারে।' },
];

export interface Feature {
  id: string;
  label: string;
  can: Record<LbKind, boolean>;
}

export const FEATURES: Feature[] = [
  { id: 'route', label: 'Path বা host দেখে আলাদা pool-এ পাঠানো', can: { l4: false, l4tls: false, l7: true } },
  { id: 'perRequest', label: 'এক connection-এর request আলাদা server-এ (HTTP/2, gRPC)', can: { l4: false, l4tls: false, l7: true } },
  { id: 'cookie', label: 'Cookie দিয়ে sticky session', can: { l4: false, l4tls: false, l7: true } },
  { id: 'udp', label: 'UDP বা HTTP ছাড়া অন্য protocol (database, game, DNS)', can: { l4: true, l4tls: true, l7: false } },
  { id: 'e2e', label: 'Server পর্যন্ত encryption না খুলে পৌঁছানো', can: { l4: false, l4tls: true, l7: false } },
  { id: 'cheap', label: 'প্রতি connection-এ খুব কম CPU আর latency', can: { l4: true, l4tls: true, l7: false } },
];
