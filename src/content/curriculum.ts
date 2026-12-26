/**
 * Single source of truth for the course order.
 * docs/CURRICULUM.md is generated from this file: `npm run curriculum`.
 * A lesson appears in the app only after its folder exists and passes `npm run validate`.
 */
import type { Level } from '../lib/content-types.ts';

export type BookSource = 'DDIA' | 'SDI';

export interface CurriculumLesson {
  id: string;
  title: string;
  level: Level;
  minutes: number;
  prerequisites: string[];
  video: boolean;
  /** Books whose ideas this lesson teaches. Empty means "not in books". */
  sources: BookSource[];
}

export interface CurriculumModule {
  id: string;
  title: string;
  titleBn: string;
  priority: boolean;
  lessons: CurriculumLesson[];
}

export type ProblemDifficulty = 'easy' | 'medium' | 'hard' | 'ai';

export interface CurriculumProblem {
  id: string;
  number: number;
  title: string;
  difficulty: ProblemDifficulty;
  priority: boolean;
  prerequisites: string[];
  sources: BookSource[];
}

export interface CurriculumProject {
  id: string;
  number: number;
  title: string;
  focus: string;
  prerequisites: string[];
}

const B: Level = 'beginner';
const I: Level = 'intermediate';
const A: Level = 'advanced';

interface LessonOptions {
  video?: boolean;
  sources?: BookSource[];
}

function lesson(
  id: string,
  title: string,
  level: Level,
  minutes: number,
  prerequisites: string[],
  options: LessonOptions = {},
): CurriculumLesson {
  return { id, title, level, minutes, prerequisites, video: options.video ?? false, sources: options.sources ?? [] };
}

const DDIA: LessonOptions = { sources: ['DDIA'] };
const SDI: LessonOptions = { sources: ['SDI'] };
const BOTH: LessonOptions = { sources: ['DDIA', 'SDI'] };
const VIDEO = (sources: BookSource[] = []): LessonOptions => ({ video: true, sources });

