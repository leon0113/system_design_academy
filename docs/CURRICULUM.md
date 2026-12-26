# Curriculum

> Generated from `src/content/curriculum.ts` by `npm run curriculum`. Edit that file, not this one.

**211 lessons** in 17 modules, **53 design problems**, **6 build projects**. 28 lessons have a motion video.

Order shown is the suggested order. No lesson is locked. ⭐ = high priority. Prerequisites always come earlier in this order.

**Source:** `DDIA` = Designing Data-Intensive Applications, `SDI` = System Design Interview (Alex Xu, 2nd ed.), `not in books` = taught from reliable knowledge and official docs.

## M01 Fundamentals ⭐

13 lessons, about 194 minutes.

**Running example at the end:** 100 user, এক server → database আলাদা server-এ → বেশি server যোগ করার প্রস্তুতি

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m01-l01-one-server-app` | একটা Server-এ পুরো App | Beginner | 12 | — |  | SDI |
| 2 | `m01-l02-requirements` | Functional আর Non-functional Requirements | Beginner | 12 | `m01-l01-one-server-app` |  | not in books |
| 3 | `m01-l03-reliability` | Reliability: Fault আর Failure | Beginner | 15 | `m01-l02-requirements` |  | DDIA |
| 4 | `m01-l04-describing-load` | Scalability: Load কীভাবে মাপি | Beginner | 14 | `m01-l03-reliability` |  | DDIA |
| 5 | `m01-l05-latency-throughput-percentiles` | Latency, Throughput আর p95/p99 | Beginner | 18 | `m01-l04-describing-load` |  | DDIA |
| 6 | `m01-l06-availability-nines` | Availability আর Nines-এর হিসাব | Beginner | 14 | `m01-l05-latency-throughput-percentiles` |  | SDI |
| 7 | `m01-l07-maintainability` | Maintainability: Operability, Simplicity, Evolvability | Beginner | 16 | `m01-l03-reliability` |  | DDIA |
| 8 | `m01-l08-estimation-numbers` | Estimation-এর আগে যে সংখ্যাগুলো জানতে হয় | Beginner | 15 | `m01-l05-latency-throughput-percentiles` |  | SDI |
| 9 | `m01-l09-back-of-envelope` | Back-of-the-envelope Estimation | Intermediate | 20 | `m01-l08-estimation-numbers`<br>`m01-l06-availability-nines` |  | SDI |
| 10 | `m01-l10-separate-database` | Database-কে আলাদা Server-এ নেওয়া | Beginner | 12 | `m01-l01-one-server-app` |  | SDI |
| 11 | `m01-l11-vertical-horizontal-scaling` | Vertical vs Horizontal Scaling | Beginner | 18 | `m01-l05-latency-throughput-percentiles`<br>`m01-l10-separate-database` | Yes | DDIA, SDI |
| 12 | `m01-l12-stateless-stateful` | Stateless আর Stateful Service | Beginner | 15 | `m01-l11-vertical-horizontal-scaling` |  | SDI |
| 13 | `m01-l13-single-point-of-failure` | Single Point of Failure | Beginner | 13 | `m01-l11-vertical-horizontal-scaling`<br>`m01-l06-availability-nines` |  | not in books |

## M02 Networking ⭐

10 lessons, about 150 minutes.

**Running example at the end:** Domain, HTTPS, Nginx reverse proxy, static file CDN থেকে

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m02-l01-ip-ports-packets` | IP Address, Port আর Packet | Beginner | 14 | `m01-l01-one-server-app` |  | not in books |
| 2 | `m02-l02-dns` | DNS: নাম থেকে IP | Beginner | 15 | `m02-l01-ip-ports-packets` |  | not in books |
| 3 | `m02-l03-tcp-udp` | TCP আর UDP | Beginner | 16 | `m02-l01-ip-ports-packets` |  | DDIA |
| 4 | `m02-l04-http-basics` | HTTP/1.1: Method, Status, Header | Beginner | 16 | `m02-l03-tcp-udp` |  | not in books |
| 5 | `m02-l05-http2-http3` | HTTP/2 আর HTTP/3 | Intermediate | 16 | `m02-l04-http-basics` |  | not in books |
| 6 | `m02-l06-tls-https` | TLS আর HTTPS | Intermediate | 16 | `m02-l04-http-basics` |  | not in books |
| 7 | `m02-l07-forward-reverse-proxy` | Forward Proxy আর Reverse Proxy | Beginner | 12 | `m02-l04-http-basics` |  | not in books |
| 8 | `m02-l08-nginx` | Nginx হাতে-কলমে | Intermediate | 16 | `m02-l07-forward-reverse-proxy` |  | not in books |
| 9 | `m02-l09-cdn` | CDN: User-এর কাছাকাছি Content | Beginner | 15 | `m02-l07-forward-reverse-proxy`<br>`m02-l02-dns` |  | SDI |
| 10 | `m02-l10-request-journey` | Browser থেকে Response: একটা Request-এর পুরো যাত্রা | Beginner | 14 | `m02-l02-dns`<br>`m02-l06-tls-https`<br>`m02-l09-cdn` | Yes | not in books |

## M03 API Design ⭐

10 lessons, about 148 minutes.

**Running example at the end:** পরিষ্কার REST API, cursor pagination, idempotent order API, payment webhook

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m03-l01-rest-api` | REST API Design | Beginner | 16 | `m02-l04-http-basics` |  | DDIA |
| 2 | `m03-l02-graphql` | GraphQL | Intermediate | 15 | `m03-l01-rest-api` |  | not in books |
| 3 | `m03-l03-rpc-grpc` | RPC আর gRPC | Intermediate | 16 | `m03-l01-rest-api` |  | DDIA |
| 4 | `m03-l04-encoding-formats` | Encoding: JSON থেকে Protocol Buffers আর Avro | Intermediate | 16 | `m03-l03-rpc-grpc` |  | DDIA |
| 5 | `m03-l05-schema-evolution` | Schema Evolution: Backward আর Forward Compatibility | Intermediate | 16 | `m03-l04-encoding-formats` |  | DDIA |
| 6 | `m03-l06-pagination` | Offset আর Cursor Pagination | Beginner | 14 | `m03-l01-rest-api` |  | not in books |
| 7 | `m03-l07-api-versioning` | API Versioning | Beginner | 12 | `m03-l05-schema-evolution` |  | not in books |
| 8 | `m03-l08-idempotency` | Idempotency | Intermediate | 15 | `m03-l01-rest-api` |  | not in books |
| 9 | `m03-l09-webhooks` | Webhooks | Intermediate | 14 | `m03-l08-idempotency` |  | not in books |
| 10 | `m03-l10-api-gateway` | API Gateway | Intermediate | 14 | `m03-l01-rest-api`<br>`m02-l07-forward-reverse-proxy` |  | not in books |

## M04 Load Balancing ⭐

5 lessons, about 73 minutes.

**Running example at the end:** Load balancer-এর পেছনে কয়েকটা app server, health check সহ

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m04-l01-why-load-balancer` | Load Balancer কেন লাগে | Beginner | 14 | `m01-l11-vertical-horizontal-scaling`<br>`m02-l07-forward-reverse-proxy` |  | SDI |
| 2 | `m04-l02-l4-vs-l7` | L4 vs L7 Load Balancer | Intermediate | 15 | `m04-l01-why-load-balancer`<br>`m02-l03-tcp-udp` |  | not in books |
| 3 | `m04-l03-lb-algorithms` | Round Robin, Least Connections, IP Hash | Beginner | 16 | `m04-l01-why-load-balancer` |  | not in books |
| 4 | `m04-l04-health-checks-failover` | Health Check আর Failover | Beginner | 15 | `m04-l03-lb-algorithms`<br>`m01-l13-single-point-of-failure` | Yes | SDI |
| 5 | `m04-l05-sticky-sessions` | Sticky Session | Intermediate | 13 | `m04-l04-health-checks-failover`<br>`m01-l12-stateless-stateful` |  | not in books |

