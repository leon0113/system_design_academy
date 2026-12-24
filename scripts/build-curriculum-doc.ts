/**
 * Generates docs/CURRICULUM.md from src/content/curriculum.ts.
 *   npm run curriculum
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { allLessons, modules, problems, projects, type BookSource } from '../src/content/curriculum.ts';

const ROOT = resolve(import.meta.dirname, '..');
const LEVEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' } as const;
const DIFFICULTY = { easy: 'Easy', medium: 'Medium', hard: 'Hard', ai: 'AI' } as const;

/** Where the running e-commerce app stands at the end of each module (CLAUDE.md section 5.3). */
const RUNNING_EXAMPLE: Record<string, string> = {
  m01: '100 user, এক server → database আলাদা server-এ → বেশি server যোগ করার প্রস্তুতি',
  m02: 'Domain, HTTPS, Nginx reverse proxy, static file CDN থেকে',
  m03: 'পরিষ্কার REST API, cursor pagination, idempotent order API, payment webhook',
  m04: 'Load balancer-এর পেছনে কয়েকটা app server, health check সহ',
  m05: 'Index করা database, transaction-সহ order, read replica, পরে order table shard করা',
  m06: 'Product page Redis cache থেকে, stampede protection সহ',
  m07: 'Email, invoice আর inventory update queue-তে, retry আর DLQ সহ',
  m08: 'Order status live update, admin dashboard-এ real-time order feed',
  m09: 'Flash sale-এর জন্য rate limit, auto scaling, load test; capstone-এ কয়েক লাখ concurrent user',
  m10: 'Order আর payment service-এর মধ্যে saga আর outbox',
  m11: 'Modular monolith, তারপর যেখানে দরকার সেখানে আলাদা service',
  m12: 'Timeout, circuit breaker, backup, multi-region failover',
  m13: 'Product image object storage-এ, product search Elasticsearch-এ, sales analytics warehouse-এ',
  m14: 'Login, role-ভিত্তিক admin, secret management, audit log',
  m15: 'Docker, CI/CD, canary deploy, dashboard আর alert',
  m16: 'AI shopping assistant: RAG দিয়ে product প্রশ্নের উত্তর, tool calling দিয়ে order খোঁজা',
  m17: 'পুরো design-টা interview-এর মতো করে ব্যাখ্যা করা',
};

function sources(list: BookSource[]): string {
  return list.length === 0 ? 'not in books' : list.join(', ');
}

const lines: string[] = [];
lines.push('# Curriculum', '');
lines.push('> Generated from `src/content/curriculum.ts` by `npm run curriculum`. Edit that file, not this one.', '');
lines.push(`**${allLessons.length} lessons** in ${modules.length} modules, **${problems.length} design problems**, **${projects.length} build projects**. ${allLessons.filter((l) => l.video).length} lessons have a motion video.`, '');
lines.push('Order shown is the suggested order. No lesson is locked. ⭐ = high priority. Prerequisites always come earlier in this order.', '');
lines.push('**Source:** `DDIA` = Designing Data-Intensive Applications, `SDI` = System Design Interview (Alex Xu, 2nd ed.), `not in books` = taught from reliable knowledge and official docs.', '');

for (const module of modules) {
  const minutes = module.lessons.reduce((sum, l) => sum + l.minutes, 0);
  lines.push(`## ${module.id.toUpperCase()} ${module.title}${module.priority ? ' ⭐' : ''}`, '');
  lines.push(`${module.lessons.length} lessons, about ${minutes} minutes.`, '');
  lines.push(`**Running example at the end:** ${RUNNING_EXAMPLE[module.id] ?? ''}`, '');
  lines.push('| # | ID | Title | Level | Min | Prerequisites | Video | Source |');
  lines.push('|---|---|---|---|---|---|---|---|');
  module.lessons.forEach((l, i) => {
    const prereqs = l.prerequisites.length > 0 ? l.prerequisites.map((p) => `\`${p}\``).join('<br>') : '—';
    lines.push(`| ${i + 1} | \`${l.id}\` | ${l.title} | ${LEVEL[l.level]} | ${l.minutes} | ${prereqs} | ${l.video ? 'Yes' : ''} | ${sources(l.sources)} |`);
  });
  lines.push('');
}

lines.push('## Design problems', '');
lines.push('Every problem page follows the 11-part order in CLAUDE.md section 10 Part B, ending with a 45-minute practice mode.', '');
lines.push('| # | ID | Problem | Difficulty | Prerequisites | Source |');
lines.push('|---|---|---|---|---|---|');
for (const p of problems) {
  lines.push(`| ${p.number} | \`${p.id}\` | ${p.title}${p.priority ? ' ⭐' : ''} | ${DIFFICULTY[p.difficulty]} | ${p.prerequisites.map((x) => `\`${x}\``).join('<br>')} | ${sources(p.sources)} |`);
}
lines.push('');

lines.push('## Build projects', '');
lines.push('Build guides for Express + TypeScript modular-monolith backends. The app does not contain these backends.', '');
lines.push('| # | ID | Project | Focus | Prerequisites |');
lines.push('|---|---|---|---|---|');
for (const p of projects) {
  lines.push(`| ${p.number} | \`${p.id}\` | ${p.title} | ${p.focus} | ${p.prerequisites.map((x) => `\`${x}\``).join('<br>')} |`);
}
lines.push('');

lines.push('## Build order', '');
lines.push('The suggested reading order above is not the build order. Build phases follow CLAUDE.md section 13:', '');
lines.push('1. Phase 3: `m01-l11-vertical-horizontal-scaling` alone, as the quality sample.');
lines.push('2. Phase 4: M01-M09 and M14, in the order above.');
lines.push('3. Phase 5: M17, then the ⭐ non-AI problems. When a problem needs a lesson from a later phase (for example `m10-l11-consistent-hashing` for p06), that lesson is built first, in full, and the move is noted in `PROGRESS.md`.');
lines.push('4. Phase 6: remaining M10-M13 and M15.');
lines.push('5. Phase 7: M16, then all AI problems (including the ⭐ AI problems p38, p39, p40, p45, which need M16).');
lines.push('6. Phase 8: remaining problems and the six project guides.');
lines.push('');

writeFileSync(join(ROOT, 'docs', 'CURRICULUM.md'), `${lines.join('\n')}\n`);

// Fill the generated "Not in books" list in COVERAGE.md.
const coveragePath = join(ROOT, 'docs', 'COVERAGE.md');
const START = '<!-- generated:not-in-books:start -->';
const END = '<!-- generated:not-in-books:end -->';
const coverage = readFileSync(coveragePath, 'utf8');
const startAt = coverage.indexOf(START);
const endAt = coverage.indexOf(END);
if (startAt === -1 || endAt === -1) throw new Error('COVERAGE.md is missing the not-in-books markers');
const notInBooks = [
  '| Lesson ID | Title | Status |',
  '|---|---|---|',
  ...allLessons.filter((l) => l.sources.length === 0).map((l) => `| \`${l.id}\` | ${l.title} | not in books |`),
  ...problems.filter((p) => p.sources.length === 0).map((p) => `| \`${p.id}\` | ${p.title} | not in books |`),
  ...projects.map((p) => `| \`${p.id}\` | ${p.title} (build guide) | not in books |`),
];
writeFileSync(coveragePath, `${coverage.slice(0, startAt + START.length)}\n${notInBooks.join('\n')}\n${coverage.slice(endAt)}`);
console.log(`Wrote docs/CURRICULUM.md: ${allLessons.length} lessons, ${problems.length} problems, ${projects.length} projects.`);
