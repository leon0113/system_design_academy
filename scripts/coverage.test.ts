import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { suggestedOrder } from '../src/content/curriculum.ts';

const ROOT = resolve(import.meta.dirname, '..');
const coverage = readFileSync(join(ROOT, 'docs', 'COVERAGE.md'), 'utf8');

describe('COVERAGE.md', () => {
  it('only references lesson, problem and project ids that exist', () => {
    const known = new Set(suggestedOrder);
    const prefixes = new Set(suggestedOrder.map((id) => id.split('-').slice(0, 2).join('-')));
    const missing: string[] = [];
    for (const [, id] of coverage.matchAll(/`((?:m\d{2}-l\d{2}|p\d{2}|proj\d{2})(?:-[a-z0-9-]+)?)`/g)) {
      if (!id) continue;
      const isPrefixOnly = /^m\d{2}-l\d{2}$/.test(id);
      if (isPrefixOnly ? !prefixes.has(id) : !known.has(id)) missing.push(id);
    }
    expect(missing).toEqual([]);
  });

  it('gives a reason for every skipped or merged row', () => {
    for (const line of coverage.split('\n')) {
      if (!/^\| (DDIA|SDI) \|/.test(line)) continue;
      const cells = line.split('|').map((c) => c.trim());
      const status = cells.at(-2) ?? '';
      if (/^(skipped|merged)$/.test(status)) throw new Error(`no reason: ${line}`);
    }
  });

  it('maps every book chapter', () => {
    for (let chapter = 1; chapter <= 12; chapter += 1) {
      expect(coverage, `DDIA ${chapter}`).toMatch(new RegExp(`\\| DDIA \\| ${chapter} `));
    }
    for (let chapter = 1; chapter <= 16; chapter += 1) {
      expect(coverage, `SDI ${chapter}`).toMatch(new RegExp(`\\| SDI \\| ${chapter} `));
    }
  });
});