## M05 Databases ⭐

26 lessons, about 474 minutes.

**Running example at the end:** Index করা database, transaction-সহ order, read replica, পরে order table shard করা

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m05-l01-sql-vs-nosql` | SQL vs NoSQL | Beginner | 16 | `m01-l10-separate-database` |  | DDIA |
| 2 | `m05-l02-data-relationships` | Data Modeling: One-to-many, Many-to-many | Beginner | 18 | `m05-l01-sql-vs-nosql` |  | DDIA |
| 3 | `m05-l03-normalization-denormalization` | Normalization আর Denormalization | Beginner | 16 | `m05-l02-data-relationships` |  | DDIA, SDI |
| 4 | `m05-l04-query-languages` | Declarative Query: SQL আর Aggregation Pipeline | Intermediate | 15 | `m05-l02-data-relationships` |  | DDIA |
| 5 | `m05-l05-graph-databases` | Graph Database: সম্পর্ক ধরে হাঁটা | Intermediate | 17 | `m05-l04-query-languages`<br>`m05-l02-data-relationships` |  | DDIA |
| 6 | `m05-l06-kv-widecolumn-timeseries` | Key-Value, Wide-Column আর Time-Series Database | Intermediate | 18 | `m05-l01-sql-vs-nosql` |  | DDIA |
| 7 | `m05-l07-log-and-hash-index` | Database ভেতরে: Append-only Log আর Hash Index | Intermediate | 17 | `m05-l01-sql-vs-nosql`<br>`m01-l08-estimation-numbers` |  | DDIA |
| 8 | `m05-l08-lsm-tree` | SSTable আর LSM Tree | Advanced | 19 | `m05-l07-log-and-hash-index` | Yes | DDIA, SDI |
| 9 | `m05-l09-btree-index` | Indexing আর B-Tree | Intermediate | 20 | `m05-l07-log-and-hash-index`<br>`m05-l08-lsm-tree`<br>`m01-l08-estimation-numbers` | Yes | DDIA |
| 10 | `m05-l10-index-types` | B-Tree vs LSM, আর অন্য Index-গুলো | Intermediate | 20 | `m05-l08-lsm-tree`<br>`m05-l09-btree-index` |  | DDIA |
| 11 | `m05-l11-query-optimization` | Query Optimization আর EXPLAIN | Intermediate | 20 | `m05-l10-index-types` |  | not in books |
| 12 | `m05-l12-transactions-acid` | Transaction, ACID আর BASE | Intermediate | 20 | `m05-l03-normalization-denormalization`<br>`m05-l09-btree-index`<br>`m03-l08-idempotency` |  | DDIA |
| 13 | `m05-l13-read-committed` | Isolation ১: Read Committed | Intermediate | 18 | `m05-l12-transactions-acid` |  | DDIA |
| 14 | `m05-l14-snapshot-isolation` | Isolation ২: Snapshot Isolation আর MVCC | Advanced | 20 | `m05-l13-read-committed`<br>`m05-l10-index-types`<br>`m05-l09-btree-index` |  | DDIA |
| 15 | `m05-l15-lost-updates-locking` | Lost Update, Optimistic আর Pessimistic Locking | Advanced | 20 | `m05-l14-snapshot-isolation`<br>`m05-l12-transactions-acid`<br>`m05-l13-read-committed` |  | DDIA |
| 16 | `m05-l16-write-skew-phantoms` | Write Skew আর Phantom | Advanced | 20 | `m05-l15-lost-updates-locking`<br>`m05-l14-snapshot-isolation`<br>`m05-l12-transactions-acid` | Yes | DDIA |
| 17 | `m05-l17-serializability` | Serializability: Serial Execution, 2PL, SSI | Advanced | 20 | `m05-l16-write-skew-phantoms`<br>`m05-l15-lost-updates-locking`<br>`m05-l14-snapshot-isolation`<br>`m05-l13-read-committed` |  | DDIA |
| 18 | `m05-l18-connection-pooling` | Connection Pooling | Intermediate | 16 | `m05-l12-transactions-acid`<br>`m05-l17-serializability` |  | not in books |
| 19 | `m05-l19-leader-follower-replication` | Replication: Leader আর Follower | Intermediate | 20 | `m05-l12-transactions-acid`<br>`m01-l13-single-point-of-failure`<br>`m05-l09-btree-index` |  | DDIA, SDI |
| 20 | `m05-l20-replication-lag` | Replication Lag-এর সমস্যা | Intermediate | 18 | `m05-l19-leader-follower-replication` | Yes | DDIA |
| 21 | `m05-l21-multi-leader-replication` | Multi-Leader Replication আর Write Conflict | Advanced | 18 | `m05-l20-replication-lag`<br>`m05-l19-leader-follower-replication`<br>`m05-l15-lost-updates-locking` |  | DDIA |
| 22 | `m05-l22-leaderless-quorum` | Leaderless Replication আর Quorum | Advanced | 18 | `m05-l21-multi-leader-replication`<br>`m05-l20-replication-lag`<br>`m05-l19-leader-follower-replication` | Yes | DDIA, SDI |
| 23 | `m05-l23-concurrent-writes` | Concurrent Write: LWW আর Version Vector | Advanced | 18 | `m05-l22-leaderless-quorum`<br>`m05-l21-multi-leader-replication` |  | DDIA, SDI |
| 24 | `m05-l24-partitioning-sharding` | Partitioning আর Sharding | Intermediate | 18 | `m05-l19-leader-follower-replication`<br>`m05-l06-kv-widecolumn-timeseries`<br>`m05-l03-normalization-denormalization` | Yes | DDIA, SDI |
| 25 | `m05-l25-partition-secondary-indexes` | Partition আর Secondary Index | Advanced | 16 | `m05-l24-partitioning-sharding`<br>`m05-l10-index-types`<br>`m05-l20-replication-lag` |  | DDIA |
| 26 | `m05-l26-rebalancing-routing` | Rebalancing আর Request Routing | Advanced | 18 | `m05-l24-partitioning-sharding`<br>`m05-l19-leader-follower-replication` |  | DDIA |

## M06 Caching ⭐

9 lessons, about 136 minutes.

**Running example at the end:** Product page Redis cache থেকে, stampede protection সহ

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m06-l01-why-cache` | Cache কেন, আর কোথায় কোথায় থাকে | Beginner | 15 | `m01-l08-estimation-numbers`<br>`m02-l09-cdn`<br>`m05-l19-leader-follower-replication` |  | SDI |
| 2 | `m06-l02-browser-cdn-cache` | Browser আর CDN Cache: Cache-Control, ETag | Beginner | 15 | `m06-l01-why-cache`<br>`m02-l09-cdn` |  | not in books |
| 3 | `m06-l03-redis-basics` | Redis পরিচিতি | Beginner | 16 | `m06-l01-why-cache` |  | not in books |
| 4 | `m06-l04-cache-aside` | Cache-Aside আর TTL | Beginner | 15 | `m06-l03-redis-basics` |  | SDI |
| 5 | `m06-l05-write-through-write-back` | Write-Through, Write-Back, Write-Around | Intermediate | 15 | `m06-l04-cache-aside` |  | not in books |
| 6 | `m06-l06-eviction-lru-lfu` | Eviction: LRU আর LFU | Intermediate | 15 | `m06-l04-cache-aside` |  | SDI |
| 7 | `m06-l07-cache-invalidation` | Cache Invalidation | Intermediate | 16 | `m06-l05-write-through-write-back` |  | not in books |
| 8 | `m06-l08-cache-stampede` | Cache Stampede | Intermediate | 15 | `m06-l07-cache-invalidation` | Yes | not in books |
| 9 | `m06-l09-hot-keys` | Hot Key | Advanced | 14 | `m06-l08-cache-stampede`<br>`m05-l24-partitioning-sharding` |  | not in books |

