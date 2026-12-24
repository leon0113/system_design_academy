import { describe, expect, it } from 'vitest';
import { cidr, classifyIPv4, deliver, parseIPv4, splitIntoPackets, toBinary } from './network-model';

describe('addresses', () => {
  it('parses and rejects IPv4 text', () => {
    expect(parseIPv4('10.0.1.25')).toEqual([10, 0, 1, 25]);
    expect(parseIPv4('300.1.2.3')).toBeNull();
    expect(parseIPv4('10.0.1')).toBeNull();
    expect(parseIPv4('1.2.3.x')).toBeNull();
  });
  it('classifies private, public and loopback', () => {
    expect(classifyIPv4('10.0.1.25')).toBe('private');
    expect(classifyIPv4('172.20.0.1')).toBe('private');
    expect(classifyIPv4('172.32.0.1')).toBe('public');
    expect(classifyIPv4('192.168.0.105')).toBe('private');
    expect(classifyIPv4('127.0.0.1')).toBe('loopback');
    expect(classifyIPv4('203.0.113.10')).toBe('public');
    expect(classifyIPv4('abc')).toBe('invalid');
  });
  it('shows octets in binary', () => {
    expect(toBinary([10, 0, 1, 25])).toEqual(['00001010', '00000000', '00000001', '00011001']);
  });
  it('computes CIDR ranges', () => {
    expect(cidr('10.0.1.25', 24)).toEqual({ prefix: 24, addresses: 256, first: '10.0.1.0', last: '10.0.1.255' });
    expect(cidr('10.0.0.0', 16)?.addresses).toBe(65536);
    expect(cidr('10.0.1.25', 32)?.first).toBe('10.0.1.25');
    expect(cidr('10.0.1.25', 33)).toBeNull();
  });
});

describe('packets', () => {
  it('splits a message into 1,460-byte packets', () => {
    const p = splitIntoPackets(20_000);
    expect(p).toHaveLength(14);
    expect(p.at(-1)!.bytes).toBe(20_000 - 13 * 1460);
    expect(splitIntoPackets(300)).toEqual([{ seq: 1, bytes: 300 }]);
  });
  it('a perfect network delivers everything in order', () => {
    const d = deliver(splitIntoPackets(20_000), 0, false, 1);
    expect(d.complete && d.inOrder).toBe(true);
  });
  it('loss and reorder are reproducible with the same seed', () => {
    const a = deliver(splitIntoPackets(200_000), 0.1, true, 7);
    const b = deliver(splitIntoPackets(200_000), 0.1, true, 7);
    expect(a).toEqual(b);
    expect(a.lost.length).toBeGreaterThan(0);
    expect(a.inOrder).toBe(false);
    expect(a.arrived.length + a.lost.length).toBe(137);
  });
});