export const modules: CurriculumModule[] = [
  {
    id: 'm01',
    title: 'Fundamentals',
    titleBn: 'ভিত্তি',
    priority: true,
    lessons: [
      lesson('m01-l01-one-server-app', 'একটা Server-এ পুরো App', B, 12, [], SDI),
      lesson('m01-l02-requirements', 'Functional আর Non-functional Requirements', B, 12, ['m01-l01-one-server-app']),
      lesson('m01-l03-reliability', 'Reliability: Fault আর Failure', B, 15, ['m01-l02-requirements'], DDIA),
      lesson('m01-l04-describing-load', 'Scalability: Load কীভাবে মাপি', B, 14, ['m01-l03-reliability'], DDIA),
      lesson('m01-l05-latency-throughput-percentiles', 'Latency, Throughput আর p95/p99', B, 18, ['m01-l04-describing-load'], DDIA),
      lesson('m01-l06-availability-nines', 'Availability আর Nines-এর হিসাব', B, 14, ['m01-l05-latency-throughput-percentiles'], SDI),
      lesson('m01-l07-maintainability', 'Maintainability: Operability, Simplicity, Evolvability', B, 16, ['m01-l03-reliability'], DDIA),
      lesson('m01-l08-estimation-numbers', 'Estimation-এর আগে যে সংখ্যাগুলো জানতে হয়', B, 15, ['m01-l05-latency-throughput-percentiles'], SDI),
      lesson('m01-l09-back-of-envelope', 'Back-of-the-envelope Estimation', I, 20, ['m01-l08-estimation-numbers', 'm01-l06-availability-nines'], SDI),
      lesson('m01-l10-separate-database', 'Database-কে আলাদা Server-এ নেওয়া', B, 12, ['m01-l01-one-server-app'], SDI),
      lesson('m01-l11-vertical-horizontal-scaling', 'Vertical vs Horizontal Scaling', B, 18, ['m01-l05-latency-throughput-percentiles', 'm01-l10-separate-database'], VIDEO(['DDIA', 'SDI'])),
      lesson('m01-l12-stateless-stateful', 'Stateless আর Stateful Service', B, 15, ['m01-l11-vertical-horizontal-scaling'], SDI),
      lesson('m01-l13-single-point-of-failure', 'Single Point of Failure', B, 13, ['m01-l11-vertical-horizontal-scaling', 'm01-l06-availability-nines']),
    ],
  },
  {
    id: 'm02',
    title: 'Networking',
    titleBn: 'Networking',
    priority: true,
    lessons: [
      lesson('m02-l01-ip-ports-packets', 'IP Address, Port আর Packet', B, 14, ['m01-l01-one-server-app']),
      lesson('m02-l02-dns', 'DNS: নাম থেকে IP', B, 15, ['m02-l01-ip-ports-packets']),
      lesson('m02-l03-tcp-udp', 'TCP আর UDP', B, 16, ['m02-l01-ip-ports-packets'], DDIA),
      lesson('m02-l04-http-basics', 'HTTP/1.1: Method, Status, Header', B, 16, ['m02-l03-tcp-udp']),
      lesson('m02-l05-http2-http3', 'HTTP/2 আর HTTP/3', I, 16, ['m02-l04-http-basics']),
      lesson('m02-l06-tls-https', 'TLS আর HTTPS', I, 16, ['m02-l04-http-basics']),
      lesson('m02-l07-forward-reverse-proxy', 'Forward Proxy আর Reverse Proxy', B, 12, ['m02-l04-http-basics']),
      lesson('m02-l08-nginx', 'Nginx হাতে-কলমে', I, 16, ['m02-l07-forward-reverse-proxy']),
      lesson('m02-l09-cdn', 'CDN: User-এর কাছাকাছি Content', B, 15, ['m02-l07-forward-reverse-proxy', 'm02-l02-dns'], SDI),
      lesson('m02-l10-request-journey', 'Browser থেকে Response: একটা Request-এর পুরো যাত্রা', B, 14, ['m02-l02-dns', 'm02-l06-tls-https', 'm02-l09-cdn'], VIDEO()),
    ],
  },
  {
    id: 'm03',
    title: 'API Design',
    titleBn: 'API Design',
    priority: true,
    lessons: [
      lesson('m03-l01-rest-api', 'REST API Design', B, 16, ['m02-l04-http-basics'], DDIA),
      lesson('m03-l02-graphql', 'GraphQL', I, 15, ['m03-l01-rest-api']),
      lesson('m03-l03-rpc-grpc', 'RPC আর gRPC', I, 16, ['m03-l01-rest-api'], DDIA),
      lesson('m03-l04-encoding-formats', 'Encoding: JSON থেকে Protocol Buffers আর Avro', I, 16, ['m03-l03-rpc-grpc'], DDIA),
      lesson('m03-l05-schema-evolution', 'Schema Evolution: Backward আর Forward Compatibility', I, 16, ['m03-l04-encoding-formats'], DDIA),
      lesson('m03-l06-pagination', 'Offset আর Cursor Pagination', B, 14, ['m03-l01-rest-api']),
      lesson('m03-l07-api-versioning', 'API Versioning', B, 12, ['m03-l05-schema-evolution']),
      lesson('m03-l08-idempotency', 'Idempotency', I, 15, ['m03-l01-rest-api']),
      lesson('m03-l09-webhooks', 'Webhooks', I, 14, ['m03-l08-idempotency']),
      lesson('m03-l10-api-gateway', 'API Gateway', I, 14, ['m03-l01-rest-api', 'm02-l07-forward-reverse-proxy']),
    ],
  },
  {
    id: 'm04',
    title: 'Load Balancing',
    titleBn: 'Load Balancing',
    priority: true,
    lessons: [
      lesson('m04-l01-why-load-balancer', 'Load Balancer কেন লাগে', B, 14, ['m01-l11-vertical-horizontal-scaling', 'm02-l07-forward-reverse-proxy'], SDI),
      lesson('m04-l02-l4-vs-l7', 'L4 vs L7 Load Balancer', I, 15, ['m04-l01-why-load-balancer', 'm02-l03-tcp-udp']),
      lesson('m04-l03-lb-algorithms', 'Round Robin, Least Connections, IP Hash', B, 16, ['m04-l01-why-load-balancer']),
      lesson('m04-l04-health-checks-failover', 'Health Check আর Failover', B, 15, ['m04-l03-lb-algorithms', 'm01-l13-single-point-of-failure'], VIDEO(['SDI'])),
      lesson('m04-l05-sticky-sessions', 'Sticky Session', I, 13, ['m04-l04-health-checks-failover', 'm01-l12-stateless-stateful']),
    ],
  },
  {
    id: 'm05',
    title: 'Databases',
    titleBn: 'Database',
    priority: true,
    lessons: [
      lesson('m05-l01-sql-vs-nosql', 'SQL vs NoSQL', B, 16, ['m01-l10-separate-database'], DDIA),
      lesson('m05-l02-data-relationships', 'Data Modeling: One-to-many, Many-to-many', B, 18, ['m05-l01-sql-vs-nosql'], DDIA),
      lesson('m05-l03-normalization-denormalization', 'Normalization আর Denormalization', B, 16, ['m05-l02-data-relationships'], BOTH),
      lesson('m05-l04-query-languages', 'Declarative Query: SQL আর Aggregation Pipeline', I, 15, ['m05-l02-data-relationships'], DDIA),
      lesson('m05-l05-graph-databases', 'Graph Database: সম্পর্ক ধরে হাঁটা', I, 17, ['m05-l04-query-languages', 'm05-l02-data-relationships'], DDIA),
      lesson('m05-l06-kv-widecolumn-timeseries', 'Key-Value, Wide-Column আর Time-Series Database', I, 18, ['m05-l01-sql-vs-nosql'], DDIA),
      lesson('m05-l07-log-and-hash-index', 'Database ভেতরে: Append-only Log আর Hash Index', I, 17, ['m05-l01-sql-vs-nosql', 'm01-l08-estimation-numbers'], DDIA),
      lesson('m05-l08-lsm-tree', 'SSTable আর LSM Tree', A, 19, ['m05-l07-log-and-hash-index'], VIDEO(['DDIA', 'SDI'])),
      lesson('m05-l09-btree-index', 'Indexing আর B-Tree', I, 20, ['m05-l07-log-and-hash-index', 'm05-l08-lsm-tree', 'm01-l08-estimation-numbers'], VIDEO(['DDIA'])),
      lesson('m05-l10-index-types', 'B-Tree vs LSM, আর অন্য Index-গুলো', I, 20, ['m05-l08-lsm-tree', 'm05-l09-btree-index'], DDIA),
      lesson('m05-l11-query-optimization', 'Query Optimization আর EXPLAIN', I, 20, ['m05-l10-index-types']),
      lesson('m05-l12-transactions-acid', 'Transaction, ACID আর BASE', I, 20, ['m05-l03-normalization-denormalization', 'm05-l09-btree-index', 'm03-l08-idempotency'], DDIA),
      lesson('m05-l13-read-committed', 'Isolation ১: Read Committed', I, 18, ['m05-l12-transactions-acid'], DDIA),
      lesson('m05-l14-snapshot-isolation', 'Isolation ২: Snapshot Isolation আর MVCC', A, 20, ['m05-l13-read-committed', 'm05-l10-index-types', 'm05-l09-btree-index'], DDIA),
      lesson('m05-l15-lost-updates-locking', 'Lost Update, Optimistic আর Pessimistic Locking', A, 20, ['m05-l14-snapshot-isolation', 'm05-l12-transactions-acid', 'm05-l13-read-committed'], DDIA),
      lesson('m05-l16-write-skew-phantoms', 'Write Skew আর Phantom', A, 20, ['m05-l15-lost-updates-locking', 'm05-l14-snapshot-isolation', 'm05-l12-transactions-acid'], VIDEO(['DDIA'])),
      lesson('m05-l17-serializability', 'Serializability: Serial Execution, 2PL, SSI', A, 20, ['m05-l16-write-skew-phantoms', 'm05-l15-lost-updates-locking', 'm05-l14-snapshot-isolation', 'm05-l13-read-committed'], DDIA),
      lesson('m05-l18-connection-pooling', 'Connection Pooling', I, 16, ['m05-l12-transactions-acid', 'm05-l17-serializability']),
      lesson('m05-l19-leader-follower-replication', 'Replication: Leader আর Follower', I, 20, ['m05-l12-transactions-acid', 'm01-l13-single-point-of-failure', 'm05-l09-btree-index'], BOTH),
      lesson('m05-l20-replication-lag', 'Replication Lag-এর সমস্যা', I, 18, ['m05-l19-leader-follower-replication'], VIDEO(['DDIA'])),
      lesson('m05-l21-multi-leader-replication', 'Multi-Leader Replication আর Write Conflict', A, 18, ['m05-l20-replication-lag', 'm05-l19-leader-follower-replication', 'm05-l15-lost-updates-locking'], DDIA),
      lesson('m05-l22-leaderless-quorum', 'Leaderless Replication আর Quorum', A, 18, ['m05-l21-multi-leader-replication', 'm05-l20-replication-lag', 'm05-l19-leader-follower-replication'], VIDEO(['DDIA', 'SDI'])),
      lesson('m05-l23-concurrent-writes', 'Concurrent Write: LWW আর Version Vector', A, 18, ['m05-l22-leaderless-quorum', 'm05-l21-multi-leader-replication'], BOTH),
      lesson('m05-l24-partitioning-sharding', 'Partitioning আর Sharding', I, 18, ['m05-l19-leader-follower-replication', 'm05-l06-kv-widecolumn-timeseries', 'm05-l03-normalization-denormalization'], VIDEO(['DDIA', 'SDI'])),
      lesson('m05-l25-partition-secondary-indexes', 'Partition আর Secondary Index', A, 16, ['m05-l24-partitioning-sharding', 'm05-l10-index-types', 'm05-l20-replication-lag'], DDIA),
      lesson('m05-l26-rebalancing-routing', 'Rebalancing আর Request Routing', A, 18, ['m05-l24-partitioning-sharding', 'm05-l19-leader-follower-replication'], DDIA),
    ],
  },
  {
    id: 'm06',
    title: 'Caching',
    titleBn: 'Caching',
    priority: true,
    lessons: [
      lesson('m06-l01-why-cache', 'Cache কেন, আর কোথায় কোথায় থাকে', B, 15, ['m01-l08-estimation-numbers', 'm02-l09-cdn', 'm05-l19-leader-follower-replication'], SDI),
      lesson('m06-l02-browser-cdn-cache', 'Browser আর CDN Cache: Cache-Control, ETag', B, 15, ['m06-l01-why-cache', 'm02-l09-cdn']),
      lesson('m06-l03-redis-basics', 'Redis পরিচিতি', B, 16, ['m06-l01-why-cache']),
      lesson('m06-l04-cache-aside', 'Cache-Aside আর TTL', B, 15, ['m06-l03-redis-basics'], SDI),
      lesson('m06-l05-write-through-write-back', 'Write-Through, Write-Back, Write-Around', I, 15, ['m06-l04-cache-aside']),
      lesson('m06-l06-eviction-lru-lfu', 'Eviction: LRU আর LFU', I, 15, ['m06-l04-cache-aside'], SDI),
      lesson('m06-l07-cache-invalidation', 'Cache Invalidation', I, 16, ['m06-l05-write-through-write-back']),
      lesson('m06-l08-cache-stampede', 'Cache Stampede', I, 15, ['m06-l07-cache-invalidation'], VIDEO()),
      lesson('m06-l09-hot-keys', 'Hot Key', A, 14, ['m06-l08-cache-stampede', 'm05-l24-partitioning-sharding']),
    ],
  },
  {
    id: 'm07',
    title: 'Async Processing',
    titleBn: 'Async Processing',
    priority: true,
    lessons: [
      lesson('m07-l01-why-queue', 'Queue কেন লাগে', B, 14, ['m01-l12-stateless-stateful'], BOTH),
      lesson('m07-l02-background-jobs-bullmq', 'Background Job আর BullMQ', B, 16, ['m07-l01-why-queue', 'm06-l03-redis-basics']),
      lesson('m07-l03-delivery-guarantees', 'At-most-once, At-least-once, Exactly-once', I, 16, ['m07-l02-background-jobs-bullmq', 'm03-l08-idempotency'], DDIA),
      lesson('m07-l04-retry-dead-letter-queue', 'Retry আর Dead Letter Queue', I, 15, ['m07-l03-delivery-guarantees'], VIDEO()),
      lesson('m07-l05-pub-sub', 'Pub/Sub আর Fan-out', I, 14, ['m07-l01-why-queue'], DDIA),
      lesson('m07-l06-rabbitmq', 'Message Broker আর RabbitMQ', I, 16, ['m07-l05-pub-sub'], DDIA),
      lesson('m07-l07-kafka', 'Kafka: Partitioned Log আর Consumer Group', A, 18, ['m07-l06-rabbitmq'], VIDEO(['DDIA'])),
      lesson('m07-l08-backpressure', 'Backpressure', I, 14, ['m07-l07-kafka'], DDIA),
      lesson('m07-l09-event-driven-architecture', 'Event-Driven Architecture', I, 16, ['m07-l07-kafka']),
    ],
  },
  {
    id: 'm08',
    title: 'Real-time Systems',
    titleBn: 'Real-time System',
    priority: true,
    lessons: [
      lesson('m08-l01-polling', 'Short Polling আর Long Polling', B, 14, ['m02-l04-http-basics'], SDI),
      lesson('m08-l02-sse', 'Server-Sent Events (SSE)', B, 13, ['m08-l01-polling']),
      lesson('m08-l03-websocket', 'WebSocket', B, 16, ['m08-l01-polling', 'm02-l03-tcp-udp'], SDI),
      lesson('m08-l04-scaling-websockets', 'WebSocket Scaling', I, 18, ['m08-l03-websocket', 'm07-l05-pub-sub', 'm04-l05-sticky-sessions'], VIDEO(['SDI'])),
      lesson('m08-l05-presence', 'Online Presence', I, 14, ['m08-l04-scaling-websockets'], SDI),
      lesson('m08-l06-realtime-fanout', 'Fan-out: Push vs Pull', I, 16, ['m08-l04-scaling-websockets'], SDI),
      lesson('m08-l07-webrtc', 'WebRTC', I, 16, ['m08-l03-websocket']),
    ],
  },
  {
    id: 'm09',
    title: 'High Traffic and Concurrency',
    titleBn: 'High Traffic আর Concurrency',
    priority: true,
    lessons: [
      lesson('m09-l01-rate-limiting-basics', 'Rate Limiting কেন আর কোথায়', B, 14, ['m03-l10-api-gateway'], SDI),
      lesson('m09-l02-token-leaky-bucket', 'Token Bucket আর Leaky Bucket', I, 16, ['m09-l01-rate-limiting-basics'], VIDEO(['SDI'])),
      lesson('m09-l03-window-rate-limiters', 'Fixed Window আর Sliding Window', I, 16, ['m09-l02-token-leaky-bucket'], SDI),
      lesson('m09-l04-distributed-rate-limiter', 'Distributed Rate Limiter', A, 16, ['m09-l03-window-rate-limiters', 'm06-l03-redis-basics'], SDI),
      lesson('m09-l05-node-event-loop', 'Node.js Event Loop', I, 18, ['m01-l12-stateless-stateful']),
      lesson('m09-l06-node-cluster-worker-threads', 'Node.js Cluster আর Worker Threads', I, 16, ['m09-l05-node-event-loop']),
      lesson('m09-l07-race-conditions', 'Race Condition আর Locking', I, 16, ['m09-l06-node-cluster-worker-threads', 'm05-l15-lost-updates-locking'], VIDEO()),
      lesson('m09-l08-distributed-locks-fencing', 'Distributed Lock আর Fencing Token', A, 18, ['m09-l07-race-conditions'], DDIA),
      lesson('m09-l09-auto-scaling', 'Auto Scaling', I, 15, ['m04-l04-health-checks-failover']),
      lesson('m09-l10-load-shedding-spikes', 'Load Shedding আর Traffic Spike', I, 16, ['m09-l09-auto-scaling', 'm07-l08-backpressure']),
      lesson('m09-l11-load-testing', 'Load Testing', I, 16, ['m09-l10-load-shedding-spikes']),
      lesson('m09-l12-capstone-architecture', 'Capstone ১: কয়েক লাখ Concurrent User-এর Architecture', A, 20, ['m09-l11-load-testing', 'm08-l04-scaling-websockets', 'm06-l08-cache-stampede']),
      lesson('m09-l13-capstone-bottlenecks', 'Capstone ২: Bottleneck খোঁজা আর ঠিক করা', A, 20, ['m09-l12-capstone-architecture']),
    ],
  },
  {
    id: 'm10',
    title: 'Distributed Systems',
    titleBn: 'Distributed System',
    priority: false,
    lessons: [
      lesson('m10-l01-partial-failure', 'Partial Failure', I, 14, ['m01-l03-reliability'], DDIA),
      lesson('m10-l02-unreliable-networks', 'Unreliable Network আর Failure Detection', I, 16, ['m10-l01-partial-failure', 'm02-l03-tcp-udp'], BOTH),
      lesson('m10-l03-unreliable-clocks', 'Unreliable Clock', A, 18, ['m10-l02-unreliable-networks'], DDIA),
      lesson('m10-l04-process-pauses-majority', 'Process Pause, Majority আর Byzantine Fault', A, 18, ['m10-l03-unreliable-clocks', 'm09-l08-distributed-locks-fencing'], DDIA),
      lesson('m10-l05-strong-eventual-consistency', 'Strong vs Eventual Consistency', I, 15, ['m05-l20-replication-lag'], BOTH),
      lesson('m10-l06-linearizability', 'Linearizability', A, 18, ['m10-l05-strong-eventual-consistency'], DDIA),
      lesson('m10-l07-cap-pacelc', 'CAP আর PACELC', A, 16, ['m10-l06-linearizability'], VIDEO(['DDIA', 'SDI'])),
      lesson('m10-l08-causality', 'Ordering আর Causality', A, 16, ['m10-l06-linearizability', 'm05-l23-concurrent-writes'], DDIA),
      lesson('m10-l09-logical-clocks', 'Logical Clock আর Lamport Timestamp', A, 16, ['m10-l08-causality'], DDIA),
      lesson('m10-l10-total-order-broadcast', 'Total Order Broadcast', A, 16, ['m10-l09-logical-clocks'], DDIA),
      lesson('m10-l11-consistent-hashing', 'Consistent Hashing', I, 16, ['m05-l26-rebalancing-routing'], VIDEO(['SDI', 'DDIA'])),
      lesson('m10-l12-consensus-coordination', 'Consensus, Leader Election আর Coordination Service', A, 16, ['m10-l10-total-order-broadcast'], DDIA),
      lesson('m10-l13-raft', 'Raft', A, 20, ['m10-l12-consensus-coordination'], VIDEO(['DDIA'])),
      lesson('m10-l14-two-phase-commit', 'Two-Phase Commit', A, 18, ['m10-l12-consensus-coordination', 'm05-l12-transactions-acid'], DDIA),
      lesson('m10-l15-saga', 'Saga', A, 16, ['m10-l14-two-phase-commit', 'm07-l03-delivery-guarantees'], VIDEO(['DDIA'])),
      lesson('m10-l16-outbox', 'Outbox Pattern', A, 15, ['m10-l15-saga'], VIDEO()),
      lesson('m10-l17-unique-ids', 'Distributed Unique ID', I, 16, ['m10-l03-unreliable-clocks'], SDI),
      lesson('m10-l18-bloom-filter', 'Bloom Filter', I, 14, ['m05-l08-lsm-tree'], BOTH),
      lesson('m10-l19-hyperloglog', 'HyperLogLog', I, 14, ['m10-l18-bloom-filter'], DDIA),
      lesson('m10-l20-geohash', 'Geohash', I, 15, ['m05-l10-index-types']),
      lesson('m10-l21-quadtree', 'Quadtree', I, 15, ['m10-l20-geohash']),
    ],
  },
  {
    id: 'm11',
    title: 'Architecture Patterns',
    titleBn: 'Architecture Pattern',
    priority: false,
    lessons: [
      lesson('m11-l01-monolith', 'Monolith', B, 13, ['m01-l11-vertical-horizontal-scaling']),
      lesson('m11-l02-modular-monolith', 'Modular Monolith', B, 15, ['m11-l01-monolith']),
      lesson('m11-l03-microservices', 'Microservices', I, 18, ['m11-l02-modular-monolith', 'm07-l09-event-driven-architecture']),
      lesson('m11-l04-service-discovery', 'Service Discovery', I, 14, ['m11-l03-microservices'], BOTH),
      lesson('m11-l05-bff', 'Backend for Frontend (BFF)', I, 13, ['m11-l03-microservices', 'm03-l10-api-gateway']),
      lesson('m11-l06-serverless', 'Serverless', I, 15, ['m11-l03-microservices']),
      lesson('m11-l07-cqrs', 'CQRS', A, 16, ['m11-l03-microservices', 'm05-l20-replication-lag']),
      lesson('m11-l08-event-sourcing', 'Event Sourcing', A, 18, ['m11-l07-cqrs', 'm07-l07-kafka'], DDIA),
      lesson('m11-l09-multi-tenancy', 'Multi-Tenancy', A, 16, ['m11-l02-modular-monolith', 'm05-l24-partitioning-sharding']),
    ],
  },
  {
    id: 'm12',
    title: 'Reliability',
    titleBn: 'Reliability',
    priority: false,
    lessons: [
      lesson('m12-l01-timeouts', 'Timeout', I, 14, ['m10-l02-unreliable-networks'], DDIA),
      lesson('m12-l02-retry-backoff-jitter', 'Exponential Backoff আর Jitter', I, 15, ['m12-l01-timeouts', 'm03-l08-idempotency']),
      lesson('m12-l03-circuit-breaker', 'Circuit Breaker', I, 15, ['m12-l02-retry-backoff-jitter'], VIDEO()),
      lesson('m12-l04-bulkhead', 'Bulkhead', I, 13, ['m12-l03-circuit-breaker']),
      lesson('m12-l05-redundancy-failover', 'Redundancy আর Failover', I, 16, ['m04-l04-health-checks-failover', 'm05-l19-leader-follower-replication'], DDIA),
      lesson('m12-l06-graceful-degradation', 'Graceful Degradation', I, 14, ['m12-l03-circuit-breaker']),
      lesson('m12-l07-backup-disaster-recovery', 'Backup আর Disaster Recovery', I, 16, ['m12-l05-redundancy-failover']),
      lesson('m12-l08-multi-region', 'Multi-Region', A, 18, ['m12-l07-backup-disaster-recovery', 'm05-l21-multi-leader-replication'], SDI),
      lesson('m12-l09-sla-slo-sli', 'SLA, SLO আর SLI', I, 15, ['m01-l06-availability-nines'], DDIA),
    ],
  },
  {
    id: 'm13',
    title: 'Storage, Search and Data Pipelines',
    titleBn: 'Storage, Search আর Data Pipeline',
    priority: false,
    lessons: [
      lesson('m13-l01-object-storage', 'Object Storage', B, 14, ['m05-l01-sql-vs-nosql']),
      lesson('m13-l02-presigned-urls', 'Presigned URL', I, 13, ['m13-l01-object-storage'], SDI),
      lesson('m13-l03-chunked-upload', 'Chunked আর Resumable Upload', I, 15, ['m13-l02-presigned-urls'], SDI),
      lesson('m13-l04-inverted-index', 'Full-Text Search আর Inverted Index', I, 15, ['m05-l10-index-types'], DDIA),
      lesson('m13-l05-elasticsearch', 'Elasticsearch', I, 16, ['m13-l04-inverted-index', 'm05-l24-partitioning-sharding']),
      lesson('m13-l06-oltp-olap-warehouse', 'OLTP vs OLAP আর Data Warehouse', I, 16, ['m05-l10-index-types'], DDIA),
      lesson('m13-l07-column-storage', 'Column Storage', A, 16, ['m13-l06-oltp-olap-warehouse'], DDIA),
      lesson('m13-l08-batch-mapreduce', 'Batch Processing আর MapReduce', A, 18, ['m13-l07-column-storage'], DDIA),
      lesson('m13-l09-batch-joins-dataflow', 'Batch Join আর Dataflow Engine', A, 18, ['m13-l08-batch-mapreduce'], DDIA),
      lesson('m13-l10-stream-processing-basics', 'Stream Processing পরিচিতি', A, 16, ['m13-l09-batch-joins-dataflow', 'm07-l07-kafka'], DDIA),
      lesson('m13-l11-windows-event-time', 'Window আর Event Time', A, 18, ['m13-l10-stream-processing-basics'], VIDEO(['DDIA'])),
      lesson('m13-l12-stream-joins-fault-tolerance', 'Stream Join আর Fault Tolerance', A, 18, ['m13-l11-windows-event-time'], DDIA),
      lesson('m13-l13-etl-cdc', 'ETL আর Change Data Capture', A, 16, ['m13-l10-stream-processing-basics', 'm10-l16-outbox'], DDIA),
      lesson('m13-l14-data-integration', 'Data Integration আর Derived Data', A, 18, ['m13-l13-etl-cdc'], DDIA),
      lesson('m13-l15-end-to-end-correctness', 'End-to-End Correctness', A, 18, ['m13-l14-data-integration'], DDIA),
    ],
  },
  {
    id: 'm14',
    title: 'Security',
    titleBn: 'Security',
    priority: true,
    lessons: [
      lesson('m14-l01-authn-authz-sessions', 'Authentication, Authorization আর Session', B, 15, ['m03-l01-rest-api']),
      lesson('m14-l02-jwt', 'JWT', I, 16, ['m14-l01-authn-authz-sessions']),
      lesson('m14-l03-oauth2', 'OAuth 2.0', I, 18, ['m14-l02-jwt'], VIDEO()),
      lesson('m14-l04-sso-oidc', 'SSO আর OpenID Connect', I, 15, ['m14-l03-oauth2']),
      lesson('m14-l05-rbac', 'RBAC', I, 14, ['m14-l01-authn-authz-sessions']),
      lesson('m14-l06-password-hashing', 'Hashing আর Password Storage', B, 15, ['m14-l01-authn-authz-sessions']),
      lesson('m14-l07-encryption', 'Encryption: In Transit আর At Rest', I, 16, ['m14-l06-password-hashing', 'm02-l06-tls-https']),
      lesson('m14-l08-secrets-management', 'Secrets Management', I, 14, ['m14-l07-encryption']),
      lesson('m14-l09-owasp-part1', 'OWASP Top 10 (১ম অংশ)', I, 18, ['m14-l05-rbac']),
      lesson('m14-l10-owasp-part2', 'OWASP Top 10 (২য় অংশ)', I, 18, ['m14-l09-owasp-part1']),
      lesson('m14-l11-ddos-protection', 'DDoS Protection', I, 15, ['m09-l10-load-shedding-spikes', 'm02-l09-cdn']),
      lesson('m14-l12-audit-logs', 'Audit Log', I, 14, ['m14-l05-rbac']),
      lesson('m14-l13-privacy-data-ethics', 'Privacy আর Data-এর দায়িত্ব', I, 15, ['m14-l12-audit-logs'], DDIA),
    ],
  },
  {
    id: 'm15',
    title: 'DevOps and Observability',
    titleBn: 'DevOps আর Observability',
    priority: false,
    lessons: [
      lesson('m15-l01-docker', 'Docker', B, 16, ['m01-l12-stateless-stateful']),
      lesson('m15-l02-kubernetes', 'Kubernetes পরিচিতি', I, 20, ['m15-l01-docker', 'm04-l04-health-checks-failover']),
      lesson('m15-l03-ci-cd', 'CI/CD', B, 15, ['m15-l01-docker']),
      lesson('m15-l04-deployment-strategies', 'Blue-Green, Canary আর Rolling Deployment', I, 16, ['m15-l03-ci-cd', 'm04-l04-health-checks-failover'], VIDEO()),
      lesson('m15-l05-logs-metrics-traces', 'Logs, Metrics আর Traces', I, 18, ['m15-l02-kubernetes'], SDI),
      lesson('m15-l06-alerting', 'Alerting', I, 14, ['m15-l05-logs-metrics-traces', 'm12-l09-sla-slo-sli']),
      lesson('m15-l07-aws-basics', 'AWS-এর মূল Service-গুলো', B, 18, ['m15-l02-kubernetes']),
      lesson('m15-l08-cost-optimization', 'Cost Optimization', I, 15, ['m15-l07-aws-basics']),
    ],
  },
  {
    id: 'm16',
    title: 'AI System Design',
    titleBn: 'AI System Design',
    priority: true,
    lessons: [
      lesson('m16-l01-llm-tokens-context', 'LLM: Token আর Context Window', B, 16, ['m03-l01-rest-api']),
      lesson('m16-l02-llm-streaming', 'LLM Response Streaming', B, 14, ['m16-l01-llm-tokens-context', 'm08-l02-sse']),
      lesson('m16-l03-embeddings', 'Embedding', I, 16, ['m16-l01-llm-tokens-context']),
      lesson('m16-l04-vector-search-ann', 'Vector Database আর ANN Search', I, 18, ['m16-l03-embeddings', 'm05-l10-index-types'], VIDEO()),
      lesson('m16-l05-rag-pipeline', 'RAG Pipeline', I, 18, ['m16-l04-vector-search-ann'], VIDEO()),
      lesson('m16-l06-chunking', 'Chunking', I, 15, ['m16-l05-rag-pipeline']),
      lesson('m16-l07-hybrid-search-reranking', 'Hybrid Search আর Reranking', A, 16, ['m16-l06-chunking', 'm13-l04-inverted-index']),
      lesson('m16-l08-tool-calling', 'Tool Calling', I, 16, ['m16-l01-llm-tokens-context']),
      lesson('m16-l09-mcp', 'Model Context Protocol (MCP)', I, 15, ['m16-l08-tool-calling']),
      lesson('m16-l10-agent-loop', 'Agent Loop', I, 18, ['m16-l08-tool-calling'], VIDEO()),
      lesson('m16-l11-agent-memory', 'Agent Memory', A, 15, ['m16-l10-agent-loop', 'm16-l05-rag-pipeline']),
      lesson('m16-l12-multi-agent', 'Multi-Agent System', A, 16, ['m16-l11-agent-memory']),
      lesson('m16-l13-llm-gateway', 'LLM Gateway: Routing আর Fallback', A, 16, ['m16-l01-llm-tokens-context', 'm03-l10-api-gateway', 'm12-l03-circuit-breaker']),
      lesson('m16-l14-prompt-semantic-caching', 'Prompt Caching আর Semantic Caching', A, 15, ['m16-l13-llm-gateway', 'm16-l03-embeddings', 'm06-l04-cache-aside']),
      lesson('m16-l15-token-rate-limiting', 'Token-based Rate Limiting', A, 14, ['m16-l13-llm-gateway', 'm09-l04-distributed-rate-limiter']),
      lesson('m16-l16-llm-cost-control', 'LLM Cost Control', A, 15, ['m16-l15-token-rate-limiting']),
      lesson('m16-l17-long-running-ai-jobs', 'Long-running AI Job', A, 15, ['m16-l10-agent-loop', 'm07-l04-retry-dead-letter-queue']),
      lesson('m16-l18-human-in-the-loop', 'Human-in-the-Loop', I, 14, ['m16-l17-long-running-ai-jobs']),
      lesson('m16-l19-guardrails', 'Guardrails', A, 15, ['m16-l10-agent-loop']),
      lesson('m16-l20-prompt-injection', 'Prompt Injection', A, 16, ['m16-l19-guardrails', 'm14-l10-owasp-part2']),
      lesson('m16-l21-pii-protection', 'PII Protection', A, 14, ['m16-l19-guardrails', 'm14-l13-privacy-data-ethics']),
      lesson('m16-l22-llm-evaluation', 'LLM Evaluation', A, 18, ['m16-l05-rag-pipeline']),
      lesson('m16-l23-llm-observability', 'LLM Observability', A, 15, ['m16-l22-llm-evaluation', 'm15-l05-logs-metrics-traces']),
      lesson('m16-l24-gpu-batching-kv-cache', 'GPU Serving, Batching আর KV Cache', A, 20, ['m16-l01-llm-tokens-context'], VIDEO()),
      lesson('m16-l25-quantization', 'Quantization', A, 15, ['m16-l24-gpu-batching-kv-cache']),
      lesson('m16-l26-fine-tuning-vs-rag', 'Fine-tuning vs RAG', A, 15, ['m16-l05-rag-pipeline', 'm16-l22-llm-evaluation']),
      lesson('m16-l27-feature-store-training-pipeline', 'Feature Store আর Training Pipeline', A, 18, ['m13-l12-stream-joins-fault-tolerance', 'm16-l22-llm-evaluation']),
      lesson('m16-l28-model-drift', 'Model Drift', A, 14, ['m16-l27-feature-store-training-pipeline']),
    ],
  },
  {
    id: 'm17',
    title: 'Interview Method',
    titleBn: 'Interview Method',
    priority: true,
    lessons: [
      lesson('m17-l01-interview-framework', 'System Design Interview-এর ধাপগুলো', B, 16, ['m01-l09-back-of-envelope'], SDI),
      lesson('m17-l02-clarifying-questions', 'Clarifying Question', B, 14, ['m17-l01-interview-framework'], SDI),
      lesson('m17-l03-time-management', 'Time Management', B, 12, ['m17-l01-interview-framework'], SDI),
      lesson('m17-l04-explaining-tradeoffs', 'Trade-off বোঝানো', I, 15, ['m17-l02-clarifying-questions']),
      lesson('m17-l05-drawing-while-speaking', 'আঁকতে আঁকতে বলা', I, 14, ['m17-l04-explaining-tradeoffs']),
      lesson('m17-l06-common-mistakes', 'সাধারণ ভুল', B, 14, ['m17-l05-drawing-while-speaking'], SDI),
    ],
  },
];