## M07 Async Processing ⭐

9 lessons, about 139 minutes.

**Running example at the end:** Email, invoice আর inventory update queue-তে, retry আর DLQ সহ

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m07-l01-why-queue` | Queue কেন লাগে | Beginner | 14 | `m01-l12-stateless-stateful` |  | DDIA, SDI |
| 2 | `m07-l02-background-jobs-bullmq` | Background Job আর BullMQ | Beginner | 16 | `m07-l01-why-queue`<br>`m06-l03-redis-basics` |  | not in books |
| 3 | `m07-l03-delivery-guarantees` | At-most-once, At-least-once, Exactly-once | Intermediate | 16 | `m07-l02-background-jobs-bullmq`<br>`m03-l08-idempotency` |  | DDIA |
| 4 | `m07-l04-retry-dead-letter-queue` | Retry আর Dead Letter Queue | Intermediate | 15 | `m07-l03-delivery-guarantees` | Yes | not in books |
| 5 | `m07-l05-pub-sub` | Pub/Sub আর Fan-out | Intermediate | 14 | `m07-l01-why-queue` |  | DDIA |
| 6 | `m07-l06-rabbitmq` | Message Broker আর RabbitMQ | Intermediate | 16 | `m07-l05-pub-sub` |  | DDIA |
| 7 | `m07-l07-kafka` | Kafka: Partitioned Log আর Consumer Group | Advanced | 18 | `m07-l06-rabbitmq` | Yes | DDIA |
| 8 | `m07-l08-backpressure` | Backpressure | Intermediate | 14 | `m07-l07-kafka` |  | DDIA |
| 9 | `m07-l09-event-driven-architecture` | Event-Driven Architecture | Intermediate | 16 | `m07-l07-kafka` |  | not in books |

## M08 Real-time Systems ⭐

7 lessons, about 107 minutes.

**Running example at the end:** Order status live update, admin dashboard-এ real-time order feed

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m08-l01-polling` | Short Polling আর Long Polling | Beginner | 14 | `m02-l04-http-basics` |  | SDI |
| 2 | `m08-l02-sse` | Server-Sent Events (SSE) | Beginner | 13 | `m08-l01-polling` |  | not in books |
| 3 | `m08-l03-websocket` | WebSocket | Beginner | 16 | `m08-l01-polling`<br>`m02-l03-tcp-udp` |  | SDI |
| 4 | `m08-l04-scaling-websockets` | WebSocket Scaling | Intermediate | 18 | `m08-l03-websocket`<br>`m07-l05-pub-sub`<br>`m04-l05-sticky-sessions` | Yes | SDI |
| 5 | `m08-l05-presence` | Online Presence | Intermediate | 14 | `m08-l04-scaling-websockets` |  | SDI |
| 6 | `m08-l06-realtime-fanout` | Fan-out: Push vs Pull | Intermediate | 16 | `m08-l04-scaling-websockets` |  | SDI |
| 7 | `m08-l07-webrtc` | WebRTC | Intermediate | 16 | `m08-l03-websocket` |  | not in books |

## M09 High Traffic and Concurrency ⭐

13 lessons, about 217 minutes.

