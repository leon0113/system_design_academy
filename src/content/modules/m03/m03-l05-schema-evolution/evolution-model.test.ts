import { describe, expect, it } from 'vitest';
import { RULES, deployMix, deployOrder, lostFields, oldCodeUpdate, type Change, type Format } from './evolution-model';

describe('compatibility rules', () => {
  it('adding a field with a default is safe everywhere', () => {
    for (const f of ['protobuf', 'avro', 'json'] as Format[]) {
      expect(RULES[f]['add-default']).toMatchObject({ backward: 'ok', forward: 'ok' });
    }
  });
  it('rename is free only where names are not in the data', () => {
    expect(RULES.protobuf.rename.forward).toBe('ok');
    expect(RULES.avro.rename).toMatchObject({ backward: 'ok', forward: 'break' });
    expect(RULES.json.rename.backward).toBe('break');
  });
  it('reusing a number or name breaks both ways', () => {
    for (const f of ['protobuf', 'avro', 'json'] as Format[]) {
      expect(RULES[f].reuse).toMatchObject({ backward: 'break', forward: 'break' });
    }
  });
  it('every format has a rule and an explanation for every change', () => {
    const changes: Change[] = ['add-default', 'add-required', 'remove-default', 'remove-required', 'rename', 'widen', 'reuse'];
    for (const f of ['protobuf', 'avro', 'json'] as Format[]) for (const c of changes) expect(RULES[f][c].why.length).toBeGreaterThan(10);
  });
});

describe('deploy order', () => {
  it('maps the two directions to who goes first', () => {
    expect(deployOrder(RULES.avro['add-default'])).toContain('যেকোনো');
    expect(deployOrder(RULES.avro['add-required'])).toContain('writer');
    expect(deployOrder(RULES.avro['remove-required'])).toContain('reader');
    expect(deployOrder(RULES.protobuf.reuse)).toContain('expand');
  });
});

describe('rolling deploy mix', () => {
  it('half upgraded: a quarter of reads are old code reading new data', () => {
    expect(deployMix(4, 2, 1000)).toEqual({ oldReadsOld: 250, oldReadsNew: 250, newReadsOld: 250, newReadsNew: 250 });
  });
  it('one of four upgraded', () => {
    expect(deployMix(4, 1, 1000)).toEqual({ oldReadsOld: 563, oldReadsNew: 188, newReadsOld: 188, newReadsNew: 63 });
  });
  it('no mixing before and after', () => {
    expect(deployMix(4, 0, 1000).oldReadsNew).toBe(0);
    expect(deployMix(4, 4, 1000).newReadsNew).toBe(1000);
  });
});

describe('old code updating a newer record', () => {
  const doc = { _id: 42, name: 'Running shoe', price: 2499, discount: 10 };
  const known = ['_id', 'name', 'price'];
  it('replacing with known fields loses the new one', () => {
    const after = oldCodeUpdate(doc, known, 'price', 1999, 'replace-known');
    expect(after).toEqual({ _id: 42, name: 'Running shoe', price: 1999 });
    expect(lostFields(doc, after)).toEqual(['discount']);
  });
  it('keeping unknown fields or setting one field keeps it', () => {
    expect(oldCodeUpdate(doc, known, 'price', 1999, 'keep-unknown').discount).toBe(10);
    expect(lostFields(doc, oldCodeUpdate(doc, known, 'price', 1999, 'set-field'))).toEqual([]);
  });
});