function problem(
  number: number,
  slug: string,
  title: string,
  difficulty: ProblemDifficulty,
  priority: boolean,
  prerequisites: string[],
  sources: BookSource[] = [],
): CurriculumProblem {
  return { id: `p${String(number).padStart(2, '0')}-${slug}`, number, title, difficulty, priority, prerequisites, sources };
}

const FRAMEWORK = 'm17-l01-interview-framework';

export const problems: CurriculumProblem[] = [
  problem(1, 'url-shortener', 'URL Shortener', 'easy', true, [FRAMEWORK, 'm06-l04-cache-aside', 'm10-l17-unique-ids'], ['SDI']),
  problem(2, 'pastebin', 'Pastebin', 'easy', false, [FRAMEWORK, 'm13-l01-object-storage', 'm06-l04-cache-aside']),
  problem(3, 'rate-limiter', 'Rate Limiter', 'easy', true, [FRAMEWORK, 'm09-l04-distributed-rate-limiter'], ['SDI']),
  problem(4, 'unique-id-generator', 'Unique ID Generator', 'easy', false, [FRAMEWORK, 'm10-l17-unique-ids'], ['SDI']),
  problem(5, 'key-value-store', 'Key-Value Store', 'easy', false, [FRAMEWORK, 'm10-l11-consistent-hashing', 'm05-l22-leaderless-quorum', 'm10-l07-cap-pacelc'], ['SDI', 'DDIA']),
  problem(6, 'distributed-cache', 'Distributed Cache', 'easy', true, [FRAMEWORK, 'm06-l09-hot-keys', 'm10-l11-consistent-hashing']),
  problem(7, 'notification-system', 'Notification System', 'easy', true, [FRAMEWORK, 'm07-l04-retry-dead-letter-queue'], ['SDI']),
  problem(8, 'authentication-sso', 'Authentication / SSO', 'easy', false, [FRAMEWORK, 'm14-l04-sso-oidc']),
  problem(9, 'news-feed', 'News Feed', 'medium', true, [FRAMEWORK, 'm08-l06-realtime-fanout', 'm06-l04-cache-aside'], ['SDI']),
  problem(10, 'instagram', 'Instagram', 'medium', false, [FRAMEWORK, 'm13-l02-presigned-urls', 'm08-l06-realtime-fanout']),
  problem(11, 'chat-system', 'WhatsApp / Chat', 'medium', true, [FRAMEWORK, 'm08-l05-presence', 'm08-l04-scaling-websockets'], ['SDI']),
  problem(12, 'search-autocomplete', 'Search Autocomplete', 'medium', true, [FRAMEWORK, 'm06-l02-browser-cdn-cache', 'm05-l24-partitioning-sharding'], ['SDI']),
  problem(13, 'web-crawler', 'Web Crawler', 'medium', false, [FRAMEWORK, 'm07-l01-why-queue', 'm10-l18-bloom-filter'], ['SDI']),
  problem(14, 'ecommerce', 'E-commerce', 'medium', true, [FRAMEWORK, 'm05-l15-lost-updates-locking', 'm07-l03-delivery-guarantees']),
  problem(15, 'ticket-booking', 'Ticket Booking', 'medium', true, [FRAMEWORK, 'm05-l15-lost-updates-locking', 'm09-l08-distributed-locks-fencing']),
  problem(16, 'hotel-booking', 'Hotel Booking', 'medium', false, [FRAMEWORK, 'm05-l15-lost-updates-locking', 'm03-l08-idempotency']),
  problem(17, 'payment-system', 'Payment System', 'medium', true, [FRAMEWORK, 'm03-l08-idempotency', 'm10-l15-saga']),
  problem(18, 'job-scheduler', 'Distributed Job Scheduler', 'medium', false, [FRAMEWORK, 'm07-l03-delivery-guarantees', 'm10-l12-consensus-coordination']),
  problem(19, 'realtime-leaderboard', 'Real-time Leaderboard', 'medium', false, [FRAMEWORK, 'm06-l03-redis-basics', 'm08-l06-realtime-fanout']),
  problem(20, 'nearby-places', 'Nearby Places', 'medium', false, [FRAMEWORK, 'm10-l21-quadtree']),
  problem(21, 'flash-sale', 'Flash Sale', 'medium', false, [FRAMEWORK, 'm09-l10-load-shedding-spikes', 'm05-l15-lost-updates-locking']),
  problem(22, 'webhook-delivery', 'Webhook Delivery', 'medium', false, [FRAMEWORK, 'm03-l09-webhooks', 'm07-l04-retry-dead-letter-queue']),
  problem(23, 'youtube-netflix', 'YouTube / Netflix', 'hard', true, [FRAMEWORK, 'm13-l03-chunked-upload', 'm02-l09-cdn'], ['SDI']),
  problem(24, 'uber-pathao', 'Uber / Pathao', 'hard', true, [FRAMEWORK, 'm10-l20-geohash', 'm08-l04-scaling-websockets']),
  problem(25, 'google-drive-dropbox', 'Google Drive / Dropbox', 'hard', true, [FRAMEWORK, 'm13-l03-chunked-upload', 'm08-l01-polling'], ['SDI']),
  problem(26, 'google-docs', 'Google Docs', 'hard', false, [FRAMEWORK, 'm08-l03-websocket', 'm10-l08-causality']),
  problem(27, 'zoom', 'Zoom', 'hard', false, [FRAMEWORK, 'm08-l07-webrtc']),
  problem(28, 'distributed-message-queue', 'Distributed Message Queue', 'hard', false, [FRAMEWORK, 'm07-l07-kafka', 'm05-l19-leader-follower-replication'], ['DDIA']),
  problem(29, 'ad-click-aggregator', 'Ad Click Aggregator', 'hard', false, [FRAMEWORK, 'm13-l11-windows-event-time'], ['DDIA']),
  problem(30, 'metrics-monitoring', 'Metrics Monitoring', 'hard', false, [FRAMEWORK, 'm15-l05-logs-metrics-traces', 'm05-l06-kv-widecolumn-timeseries']),
  problem(31, 'distributed-logging', 'Distributed Logging', 'hard', false, [FRAMEWORK, 'm15-l05-logs-metrics-traces', 'm13-l05-elasticsearch']),
  problem(32, 'search-engine', 'Search Engine', 'hard', false, [FRAMEWORK, 'm13-l05-elasticsearch']),
  problem(33, 'stock-exchange', 'Stock Exchange', 'hard', false, [FRAMEWORK, 'm10-l10-total-order-broadcast', 'm05-l17-serializability']),
  problem(34, 'object-storage', 'Object Storage', 'hard', false, [FRAMEWORK, 'm13-l01-object-storage', 'm05-l22-leaderless-quorum']),
  problem(35, 'food-delivery', 'Food Delivery', 'hard', false, [FRAMEWORK, 'm10-l20-geohash', 'm07-l09-event-driven-architecture']),
  problem(36, 'live-streaming-comments', 'Live Streaming and Comments', 'hard', false, [FRAMEWORK, 'm08-l06-realtime-fanout', 'm02-l09-cdn']),
  problem(37, 'digital-wallet', 'Digital Wallet', 'hard', false, [FRAMEWORK, 'm10-l14-two-phase-commit', 'm11-l08-event-sourcing']),
  problem(38, 'chatgpt-app', 'ChatGPT-like App', 'ai', true, [FRAMEWORK, 'm16-l02-llm-streaming', 'm16-l13-llm-gateway']),
  problem(39, 'rag-document-qa', 'RAG / Document Q&A', 'ai', true, [FRAMEWORK, 'm16-l07-hybrid-search-reranking']),
  problem(40, 'ai-support-agent', 'AI Customer Support Agent', 'ai', true, [FRAMEWORK, 'm16-l10-agent-loop', 'm16-l18-human-in-the-loop']),
  problem(41, 'realtime-voice-agent', 'Real-time Voice Agent', 'ai', false, [FRAMEWORK, 'm16-l10-agent-loop', 'm08-l07-webrtc']),
  problem(42, 'recommendation-system', 'Recommendation System', 'ai', false, [FRAMEWORK, 'm16-l27-feature-store-training-pipeline', 'm16-l04-vector-search-ann']),
  problem(43, 'semantic-search', 'Semantic Search', 'ai', false, [FRAMEWORK, 'm16-l07-hybrid-search-reranking']),
  problem(44, 'ai-code-assistant', 'AI Code Assistant', 'ai', false, [FRAMEWORK, 'm16-l09-mcp', 'm16-l11-agent-memory']),
  problem(45, 'llm-gateway', 'LLM Gateway', 'ai', true, [FRAMEWORK, 'm16-l13-llm-gateway', 'm16-l15-token-rate-limiting']),
  problem(46, 'multi-agent-platform', 'Multi-agent Workflow Platform', 'ai', false, [FRAMEWORK, 'm16-l12-multi-agent', 'm16-l17-long-running-ai-jobs']),
  problem(47, 'content-moderation', 'Content Moderation', 'ai', false, [FRAMEWORK, 'm16-l19-guardrails', 'm07-l03-delivery-guarantees']),
  problem(48, 'ai-document-processing', 'AI Document Processing', 'ai', false, [FRAMEWORK, 'm16-l17-long-running-ai-jobs', 'm13-l03-chunked-upload']),
  problem(49, 'fraud-detection', 'Fraud Detection', 'ai', false, [FRAMEWORK, 'm16-l28-model-drift', 'm13-l12-stream-joins-fault-tolerance']),
  problem(50, 'llm-inference-serving', 'LLM Inference Serving', 'ai', false, [FRAMEWORK, 'm16-l24-gpu-batching-kv-cache', 'm16-l25-quantization']),
  problem(51, 'google-maps', 'Google Maps', 'hard', false, [FRAMEWORK, 'm10-l21-quadtree', 'm02-l09-cdn']),
  problem(52, 'distributed-email', 'Distributed Email', 'hard', false, [FRAMEWORK, 'm13-l05-elasticsearch', 'm13-l01-object-storage']),
  problem(53, 'nearby-friends', 'Nearby Friends', 'hard', false, [FRAMEWORK, 'm08-l04-scaling-websockets', 'm10-l20-geohash']),
];