**Running example at the end:** Flash sale-এর জন্য rate limit, auto scaling, load test; capstone-এ কয়েক লাখ concurrent user

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m09-l01-rate-limiting-basics` | Rate Limiting কেন আর কোথায় | Beginner | 14 | `m03-l10-api-gateway` |  | SDI |
| 2 | `m09-l02-token-leaky-bucket` | Token Bucket আর Leaky Bucket | Intermediate | 16 | `m09-l01-rate-limiting-basics` | Yes | SDI |
| 3 | `m09-l03-window-rate-limiters` | Fixed Window আর Sliding Window | Intermediate | 16 | `m09-l02-token-leaky-bucket` |  | SDI |
| 4 | `m09-l04-distributed-rate-limiter` | Distributed Rate Limiter | Advanced | 16 | `m09-l03-window-rate-limiters`<br>`m06-l03-redis-basics` |  | SDI |
| 5 | `m09-l05-node-event-loop` | Node.js Event Loop | Intermediate | 18 | `m01-l12-stateless-stateful` |  | not in books |
| 6 | `m09-l06-node-cluster-worker-threads` | Node.js Cluster আর Worker Threads | Intermediate | 16 | `m09-l05-node-event-loop` |  | not in books |
| 7 | `m09-l07-race-conditions` | Race Condition আর Locking | Intermediate | 16 | `m09-l06-node-cluster-worker-threads`<br>`m05-l15-lost-updates-locking` | Yes | not in books |
| 8 | `m09-l08-distributed-locks-fencing` | Distributed Lock আর Fencing Token | Advanced | 18 | `m09-l07-race-conditions` |  | DDIA |
| 9 | `m09-l09-auto-scaling` | Auto Scaling | Intermediate | 15 | `m04-l04-health-checks-failover` |  | not in books |
| 10 | `m09-l10-load-shedding-spikes` | Load Shedding আর Traffic Spike | Intermediate | 16 | `m09-l09-auto-scaling`<br>`m07-l08-backpressure` |  | not in books |
| 11 | `m09-l11-load-testing` | Load Testing | Intermediate | 16 | `m09-l10-load-shedding-spikes` |  | not in books |
| 12 | `m09-l12-capstone-architecture` | Capstone ১: কয়েক লাখ Concurrent User-এর Architecture | Advanced | 20 | `m09-l11-load-testing`<br>`m08-l04-scaling-websockets`<br>`m06-l08-cache-stampede` |  | not in books |
| 13 | `m09-l13-capstone-bottlenecks` | Capstone ২: Bottleneck খোঁজা আর ঠিক করা | Advanced | 20 | `m09-l12-capstone-architecture` |  | not in books |

## M10 Distributed Systems

21 lessons, about 338 minutes.

**Running example at the end:** Order আর payment service-এর মধ্যে saga আর outbox

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m10-l01-partial-failure` | Partial Failure | Intermediate | 14 | `m01-l03-reliability` |  | DDIA |
| 2 | `m10-l02-unreliable-networks` | Unreliable Network আর Failure Detection | Intermediate | 16 | `m10-l01-partial-failure`<br>`m02-l03-tcp-udp` |  | DDIA, SDI |
| 3 | `m10-l03-unreliable-clocks` | Unreliable Clock | Advanced | 18 | `m10-l02-unreliable-networks` |  | DDIA |
| 4 | `m10-l04-process-pauses-majority` | Process Pause, Majority আর Byzantine Fault | Advanced | 18 | `m10-l03-unreliable-clocks`<br>`m09-l08-distributed-locks-fencing` |  | DDIA |
| 5 | `m10-l05-strong-eventual-consistency` | Strong vs Eventual Consistency | Intermediate | 15 | `m05-l20-replication-lag` |  | DDIA, SDI |
| 6 | `m10-l06-linearizability` | Linearizability | Advanced | 18 | `m10-l05-strong-eventual-consistency` |  | DDIA |
| 7 | `m10-l07-cap-pacelc` | CAP আর PACELC | Advanced | 16 | `m10-l06-linearizability` | Yes | DDIA, SDI |
| 8 | `m10-l08-causality` | Ordering আর Causality | Advanced | 16 | `m10-l06-linearizability`<br>`m05-l23-concurrent-writes` |  | DDIA |
| 9 | `m10-l09-logical-clocks` | Logical Clock আর Lamport Timestamp | Advanced | 16 | `m10-l08-causality` |  | DDIA |
| 10 | `m10-l10-total-order-broadcast` | Total Order Broadcast | Advanced | 16 | `m10-l09-logical-clocks` |  | DDIA |
| 11 | `m10-l11-consistent-hashing` | Consistent Hashing | Intermediate | 16 | `m05-l26-rebalancing-routing` | Yes | SDI, DDIA |
| 12 | `m10-l12-consensus-coordination` | Consensus, Leader Election আর Coordination Service | Advanced | 16 | `m10-l10-total-order-broadcast` |  | DDIA |
| 13 | `m10-l13-raft` | Raft | Advanced | 20 | `m10-l12-consensus-coordination` | Yes | DDIA |
| 14 | `m10-l14-two-phase-commit` | Two-Phase Commit | Advanced | 18 | `m10-l12-consensus-coordination`<br>`m05-l12-transactions-acid` |  | DDIA |
| 15 | `m10-l15-saga` | Saga | Advanced | 16 | `m10-l14-two-phase-commit`<br>`m07-l03-delivery-guarantees` | Yes | DDIA |
| 16 | `m10-l16-outbox` | Outbox Pattern | Advanced | 15 | `m10-l15-saga` | Yes | not in books |
| 17 | `m10-l17-unique-ids` | Distributed Unique ID | Intermediate | 16 | `m10-l03-unreliable-clocks` |  | SDI |
| 18 | `m10-l18-bloom-filter` | Bloom Filter | Intermediate | 14 | `m05-l08-lsm-tree` |  | DDIA, SDI |
| 19 | `m10-l19-hyperloglog` | HyperLogLog | Intermediate | 14 | `m10-l18-bloom-filter` |  | DDIA |
| 20 | `m10-l20-geohash` | Geohash | Intermediate | 15 | `m05-l10-index-types` |  | not in books |
| 21 | `m10-l21-quadtree` | Quadtree | Intermediate | 15 | `m10-l20-geohash` |  | not in books |

## M11 Architecture Patterns

9 lessons, about 138 minutes.

**Running example at the end:** Modular monolith, তারপর যেখানে দরকার সেখানে আলাদা service

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m11-l01-monolith` | Monolith | Beginner | 13 | `m01-l11-vertical-horizontal-scaling` |  | not in books |
| 2 | `m11-l02-modular-monolith` | Modular Monolith | Beginner | 15 | `m11-l01-monolith` |  | not in books |
| 3 | `m11-l03-microservices` | Microservices | Intermediate | 18 | `m11-l02-modular-monolith`<br>`m07-l09-event-driven-architecture` |  | not in books |
| 4 | `m11-l04-service-discovery` | Service Discovery | Intermediate | 14 | `m11-l03-microservices` |  | DDIA, SDI |
| 5 | `m11-l05-bff` | Backend for Frontend (BFF) | Intermediate | 13 | `m11-l03-microservices`<br>`m03-l10-api-gateway` |  | not in books |
| 6 | `m11-l06-serverless` | Serverless | Intermediate | 15 | `m11-l03-microservices` |  | not in books |
| 7 | `m11-l07-cqrs` | CQRS | Advanced | 16 | `m11-l03-microservices`<br>`m05-l20-replication-lag` |  | not in books |
| 8 | `m11-l08-event-sourcing` | Event Sourcing | Advanced | 18 | `m11-l07-cqrs`<br>`m07-l07-kafka` |  | DDIA |
| 9 | `m11-l09-multi-tenancy` | Multi-Tenancy | Advanced | 16 | `m11-l02-modular-monolith`<br>`m05-l24-partitioning-sharding` |  | not in books |

## M12 Reliability

9 lessons, about 136 minutes.

**Running example at the end:** Timeout, circuit breaker, backup, multi-region failover

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m12-l01-timeouts` | Timeout | Intermediate | 14 | `m10-l02-unreliable-networks` |  | DDIA |
| 2 | `m12-l02-retry-backoff-jitter` | Exponential Backoff আর Jitter | Intermediate | 15 | `m12-l01-timeouts`<br>`m03-l08-idempotency` |  | not in books |
| 3 | `m12-l03-circuit-breaker` | Circuit Breaker | Intermediate | 15 | `m12-l02-retry-backoff-jitter` | Yes | not in books |
| 4 | `m12-l04-bulkhead` | Bulkhead | Intermediate | 13 | `m12-l03-circuit-breaker` |  | not in books |
| 5 | `m12-l05-redundancy-failover` | Redundancy আর Failover | Intermediate | 16 | `m04-l04-health-checks-failover`<br>`m05-l19-leader-follower-replication` |  | DDIA |
| 6 | `m12-l06-graceful-degradation` | Graceful Degradation | Intermediate | 14 | `m12-l03-circuit-breaker` |  | not in books |
| 7 | `m12-l07-backup-disaster-recovery` | Backup আর Disaster Recovery | Intermediate | 16 | `m12-l05-redundancy-failover` |  | not in books |
| 8 | `m12-l08-multi-region` | Multi-Region | Advanced | 18 | `m12-l07-backup-disaster-recovery`<br>`m05-l21-multi-leader-replication` |  | SDI |
| 9 | `m12-l09-sla-slo-sli` | SLA, SLO আর SLI | Intermediate | 15 | `m01-l06-availability-nines` |  | DDIA |

