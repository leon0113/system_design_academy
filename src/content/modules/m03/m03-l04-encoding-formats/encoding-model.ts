/**
 * Byte-level encoders for one fixed record shape, used by the encoding lab.
 * Simplified on purpose: only the types this lesson needs (small objects,
 * non-negative 32-bit integers, short UTF-8 strings, string lists).
 * The scratch scripts that generate the lesson samples check these bytes
 * against the real libraries (@msgpack/msgpack, protobufjs, avsc).
 */

export interface ProductRecord {
  id: number;
  name: string;
  price: number;
  tags: string[];
}

/** What a group of bytes means: shown with a label and a color in the lab. */
export type PartKind = 'structure' | 'name' | 'length' | 'value';

export interface Segment {
  kind: PartKind;
  bytes: number[];
  note: string;
}

export type FormatId = 'json' | 'msgpack' | 'protobuf' | 'avro';

const utf8 = (s: string) => Array.from(new TextEncoder().encode(s));

/** Unsigned LEB128 varint, used by Protocol Buffers and (after zigzag) by Avro. */
export function varint(n: number): number[] {
  if (!Number.isInteger(n) || n < 0) throw new Error('varint expects a non-negative integer');
  const out: number[] = [];
  let v = n;
  while (v >= 0x80) {
    out.push((v % 0x80) | 0x80);
    v = Math.floor(v / 0x80);
  }
  out.push(v);
  return out;
}

/** Zigzag maps signed to unsigned so small negatives stay small: 0→0, -1→1, 1→2, -2→3. */
export function zigzag(n: number): number {
  return n >= 0 ? n * 2 : -n * 2 - 1;
}

export function encodeJson(r: ProductRecord): Segment[] {
  const text = JSON.stringify(r);
  // Split the text so the lab can color names and values
  const segs: Segment[] = [];
  const re = /("(?:[^"\\]|\\.)*")(\s*:)?|([{}[\],])|([^"{}[\],:]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m[1] && m[2]) {
      segs.push({ kind: 'name', bytes: utf8(m[1] + m[2]), note: `field-এর নাম ${m[1]}` });
    } else if (m[1]) {
      segs.push({ kind: 'value', bytes: utf8(m[1]), note: `লেখা ${m[1]}` });
    } else if (m[3]) {
      segs.push({ kind: 'structure', bytes: utf8(m[3]), note: 'বন্ধনী বা কমা' });
    } else if (m[4]) {
      segs.push({ kind: 'value', bytes: utf8(m[4]), note: `সংখ্যা, অঙ্ক হিসেবে লেখা: ${m[4]}` });
    }
  }
  return segs;
}

function msgpackStr(s: string): number[] {
  const b = utf8(s);
  if (b.length < 32) return [0xa0 | b.length, ...b];
  if (b.length < 256) return [0xd9, b.length, ...b];
  throw new Error('string too long for this simplified encoder');
}

