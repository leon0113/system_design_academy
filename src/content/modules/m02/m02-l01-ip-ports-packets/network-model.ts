/**
 * Small, pure helpers for the IP, port and packet lesson: address parsing, CIDR ranges,
 * splitting a message into packets and an unreliable network that loses or reorders them.
 */

export const MTU = 1500;
export const HEADER_BYTES = 40; // IPv4 20 + TCP 20, without options
export const PAYLOAD_BYTES = MTU - HEADER_BYTES;

export function parseIPv4(text: string): number[] | null {
  const parts = text.trim().split('.');
  if (parts.length !== 4) return null;
  const nums = parts.map((p) => (/^\d{1,3}$/.test(p) ? Number(p) : NaN));
  return nums.every((n) => Number.isInteger(n) && n >= 0 && n <= 255) ? nums : null;
}

export type IpKind = 'invalid' | 'loopback' | 'private' | 'public';

export function classifyIPv4(text: string): IpKind {
  const ip = parseIPv4(text);
  if (!ip) return 'invalid';
  const [a, b] = ip as [number, number, number, number];
  if (a === 127) return 'loopback';
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return 'private';
  return 'public';
}

export const toBinary = (octets: number[]) => octets.map((n) => n.toString(2).padStart(8, '0'));

export interface CidrInfo {
  prefix: number;
  addresses: number;
  first: string;
  last: string;
}

/** Range covered by base/prefix. Addresses counted in full; clouds reserve a few in each subnet. */
export function cidr(base: string, prefix: number): CidrInfo | null {
  const ip = parseIPv4(base);
  if (!ip || prefix < 0 || prefix > 32) return null;
  const value = ip.reduce((acc, n) => acc * 256 + n, 0);
  const size = 2 ** (32 - prefix);
  const start = Math.floor(value / size) * size;
  const fmt = (v: number) => [24, 16, 8, 0].map((s) => Math.floor(v / 2 ** s) % 256).join('.');
  return { prefix, addresses: size, first: fmt(start), last: fmt(start + size - 1) };
}

export interface Packet {
  seq: number;
  bytes: number;
}

export function splitIntoPackets(totalBytes: number, payload = PAYLOAD_BYTES): Packet[] {
  const count = Math.max(1, Math.ceil(totalBytes / payload));
  return Array.from({ length: count }, (_, i) => ({ seq: i + 1, bytes: i === count - 1 ? totalBytes - payload * (count - 1) : payload }));
}

/** Deterministic pseudo-random numbers so a run can be replayed and tested. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Delivery {
  arrived: Packet[]; // in arrival order
  lost: number[]; // seq numbers
  inOrder: boolean;
  complete: boolean;
}

/** Each packet is lost with probability lossRate; with reorder on, each gets a random delay. */
export function deliver(packets: Packet[], lossRate: number, reorder: boolean, seed: number): Delivery {
  const r = rng(seed);
  const timed: { p: Packet; t: number }[] = [];
  const lost: number[] = [];
  packets.forEach((p, i) => {
    if (r() < lossRate) lost.push(p.seq);
    else timed.push({ p, t: i + (reorder ? r() * 4 : 0) });
  });
  timed.sort((x, y) => x.t - y.t);
  const arrived = timed.map((x) => x.p);
  const inOrder = arrived.every((p, i) => i === 0 || p.seq > arrived[i - 1]!.seq);
  return { arrived, lost, inOrder, complete: lost.length === 0 };
}