## M13 Storage, Search and Data Pipelines

15 lessons, about 245 minutes.

**Running example at the end:** Product image object storage-এ, product search Elasticsearch-এ, sales analytics warehouse-এ

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m13-l01-object-storage` | Object Storage | Beginner | 14 | `m05-l01-sql-vs-nosql` |  | not in books |
| 2 | `m13-l02-presigned-urls` | Presigned URL | Intermediate | 13 | `m13-l01-object-storage` |  | SDI |
| 3 | `m13-l03-chunked-upload` | Chunked আর Resumable Upload | Intermediate | 15 | `m13-l02-presigned-urls` |  | SDI |
| 4 | `m13-l04-inverted-index` | Full-Text Search আর Inverted Index | Intermediate | 15 | `m05-l10-index-types` |  | DDIA |
| 5 | `m13-l05-elasticsearch` | Elasticsearch | Intermediate | 16 | `m13-l04-inverted-index`<br>`m05-l24-partitioning-sharding` |  | not in books |
| 6 | `m13-l06-oltp-olap-warehouse` | OLTP vs OLAP আর Data Warehouse | Intermediate | 16 | `m05-l10-index-types` |  | DDIA |
| 7 | `m13-l07-column-storage` | Column Storage | Advanced | 16 | `m13-l06-oltp-olap-warehouse` |  | DDIA |
| 8 | `m13-l08-batch-mapreduce` | Batch Processing আর MapReduce | Advanced | 18 | `m13-l07-column-storage` |  | DDIA |
| 9 | `m13-l09-batch-joins-dataflow` | Batch Join আর Dataflow Engine | Advanced | 18 | `m13-l08-batch-mapreduce` |  | DDIA |
| 10 | `m13-l10-stream-processing-basics` | Stream Processing পরিচিতি | Advanced | 16 | `m13-l09-batch-joins-dataflow`<br>`m07-l07-kafka` |  | DDIA |
| 11 | `m13-l11-windows-event-time` | Window আর Event Time | Advanced | 18 | `m13-l10-stream-processing-basics` | Yes | DDIA |
| 12 | `m13-l12-stream-joins-fault-tolerance` | Stream Join আর Fault Tolerance | Advanced | 18 | `m13-l11-windows-event-time` |  | DDIA |
| 13 | `m13-l13-etl-cdc` | ETL আর Change Data Capture | Advanced | 16 | `m13-l10-stream-processing-basics`<br>`m10-l16-outbox` |  | DDIA |
| 14 | `m13-l14-data-integration` | Data Integration আর Derived Data | Advanced | 18 | `m13-l13-etl-cdc` |  | DDIA |
| 15 | `m13-l15-end-to-end-correctness` | End-to-End Correctness | Advanced | 18 | `m13-l14-data-integration` |  | DDIA |

## M14 Security ⭐

13 lessons, about 203 minutes.

**Running example at the end:** Login, role-ভিত্তিক admin, secret management, audit log

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m14-l01-authn-authz-sessions` | Authentication, Authorization আর Session | Beginner | 15 | `m03-l01-rest-api` |  | not in books |
| 2 | `m14-l02-jwt` | JWT | Intermediate | 16 | `m14-l01-authn-authz-sessions` |  | not in books |
| 3 | `m14-l03-oauth2` | OAuth 2.0 | Intermediate | 18 | `m14-l02-jwt` | Yes | not in books |
| 4 | `m14-l04-sso-oidc` | SSO আর OpenID Connect | Intermediate | 15 | `m14-l03-oauth2` |  | not in books |
| 5 | `m14-l05-rbac` | RBAC | Intermediate | 14 | `m14-l01-authn-authz-sessions` |  | not in books |
| 6 | `m14-l06-password-hashing` | Hashing আর Password Storage | Beginner | 15 | `m14-l01-authn-authz-sessions` |  | not in books |
| 7 | `m14-l07-encryption` | Encryption: In Transit আর At Rest | Intermediate | 16 | `m14-l06-password-hashing`<br>`m02-l06-tls-https` |  | not in books |
| 8 | `m14-l08-secrets-management` | Secrets Management | Intermediate | 14 | `m14-l07-encryption` |  | not in books |
| 9 | `m14-l09-owasp-part1` | OWASP Top 10 (১ম অংশ) | Intermediate | 18 | `m14-l05-rbac` |  | not in books |
| 10 | `m14-l10-owasp-part2` | OWASP Top 10 (২য় অংশ) | Intermediate | 18 | `m14-l09-owasp-part1` |  | not in books |
| 11 | `m14-l11-ddos-protection` | DDoS Protection | Intermediate | 15 | `m09-l10-load-shedding-spikes`<br>`m02-l09-cdn` |  | not in books |
| 12 | `m14-l12-audit-logs` | Audit Log | Intermediate | 14 | `m14-l05-rbac` |  | not in books |
| 13 | `m14-l13-privacy-data-ethics` | Privacy আর Data-এর দায়িত্ব | Intermediate | 15 | `m14-l12-audit-logs` |  | DDIA |

## M15 DevOps and Observability

8 lessons, about 132 minutes.

