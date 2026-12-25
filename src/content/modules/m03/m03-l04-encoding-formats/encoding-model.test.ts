import { describe, expect, it } from 'vitest';
import {
  MAX_SAFE,
  base64Size,
  breakdown,
  byteCount,
  encodeAvro,
  encodeJson,
  encodeMsgpack,
  encodeProtobuf,
  jsNumberRoundTrip,
  resolveAvro,
  toHex,
  varint,
  zigzag,
  type ProductRecord,
} from './encoding-model';

const shoe: ProductRecord = { id: 42, name: 'Running shoe', price: 2499, tags: ['sports', 'sale'] };
const hex = (segs: ReturnType<typeof encodeJson>) => toHex(segs.flatMap((s) => s.bytes));

describe('varint and zigzag', () => {
  it('encodes small and multi-byte numbers', () => {
    expect(varint(42)).toEqual([0x2a]);
    expect(varint(2499)).toEqual([0xc3, 0x13]);
    expect(varint(300)).toEqual([0xac, 0x02]);
  });
  it('zigzags signed numbers', () => {
    expect([0, -1, 1, -2, 2].map(zigzag)).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('encoders match the real libraries', () => {
  // Expected bytes were produced by JSON.stringify, @msgpack/msgpack, protobufjs and avsc
  it('JSON is 69 bytes and covers every character', () => {
    const segs = encodeJson(shoe);
    expect(byteCount(segs)).toBe(69);
    expect(new TextDecoder().decode(new Uint8Array(segs.flatMap((s) => s.bytes)))).toBe(JSON.stringify(shoe));
  });
  it('MessagePack is 50 bytes', () => {
    expect(hex(encodeMsgpack(shoe))).toBe(
      '84 a2 69 64 2a a4 6e 61 6d 65 ac 52 75 6e 6e 69 6e 67 20 73 68 6f 65 a5 70 72 69 63 65 cd 09 c3 a4 74 61 67 73 92 a6 73 70 6f 72 74 73 a4 73 61 6c 65',
    );
  });
  it('Protocol Buffers is 33 bytes', () => {
    expect(hex(encodeProtobuf(shoe))).toBe('08 2a 12 0c 52 75 6e 6e 69 6e 67 20 73 68 6f 65 18 c3 13 22 06 73 70 6f 72 74 73 22 04 73 61 6c 65');
  });
  it('Avro is 30 bytes', () => {
    expect(hex(encodeAvro(shoe))).toBe('54 18 52 75 6e 6e 69 6e 67 20 73 68 6f 65 86 27 04 0c 73 70 6f 72 74 73 08 73 61 6c 65 00');
  });
  it('field names cost bytes only in the self-describing formats', () => {
    expect(breakdown(encodeJson(shoe)).name).toBeGreaterThan(20);
    expect(breakdown(encodeMsgpack(shoe)).name).toBe(3 + 5 + 6 + 5);
    expect(breakdown(encodeAvro(shoe)).name).toBe(0);
  });
  it('proto3 skips zero values and empty lists', () => {
    expect(byteCount(encodeProtobuf({ id: 0, name: 'x', price: 0, tags: [] }))).toBe(3);
  });
});

describe('JSON traps', () => {
  it('keeps safe integers and breaks above 2^53', () => {
    expect(jsNumberRoundTrip(MAX_SAFE).exact).toBe(true);
    const r = jsNumberRoundTrip(9007199254740993n);
    expect(r.exact).toBe(false);
    expect(r.parsed).toBe('9007199254740992');
  });
  it('base64 adds about a third', () => {
    expect(base64Size(3)).toBe(4);
    expect(base64Size(300_000)).toBe(400_000);
    expect(base64Size(1)).toBe(4);
  });
});

describe('Avro resolution', () => {
  const v1 = [{ name: 'id' }, { name: 'name' }, { name: 'price' }];
  const v2 = [{ name: 'id' }, { name: 'name' }, { name: 'price' }, { name: 'currency', defaultValue: 'BDT' }];
  const rec = { id: '42', name: 'Running shoe', price: '2499', currency: 'USD' };

  it('new reader fills a default for an old record (backward)', () => {
    const r = resolveAvro(v1, v2, rec);
    expect(r.ok).toBe(true);
    expect(r.notes.find((n) => n.field === 'currency')).toEqual({ field: 'currency', kind: 'default', value: 'BDT' });
  });
  it('old reader ignores the new field (forward)', () => {
    const r = resolveAvro(v2, v1, rec);
    expect(r.ok).toBe(true);
    expect(r.notes.find((n) => n.field === 'currency')?.kind).toBe('ignored');
  });
  it('a new field without a default breaks old data', () => {
    const r = resolveAvro(v1, [...v1, { name: 'currency' }], rec);
    expect(r.ok).toBe(false);
  });
});
