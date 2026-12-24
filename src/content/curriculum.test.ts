import { describe, expect, it } from 'vitest';
import { allLessons, modules, problems, projects, suggestedOrder } from './curriculum.ts';

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Topics that need a motion video (CLAUDE.md section 8.2), mapped to the lesson that carries it. */
const VIDEO_LESSONS = [
  'm02-l10-request-journey', // DNS to response journey
  'm01-l11-vertical-horizontal-scaling',
  'm04-l04-health-checks-failover', // load balancer failover
  'm05-l09-btree-index',
  'm05-l08-lsm-tree',
  'm05-l20-replication-lag',
  'm05-l24-partitioning-sharding',
  'm10-l11-consistent-hashing',
  'm06-l08-cache-stampede', // cache-aside and cache stampede
  'm07-l04-retry-dead-letter-queue', // message queue and DLQ
  'm07-l07-kafka',
  'm08-l04-scaling-websockets',
  'm09-l02-token-leaky-bucket', // rate limiting algorithms
  'm09-l07-race-conditions', // race condition and locking
  'm05-l16-write-skew-phantoms', // isolation anomalies
  'm10-l07-cap-pacelc',
  'm05-l22-leaderless-quorum', // quorum
  'm10-l13-raft',
  'm10-l15-saga', // two-phase commit vs saga
  'm10-l16-outbox',
  'm12-l03-circuit-breaker',
  'm13-l11-windows-event-time',
  'm14-l03-oauth2',
  'm15-l04-deployment-strategies', // zero-downtime deployment
  'm16-l04-vector-search-ann', // embeddings and vector search
  'm16-l05-rag-pipeline',
  'm16-l10-agent-loop',
  'm16-l24-gpu-batching-kv-cache',
];

describe('curriculum', () => {
  it('has unique, well-formed ids', () => {
    expect(new Set(suggestedOrder).size).toBe(suggestedOrder.length);
    for (const id of suggestedOrder) expect(id, id).toMatch(ID);
  });

  it('prefixes every lesson id with its module id', () => {
    for (const module of modules) {
      module.lessons.forEach((lesson, index) => {
        expect(lesson.id.startsWith(`${module.id}-l${String(index + 1).padStart(2, '0')}-`), lesson.id).toBe(true);
      });
    }
  });

  it('only uses prerequisites that come earlier in the suggested order', () => {
    const position = new Map(suggestedOrder.map((id, i) => [id, i]));
    const items = [...allLessons, ...problems, ...projects];
    for (const item of items) {
      for (const prerequisite of item.prerequisites) {
        const at = position.get(prerequisite);
        expect(at, `${item.id} -> ${prerequisite} (unknown)`).toBeDefined();
        expect(at! < position.get(item.id)!, `${item.id} -> ${prerequisite} (not earlier)`).toBe(true);
      }
    }
  });

  it('keeps every lesson between 10 and 20 minutes', () => {
    for (const lesson of allLessons) {
      expect(lesson.minutes >= 10 && lesson.minutes <= 20, lesson.id).toBe(true);
    }
  });

  it('flags exactly the required video topics', () => {
    const flagged = allLessons.filter((l) => l.video).map((l) => l.id).sort();
    expect(flagged).toEqual([...VIDEO_LESSONS].sort());
  });

  it('has 17 modules, 53 problems and 6 projects', () => {
    expect(modules).toHaveLength(17);
    expect(problems).toHaveLength(53);
    expect(problems.map((p) => p.number)).toEqual(Array.from({ length: 53 }, (_, i) => i + 1));
    expect(projects).toHaveLength(6);
  });

  it('starts every problem with the interview framework lesson', () => {
    for (const p of problems) expect(p.prerequisites[0], p.id).toBe('m17-l01-interview-framework');
  });
});