**Running example at the end:** Docker, CI/CD, canary deploy, dashboard আর alert

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m15-l01-docker` | Docker | Beginner | 16 | `m01-l12-stateless-stateful` |  | not in books |
| 2 | `m15-l02-kubernetes` | Kubernetes পরিচিতি | Intermediate | 20 | `m15-l01-docker`<br>`m04-l04-health-checks-failover` |  | not in books |
| 3 | `m15-l03-ci-cd` | CI/CD | Beginner | 15 | `m15-l01-docker` |  | not in books |
| 4 | `m15-l04-deployment-strategies` | Blue-Green, Canary আর Rolling Deployment | Intermediate | 16 | `m15-l03-ci-cd`<br>`m04-l04-health-checks-failover` | Yes | not in books |
| 5 | `m15-l05-logs-metrics-traces` | Logs, Metrics আর Traces | Intermediate | 18 | `m15-l02-kubernetes` |  | SDI |
| 6 | `m15-l06-alerting` | Alerting | Intermediate | 14 | `m15-l05-logs-metrics-traces`<br>`m12-l09-sla-slo-sli` |  | not in books |
| 7 | `m15-l07-aws-basics` | AWS-এর মূল Service-গুলো | Beginner | 18 | `m15-l02-kubernetes` |  | not in books |
| 8 | `m15-l08-cost-optimization` | Cost Optimization | Intermediate | 15 | `m15-l07-aws-basics` |  | not in books |

## M16 AI System Design ⭐

28 lessons, about 442 minutes.

**Running example at the end:** AI shopping assistant: RAG দিয়ে product প্রশ্নের উত্তর, tool calling দিয়ে order খোঁজা

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m16-l01-llm-tokens-context` | LLM: Token আর Context Window | Beginner | 16 | `m03-l01-rest-api` |  | not in books |
| 2 | `m16-l02-llm-streaming` | LLM Response Streaming | Beginner | 14 | `m16-l01-llm-tokens-context`<br>`m08-l02-sse` |  | not in books |
| 3 | `m16-l03-embeddings` | Embedding | Intermediate | 16 | `m16-l01-llm-tokens-context` |  | not in books |
| 4 | `m16-l04-vector-search-ann` | Vector Database আর ANN Search | Intermediate | 18 | `m16-l03-embeddings`<br>`m05-l10-index-types` | Yes | not in books |
| 5 | `m16-l05-rag-pipeline` | RAG Pipeline | Intermediate | 18 | `m16-l04-vector-search-ann` | Yes | not in books |
| 6 | `m16-l06-chunking` | Chunking | Intermediate | 15 | `m16-l05-rag-pipeline` |  | not in books |
| 7 | `m16-l07-hybrid-search-reranking` | Hybrid Search আর Reranking | Advanced | 16 | `m16-l06-chunking`<br>`m13-l04-inverted-index` |  | not in books |
| 8 | `m16-l08-tool-calling` | Tool Calling | Intermediate | 16 | `m16-l01-llm-tokens-context` |  | not in books |
| 9 | `m16-l09-mcp` | Model Context Protocol (MCP) | Intermediate | 15 | `m16-l08-tool-calling` |  | not in books |
| 10 | `m16-l10-agent-loop` | Agent Loop | Intermediate | 18 | `m16-l08-tool-calling` | Yes | not in books |
| 11 | `m16-l11-agent-memory` | Agent Memory | Advanced | 15 | `m16-l10-agent-loop`<br>`m16-l05-rag-pipeline` |  | not in books |
| 12 | `m16-l12-multi-agent` | Multi-Agent System | Advanced | 16 | `m16-l11-agent-memory` |  | not in books |
| 13 | `m16-l13-llm-gateway` | LLM Gateway: Routing আর Fallback | Advanced | 16 | `m16-l01-llm-tokens-context`<br>`m03-l10-api-gateway`<br>`m12-l03-circuit-breaker` |  | not in books |
| 14 | `m16-l14-prompt-semantic-caching` | Prompt Caching আর Semantic Caching | Advanced | 15 | `m16-l13-llm-gateway`<br>`m16-l03-embeddings`<br>`m06-l04-cache-aside` |  | not in books |
| 15 | `m16-l15-token-rate-limiting` | Token-based Rate Limiting | Advanced | 14 | `m16-l13-llm-gateway`<br>`m09-l04-distributed-rate-limiter` |  | not in books |
| 16 | `m16-l16-llm-cost-control` | LLM Cost Control | Advanced | 15 | `m16-l15-token-rate-limiting` |  | not in books |
| 17 | `m16-l17-long-running-ai-jobs` | Long-running AI Job | Advanced | 15 | `m16-l10-agent-loop`<br>`m07-l04-retry-dead-letter-queue` |  | not in books |
| 18 | `m16-l18-human-in-the-loop` | Human-in-the-Loop | Intermediate | 14 | `m16-l17-long-running-ai-jobs` |  | not in books |
| 19 | `m16-l19-guardrails` | Guardrails | Advanced | 15 | `m16-l10-agent-loop` |  | not in books |
| 20 | `m16-l20-prompt-injection` | Prompt Injection | Advanced | 16 | `m16-l19-guardrails`<br>`m14-l10-owasp-part2` |  | not in books |
| 21 | `m16-l21-pii-protection` | PII Protection | Advanced | 14 | `m16-l19-guardrails`<br>`m14-l13-privacy-data-ethics` |  | not in books |
| 22 | `m16-l22-llm-evaluation` | LLM Evaluation | Advanced | 18 | `m16-l05-rag-pipeline` |  | not in books |
| 23 | `m16-l23-llm-observability` | LLM Observability | Advanced | 15 | `m16-l22-llm-evaluation`<br>`m15-l05-logs-metrics-traces` |  | not in books |
| 24 | `m16-l24-gpu-batching-kv-cache` | GPU Serving, Batching আর KV Cache | Advanced | 20 | `m16-l01-llm-tokens-context` | Yes | not in books |
| 25 | `m16-l25-quantization` | Quantization | Advanced | 15 | `m16-l24-gpu-batching-kv-cache` |  | not in books |
| 26 | `m16-l26-fine-tuning-vs-rag` | Fine-tuning vs RAG | Advanced | 15 | `m16-l05-rag-pipeline`<br>`m16-l22-llm-evaluation` |  | not in books |
| 27 | `m16-l27-feature-store-training-pipeline` | Feature Store আর Training Pipeline | Advanced | 18 | `m13-l12-stream-joins-fault-tolerance`<br>`m16-l22-llm-evaluation` |  | not in books |
| 28 | `m16-l28-model-drift` | Model Drift | Advanced | 14 | `m16-l27-feature-store-training-pipeline` |  | not in books |

## M17 Interview Method ⭐

6 lessons, about 85 minutes.

**Running example at the end:** পুরো design-টা interview-এর মতো করে ব্যাখ্যা করা