function msgpackUint(n: number): number[] {
  if (n < 128) return [n];
  if (n < 256) return [0xcc, n];
  if (n < 65536) return [0xcd, n >> 8, n & 0xff];
  return [0xce, (n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
}

export function encodeMsgpack(r: ProductRecord): Segment[] {
  const segs: Segment[] = [{ kind: 'structure', bytes: [0x80 | 4], note: 'object, 4টা field' }];
  const field = (name: string, value: Segment[]) => {
    const nb = msgpackStr(name);
    segs.push({ kind: 'name', bytes: nb, note: `field-এর নাম "${name}" (প্রথম byte: লেখা, ${nb.length - 1} byte)` });
    segs.push(...value);
  };
  field('id', [{ kind: 'value', bytes: msgpackUint(r.id), note: `সংখ্যা ${r.id}` }]);
  const name = msgpackStr(r.name);
  field('name', [{ kind: 'value', bytes: name, note: `লেখা "${r.name}" (প্রথম byte-এ ধরন আর দৈর্ঘ্য)` }]);
  field('price', [{ kind: 'value', bytes: msgpackUint(r.price), note: `সংখ্যা ${r.price}` }]);
  if (r.tags.length > 15) throw new Error('too many tags for this simplified encoder');
  field('tags', [
    { kind: 'structure', bytes: [0x90 | r.tags.length], note: `তালিকা, ${r.tags.length}টা জিনিস` },
    ...r.tags.map((t): Segment => ({ kind: 'value', bytes: msgpackStr(t), note: `লেখা "${t}"` })),
  ]);
  return segs;
}

/** Protocol Buffers: key = (field number << 3) | wire type. 0 = varint, 2 = length-delimited. */
export function encodeProtobuf(r: ProductRecord): Segment[] {
  const segs: Segment[] = [];
  const intField = (num: number, label: string, v: number) => {
    if (v === 0) return; // proto3 does not write default values
    segs.push({ kind: 'name', bytes: varint((num << 3) | 0), note: `field ${num} (${label}), ধরন varint` });
    segs.push({ kind: 'value', bytes: varint(v), note: `মান ${v}` });
  };
  const strField = (num: number, label: string, s: string) => {
    const b = utf8(s);
    segs.push({ kind: 'name', bytes: varint((num << 3) | 2), note: `field ${num} (${label}), ধরন length-delimited` });
    segs.push({ kind: 'length', bytes: varint(b.length), note: `দৈর্ঘ্য ${b.length} byte` });
    segs.push({ kind: 'value', bytes: b, note: `লেখা "${s}"` });
  };
  intField(1, 'id', r.id);
  if (r.name) strField(2, 'name', r.name);
  intField(3, 'price', r.price);
  for (const t of r.tags) strField(4, 'tags', t);
  return segs;
}

/** Avro: values only, in schema order. No names, no field numbers, no types. */
export function encodeAvro(r: ProductRecord): Segment[] {
  const str = (s: string, label: string): Segment[] => {
    const b = utf8(s);
    return [
      { kind: 'length', bytes: varint(zigzag(b.length)), note: `${label}: দৈর্ঘ্য ${b.length}` },
      { kind: 'value', bytes: b, note: `লেখা "${s}"` },
    ];
  };
  const segs: Segment[] = [
    { kind: 'value', bytes: varint(zigzag(r.id)), note: `id = ${r.id} (zigzag varint)` },
    ...str(r.name, 'name'),
    { kind: 'value', bytes: varint(zigzag(r.price)), note: `price = ${r.price} (zigzag varint)` },
  ];
  if (r.tags.length > 0) {
    segs.push({ kind: 'structure', bytes: varint(zigzag(r.tags.length)), note: `tags: এই খণ্ডে ${r.tags.length}টা জিনিস` });
    r.tags.forEach((t) => segs.push(...str(t, 'tag')));
  }
  segs.push({ kind: 'structure', bytes: [0], note: 'tags তালিকা শেষ' });
  return segs;
}

export const ENCODERS: Record<FormatId, (r: ProductRecord) => Segment[]> = {
  json: encodeJson,
  msgpack: encodeMsgpack,
  protobuf: encodeProtobuf,
  avro: encodeAvro,
};

export const byteCount = (segs: Segment[]) => segs.reduce((n, s) => n + s.bytes.length, 0);

/** Bytes per kind, for the bar in the lab. */
export function breakdown(segs: Segment[]): Record<PartKind, number> {
  const out: Record<PartKind, number> = { structure: 0, name: 0, length: 0, value: 0 };
  for (const s of segs) out[s.kind] += s.bytes.length;
  return out;
}

export const toHex = (bytes: number[]) => bytes.map((b) => b.toString(16).padStart(2, '0')).join(' ');

/* ------------------------------------------------------------------ */
/* JSON traps                                                           */
/* ------------------------------------------------------------------ */

/** What a JavaScript JSON.parse gives back for an integer id written as a JSON number. */
export function jsNumberRoundTrip(id: bigint): { parsed: string; exact: boolean; diff: bigint } {
  const parsed = BigInt(Number(id));
  return { parsed: parsed.toString(), exact: parsed === id, diff: parsed - id };
}

export const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER); // 2^53 - 1

/** Base64 writes every 3 bytes as 4 characters, padding the last group. */
export function base64Size(bytes: number): number {
  return 4 * Math.ceil(bytes / 3);
}

/* ------------------------------------------------------------------ */
/* Avro schema resolution                                               */
/* ------------------------------------------------------------------ */

export interface AvroField {
  name: string;
  defaultValue?: string;
}

export type ResolveNote =
  | { field: string; kind: 'copied'; value: string }
  | { field: string; kind: 'ignored'; value: string }
  | { field: string; kind: 'default'; value: string }
  | { field: string; kind: 'error' };

/**
 * Avro reads with two schemas: the writer's (how the bytes were made) and the reader's
 * (what the code expects). Fields are matched by name.
 */
export function resolveAvro(writer: AvroField[], reader: AvroField[], record: Record<string, string>): { ok: boolean; notes: ResolveNote[] } {
  const notes: ResolveNote[] = [];
  const writerNames = new Set(writer.map((f) => f.name));
  const readerNames = new Set(reader.map((f) => f.name));
  for (const f of reader) {
    if (writerNames.has(f.name)) notes.push({ field: f.name, kind: 'copied', value: record[f.name] ?? '' });
    else if (f.defaultValue !== undefined) notes.push({ field: f.name, kind: 'default', value: f.defaultValue });
    else notes.push({ field: f.name, kind: 'error' });
  }
  for (const f of writer) {
    if (!readerNames.has(f.name)) notes.push({ field: f.name, kind: 'ignored', value: record[f.name] ?? '' });
  }
  return { ok: notes.every((n) => n.kind !== 'error'), notes };
}
