# Coverage

Every concept from both books, mapped to the lesson that teaches it. Lesson IDs are defined in `src/content/curriculum.ts` (see `CURRICULUM.md`). A test checks that every ID in this file exists.

## Sources

| Book | File in `book/` | Checked |
|---|---|---|
| *Designing Data-Intensive Applications*, Martin Kleppmann (O'Reilly, 2017) | `Designing Data Intensive Applications by Martin Kleppmann.pdf` | 613 pages, text layer present, 12 chapters extracted |
| *System Design Interview: An Insider's Guide*, Alex Xu, Second Edition (Volume 1) | `System Design Interview by Alex Xu.pdf` | 269 pages, text layer present, 16 chapters extracted |

Extracted text: `.cache/books/<book>/<NN>-<chapter>.txt` (never committed). Chapter files used when writing a lesson are the ones named in the Chapter column.

## Status values

- `planned`: mapped, lesson not written yet
- `done`: taught in a finished lesson
- `merged`: taught inside another lesson's topic (reason given)
- `moved`: curriculum item placed in a different module than CLAUDE.md lists (reason given)
- `skipped`: historical detail only, with reason; needs Leon's approval

## Designing Data-Intensive Applications (DDIA)

| Book | Chapter | Concept | Lesson ID | Status |
|---|---|---|---|---|
| DDIA | 1 Reliable, Scalable, Maintainable | Data systems built from building blocks (DB, cache, index, queue) | `m01-l01-one-server-app` | done |
| DDIA | 1 Reliable, Scalable, Maintainable | Reliability; fault vs failure; fault tolerance; chaos testing | `m01-l03-reliability` | done |
| DDIA | 1 Reliable, Scalable, Maintainable | Hardware faults, redundancy, rolling upgrades | `m01-l03-reliability` | done |
| DDIA | 1 Reliable, Scalable, Maintainable | Software errors, cascading failures | `m01-l03-reliability` | done |
| DDIA | 1 Reliable, Scalable, Maintainable | Human errors; sandboxes, testing, quick rollback, telemetry | `m01-l03-reliability` | done |
| DDIA | 1 Reliable, Scalable, Maintainable | Load parameters; fan-out example of a home timeline (write vs read work) | `m01-l04-describing-load` | done |
| DDIA | 1 Reliable, Scalable, Maintainable | Throughput vs response time; latency vs response time | `m01-l05-latency-throughput-percentiles` | done |
| DDIA | 1 Reliable, Scalable, Maintainable | Percentiles, median, p95/p99/p999, tail latency, tail latency amplification, head-of-line blocking | `m01-l05-latency-throughput-percentiles` | done |
| DDIA | 1 Reliable, Scalable, Maintainable | SLA/SLO stated with percentiles | `m12-l09-sla-slo-sli` | planned |
| DDIA | 1 Reliable, Scalable, Maintainable | Scaling up vs out, shared-nothing, elastic vs manual scaling | `m01-l11-vertical-horizontal-scaling` | done |
| DDIA | 1 Reliable, Scalable, Maintainable | Rethink architecture at each order of magnitude; no one-size-fits-all scaling; keep a stateful database on one node until cost or availability forces distribution | `m01-l11-vertical-horizontal-scaling` | done |
| DDIA | 1 Reliable, Scalable, Maintainable | Operability, simplicity (accidental complexity, abstraction), evolvability | `m01-l07-maintainability` | done |
| DDIA | 2 Data Models | Relational vs document model; birth of NoSQL | `m05-l01-sql-vs-nosql` | done |
| DDIA | 2 Data Models | Object-relational mismatch; JSON document locality | `m05-l01-sql-vs-nosql` | done |
| DDIA | 2 Data Models | One-to-many, many-to-one, many-to-many relationships; joins; IDs vs duplicated text | `m05-l02-data-relationships` | done |
| DDIA | 2 Data Models | Hierarchical model (IMS) and network model (CODASYL) history | `m05-l01-sql-vs-nosql` | merged (one paragraph on why the relational model won; product details skipped) |
| DDIA | 2 Data Models | Schema-on-read vs schema-on-write; data locality; convergence of relational and document DBs | `m05-l02-data-relationships` | done |
| DDIA | 2 Data Models | Normalization vs duplication trade-off | `m05-l03-normalization-denormalization` | done |
| DDIA | Part III intro | Systems of record vs derived data (denormalized values, indexes, caches as derived data) | `m05-l03-normalization-denormalization` | done |
| DDIA | 2 Data Models | Declarative vs imperative queries; declarative queries on the web (CSS analogy) | `m05-l04-query-languages` | done |
| DDIA | 2 Data Models | MapReduce querying | `m05-l04-query-languages` | merged (taught as the idea behind MongoDB aggregation pipeline; MongoDB's mapReduce command is deprecated) |
| DDIA | 2 Data Models | Property graphs, Cypher | `m05-l05-graph-databases` | done |
| DDIA | 2 Data Models | Graph queries in SQL (recursive CTE) | `m05-l05-graph-databases` | done |
| DDIA | 2 Data Models | Triple-stores and SPARQL | `m05-l05-graph-databases` | merged (short comparison with property graphs) |
| DDIA | 2 Data Models | Datalog | — | skipped, approved by Leon 2026-12-24 (academic query language with almost no use in today's app development; the rule-based idea is shown through Cypher) |
| DDIA | 2 Data Models | Column-family (Bigtable) model as a way to manage locality | `m05-l06-kv-widecolumn-timeseries` | done |
| DDIA | 3 Storage and Retrieval | Column families in Cassandra/HBase are mostly row-oriented, not column-oriented storage | `m05-l06-kv-widecolumn-timeseries` | done |
| DDIA | 6 Partitioning | Cassandra compound primary key: first part picks the partition, the rest sorts rows inside it; (user_id, timestamp) for one-to-many | `m05-l06-kv-widecolumn-timeseries` | done (data model taught here; the hashing and partition side again in `m05-l24-partitioning-sharding`) |
| not in books | — | Key-value store design (key naming, TTL, hand-made secondary index) and time-series databases (series and tags, cardinality, time chunks, roll-up, retention, delta-of-delta compression) | `m05-l06-kv-widecolumn-timeseries` | done |
| DDIA | 3 Storage and Retrieval | Append-only log as a database; hash index; segments, compaction, merging; tombstones; crash recovery | `m05-l07-log-and-hash-index` | done |
| DDIA | 3 Storage and Retrieval | SSTables, memtable, LSM-Tree, sparse index, compaction strategies (size-tiered, leveled) | `m05-l08-lsm-tree` | done |
| DDIA | 3 Storage and Retrieval | Bloom filter in LSM reads | `m05-l08-lsm-tree` | done |
| DDIA | 3 Storage and Retrieval | B-Tree pages, branching factor, page splits, WAL, latches | `m05-l09-btree-index` | done |
| DDIA | 3 Storage and Retrieval | Comparing B-Trees and LSM-Trees (write amplification, throughput, compaction interference) | `m05-l10-index-types` | done |
| DDIA | 3 Storage and Retrieval | Secondary indexes; clustered, covering, heap file; multi-column (concatenated) indexes | `m05-l10-index-types` | done |
| DDIA | 3 Storage and Retrieval | Multi-dimensional / spatial indexes (R-tree) | `m10-l20-geohash` | planned |
| DDIA | 3 Storage and Retrieval | Full-text and fuzzy indexes | `m13-l04-inverted-index` | planned |
| DDIA | 3 Storage and Retrieval | In-memory databases | `m06-l03-redis-basics` | planned |
| DDIA | 3 Storage and Retrieval | OLTP vs OLAP; data warehousing; ETL into a warehouse | `m13-l06-oltp-olap-warehouse` | planned |
| DDIA | 3 Storage and Retrieval | Star and snowflake schemas, fact and dimension tables | `m13-l06-oltp-olap-warehouse` | planned |
| DDIA | 3 Storage and Retrieval | Column-oriented storage, column compression, bitmap encoding, vectorized processing | `m13-l07-column-storage` | planned |
| DDIA | 3 Storage and Retrieval | Sort order in column storage; writing to column storage | `m13-l07-column-storage` | planned |
| DDIA | 3 Storage and Retrieval | Data cubes and materialized views | `m13-l07-column-storage` | planned |
| DDIA | 4 Encoding and Evolution | Backward and forward compatibility; rolling upgrades | `m03-l05-schema-evolution` | done |
| DDIA | 4 Encoding and Evolution | Language-specific formats and their problems | `m03-l04-encoding-formats` | done |
| DDIA | 4 Encoding and Evolution | JSON, XML, CSV and binary variants (MessagePack) | `m03-l04-encoding-formats` | done |
| DDIA | 4 Encoding and Evolution | Thrift and Protocol Buffers; field tags; schema evolution rules | `m03-l04-encoding-formats` | done |
| DDIA | 4 Encoding and Evolution | Avro; writer's and reader's schema | `m03-l04-encoding-formats` | done |
| DDIA | 4 Encoding and Evolution | Merits of schemas | `m03-l05-schema-evolution` | done |
| DDIA | 4 Encoding and Evolution | Dataflow through databases ("data outlives code") | `m03-l05-schema-evolution` | done |
| DDIA | 4 Encoding and Evolution | Dataflow through services: REST vs SOAP vs RPC | `m03-l01-rest-api` | done |
| DDIA | 4 Encoding and Evolution | Problems with RPC (location transparency); gRPC; API evolution in RPC | `m03-l03-rpc-grpc` | done |
| DDIA | 4 Encoding and Evolution | Service API versioning | `m03-l07-api-versioning` | done |
| DDIA | 4 Encoding and Evolution | Message-passing dataflow: brokers, actor model | `m07-l06-rabbitmq` | planned |
| DDIA | Part II intro | Shared-memory (cost grows faster than size, NUMA, one location), shared-disk (lock contention), shared-nothing (no special hardware, multi-region, extra complexity) | `m01-l11-vertical-horizontal-scaling` | done |
| DDIA | Part II intro | Replication vs partitioning as the two ways to distribute data | `m05-l19-leader-follower-replication` | done |
| DDIA | 5 Replication | Leaders and followers; sync vs async replication; semi-sync | `m05-l19-leader-follower-replication` | done |
| DDIA | 5 Replication | Setting up new followers (snapshot + log position) | `m05-l19-leader-follower-replication` | done |
| DDIA | 5 Replication | Follower failure (catch-up recovery); leader failure (failover, split brain, STONITH) | `m05-l19-leader-follower-replication` | done |
| DDIA | 5 Replication | Replication logs: statement-based, WAL shipping, logical (row-based), trigger-based | `m05-l19-leader-follower-replication` | done |
| DDIA | 5 Replication | Replication lag; eventual consistency | `m05-l20-replication-lag` | done |
| DDIA | 5 Replication | Read-your-writes, monotonic reads, consistent prefix reads; solutions | `m05-l20-replication-lag` | done |
| DDIA | 5 Replication | Multi-leader: multi-datacenter, offline clients, collaborative editing | `m05-l21-multi-leader-replication` | done |
| DDIA | 5 Replication | Write conflicts: avoidance, convergence, LWW, custom resolution | `m05-l21-multi-leader-replication` | done |
| DDIA | 5 Replication | Automatic conflict resolution: CRDTs, mergeable data, operational transformation | `m05-l23-concurrent-writes` | done |
| DDIA | 5 Replication | Multi-leader topologies (circular, star, all-to-all) | `m05-l21-multi-leader-replication` | done |
| DDIA | 5 Replication | Leaderless replication; read repair; anti-entropy | `m05-l22-leaderless-quorum` | done |
| DDIA | 5 Replication | Quorums w + r > n; limitations of quorum consistency; monitoring staleness | `m05-l22-leaderless-quorum` | done |
| DDIA | 5 Replication | Sloppy quorums and hinted handoff; multi-datacenter leaderless | `m05-l22-leaderless-quorum` | done |
| DDIA | 5 Replication | Detecting concurrent writes: LWW, happens-before, concurrency, siblings, version vectors | `m05-l23-concurrent-writes` | done |
| DDIA | 6 Partitioning | Partitioning and replication combined | `m05-l24-partitioning-sharding` | done |
| DDIA | 6 Partitioning | Partitioning by key range; by hash of key; skew and hot spots | `m05-l24-partitioning-sharding` | done |
| DDIA | 6 Partitioning | Relieving hot spots (key salting) | `m06-l09-hot-keys` | planned |
| DDIA | 6 Partitioning | Consistent hashing (as used for partitioning) | `m10-l11-consistent-hashing` | planned |
| DDIA | 6 Partitioning | Secondary indexes by document (local, scatter/gather) and by term (global) | `m05-l25-partition-secondary-indexes` | done |
| DDIA | 6 Partitioning | Rebalancing: why not hash mod N; fixed partitions; dynamic; proportional to nodes | `m05-l26-rebalancing-routing` | done |
| DDIA | 6 Partitioning | Automatic vs manual rebalancing | `m05-l26-rebalancing-routing` | done |
| DDIA | 6 Partitioning | Request routing; coordination service (ZooKeeper); gossip | `m05-l26-rebalancing-routing` | done |
| DDIA | 6 Partitioning | Parallel query execution (MPP) | `m05-l26-rebalancing-routing` | done |
| DDIA | 7 Transactions | What a transaction is; meaning of ACID; BASE | `m05-l12-transactions-acid` | done |
| DDIA | 7 Transactions | Single-object and multi-object operations; handling errors and aborts | `m05-l12-transactions-acid` | done |
| DDIA | 7 Transactions | Read committed: no dirty reads, no dirty writes; implementation | `m05-l13-read-committed` | done |
| DDIA | 7 Transactions | Snapshot isolation, repeatable read, read skew, MVCC, visibility rules, indexes with MVCC | `m05-l14-snapshot-isolation` | done |
| DDIA | 7 Transactions | Lost updates: atomic writes, explicit locking (SELECT FOR UPDATE), automatic detection, compare-and-set | `m05-l15-lost-updates-locking` | done |
| DDIA | 7 Transactions | Conflict resolution and replication for lost updates | `m05-l15-lost-updates-locking` | done |
| DDIA | 7 Transactions | Write skew, phantoms, materializing conflicts | `m05-l16-write-skew-phantoms` | done |
| DDIA | 7 Transactions | Actual serial execution; stored procedures; partitioning for serial execution | `m05-l17-serializability` | done |
| DDIA | 7 Transactions | Two-phase locking (2PL); predicate locks; index-range locks | `m05-l17-serializability` | done |
| DDIA | 7 Transactions | Serializable snapshot isolation (SSI); pessimistic vs optimistic concurrency control | `m05-l17-serializability` | done |
| DDIA | 8 Trouble with Distributed Systems | Faults and partial failures; cloud computing vs supercomputing | `m10-l01-partial-failure` | planned |
| DDIA | 8 Trouble with Distributed Systems | Unreliable networks; network faults in practice; network partitions | `m10-l02-unreliable-networks` | planned |
| DDIA | 8 Trouble with Distributed Systems | Detecting faults | `m10-l02-unreliable-networks` | planned |
| DDIA | 8 Trouble with Distributed Systems | Timeouts and unbounded delays; network congestion and queueing | `m12-l01-timeouts` | planned |
| DDIA | 8 Trouble with Distributed Systems | Synchronous vs asynchronous networks | `m10-l02-unreliable-networks` | planned |
| DDIA | 8 Trouble with Distributed Systems | TCP builds reliable delivery on unreliable IP (cannot remove delay); TCP vs UDP (reliability vs delay variability); refused (RST) vs no reply; TCP ack is not application success | `m02-l03-tcp-udp` | done |
| DDIA | 8 Trouble with Distributed Systems | Monotonic vs time-of-day clocks; clock sync (NTP) and accuracy | `m10-l03-unreliable-clocks` | planned |
| DDIA | 8 Trouble with Distributed Systems | Relying on synchronized clocks: ordering events, LWW danger, confidence intervals, global snapshots | `m10-l03-unreliable-clocks` | planned |
| DDIA | 8 Trouble with Distributed Systems | Process pauses (GC, VM suspension); response time guarantees | `m10-l04-process-pauses-majority` | planned |
| DDIA | 8 Trouble with Distributed Systems | Truth defined by majority; leader and lock lease | `m10-l04-process-pauses-majority` | planned |
| DDIA | 8 Trouble with Distributed Systems | Fencing tokens | `m09-l08-distributed-locks-fencing` | planned |
| DDIA | 8 Trouble with Distributed Systems | Byzantine faults; weak forms of lying | `m10-l04-process-pauses-majority` | planned |
| DDIA | 8 Trouble with Distributed Systems | System models (timing and node failure); safety and liveness | `m10-l04-process-pauses-majority` | planned |
| DDIA | 9 Consistency and Consensus | Consistency guarantees; eventual consistency | `m10-l05-strong-eventual-consistency` | planned |
| DDIA | 9 Consistency and Consensus | Linearizability: definition, relying on it (locks, leader election, uniqueness constraints) | `m10-l06-linearizability` | planned |
| DDIA | 9 Consistency and Consensus | Implementing linearizable systems (which replication methods can be linearizable) | `m10-l06-linearizability` | planned |
| DDIA | 9 Consistency and Consensus | Cost of linearizability; CAP theorem | `m10-l07-cap-pacelc` | planned |
| DDIA | 9 Consistency and Consensus | Ordering and causality; causal consistency; capturing causal dependencies | `m10-l08-causality` | planned |
| DDIA | 9 Consistency and Consensus | Sequence number ordering; Lamport timestamps | `m10-l09-logical-clocks` | planned |
| DDIA | 9 Consistency and Consensus | Total order broadcast; linearizable storage from it | `m10-l10-total-order-broadcast` | planned |
| DDIA | 9 Consistency and Consensus | Atomic commit and two-phase commit (2PC); coordinator failure; three-phase commit | `m10-l14-two-phase-commit` | planned |
| DDIA | 9 Consistency and Consensus | Distributed transactions in practice; XA; holding locks while in doubt | `m10-l14-two-phase-commit` | planned |
| DDIA | 9 Consistency and Consensus | Fault-tolerant consensus; epoch numbering; quorums; limitations | `m10-l12-consensus-coordination` | planned |
| DDIA | 9 Consistency and Consensus | Consensus algorithms (Raft, Paxos, Zab) | `m10-l13-raft` | planned |
| DDIA | 9 Consistency and Consensus | Membership and coordination services (ZooKeeper, etcd); service discovery | `m10-l12-consensus-coordination` | planned |
| DDIA | 10 Batch Processing | Online services vs batch vs stream systems | `m13-l08-batch-mapreduce` | planned |
| DDIA | 10 Batch Processing | Simple log analysis with Unix tools; the Unix philosophy | `m13-l08-batch-mapreduce` | planned |
| DDIA | 10 Batch Processing | MapReduce and distributed filesystems (HDFS); job execution; workflows | `m13-l08-batch-mapreduce` | planned |
| DDIA | 10 Batch Processing | Reduce-side joins (sort-merge), grouping, handling skew | `m13-l09-batch-joins-dataflow` | planned |
| DDIA | 10 Batch Processing | Map-side joins (broadcast hash, partitioned hash, merge) | `m13-l09-batch-joins-dataflow` | planned |
| DDIA | 10 Batch Processing | Output of batch workflows (search indexes, key-value stores); human fault tolerance | `m13-l09-batch-joins-dataflow` | planned |
| DDIA | 10 Batch Processing | Comparing Hadoop to distributed (MPP) databases | `m13-l08-batch-mapreduce` | planned |
| DDIA | 10 Batch Processing | Beyond MapReduce: materialization of intermediate state, dataflow engines (Spark, Flink) | `m13-l09-batch-joins-dataflow` | planned |
| DDIA | 10 Batch Processing | Graphs and iterative processing (Pregel model) | `m13-l09-batch-joins-dataflow` | planned |
| DDIA | 10 Batch Processing | High-level APIs and languages | `m13-l09-batch-joins-dataflow` | planned |
| DDIA | 11 Stream Processing | Event streams; producers and consumers | `m13-l10-stream-processing-basics` | planned |
| DDIA | 11 Stream Processing | Messaging systems: direct messaging, brokers, multiple consumers, acks and redelivery | `m07-l06-rabbitmq` | planned |
| DDIA | 11 Stream Processing | Load balancing vs fan-out consumers | `m07-l05-pub-sub` | planned |
| DDIA | 11 Stream Processing | Partitioned logs; offsets; consumer groups; disk space; replaying old messages | `m07-l07-kafka` | planned |
| DDIA | 11 Stream Processing | When consumers cannot keep up (buffering, dropping, backpressure) | `m07-l08-backpressure` | planned |
| DDIA | 11 Stream Processing | Keeping systems in sync; dual-write problems | `m13-l13-etl-cdc` | planned |
| DDIA | 11 Stream Processing | Change data capture; initial snapshot; log compaction | `m13-l13-etl-cdc` | planned |
| DDIA | 11 Stream Processing | Event sourcing; commands vs events | `m11-l08-event-sourcing` | planned |
| DDIA | 11 Stream Processing | State, streams and immutability; deriving several views from one log; limits of immutability | `m11-l08-event-sourcing` | planned |
| DDIA | 11 Stream Processing | Uses of stream processing: CEP, stream analytics, materialized views, search on streams | `m13-l10-stream-processing-basics` | planned |
| DDIA | 11 Stream Processing | Event time vs processing time; stragglers; whose clock | `m13-l11-windows-event-time` | planned |
| DDIA | 11 Stream Processing | Tumbling, hopping, sliding and session windows | `m13-l11-windows-event-time` | planned |
| DDIA | 11 Stream Processing | Stream-stream, stream-table and table-table joins; time-dependence of joins | `m13-l12-stream-joins-fault-tolerance` | planned |
| DDIA | 11 Stream Processing | Fault tolerance: microbatching, checkpointing, atomic commit, idempotence, rebuilding state | `m13-l12-stream-joins-fault-tolerance` | planned |
| DDIA | 11 Stream Processing | Exactly-once / effectively-once semantics | `m07-l03-delivery-guarantees` | planned |
| DDIA | 11 Stream Processing | Probabilistic structures in streams (HyperLogLog) | `m10-l19-hyperloglog` | planned |
| DDIA | 12 Future of Data Systems | Data integration; combining specialized tools by deriving data; total order limits | `m13-l14-data-integration` | planned |
| DDIA | 12 Future of Data Systems | Batch and stream processing together; reprocessing for evolution; Lambda architecture | `m13-l10-stream-processing-basics` | planned |
| DDIA | 12 Future of Data Systems | Unbundling databases; composing storage technologies; federated vs unbundled | `m13-l14-data-integration` | planned |
| DDIA | 12 Future of Data Systems | Designing applications around dataflow; separation of application code and state | `m13-l14-data-integration` | planned |
| DDIA | 12 Future of Data Systems | Observing derived state: read path vs write path, pushing state to clients | `m13-l14-data-integration` | planned |
| DDIA | 12 Future of Data Systems | End-to-end argument for databases; exactly-once via operation IDs | `m13-l15-end-to-end-correctness` | planned |
| DDIA | 12 Future of Data Systems | Enforcing constraints (uniqueness via logs, multi-partition requests) | `m13-l15-end-to-end-correctness` | planned |
| DDIA | 12 Future of Data Systems | Timeliness vs integrity; loosely interpreted constraints; coordination-avoiding systems | `m13-l15-end-to-end-correctness` | planned |
| DDIA | 12 Future of Data Systems | Trust but verify: auditing, end-to-end integrity checks, Merkle trees | `m13-l15-end-to-end-correctness` | planned |
| DDIA | 12 Future of Data Systems | Saga-like compensating transactions (apology) | `m10-l15-saga` | planned |
| DDIA | 12 Future of Data Systems | Doing the right thing: predictive analytics, bias, feedback loops | `m14-l13-privacy-data-ethics` | planned |
| DDIA | 12 Future of Data Systems | Privacy and tracking; consent; data as assets; legislation | `m14-l13-privacy-data-ethics` | planned |
| DDIA | Glossary | Term definitions | `GLOSSARY.md` | merged (definitions rewritten in our own Bangla wording as lessons introduce each term) |
| DDIA | Preface, Part openers, Index, Colophon | No teachable concepts | — | skipped, approved by Leon 2026-12-24 (front and back matter only) |

## System Design Interview, Alex Xu, 2nd ed. (SDI)

| Book | Chapter | Concept | Lesson ID | Status |
|---|---|---|---|---|
| SDI | 1 Scale from Zero to Millions | Single server setup; request flow; traffic sources | `m01-l01-one-server-app` | done |
| SDI | 1 Scale from Zero to Millions | Separating web tier and data tier | `m01-l10-separate-database` | done |
| SDI | 1 Scale from Zero to Millions | Which database to use (relational vs non-relational) | `m05-l01-sql-vs-nosql` | done |
| SDI | 1 Scale from Zero to Millions | Vertical vs horizontal scaling and their limits | `m01-l11-vertical-horizontal-scaling` | done |
| SDI | 1 Scale from Zero to Millions | Load balancer, private IPs, failover between web servers | `m04-l01-why-load-balancer` | done |
| SDI | 1 Scale from Zero to Millions | Failover between web servers in depth: detecting a failed server (health checks), removing and returning it | `m04-l04-health-checks-failover` | done |
| SDI | 1 Scale from Zero to Millions | Database replication (master/slave), its advantages, failover | `m05-l19-leader-follower-replication` | done |
| SDI | 1 Scale from Zero to Millions | Cache tier; read-through; considerations (when, expiration, consistency, SPOF, eviction) | `m06-l04-cache-aside` | planned |
| SDI | 1 Scale from Zero to Millions | Eviction policies (LRU, LFU, FIFO) | `m06-l06-eviction-lru-lfu` | planned |
| SDI | 1 Scale from Zero to Millions | CDN; TTL; cost, expiry, fallback, invalidation | `m02-l09-cdn` | done |
| SDI | 1 Scale from Zero to Millions | Stateful vs stateless web tier; shared session store | `m01-l12-stateless-stateful` | done |
| SDI | 1 Scale from Zero to Millions | Data centers; geoDNS routing; data sync; multi-DC testing | `m12-l08-multi-region` | planned |
| SDI | 1 Scale from Zero to Millions | Message queue; decoupling producers and consumers | `m07-l01-why-queue` | planned |
| SDI | 1 Scale from Zero to Millions | Logging, metrics, automation | `m15-l05-logs-metrics-traces` | planned |
| SDI | 1 Scale from Zero to Millions | Sharding; sharding key; resharding; celebrity problem; joins and denormalization | `m05-l24-partitioning-sharding` | done |
| SDI | 1 Scale from Zero to Millions | Summary path to millions of users | `m09-l12-capstone-architecture` | planned |
| SDI | 2 Back-of-the-Envelope | Power of two (data volume units) | `m01-l08-estimation-numbers` | done |
| SDI | 2 Back-of-the-Envelope | Latency numbers every programmer should know | `m01-l08-estimation-numbers` | done |
| SDI | 2 Back-of-the-Envelope | Availability numbers (nines, downtime per year) | `m01-l06-availability-nines` | done |
| SDI | 2 Back-of-the-Envelope | QPS, peak QPS and storage estimate; tips (rounding, write assumptions, label units) | `m01-l09-back-of-envelope` | done |
| SDI | 3 Interview Framework | 4-step process | `m17-l01-interview-framework` | planned |
| SDI | 3 Interview Framework | Step 1: understand the problem and design scope | `m17-l02-clarifying-questions` | planned |
| SDI | 3 Interview Framework | Step 2: high-level design and buy-in; Step 3: deep dive; Step 4: wrap up | `m17-l01-interview-framework` | planned |
| SDI | 3 Interview Framework | Time allocation per step | `m17-l03-time-management` | planned |
| SDI | 3 Interview Framework | Dos and don'ts | `m17-l06-common-mistakes` | planned |
| SDI | 4 Rate Limiter | Why rate limit; client-side vs server-side vs middleware/gateway placement | `m09-l01-rate-limiting-basics` | planned |
| SDI | 4 Rate Limiter | Token bucket; leaking bucket | `m09-l02-token-leaky-bucket` | planned |
| SDI | 4 Rate Limiter | Fixed window counter; sliding window log; sliding window counter | `m09-l03-window-rate-limiters` | planned |
| SDI | 4 Rate Limiter | High-level architecture with Redis counters | `m09-l04-distributed-rate-limiter` | planned |
| SDI | 4 Rate Limiter | Rate limiting rules; HTTP 429 and rate limit headers | `m09-l01-rate-limiting-basics` | planned |
| SDI | 4 Rate Limiter | Distributed environment: race condition, synchronization, performance, monitoring | `m09-l04-distributed-rate-limiter` | planned |
| SDI | 4 Rate Limiter | Hard vs soft limits; limiting at other OSI layers; client best practices | `p03-rate-limiter` | planned |
| SDI | 4 Rate Limiter | Full design problem | `p03-rate-limiter` | planned |
| SDI | 5 Consistent Hashing | Rehashing problem; hash space and ring; adding and removing servers | `m10-l11-consistent-hashing` | planned |
| SDI | 5 Consistent Hashing | Problems with the basic approach; virtual nodes; finding affected keys | `m10-l11-consistent-hashing` | planned |
| SDI | 5 Consistent Hashing | Chapter presented as a design problem | `m10-l11-consistent-hashing` | merged (it is a technique, not a full system; applied again in `p05-key-value-store` and `p06-distributed-cache`) |
| SDI | 6 Key-Value Store | Single-server vs distributed KV store; design scope | `p05-key-value-store` | planned |
| SDI | 6 Key-Value Store | CAP theorem (CP, AP, CA) | `m10-l07-cap-pacelc` | planned |
| SDI | 6 Key-Value Store | Data partition and replication with consistent hashing | `p05-key-value-store` | planned |
| SDI | 6 Key-Value Store | Quorum consensus (N, W, R) | `m05-l22-leaderless-quorum` | done |
| SDI | 6 Key-Value Store | Consistency models (strong, weak, eventual) | `m10-l05-strong-eventual-consistency` | planned |
| SDI | 6 Key-Value Store | Versioning and vector clocks | `m05-l23-concurrent-writes` | done |
| SDI | 6 Key-Value Store | Failure detection with gossip protocol | `m10-l02-unreliable-networks` | planned |
| SDI | 6 Key-Value Store | Temporary failures: sloppy quorum, hinted handoff | `m05-l22-leaderless-quorum` | done |
| SDI | 6 Key-Value Store | Permanent failures: anti-entropy with Merkle trees | `m05-l22-leaderless-quorum` | done |
| SDI | 6 Key-Value Store | Data center outage handling | `p05-key-value-store` | planned |
| SDI | 6 Key-Value Store | Write path (commit log, memtable, SSTable) and read path (Bloom filter) | `m05-l08-lsm-tree` | done |
| SDI | 7 Unique ID Generator | Multi-master auto-increment, UUID, ticket server, Twitter Snowflake | `m10-l17-unique-ids` | planned |
| SDI | 7 Unique ID Generator | Snowflake bit layout, timestamp, sequence; clock sync; tuning section lengths | `m10-l17-unique-ids` | planned |
| SDI | 7 Unique ID Generator | Full design problem | `p04-unique-id-generator` | planned |
| SDI | 8 URL Shortener | Requirements, estimation, API, 301 vs 302 redirect | `p01-url-shortener` | planned |
| SDI | 8 URL Shortener | Data model; hash + collision resolution vs base 62 conversion | `p01-url-shortener` | planned |
| SDI | 8 URL Shortener | Shortening and redirecting deep dives; wrap-up topics | `p01-url-shortener` | planned |
| SDI | 9 Web Crawler | Components (seed URLs, frontier, downloader, parser, dedupe, filter, URL storage) | `p13-web-crawler` | planned |
| SDI | 9 Web Crawler | BFS vs DFS; URL frontier (politeness, priority, freshness, storage) | `p13-web-crawler` | planned |
| SDI | 9 Web Crawler | HTML downloader (robots.txt, performance: distributed crawl, DNS cache, locality, timeouts) | `p13-web-crawler` | planned |
| SDI | 9 Web Crawler | Robustness, extensibility, problematic content (duplicates, spider traps, noise) | `p13-web-crawler` | planned |
| SDI | 10 Notification System | Notification types (iOS push/APNs, Android/FCM, SMS, email) | `p07-notification-system` | planned |
| SDI | 10 Notification System | Contact info gathering; sending flow; improved high-level design | `p07-notification-system` | planned |
| SDI | 10 Notification System | Reliability (no data loss, dedupe); templates; settings; rate limiting; retry; security; monitoring; event tracking | `p07-notification-system` | planned |
| SDI | 11 News Feed | Feed publishing and news feed retrieval APIs | `p09-news-feed` | planned |
| SDI | 11 News Feed | Fanout on write vs fanout on read; hybrid for celebrities | `m08-l06-realtime-fanout` | planned |
| SDI | 11 News Feed | Feed publishing and retrieval deep dives; cache architecture layers | `p09-news-feed` | planned |
| SDI | 12 Chat System | Polling, long polling, WebSocket | `m08-l01-polling` | planned |
| SDI | 12 Chat System | Stateless vs stateful services; third-party push | `p11-chat-system` | planned |
| SDI | 12 Chat System | Storage choice (key-value), data models for 1:1 and group chat, message ID | `p11-chat-system` | planned |
| SDI | 12 Chat System | Service discovery for chat servers | `m11-l04-service-discovery` | planned |
| SDI | 12 Chat System | Message flows; multi-device sync; small group chat flow | `p11-chat-system` | planned |
| SDI | 12 Chat System | Online presence: login, logout, disconnect, heartbeat; status fanout | `m08-l05-presence` | planned |
| SDI | 13 Search Autocomplete | Requirements and estimation | `p12-search-autocomplete` | planned |
| SDI | 13 Search Autocomplete | Trie; top-k caching at nodes; limiting prefix length | `p12-search-autocomplete` | planned |
| SDI | 13 Search Autocomplete | Data gathering service; query service; browser caching; AJAX | `p12-search-autocomplete` | planned |
| SDI | 13 Search Autocomplete | Trie operations (create, update, delete); filter layer; scaling the storage (sharding by prefix) | `p12-search-autocomplete` | planned |
| SDI | 14 YouTube | Estimation and CDN cost; upload flow (video + metadata) | `p23-youtube-netflix` | planned |
| SDI | 14 YouTube | Streaming flow and streaming protocols | `p23-youtube-netflix` | planned |
| SDI | 14 YouTube | Video transcoding; DAG model; preprocessor, scheduler, resource manager, task workers | `p23-youtube-netflix` | planned |
| SDI | 14 YouTube | Speed optimizations (parallel upload, upload centers, parallelism) | `m13-l03-chunked-upload` | planned |
| SDI | 14 YouTube | Safety: pre-signed upload URL; protecting videos (DRM, encryption, watermark) | `m13-l02-presigned-urls` | planned |
| SDI | 14 YouTube | Cost-saving optimizations; error handling | `p23-youtube-netflix` | planned |
| SDI | 15 Google Drive | Estimation; APIs (upload, download, revisions); moving away from single server | `p25-google-drive-dropbox` | planned |
| SDI | 15 Google Drive | Block servers; delta sync; compression | `p25-google-drive-dropbox` | planned |
| SDI | 15 Google Drive | Sync conflicts; high consistency requirement; metadata database | `p25-google-drive-dropbox` | planned |
| SDI | 15 Google Drive | Upload flow, download flow, notification service (long polling) | `p25-google-drive-dropbox` | planned |
| SDI | 15 Google Drive | Saving storage space (dedupe, versions, cold storage); failure handling | `p25-google-drive-dropbox` | planned |
| SDI | 16 The Learning Continues | Lists of external articles and engineering blogs | — | skipped, approved by Leon 2026-12-24 (link list only, no concept; the app must not send the learner elsewhere) |
| SDI | Forward, Afterword | No teachable concepts | — | skipped, approved by Leon 2026-12-24 (front and back matter only) |

## Curriculum items placed differently from CLAUDE.md

| Item | CLAUDE.md module | Placed in | Reason | Status |
|---|---|---|---|---|
| Quorum | M10 | `m05-l22-leaderless-quorum` | Quorum is the core of leaderless replication and cannot be taught apart from it; M10 lessons build on it | moved |
| Fencing tokens | M10 (distributed locks are M09) | `m09-l08-distributed-locks-fencing` | Fencing tokens are the fix for unsafe distributed locks, so they are taught together | moved |
| WAL | M05 | `m05-l08-lsm-tree`, `m05-l09-btree-index` | First taught in l08 (memtable crash recovery), reused in l09 for B-Tree page crash safety and later in replication | merged |
| Leader election | M10 | `m10-l12-consensus-coordination` | Leader election is a consensus problem; taught with coordination services | merged |
| Unreliable networks and clocks | M10 (one item) | `m10-l02-unreliable-networks`, `m10-l03-unreliable-clocks` | Split into two lessons, each 15-20 minutes | moved |
| Strong and eventual consistency; linearizability and causality | M10 | `m10-l05` to `m10-l08` | Split into four lessons so the theory stays correct | moved |
| Redundancy | M12 | `m12-l05-redundancy-failover` | Taught with failover | merged |
| Database cache | M06 | `m06-l01-why-cache` | Taught as one of the cache layers, with DB buffer pool and OS page cache | done |
| Windows and event time | M13 (one item) | `m13-l11-windows-event-time` | Video lesson | planned |
| OWASP Top 10 | M14 | `m14-l09-owasp-part1`, `m14-l10-owasp-part2` | Split to stay within 20 minutes | moved |
| Privacy and data ethics | not in CLAUDE.md list | `m14-l13-privacy-data-ethics` | Added to cover DDIA chapter 12 ethics sections | planned |
| Networking basics (IP, port, packet) | not in CLAUDE.md list | `m02-l01-ip-ports-packets` | Needed before DNS and TCP for a beginner | done |
| Maintainability, data relationships, graph/query languages, LSM/B-Tree internals, batch processing, end-to-end correctness | partly in CLAUDE.md list | see DDIA table | Added so that every DDIA concept has a lesson | planned |

## Not in books

Lessons taught from reliable knowledge and official documentation. They never claim a book as their source.

<!-- generated:not-in-books:start -->
| Lesson ID | Title | Status |
|---|---|---|
| `m01-l02-requirements` | Functional আর Non-functional Requirements | not in books |
| `m01-l13-single-point-of-failure` | Single Point of Failure | not in books |
| `m02-l01-ip-ports-packets` | IP Address, Port আর Packet | not in books |
| `m02-l02-dns` | DNS: নাম থেকে IP | not in books |
| `m02-l04-http-basics` | HTTP/1.1: Method, Status, Header | not in books |
| `m02-l05-http2-http3` | HTTP/2 আর HTTP/3 | not in books |
| `m02-l06-tls-https` | TLS আর HTTPS | not in books |
| `m02-l07-forward-reverse-proxy` | Forward Proxy আর Reverse Proxy | not in books |
| `m02-l08-nginx` | Nginx হাতে-কলমে | not in books |
| `m02-l10-request-journey` | Browser থেকে Response: একটা Request-এর পুরো যাত্রা | not in books |
| `m03-l02-graphql` | GraphQL | not in books |
| `m03-l06-pagination` | Offset আর Cursor Pagination | not in books |
| `m03-l07-api-versioning` | API Versioning | not in books |
| `m03-l08-idempotency` | Idempotency | not in books |
| `m03-l09-webhooks` | Webhooks | not in books |
| `m03-l10-api-gateway` | API Gateway | not in books |
| `m04-l02-l4-vs-l7` | L4 vs L7 Load Balancer | not in books |
| `m04-l03-lb-algorithms` | Round Robin, Least Connections, IP Hash | not in books |
| `m04-l05-sticky-sessions` | Sticky Session | not in books |
| `m05-l11-query-optimization` | Query Optimization আর EXPLAIN | not in books |
| `m05-l18-connection-pooling` | Connection Pooling | not in books |
| `m06-l02-browser-cdn-cache` | Browser আর CDN Cache: Cache-Control, ETag | not in books |
| `m06-l03-redis-basics` | Redis পরিচিতি | not in books |
| `m06-l05-write-through-write-back` | Write-Through, Write-Back, Write-Around | not in books |
| `m06-l07-cache-invalidation` | Cache Invalidation | not in books |
| `m06-l08-cache-stampede` | Cache Stampede | not in books |
| `m06-l09-hot-keys` | Hot Key | not in books |
| `m07-l02-background-jobs-bullmq` | Background Job আর BullMQ | not in books |
| `m07-l04-retry-dead-letter-queue` | Retry আর Dead Letter Queue | not in books |
| `m07-l09-event-driven-architecture` | Event-Driven Architecture | not in books |
| `m08-l02-sse` | Server-Sent Events (SSE) | not in books |
| `m08-l07-webrtc` | WebRTC | not in books |
| `m09-l05-node-event-loop` | Node.js Event Loop | not in books |
| `m09-l06-node-cluster-worker-threads` | Node.js Cluster আর Worker Threads | not in books |
| `m09-l07-race-conditions` | Race Condition আর Locking | not in books |
| `m09-l09-auto-scaling` | Auto Scaling | not in books |
| `m09-l10-load-shedding-spikes` | Load Shedding আর Traffic Spike | not in books |
| `m09-l11-load-testing` | Load Testing | not in books |
| `m09-l12-capstone-architecture` | Capstone ১: কয়েক লাখ Concurrent User-এর Architecture | not in books |
| `m09-l13-capstone-bottlenecks` | Capstone ২: Bottleneck খোঁজা আর ঠিক করা | not in books |
| `m10-l16-outbox` | Outbox Pattern | not in books |
| `m10-l20-geohash` | Geohash | not in books |
| `m10-l21-quadtree` | Quadtree | not in books |
| `m11-l01-monolith` | Monolith | not in books |
| `m11-l02-modular-monolith` | Modular Monolith | not in books |
| `m11-l03-microservices` | Microservices | not in books |
| `m11-l05-bff` | Backend for Frontend (BFF) | not in books |
| `m11-l06-serverless` | Serverless | not in books |
| `m11-l07-cqrs` | CQRS | not in books |
| `m11-l09-multi-tenancy` | Multi-Tenancy | not in books |
| `m12-l02-retry-backoff-jitter` | Exponential Backoff আর Jitter | not in books |
| `m12-l03-circuit-breaker` | Circuit Breaker | not in books |
| `m12-l04-bulkhead` | Bulkhead | not in books |
| `m12-l06-graceful-degradation` | Graceful Degradation | not in books |
| `m12-l07-backup-disaster-recovery` | Backup আর Disaster Recovery | not in books |
| `m13-l01-object-storage` | Object Storage | not in books |
| `m13-l05-elasticsearch` | Elasticsearch | not in books |
| `m14-l01-authn-authz-sessions` | Authentication, Authorization আর Session | not in books |
| `m14-l02-jwt` | JWT | not in books |
| `m14-l03-oauth2` | OAuth 2.0 | not in books |
| `m14-l04-sso-oidc` | SSO আর OpenID Connect | not in books |
| `m14-l05-rbac` | RBAC | not in books |
| `m14-l06-password-hashing` | Hashing আর Password Storage | not in books |
| `m14-l07-encryption` | Encryption: In Transit আর At Rest | not in books |
| `m14-l08-secrets-management` | Secrets Management | not in books |
| `m14-l09-owasp-part1` | OWASP Top 10 (১ম অংশ) | not in books |
| `m14-l10-owasp-part2` | OWASP Top 10 (২য় অংশ) | not in books |
| `m14-l11-ddos-protection` | DDoS Protection | not in books |
| `m14-l12-audit-logs` | Audit Log | not in books |
| `m15-l01-docker` | Docker | not in books |
| `m15-l02-kubernetes` | Kubernetes পরিচিতি | not in books |
| `m15-l03-ci-cd` | CI/CD | not in books |
| `m15-l04-deployment-strategies` | Blue-Green, Canary আর Rolling Deployment | not in books |
| `m15-l06-alerting` | Alerting | not in books |
| `m15-l07-aws-basics` | AWS-এর মূল Service-গুলো | not in books |
| `m15-l08-cost-optimization` | Cost Optimization | not in books |
| `m16-l01-llm-tokens-context` | LLM: Token আর Context Window | not in books |
| `m16-l02-llm-streaming` | LLM Response Streaming | not in books |
| `m16-l03-embeddings` | Embedding | not in books |
| `m16-l04-vector-search-ann` | Vector Database আর ANN Search | not in books |
| `m16-l05-rag-pipeline` | RAG Pipeline | not in books |
| `m16-l06-chunking` | Chunking | not in books |
| `m16-l07-hybrid-search-reranking` | Hybrid Search আর Reranking | not in books |
| `m16-l08-tool-calling` | Tool Calling | not in books |
| `m16-l09-mcp` | Model Context Protocol (MCP) | not in books |
| `m16-l10-agent-loop` | Agent Loop | not in books |
| `m16-l11-agent-memory` | Agent Memory | not in books |
| `m16-l12-multi-agent` | Multi-Agent System | not in books |
| `m16-l13-llm-gateway` | LLM Gateway: Routing আর Fallback | not in books |
| `m16-l14-prompt-semantic-caching` | Prompt Caching আর Semantic Caching | not in books |
| `m16-l15-token-rate-limiting` | Token-based Rate Limiting | not in books |
| `m16-l16-llm-cost-control` | LLM Cost Control | not in books |
| `m16-l17-long-running-ai-jobs` | Long-running AI Job | not in books |
| `m16-l18-human-in-the-loop` | Human-in-the-Loop | not in books |
| `m16-l19-guardrails` | Guardrails | not in books |
| `m16-l20-prompt-injection` | Prompt Injection | not in books |
| `m16-l21-pii-protection` | PII Protection | not in books |
| `m16-l22-llm-evaluation` | LLM Evaluation | not in books |
| `m16-l23-llm-observability` | LLM Observability | not in books |
| `m16-l24-gpu-batching-kv-cache` | GPU Serving, Batching আর KV Cache | not in books |
| `m16-l25-quantization` | Quantization | not in books |
| `m16-l26-fine-tuning-vs-rag` | Fine-tuning vs RAG | not in books |
| `m16-l27-feature-store-training-pipeline` | Feature Store আর Training Pipeline | not in books |
| `m16-l28-model-drift` | Model Drift | not in books |
| `m17-l04-explaining-tradeoffs` | Trade-off বোঝানো | not in books |
| `m17-l05-drawing-while-speaking` | আঁকতে আঁকতে বলা | not in books |
| `p02-pastebin` | Pastebin | not in books |
| `p06-distributed-cache` | Distributed Cache | not in books |
| `p08-authentication-sso` | Authentication / SSO | not in books |
| `p10-instagram` | Instagram | not in books |
| `p14-ecommerce` | E-commerce | not in books |
| `p15-ticket-booking` | Ticket Booking | not in books |
| `p16-hotel-booking` | Hotel Booking | not in books |
| `p17-payment-system` | Payment System | not in books |
| `p18-job-scheduler` | Distributed Job Scheduler | not in books |
| `p19-realtime-leaderboard` | Real-time Leaderboard | not in books |
| `p20-nearby-places` | Nearby Places | not in books |
| `p21-flash-sale` | Flash Sale | not in books |
| `p22-webhook-delivery` | Webhook Delivery | not in books |
| `p24-uber-pathao` | Uber / Pathao | not in books |
| `p26-google-docs` | Google Docs | not in books |
| `p27-zoom` | Zoom | not in books |
| `p30-metrics-monitoring` | Metrics Monitoring | not in books |
| `p31-distributed-logging` | Distributed Logging | not in books |
| `p32-search-engine` | Search Engine | not in books |
| `p33-stock-exchange` | Stock Exchange | not in books |
| `p34-object-storage` | Object Storage | not in books |
| `p35-food-delivery` | Food Delivery | not in books |
| `p36-live-streaming-comments` | Live Streaming and Comments | not in books |
| `p37-digital-wallet` | Digital Wallet | not in books |
| `p38-chatgpt-app` | ChatGPT-like App | not in books |
| `p39-rag-document-qa` | RAG / Document Q&A | not in books |
| `p40-ai-support-agent` | AI Customer Support Agent | not in books |
| `p41-realtime-voice-agent` | Real-time Voice Agent | not in books |
| `p42-recommendation-system` | Recommendation System | not in books |
| `p43-semantic-search` | Semantic Search | not in books |
| `p44-ai-code-assistant` | AI Code Assistant | not in books |
| `p45-llm-gateway` | LLM Gateway | not in books |
| `p46-multi-agent-platform` | Multi-agent Workflow Platform | not in books |
| `p47-content-moderation` | Content Moderation | not in books |
| `p48-ai-document-processing` | AI Document Processing | not in books |
| `p49-fraud-detection` | Fraud Detection | not in books |
| `p50-llm-inference-serving` | LLM Inference Serving | not in books |
| `p51-google-maps` | Google Maps | not in books |
| `p52-distributed-email` | Distributed Email | not in books |
| `p53-nearby-friends` | Nearby Friends | not in books |
| `proj01-url-shortener` | URL Shortener (build guide) | not in books |
| `proj02-realtime-chat` | Real-time Chat (build guide) | not in books |
| `proj03-notification-system` | Notification System (build guide) | not in books |
| `proj04-ticket-booking-flash-sale` | Ticket Booking / Flash Sale (build guide) | not in books |
| `proj05-video-upload-platform` | Video Upload Platform (build guide) | not in books |
| `proj06-multi-tenant-rag-saas` | Multi-tenant RAG SaaS (build guide) | not in books |
<!-- generated:not-in-books:end -->