| # | ID | Title | Level | Min | Prerequisites | Video | Source |
|---|---|---|---|---|---|---|---|
| 1 | `m17-l01-interview-framework` | System Design Interview-এর ধাপগুলো | Beginner | 16 | `m01-l09-back-of-envelope` |  | SDI |
| 2 | `m17-l02-clarifying-questions` | Clarifying Question | Beginner | 14 | `m17-l01-interview-framework` |  | SDI |
| 3 | `m17-l03-time-management` | Time Management | Beginner | 12 | `m17-l01-interview-framework` |  | SDI |
| 4 | `m17-l04-explaining-tradeoffs` | Trade-off বোঝানো | Intermediate | 15 | `m17-l02-clarifying-questions` |  | not in books |
| 5 | `m17-l05-drawing-while-speaking` | আঁকতে আঁকতে বলা | Intermediate | 14 | `m17-l04-explaining-tradeoffs` |  | not in books |
| 6 | `m17-l06-common-mistakes` | সাধারণ ভুল | Beginner | 14 | `m17-l05-drawing-while-speaking` |  | SDI |

## Design problems

Every problem page follows the 11-part order in CLAUDE.md section 10 Part B, ending with a 45-minute practice mode.

| # | ID | Problem | Difficulty | Prerequisites | Source |
|---|---|---|---|---|---|
| 1 | `p01-url-shortener` | URL Shortener ⭐ | Easy | `m17-l01-interview-framework`<br>`m06-l04-cache-aside`<br>`m10-l17-unique-ids` | SDI |
| 2 | `p02-pastebin` | Pastebin | Easy | `m17-l01-interview-framework`<br>`m13-l01-object-storage`<br>`m06-l04-cache-aside` | not in books |
| 3 | `p03-rate-limiter` | Rate Limiter ⭐ | Easy | `m17-l01-interview-framework`<br>`m09-l04-distributed-rate-limiter` | SDI |
| 4 | `p04-unique-id-generator` | Unique ID Generator | Easy | `m17-l01-interview-framework`<br>`m10-l17-unique-ids` | SDI |
| 5 | `p05-key-value-store` | Key-Value Store | Easy | `m17-l01-interview-framework`<br>`m10-l11-consistent-hashing`<br>`m05-l22-leaderless-quorum`<br>`m10-l07-cap-pacelc` | SDI, DDIA |
| 6 | `p06-distributed-cache` | Distributed Cache ⭐ | Easy | `m17-l01-interview-framework`<br>`m06-l09-hot-keys`<br>`m10-l11-consistent-hashing` | not in books |
| 7 | `p07-notification-system` | Notification System ⭐ | Easy | `m17-l01-interview-framework`<br>`m07-l04-retry-dead-letter-queue` | SDI |
| 8 | `p08-authentication-sso` | Authentication / SSO | Easy | `m17-l01-interview-framework`<br>`m14-l04-sso-oidc` | not in books |
| 9 | `p09-news-feed` | News Feed ⭐ | Medium | `m17-l01-interview-framework`<br>`m08-l06-realtime-fanout`<br>`m06-l04-cache-aside` | SDI |
| 10 | `p10-instagram` | Instagram | Medium | `m17-l01-interview-framework`<br>`m13-l02-presigned-urls`<br>`m08-l06-realtime-fanout` | not in books |
| 11 | `p11-chat-system` | WhatsApp / Chat ⭐ | Medium | `m17-l01-interview-framework`<br>`m08-l05-presence`<br>`m08-l04-scaling-websockets` | SDI |
| 12 | `p12-search-autocomplete` | Search Autocomplete ⭐ | Medium | `m17-l01-interview-framework`<br>`m06-l02-browser-cdn-cache`<br>`m05-l24-partitioning-sharding` | SDI |
| 13 | `p13-web-crawler` | Web Crawler | Medium | `m17-l01-interview-framework`<br>`m07-l01-why-queue`<br>`m10-l18-bloom-filter` | SDI |
| 14 | `p14-ecommerce` | E-commerce ⭐ | Medium | `m17-l01-interview-framework`<br>`m05-l15-lost-updates-locking`<br>`m07-l03-delivery-guarantees` | not in books |
| 15 | `p15-ticket-booking` | Ticket Booking ⭐ | Medium | `m17-l01-interview-framework`<br>`m05-l15-lost-updates-locking`<br>`m09-l08-distributed-locks-fencing` | not in books |
| 16 | `p16-hotel-booking` | Hotel Booking | Medium | `m17-l01-interview-framework`<br>`m05-l15-lost-updates-locking`<br>`m03-l08-idempotency` | not in books |
| 17 | `p17-payment-system` | Payment System ⭐ | Medium | `m17-l01-interview-framework`<br>`m03-l08-idempotency`<br>`m10-l15-saga` | not in books |
| 18 | `p18-job-scheduler` | Distributed Job Scheduler | Medium | `m17-l01-interview-framework`<br>`m07-l03-delivery-guarantees`<br>`m10-l12-consensus-coordination` | not in books |
| 19 | `p19-realtime-leaderboard` | Real-time Leaderboard | Medium | `m17-l01-interview-framework`<br>`m06-l03-redis-basics`<br>`m08-l06-realtime-fanout` | not in books |
| 20 | `p20-nearby-places` | Nearby Places | Medium | `m17-l01-interview-framework`<br>`m10-l21-quadtree` | not in books |
| 21 | `p21-flash-sale` | Flash Sale | Medium | `m17-l01-interview-framework`<br>`m09-l10-load-shedding-spikes`<br>`m05-l15-lost-updates-locking` | not in books |
| 22 | `p22-webhook-delivery` | Webhook Delivery | Medium | `m17-l01-interview-framework`<br>`m03-l09-webhooks`<br>`m07-l04-retry-dead-letter-queue` | not in books |
| 23 | `p23-youtube-netflix` | YouTube / Netflix ⭐ | Hard | `m17-l01-interview-framework`<br>`m13-l03-chunked-upload`<br>`m02-l09-cdn` | SDI |
| 24 | `p24-uber-pathao` | Uber / Pathao ⭐ | Hard | `m17-l01-interview-framework`<br>`m10-l20-geohash`<br>`m08-l04-scaling-websockets` | not in books |
| 25 | `p25-google-drive-dropbox` | Google Drive / Dropbox ⭐ | Hard | `m17-l01-interview-framework`<br>`m13-l03-chunked-upload`<br>`m08-l01-polling` | SDI |
| 26 | `p26-google-docs` | Google Docs | Hard | `m17-l01-interview-framework`<br>`m08-l03-websocket`<br>`m10-l08-causality` | not in books |
| 27 | `p27-zoom` | Zoom | Hard | `m17-l01-interview-framework`<br>`m08-l07-webrtc` | not in books |
| 28 | `p28-distributed-message-queue` | Distributed Message Queue | Hard | `m17-l01-interview-framework`<br>`m07-l07-kafka`<br>`m05-l19-leader-follower-replication` | DDIA |
| 29 | `p29-ad-click-aggregator` | Ad Click Aggregator | Hard | `m17-l01-interview-framework`<br>`m13-l11-windows-event-time` | DDIA |
| 30 | `p30-metrics-monitoring` | Metrics Monitoring | Hard | `m17-l01-interview-framework`<br>`m15-l05-logs-metrics-traces`<br>`m05-l06-kv-widecolumn-timeseries` | not in books |
| 31 | `p31-distributed-logging` | Distributed Logging | Hard | `m17-l01-interview-framework`<br>`m15-l05-logs-metrics-traces`<br>`m13-l05-elasticsearch` | not in books |
| 32 | `p32-search-engine` | Search Engine | Hard | `m17-l01-interview-framework`<br>`m13-l05-elasticsearch` | not in books |
| 33 | `p33-stock-exchange` | Stock Exchange | Hard | `m17-l01-interview-framework`<br>`m10-l10-total-order-broadcast`<br>`m05-l17-serializability` | not in books |
| 34 | `p34-object-storage` | Object Storage | Hard | `m17-l01-interview-framework`<br>`m13-l01-object-storage`<br>`m05-l22-leaderless-quorum` | not in books |
| 35 | `p35-food-delivery` | Food Delivery | Hard | `m17-l01-interview-framework`<br>`m10-l20-geohash`<br>`m07-l09-event-driven-architecture` | not in books |
| 36 | `p36-live-streaming-comments` | Live Streaming and Comments | Hard | `m17-l01-interview-framework`<br>`m08-l06-realtime-fanout`<br>`m02-l09-cdn` | not in books |
| 37 | `p37-digital-wallet` | Digital Wallet | Hard | `m17-l01-interview-framework`<br>`m10-l14-two-phase-commit`<br>`m11-l08-event-sourcing` | not in books |
| 38 | `p38-chatgpt-app` | ChatGPT-like App ⭐ | AI | `m17-l01-interview-framework`<br>`m16-l02-llm-streaming`<br>`m16-l13-llm-gateway` | not in books |
| 39 | `p39-rag-document-qa` | RAG / Document Q&A ⭐ | AI | `m17-l01-interview-framework`<br>`m16-l07-hybrid-search-reranking` | not in books |
| 40 | `p40-ai-support-agent` | AI Customer Support Agent ⭐ | AI | `m17-l01-interview-framework`<br>`m16-l10-agent-loop`<br>`m16-l18-human-in-the-loop` | not in books |
| 41 | `p41-realtime-voice-agent` | Real-time Voice Agent | AI | `m17-l01-interview-framework`<br>`m16-l10-agent-loop`<br>`m08-l07-webrtc` | not in books |
| 42 | `p42-recommendation-system` | Recommendation System | AI | `m17-l01-interview-framework`<br>`m16-l27-feature-store-training-pipeline`<br>`m16-l04-vector-search-ann` | not in books |
| 43 | `p43-semantic-search` | Semantic Search | AI | `m17-l01-interview-framework`<br>`m16-l07-hybrid-search-reranking` | not in books |
| 44 | `p44-ai-code-assistant` | AI Code Assistant | AI | `m17-l01-interview-framework`<br>`m16-l09-mcp`<br>`m16-l11-agent-memory` | not in books |
| 45 | `p45-llm-gateway` | LLM Gateway ⭐ | AI | `m17-l01-interview-framework`<br>`m16-l13-llm-gateway`<br>`m16-l15-token-rate-limiting` | not in books |
| 46 | `p46-multi-agent-platform` | Multi-agent Workflow Platform | AI | `m17-l01-interview-framework`<br>`m16-l12-multi-agent`<br>`m16-l17-long-running-ai-jobs` | not in books |
| 47 | `p47-content-moderation` | Content Moderation | AI | `m17-l01-interview-framework`<br>`m16-l19-guardrails`<br>`m07-l03-delivery-guarantees` | not in books |
| 48 | `p48-ai-document-processing` | AI Document Processing | AI | `m17-l01-interview-framework`<br>`m16-l17-long-running-ai-jobs`<br>`m13-l03-chunked-upload` | not in books |
| 49 | `p49-fraud-detection` | Fraud Detection | AI | `m17-l01-interview-framework`<br>`m16-l28-model-drift`<br>`m13-l12-stream-joins-fault-tolerance` | not in books |
| 50 | `p50-llm-inference-serving` | LLM Inference Serving | AI | `m17-l01-interview-framework`<br>`m16-l24-gpu-batching-kv-cache`<br>`m16-l25-quantization` | not in books |
| 51 | `p51-google-maps` | Google Maps | Hard | `m17-l01-interview-framework`<br>`m10-l21-quadtree`<br>`m02-l09-cdn` | not in books |
| 52 | `p52-distributed-email` | Distributed Email | Hard | `m17-l01-interview-framework`<br>`m13-l05-elasticsearch`<br>`m13-l01-object-storage` | not in books |
| 53 | `p53-nearby-friends` | Nearby Friends | Hard | `m17-l01-interview-framework`<br>`m08-l04-scaling-websockets`<br>`m10-l20-geohash` | not in books |