export const projects: CurriculumProject[] = [
  { id: 'proj01-url-shortener', number: 1, title: 'URL Shortener', focus: 'Redis, indexing, rate limiting, analytics', prerequisites: ['p01-url-shortener', 'm09-l04-distributed-rate-limiter', 'm05-l11-query-optimization'] },
  { id: 'proj02-realtime-chat', number: 2, title: 'Real-time Chat', focus: 'WebSocket, Redis Pub/Sub, presence', prerequisites: ['p11-chat-system', 'm08-l05-presence'] },
  { id: 'proj03-notification-system', number: 3, title: 'Notification System', focus: 'queue, retry, dead letter queue', prerequisites: ['p07-notification-system', 'm07-l04-retry-dead-letter-queue'] },
  { id: 'proj04-ticket-booking-flash-sale', number: 4, title: 'Ticket Booking / Flash Sale', focus: 'locking, transactions, idempotency', prerequisites: ['p15-ticket-booking', 'p21-flash-sale'] },
  { id: 'proj05-video-upload-platform', number: 5, title: 'Video Upload Platform', focus: 'S3, workers, CDN', prerequisites: ['p23-youtube-netflix', 'm13-l02-presigned-urls'] },
  { id: 'proj06-multi-tenant-rag-saas', number: 6, title: 'Multi-tenant RAG SaaS', focus: 'vector DB, streaming, LLM gateway, cost control', prerequisites: ['p39-rag-document-qa', 'm11-l09-multi-tenancy', 'm16-l16-llm-cost-control'] },
];

/** All lessons in suggested order. */
export const allLessons: CurriculumLesson[] = modules.flatMap((module) => module.lessons);

/** Every id in suggested order: lessons, then problems, then projects. */
export const suggestedOrder: string[] = [
  ...allLessons.map((l) => l.id),
  ...problems.map((p) => p.id),
  ...projects.map((p) => p.id),
];