## Build projects

Build guides for Express + TypeScript modular-monolith backends. The app does not contain these backends.

| # | ID | Project | Focus | Prerequisites |
|---|---|---|---|---|
| 1 | `proj01-url-shortener` | URL Shortener | Redis, indexing, rate limiting, analytics | `p01-url-shortener`<br>`m09-l04-distributed-rate-limiter`<br>`m05-l11-query-optimization` |
| 2 | `proj02-realtime-chat` | Real-time Chat | WebSocket, Redis Pub/Sub, presence | `p11-chat-system`<br>`m08-l05-presence` |
| 3 | `proj03-notification-system` | Notification System | queue, retry, dead letter queue | `p07-notification-system`<br>`m07-l04-retry-dead-letter-queue` |
| 4 | `proj04-ticket-booking-flash-sale` | Ticket Booking / Flash Sale | locking, transactions, idempotency | `p15-ticket-booking`<br>`p21-flash-sale` |
| 5 | `proj05-video-upload-platform` | Video Upload Platform | S3, workers, CDN | `p23-youtube-netflix`<br>`m13-l02-presigned-urls` |
| 6 | `proj06-multi-tenant-rag-saas` | Multi-tenant RAG SaaS | vector DB, streaming, LLM gateway, cost control | `p39-rag-document-qa`<br>`m11-l09-multi-tenancy`<br>`m16-l16-llm-cost-control` |

## Build order

The suggested reading order above is not the build order. Build phases follow CLAUDE.md section 13:

1. Phase 3: `m01-l11-vertical-horizontal-scaling` alone, as the quality sample.
2. Phase 4: M01-M09 and M14, in the order above.
3. Phase 5: M17, then the ⭐ non-AI problems. When a problem needs a lesson from a later phase (for example `m10-l11-consistent-hashing` for p06), that lesson is built first, in full, and the move is noted in `PROGRESS.md`.
4. Phase 6: remaining M10-M13 and M15.
5. Phase 7: M16, then all AI problems (including the ⭐ AI problems p38, p39, p40, p45, which need M16).
6. Phase 8: remaining problems and the six project guides.

