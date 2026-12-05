export type FundamentalGroup = "networking" | "dbms" | "concurrency";

export interface ResourceLink {
  label: string;
  url: string;
  kind: "Docs" | "Guide" | "Book" | "Blog" | "Video";
}

export interface FundamentalTopic {
  id: string;
  group: FundamentalGroup;
  groupLabel: string;
  title: string;
  tldr: string;
  analogy: string;
  howItWorks: string[];
  realNumbers: string;
  codeTitle: string;
  codeLanguage: string;
  code: string;
  commonMistakes: string[];
  resources: ResourceLink[];
}

export type LldCategory = "solid" | "patterns" | "machine-coding";

export interface LldModule {
  id: string;
  category: LldCategory;
  categoryLabel: string;
  title: string;
  problemStatement: string;
  designInsights: string[];
  keyClasses: Array<{ name: string; responsibility: string }>;
  codeTitle: string;
  codeLanguage: string;
  code: string;
  concurrencyAndEdgeCases: string[];
  resources: ResourceLink[];
}

export type HldKind = "building-block" | "case-study";

export interface HldTopologyStep {
  node: string;
  role: string;
}

export interface HldMetric {
  label: string;
  value: string;
}

export interface HldModule {
  id: string;
  kind: HldKind;
  kindLabel: string;
  title: string;
  summary: string;
  analogy: string;
  capacityMath: HldMetric[];
  topology: HldTopologyStep[];
  codeTitle: string;
  codeLanguage: string;
  code: string;
  breaksAt10x: Array<{ bottleneck: string; fix: string }>;
  resources: ResourceLink[];
}

export interface CapstoneMilestone {
  id: string;
  stepNumber: number;
  dayRange: string;
  phaseLabel: string;
  title: string;
  goal: string;
  deliverables: string[];
  topology: HldTopologyStep[];
  codeTitle: string;
  codeLanguage: string;
  code: string;
  selfCheck: string[];
  tutorPrompt: string;
}

export type StudyPhase = "fundamentals" | "lld" | "hld" | "capstone";

export interface DailyStudyItem {
  day: number;
  week: 1 | 2 | 3 | 4;
  phase: StudyPhase;
  phaseLabel: string;
  title: string;
  estimatedMinutes: number;
  objective: string;
  dailyTask: string;
  targetHref: string;
  resource: ResourceLink;
  tutorPrompt: string;
}

export const FUNDAMENTAL_GROUPS: Array<{ id: FundamentalGroup; label: string }> = [
  { id: "networking", label: "Networking & Protocols" },
  { id: "dbms", label: "DBMS & Storage Internals" },
  { id: "concurrency", label: "OS & Concurrency" }
];

export const FUNDAMENTALS_TOPICS: FundamentalTopic[] = [
  {
    id: "dns-anycast",
    group: "networking",
    groupLabel: "Networking & Protocols",
    title: "DNS Resolution, TTL & Anycast Routing",
    tldr: "DNS translates human domains like api.cdahub.click into server IP addresses using a tiered cache (Browser -> OS -> ISP Resolver -> Authoritative NS).",
    analogy: "Checking your phone's recent contacts before dialing directory assistance to find a shop's street address.",
    howItWorks: [
      "Your browser checks its local DNS cache first; on a miss, the OS asks a recursive resolver (e.g., 1.1.1.1 or 8.8.8.8).",
      "If uncached, the resolver walks Root (.) -> TLD (.click) -> Authoritative Nameserver (ns1.vercel-dns.com).",
      "With Anycast, dozens of edge POPs advertise the same IP via BGP so packets automatically land at the nearest healthy PoP.",
      "Responses include a TTL (Time To Live). Long TTLs (3600s) reduce lookups; short TTLs (60s) speed up failover."
    ],
    realNumbers: "Cached DNS lookup: < 2 ms · Cold recursive resolution: 25–120 ms · Typical failover TTL: 60s",
    codeTitle: "dns-lookup-healthcheck.ts",
    codeLanguage: "typescript",
    code: `import dns from "node:dns/promises";

interface DnsProbeResult {
  hostname: string;
  records: string[];
  latencyMs: number;
}

export async function probeDns(hostname: string): Promise<DnsProbeResult> {
  const start = performance.now();
  // Resolves A/AAAA records via the configured recursive resolver
  const records = await dns.resolve4(hostname);
  return {
    hostname,
    records,
    latencyMs: Math.round((performance.now() - start) * 100) / 100
  };
}`,
    commonMistakes: [
      "Assuming DNS updates propagate instantly—recursive resolvers honor old TTLs until they expire.",
      "Leaving a 24-hour TTL right before migrating production servers (lower TTL to 60s a day before cutover)."
    ],
    resources: [
      {
        label: "Cloudflare: What is DNS & How It Works",
        url: "https://www.cloudflare.com/learning/dns/what-is-dns/",
        kind: "Guide"
      },
      {
        label: "Julia Evans: Mess with DNS (Interactive Lab)",
        url: "https://messwithdns.net/",
        kind: "Guide"
      }
    ]
  },
  {
    id: "tcp-vs-udp",
    group: "networking",
    groupLabel: "Networking & Protocols",
    title: "TCP 3-Way Handshake, Keep-Alive & UDP",
    tldr: "TCP trades an initial RTT handshake and ordered packet retries for reliability; UDP skips handshakes for ultra-low latency streaming or DNS.",
    analogy: "TCP is tracked courier delivery requiring a signature per box; UDP is shouting updates live over a stadium megaphone.",
    howItWorks: [
      "Before sending byte 1 of HTTP/1.1, client and server complete SYN -> SYN-ACK -> ACK (1 full round-trip time).",
      "Adding TLS 1.3 adds another 1 RTT on cold connections (0–1 RTT on resumed sessions).",
      "HTTP Keep-Alive and connection pools reuse an open TCP socket so subsequent requests skip the handshake.",
      "UDP underpins DNS queries and HTTP/3 (QUIC), eliminating head-of-line packet blocking across streams."
    ],
    realNumbers: "Same-region RTT: ~1–3 ms · Cross-continent RTT: ~70–150 ms · TLS 1.3 + TCP cold setup: ~2 RTT",
    codeTitle: "tcp-keepalive-client.ts",
    codeLanguage: "typescript",
    code: `import http from "node:http";

// Reusing sockets avoids repeated 3-way TCP handshakes under load
const pooledAgent = new http.Agent({
  keepAlive: true,
  maxSockets: 64,
  keepAliveMsecs: 30_000
});

export function fetchWithPool(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const req = http.get(url, { agent: pooledAgent }, (res) => {
      res.resume(); // Drain response so socket returns to the pool
      resolve(res.statusCode ?? 0);
    });
    req.setTimeout(2000, () => req.destroy(new Error("Upstream timeout")));
    req.on("error", reject);
  });
}`,
    commonMistakes: [
      "Creating a brand-new HTTP client per request inside microservices—exhausting ephemeral ports (TIME_WAIT).",
      "Forgetting request timeouts; half-open TCP sockets can hang worker threads indefinitely."
    ],
    resources: [
      {
        label: "High Performance Browser Networking (TCP & UDP)",
        url: "https://hpbn.co/building-blocks-of-tcp/",
        kind: "Book"
      }
    ]
  },
  {
    id: "http-versions",
    group: "networking",
    groupLabel: "Networking & Protocols",
    title: "HTTP/1.1 vs. HTTP/2 vs. HTTP/3 & Reverse Proxies",
    tldr: "HTTP/2 multiplexes many parallel requests over one TCP connection; HTTP/3 runs over QUIC/UDP so one dropped packet never stalls other streams.",
    analogy: "HTTP/1.1 is one checkout lane per shopping cart; HTTP/2 is multiple express lanes sharing one door; HTTP/3 prevents one dropped bag from blocking everyone behind it.",
    howItWorks: [
      "HTTP/1.1 forces serial requests per socket (browsers open up to 6 connections per origin as a workaround).",
      "HTTP/2 introduces binary framing, header compression (HPACK), and multiplexed streams over a single TLS connection.",
      "Reverse proxies (Nginx, Envoy, Cloudflare) terminate TLS at the edge, enforce rate limits, and forward requests over persistent internal pools.",
      "HTTP/3 moves transport to QUIC (UDP) with built-in encryption and faster mobile network handoffs (Wi-Fi -> 5G)."
    ],
    realNumbers: "gRPC relies on HTTP/2 multiplexing · Typical edge reverse proxy overhead: < 1 ms",
    codeTitle: "reverse-proxy-limits.conf",
    codeLanguage: "typescript",
    code: `// Minimal Edge Gateway config pattern (e.g., Nginx / custom Node proxy guard)
export const GATEWAY_DEFAULTS = {
  tlsVersion: "TLSv1.3",
  upstreamKeepAliveConnections: 128,
  connectTimeoutMs: 1500,
  readTimeoutMs: 10_000,
  maxRequestBodyBytes: 1_048_576, // 1 MB guard against slowloris/payload abuse
  forwardedHeaders: ["X-Forwarded-For", "X-Request-Id", "Traceparent"]
} as const;`,
    commonMistakes: [
      "Placing a blocking synchronous health check on the hot path of a reverse proxy.",
      "Not setting explicit upstream read/connect timeouts on proxies, causing cascading thread pool exhaustion."
    ],
    resources: [
      {
        label: "MDN: Evolution of HTTP",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/Evolution_of_HTTP",
        kind: "Docs"
      }
    ]
  },
  {
    id: "realtime-transport",
    group: "networking",
    groupLabel: "Networking & Protocols",
    title: "Long Polling vs. SSE vs. WebSockets",
    tldr: "Use SSE for 1-way server-to-client streams (chatbots, tickers); use WebSockets only when bidirectional low-latency messaging (chat, games) is required.",
    analogy: "Polling is repeatedly calling a restaurant to ask if food is ready; SSE is an order tracker screen; WebSockets is an open two-way walkie-talkie.",
    howItWorks: [
      "Short polling wastes server CPU on empty 200/304 checks every N seconds.",
      "Server-Sent Events (SSE) keep one plain HTTP response stream open—browsers auto-reconnect with Last-Event-ID out of the box.",
      "WebSockets upgrade an HTTP connection (`101 Switching Protocols`) to full-duplex frames, requiring sticky routing or a Pub/Sub backplane (Redis) across servers."
    ],
    realNumbers: "Idle WebSocket memory: ~10–30 KB/conn · 1M concurrent WebSockets typically needs horizontal gateway shards + Redis/NATS fan-out",
    codeTitle: "sse-stream-handler.ts",
    codeLanguage: "typescript",
    code: `export function createSseResponse(onStart: (send: (event: string, data: unknown) => void) => () => void) {
  const encoder = new TextEncoder();
  let cleanup: (() => void) | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string, data: unknown) => {
        const frame = \`event: \${event}\\ndata: \${JSON.stringify(data)}\\n\\n\`;
        controller.enqueue(encoder.encode(frame));
      };
      cleanup = onStart(send);
    },
    cancel() {
      cleanup?.();
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}`,
    commonMistakes: [
      "Choosing WebSockets for AI streaming or notification badges when plain HTTP SSE works with zero proxy headaches.",
      "Storing WebSocket room state in local process memory without Redis Pub/Sub—breaking multi-instance deploys."
    ],
    resources: [
      {
        label: "MDN: Using Server-Sent Events (SSE)",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events",
        kind: "Docs"
      }
    ]
  },
  {
    id: "btree-indexing",
    group: "dbms",
    groupLabel: "DBMS & Storage Internals",
    title: "B+ Tree Indexing & Composite Left-Prefix Rule",
    tldr: "A B+ Tree index avoids scanning millions of table rows by jumping down 3–4 sorted tree pages in O(log N) time.",
    analogy: "Looking up a name in a sorted phone book instead of reading every page from cover to cover.",
    howItWorks: [
      "Without an index, Postgres executes a Sequential Scan reading every heap page from disk/buffer cache.",
      "A B+ Tree stores sorted keys in internal branch nodes and row pointers (`ctid`) in linked leaf pages (great for range queries too!).",
      "A composite index on `(user_id, created_at DESC)` helps queries filtering `user_id` alone OR `(user_id, created_at)`, but CANNOT jump directly via `created_at` alone (left-prefix rule).",
      "Covering indexes (`INCLUDE (status)`) allow Index-Only Scans without touching the main table heap."
    ],
    realNumbers: "Tree height for 100M rows: ~4 page hops · Point lookup: < 1 ms · Full table scan on 50M rows: several seconds",
    codeTitle: "btree-composite-index.sql",
    codeLanguage: "sql",
    code: `-- Queries filter by workspace and sort newest first
CREATE INDEX CONCURRENTLY idx_links_user_created
  ON short_urls (user_id, created_at DESC)
  INCLUDE (short_code, original_url);

-- Uses the index cleanly (left-prefix satisfied)
EXPLAIN ANALYZE
SELECT short_code, original_url
FROM short_urls
WHERE user_id = 42
ORDER BY created_at DESC
LIMIT 20;`,
    commonMistakes: [
      "Indexing low-cardinality booleans (`is_active`) when 90% of rows match—Postgres rightly ignores it.",
      "Forgetting `CREATE INDEX CONCURRENTLY` in production, locking table writes while the index builds."
    ],
    resources: [
      {
        label: "Use The Index, Luke! (B-Tree Visual Guide)",
        url: "https://use-the-index-luke.com/",
        kind: "Guide"
      },
      {
        label: "PostgreSQL Docs: Indexes & EXPLAIN",
        url: "https://www.postgresql.org/docs/current/indexes.html",
        kind: "Docs"
      }
    ]
  },
  {
    id: "acid-mvcc",
    group: "dbms",
    groupLabel: "DBMS & Storage Internals",
    title: "ACID Transactions & MVCC Isolation Levels",
    tldr: "MVCC lets readers never block writers (and writers never block readers) by keeping versioned row snapshots tagged with transaction IDs.",
    analogy: "Editing a draft document while readers keep seeing the published v1 snapshot until you hit Publish (COMMIT).",
    howItWorks: [
      "In Postgres, UPDATE writes a new row version (`xmin`) and marks the old row obsolete (`xmax`) rather than overwriting in place.",
      "Read Committed (default) sees any commit finished before each statement starts; Repeatable Read freezes a snapshot at `BEGIN`.",
      "Lost updates happen when two concurrent requests read `balance = 100`, compute `90` in app code, and both write `90`.",
      "Prevent lost updates with atomic SQL expressions (`UPDATE accounts SET balance = balance - 10 WHERE balance >= 10`) or `SELECT ... FOR UPDATE`."
    ],
    realNumbers: "Read-modify-write in app code without locks = subtle race bug under > 10 concurrent requests/sec",
    codeTitle: "safe-balance-transfer.sql",
    codeLanguage: "sql",
    code: `BEGIN;

-- Atomic conditional update avoids lost updates under Read Committed
UPDATE wallets
SET balance_cents = balance_cents - 500
WHERE account_id = 101 AND balance_cents >= 500
RETURNING balance_cents;

-- Always update paired accounts in sorted ID order to prevent deadlocks!
INSERT INTO ledger_entries (from_id, to_id, amount_cents)
VALUES (101, 205, 500);

COMMIT;`,
    commonMistakes: [
      "Doing `balance = fetch(); if (balance >= x) save(balance - x)` in application code without a DB lock or atomic WHERE guard.",
      "Keeping transactions open while making slow external HTTP calls—holding row locks and exhausting connections."
    ],
    resources: [
      {
        label: "PostgreSQL Docs: Transaction Isolation",
        url: "https://www.postgresql.org/docs/current/transaction-iso.html",
        kind: "Docs"
      }
    ]
  },
  {
    id: "locking-strategies",
    group: "dbms",
    groupLabel: "DBMS & Storage Internals",
    title: "Optimistic vs. Pessimistic Locking & Deadlocks",
    tldr: "Use optimistic locking (`version` column) when conflicts are rare (user profiles); use pessimistic `FOR UPDATE SKIP LOCKED` for high-contention queues or ticket inventory.",
    analogy: "Optimistic locking is checking nobody edited a shared doc before saving; pessimistic locking is locking the door while you finish editing.",
    howItWorks: [
      "Optimistic concurrency adds an integer `version` column and only succeeds if `WHERE id = $1 AND version = $2` updates 1 row.",
      "Pessimistic locking (`SELECT ... FOR UPDATE`) acquires a row lock immediately until COMMIT/ROLLBACK.",
      "`FOR UPDATE SKIP LOCKED` lets 50 background workers pick distinct pending jobs cleanly without stepping on each other.",
      "Deadlocks happen when Tx A locks Row 1 then waits for Row 2, while Tx B locks Row 2 then waits for Row 1—prevent by always locking IDs in ascending order."
    ],
    realNumbers: "Optimistic conflict rate < 2%: ideal · Inventory drops / flash sales: use pessimistic `FOR UPDATE` or atomic SQL",
    codeTitle: "optimistic-and-skip-locked.sql",
    codeLanguage: "sql",
    code: `-- 1) Optimistic Locking (zero lock hold time)
UPDATE bookings
SET status = 'CONFIRMED', version = version + 1
WHERE id = $1 AND version = $2;
-- If affectedRows === 0, conflict occurred -> retry or return 409 Conflict

-- 2) High-throughput SQL Job Worker queue without contention
SELECT id, payload
FROM outbox_events
WHERE status = 'PENDING'
ORDER BY created_at ASC
LIMIT 10
FOR UPDATE SKIP LOCKED;`,
    commonMistakes: [
      "Using naive SELECT + UPDATE in job workers without `SKIP LOCKED`, processing the same webhook twice.",
      "Acquiring row locks in inconsistent order across endpoints, triggering periodic DB deadlocks."
    ],
    resources: [
      {
        label: "Martin Kleppmann: Designing Data-Intensive Applications (Ch. 7)",
        url: "https://dataintensive.net/",
        kind: "Book"
      }
    ]
  },
  {
    id: "wal-connection-pooling",
    group: "dbms",
    groupLabel: "DBMS & Storage Internals",
    title: "Write-Ahead Logging (WAL) & Connection Pooling",
    tldr: "Databases stay fast and crash-safe by appending changes sequentially to a Write-Ahead Log before flushing random B-Tree pages to disk.",
    analogy: "Jotting every order into an append-only notepad at the counter before neatly reorganizing the filing cabinet later.",
    howItWorks: [
      "Appending sequentially to the WAL is orders of magnitude faster than updating scattered 8 KB B+ Tree pages on disk.",
      "If power fails after COMMIT, Postgres replays the WAL from the last checkpoint to recover every committed transaction.",
      "Replicas stream the exact same WAL bytes asynchronously to stay caught up with the primary.",
      "Each active Postgres process consumes ~5–10 MB RAM, so serverless APIs should sit behind a transaction pooler (PgBouncer / Supavisor) multiplexing thousands of requests onto ~20–50 DB connections."
    ],
    realNumbers: "Direct Postgres max safe connections on 4 vCPU: ~100 · With PgBouncer: 5,000+ client connections",
    codeTitle: "pool-sizing-formula.ts",
    codeLanguage: "typescript",
    code: `/**
 * HikariCP / PostgreSQL guideline:
 * Optimal pool size is much smaller than most engineers guess!
 * Formula: connections = (coreCount * 2) + effectiveSpindleCount
 */
export function recommendedPoolSize(dbCpuCores: number, isSsd = true): number {
  const effectiveSpindles = isSsd ? 1 : 2;
  return dbCpuCores * 2 + effectiveSpindles;
}

// Example: 8-core primary DB -> ~17 active connections per pooler shard`,
    commonMistakes: [
      "Setting microservice DB pools to 50 connections across 40 pods (= 2,000 idle connections choking Postgres).",
      "Ignoring replication lag after writes—redirecting a user immediately to a read replica right after they save their profile."
    ],
    resources: [
      {
        label: "PostgreSQL Docs: Write-Ahead Logging (WAL)",
        url: "https://www.postgresql.org/docs/current/wal-intro.html",
        kind: "Docs"
      }
    ]
  },
  {
    id: "event-loop-vs-threads",
    group: "concurrency",
    groupLabel: "OS & Concurrency",
    title: "Event Loop (Non-Blocking I/O) vs. Thread Pools",
    tldr: "Single-threaded event loops (Node.js/Nginx) excel at high-concurrency I/O; thread/worker pools (Go goroutines, Java Virtual Threads) handle mixed CPU + I/O cleanly.",
    analogy: "One super-fast waiter taking orders from 50 tables while the kitchen cooks in parallel (Event Loop) vs. hiring 50 dedicated waiters per table (Blocking Threads).",
    howItWorks: [
      "Network & DB calls spend 95%+ of their time waiting on sockets; epoll/kqueue notifies the event loop only when data arrives.",
      "A single CPU-heavy JSON parse or bcrypt loop on the Node.js event loop freezes ALL concurrent HTTP requests.",
      "Offload CPU work (image resizing, password hashing, PDF parsing) to a worker pool or separate queue worker.",
      "Always enforce bounded concurrency (`p-limit` / semaphore) when fanning out async calls so you don't DDoS your own downstream DB."
    ],
    realNumbers: "OS thread stack: ~1–2 MB RAM · Event loop socket handle: ~4–10 KB · Blocking event loop > 50 ms stalls P99 latency",
    codeTitle: "bounded-async-pool.ts",
    codeLanguage: "typescript",
    code: `/**
 * Process N async jobs with at most \`concurrency\` running at once
 * to protect downstream APIs/databases from spike overload.
 */
export async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function runLane() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx]);
    }
  }

  const lanes = Array.from({ length: Math.min(concurrency, items.length) }, runLane);
  await Promise.all(lanes);
  return results;
}`,
    commonMistakes: [
      "Calling `Promise.all(urls.map(fetch))` on 10,000 items—opening 10,000 sockets simultaneously and crashing.",
      "Running heavy synchronous crypto/compression directly inside an HTTP request handler on Node.js."
    ],
    resources: [
      {
        label: "Node.js Docs: Don't Block the Event Loop",
        url: "https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop",
        kind: "Docs"
      }
    ]
  },
  {
    id: "backpressure-timeouts",
    group: "concurrency",
    groupLabel: "OS & Concurrency",
    title: "Timeouts, Retries with Jitter & Backpressure",
    tldr: "Every network call needs a strict timeout; retries without exponential backoff + jitter create thundering herds that knock out recovering servers.",
    analogy: "If a bridge is jammed and everyone immediately hits gas at the exact same second, it locks up even worse—staggering cars keeps traffic moving.",
    howItWorks: [
      "If Upstream A retries a failing Service B immediately 3 times, traffic during an outage amplifies 4× just when B is weakest.",
      "Full jitter spreads retries randomly across `[0, min(cap, base * 2^attempt)]`.",
      "Only retry idempotent operations (`GET`, `PUT`, or `POST` with an `Idempotency-Key`) on transient errors (`429`, `502`, `503`, timeouts)—never retry `400` or `401`.",
      "Apply backpressure (bounded queues + HTTP `429 Retry-After`) before memory fills up and OOM-kills the container."
    ],
    realNumbers: "Typical microservice timeout budget: 200–2000 ms · Max retries: 2–3 · Jitter reduces retry collisions by > 80%",
    codeTitle: "retry-with-jitter.ts",
    codeLanguage: "typescript",
    code: `export async function retryWithFullJitter<T>(
  fn: () => Promise<T>,
  { maxAttempts = 3, baseDelayMs = 100, capDelayMs = 2000 } = {}
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === maxAttempts - 1) break;
      const exp = Math.min(capDelayMs, baseDelayMs * 2 ** attempt);
      const jitterMs = Math.floor(Math.random() * exp);
      await new Promise((r) => setTimeout(r, jitterMs));
    }
  }
  throw lastError;
}`,
    commonMistakes: [
      "Retrying non-idempotent POST payment/email requests without an idempotency key—double charging users.",
      "Setting downstream retry timeouts longer than the caller's timeout (the caller gives up while the backend still burns work)."
    ],
    resources: [
      {
        label: "AWS Builders' Library: Timeouts, Retries & Backoff with Jitter",
        url: "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/",
        kind: "Blog"
      }
    ]
  },
  {
    id: "capacity-math",
    group: "concurrency",
    groupLabel: "OS & Concurrency",
    title: "Back-of-the-Envelope Estimation & P99 Latency",
    tldr: "Quick round-number math (DAU -> QPS -> Peak QPS -> Storage/yr) tells you in 60 seconds whether 1 Postgres box is enough or sharding is mandatory.",
    analogy: "Checking total headcount and kitchen capacity before deciding whether you need a microwave or a commercial catering hall.",
    howItWorks: [
      "Memorize powers of 10: `86,400 sec/day ≈ 100,000 (10^5)` seconds, `1M = 10^6`, `1B = 10^9`.",
      "Write QPS = `(DAU * actionsPerUser) / 100,000`; multiply average QPS by `2x–3x` for Peak QPS.",
      "Always track P95/P99 latency instead of averages—1% of slow 2s requests ruins checkout for thousands of users daily.",
      "Rule of thumb: 1 well-indexed Postgres instance easily handles ~5k–15k reads/sec or ~1k–3k writes/sec; Redis handles ~100k ops/sec."
    ],
    realNumbers: "10M DAU * 5 req/day = 50M/100k ≈ 500 avg QPS (~1,500 peak QPS) · 1 KB row * 50M/day ≈ 50 GB/day (~18 TB/yr)",
    codeTitle: "capacity-estimator.ts",
    codeLanguage: "typescript",
    code: `export interface EstimateInput {
  dailyActiveUsers: number;
  requestsPerUserPerDay: number;
  avgPayloadBytes: number;
  peakMultiplier?: number;
}

export function estimateSystemCapacity(input: EstimateInput) {
  const totalReqPerDay = input.dailyActiveUsers * input.requestsPerUserPerDay;
  const avgQps = totalReqPerDay / 86_400;
  const peakQps = avgQps * (input.peakMultiplier ?? 3);
  const dailyStorageGb = (totalReqPerDay * input.avgPayloadBytes) / 1e9;
  const fiveYearStorageTb = (dailyStorageGb * 365 * 5) / 1000;

  return {
    avgQps: Math.round(avgQps),
    peakQps: Math.round(peakQps),
    dailyStorageGb: Number(dailyStorageGb.toFixed(2)),
    fiveYearStorageTb: Number(fiveYearStorageTb.toFixed(2))
  };
}`,
    commonMistakes: [
      "Optimizing architecture for 100M users when real traffic is 50 QPS—causing unnecessary distributed complexity.",
      "Sizing servers for daily average QPS instead of 3×–5× peak spike windows."
    ],
    resources: [
      {
        label: "ByteByteGo: Back-of-the-Envelope Estimation Cheat Sheet",
        url: "https://blog.bytebytego.com/p/back-of-the-envelope-estimation",
        kind: "Blog"
      }
    ]
  }
];

export const LLD_CATEGORIES: Array<{ id: LldCategory | "all"; label: string }> = [
  { id: "all", label: "All LLD Modules" },
  { id: "solid", label: "SOLID Principles" },
  { id: "patterns", label: "Design Patterns" },
  { id: "machine-coding", label: "Machine Coding" }
];

export const LLD_MODULES: LldModule[] = [
  {
    id: "solid-dependency-inversion",
    category: "solid",
    categoryLabel: "SOLID Principles",
    title: "SOLID in Practice: Refactoring a Monolithic Order Handler",
    problemStatement:
      "A single `processOrder()` function directly sends Stripe API requests, writes Postgres SQL, and fires SendGrid emails—making unit testing slow and swapping providers painful.",
    designInsights: [
      "Single Responsibility (S): Separate payment capture, repository persistence, and notification dispatch.",
      "Open/Closed + Dependency Inversion (O/D): High-level `OrderService` depends on small interfaces (`PaymentGateway`, `OrderRepository`, `Notifier`), not concrete SDKs.",
      "Interface Segregation (I): Keep interfaces lean so tests can pass lightweight in-memory fakes in 1 ms."
    ],
    keyClasses: [
      { name: "PaymentGateway", responsibility: "Interface to charge an amount idempotently" },
      { name: "OrderRepository", responsibility: "Interface to persist order state cleanly" },
      { name: "OrderService", responsibility: "Coordinates domain workflow without vendor coupling" }
    ],
    codeTitle: "order-service-solid.ts",
    codeLanguage: "typescript",
    code: `export interface PaymentGateway {
  charge(orderId: string, amountCents: number): Promise<{ txId: string }>;
}

export interface OrderRepository {
  markPaid(orderId: string, txId: string): Promise<void>;
}

export interface Notifier {
  sendReceipt(userId: string, orderId: string): Promise<void>;
}

export class OrderService {
  constructor(
    private readonly payments: PaymentGateway,
    private readonly repo: OrderRepository,
    private readonly notifier: Notifier
  ) {}

  async checkout(orderId: string, userId: string, amountCents: number): Promise<string> {
    if (amountCents <= 0) throw new Error("Amount must be positive");
    const { txId } = await this.payments.charge(orderId, amountCents);
    await this.repo.markPaid(orderId, txId);
    await this.notifier.sendReceipt(userId, orderId);
    return txId;
  }
}`,
    concurrencyAndEdgeCases: [
      "Pass `orderId` as an idempotency key to `payments.charge` so network retries cannot double charge.",
      "If `notifier.sendReceipt` fails after payment succeeded, enqueue it in an outbox instead of rolling back payment."
    ],
    resources: [
      {
        label: "Refactoring.Guru: Clean Design Principles & Patterns",
        url: "https://refactoring.guru/design-patterns",
        kind: "Guide"
      }
    ]
  },
  {
    id: "strategy-factory",
    category: "patterns",
    categoryLabel: "Design Patterns",
    title: "Strategy + Factory: Pluggable Pricing & Rate-Limit Policies",
    problemStatement:
      "Avoid giant `if (tier === 'free') ... else if (tier === 'pro') ...` branches spread across controllers when adding new customer plans or algorithms.",
    designInsights: [
      "Strategy encapsulates interchangeable rules behind one method (`allow(key)` or `computeFee(amount)`).",
      "Factory/Registry maps config keys (`'strict'`, `'burst'`) to concrete strategy instances cleanly.",
      "Adding a new tier only requires registering one new strategy—zero edits to callers (Open/Closed Principle)."
    ],
    keyClasses: [
      { name: "RateLimitPolicy", responsibility: "Strategy interface checking quota allowance" },
      { name: "FixedWindowPolicy / TokenBucketPolicy", responsibility: "Concrete quota algorithms" },
      { name: "PolicyRegistry", responsibility: "Factory returning strategy by tenant plan" }
    ],
    codeTitle: "strategy-factory-limiter.ts",
    codeLanguage: "typescript",
    code: `export interface RateLimitPolicy {
  allow(clientKey: string, nowMs: number): boolean;
}

export class SlidingWindowPolicy implements RateLimitPolicy {
  private readonly hits = new Map<string, number[]>();

  constructor(private readonly maxReq: number, private readonly windowMs: number) {}

  allow(clientKey: string, nowMs: number): boolean {
    const cutoff = nowMs - this.windowMs;
    const recent = (this.hits.get(clientKey) ?? []).filter((t) => t > cutoff);
    if (recent.length >= this.maxReq) {
      this.hits.set(clientKey, recent);
      return false;
    }
    recent.push(nowMs);
    this.hits.set(clientKey, recent);
    return true;
  }
}

export class LimiterFactory {
  private readonly policies: Record<string, RateLimitPolicy> = {
    free: new SlidingWindowPolicy(10, 60_000),
    pro: new SlidingWindowPolicy(200, 60_000)
  };

  forTier(tier: "free" | "pro"): RateLimitPolicy {
    return this.policies[tier] ?? this.policies.free;
  }
}`,
    concurrencyAndEdgeCases: [
      "Evict stale keys periodically in long-running processes so the `hits` Map doesn't leak RAM.",
      "Across multiple API pods, swap the Map backend with Redis sorted sets / Lua atomically."
    ],
    resources: [
      {
        label: "Refactoring.Guru: Strategy Pattern",
        url: "https://refactoring.guru/design-patterns/strategy",
        kind: "Guide"
      }
    ]
  },
  {
    id: "state-machine-observer",
    category: "patterns",
    categoryLabel: "Design Patterns",
    title: "Finite State Machine + Observer: Order Lifecycle Integrity",
    problemStatement:
      "Without explicit transition guards, buggy webhook callbacks can move a `REFUNDED` order back to `SHIPPED` or send duplicate notifications.",
    designInsights: [
      "Model legal transitions explicitly (`CREATED -> PAID -> SHIPPED`, `PAID -> REFUNDED`) in one transition table.",
      "Invalid transitions throw deterministically instead of silently corrupting state.",
      "Observers subscribe to verified transition events (send email, update warehouse) cleanly decoupled from state logic."
    ],
    keyClasses: [
      { name: "TRANSITIONS", responsibility: "Declarative adjacency map of allowed state jumps" },
      { name: "OrderStateMachine", responsibility: "Validates transitions & notifies listeners" }
    ],
    codeTitle: "order-state-machine.ts",
    codeLanguage: "typescript",
    code: `type OrderState = "CREATED" | "PAID" | "SHIPPED" | "CANCELLED";

const ALLOWED_TRANSITIONS: Record<OrderState, OrderState[]> = {
  CREATED: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: [],
  CANCELLED: []
};

export class OrderStateMachine {
  private state: OrderState = "CREATED";
  private readonly listeners: Array<(from: OrderState, to: OrderState) => void> = [];

  onTransition(listener: (from: OrderState, to: OrderState) => void) {
    this.listeners.push(listener);
  }

  transitionTo(next: OrderState): OrderState {
    if (this.state === next) return this.state; // Idempotent guard for duplicate webhooks
    if (!ALLOWED_TRANSITIONS[this.state].includes(next)) {
      throw new Error(\`Illegal transition: \${this.state} -> \${next}\`);
    }
    const prev = this.state;
    this.state = next;
    for (const fn of this.listeners) fn(prev, next);
    return this.state;
  }
}`,
    concurrencyAndEdgeCases: [
      "Idempotent duplicate transitions (`PAID -> PAID`) should safely no-op rather than crashing retried webhooks.",
      "Persist `WHERE status = prevState` in SQL so two concurrent transitions can't both succeed."
    ],
    resources: [
      {
        label: "Refactoring.Guru: State Pattern",
        url: "https://refactoring.guru/design-patterns/state",
        kind: "Guide"
      }
    ]
  },
  {
    id: "lru-cache-ttl",
    category: "machine-coding",
    categoryLabel: "Machine Coding",
    title: "Machine Coding: O(1) LRU Cache with TTL Expiration",
    problemStatement:
      "Design an in-memory cache with fixed capacity that evicts the Least Recently Used item in O(1) time and expires stale entries after TTL milliseconds.",
    designInsights: [
      "JavaScript/TypeScript `Map` preserves insertion order in O(1), acting as a built-in doubly linked list + hash table.",
      "On `get(key)`, verify TTL hasn't expired; then delete and re-insert `(key, entry)` so it moves to the most-recent tail.",
      "On `set(key, val)`, if size reaches `capacity` for a new key, evict `this.cache.keys().next().value` (the oldest head)."
    ],
    keyClasses: [
      { name: "TtlLruCache<K, V>", responsibility: "O(1) bounded cache with per-entry expiration timestamps" }
    ],
    codeTitle: "ttl-lru-cache.ts",
    codeLanguage: "typescript",
    code: `interface CacheEntry<V> {
  value: V;
  expiresAt: number;
}

export class TtlLruCache<K, V> {
  private readonly map = new Map<K, CacheEntry<V>>();

  constructor(private readonly capacity: number, private readonly defaultTtlMs = 60_000) {
    if (capacity <= 0) throw new Error("Capacity must be > 0");
  }

  get(key: K, nowMs = Date.now()): V | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (nowMs >= entry.expiresAt) {
      this.map.delete(key);
      return undefined;
    }
    // Refresh recency in O(1)
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  set(key: K, value: V, ttlMs = this.defaultTtlMs, nowMs = Date.now()): void {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.capacity) {
      const oldestKey = this.map.keys().next().value;
      if (oldestKey !== undefined) this.map.delete(oldestKey);
    }
    this.map.set(key, { value, expiresAt: nowMs + ttlMs });
  }
}`,
    concurrencyAndEdgeCases: [
      "Active expiration uses lazy deletion on `get()` + optional background sweep so expired keys don't occupy slots indefinitely.",
      "Avoid `capacity <= 0` silently deleting entries—fail fast in the constructor."
    ],
    resources: [
      {
        label: "System Design Primer: Cache Eviction Policies",
        url: "https://github.com/donnemartin/system-design-primer#cache",
        kind: "Guide"
      }
    ]
  },
  {
    id: "locker-allocator",
    category: "machine-coding",
    categoryLabel: "Machine Coding",
    title: "Machine Coding: Package Locker Allocator (Concurrency & Size Fit)",
    problemStatement:
      "Design an Amazon-style Locker Service that assigns the smallest available compartment fitting a package, supports OTP pickup, and handles concurrent requests cleanly.",
    designInsights: [
      "Store open compartments partitioned by size (`S`, `M`, `L`) in O(1) stacks/sets rather than scanning every slot.",
      "Always match `package.size` or fall back upward (`S -> M -> L`) if smaller slots are full.",
      "Separate allocation state from notification delivery; release the slot atomically on pickup or expiration."
    ],
    keyClasses: [
      { name: "LockerBank", responsibility: "Manages free slots by size and active reservation codes" }
    ],
    codeTitle: "locker-allocator.ts",
    codeLanguage: "typescript",
    code: `type Size = "S" | "M" | "L";
const SIZE_ORDER: Size[] = ["S", "M", "L"];

export class LockerBank {
  private readonly freeBySize: Record<Size, string[]> = { S: [], M: [], L: [] };
  private readonly activeTickets = new Map<string, { slotId: string; size: Size }>();

  constructor(slots: Array<{ id: string; size: Size }>) {
    for (const s of slots) this.freeBySize[s.size].push(s.id);
  }

  deposit(packageSize: Size, pickupCode: string): string {
    const startIdx = SIZE_ORDER.indexOf(packageSize);
    for (let i = startIdx; i < SIZE_ORDER.length; i++) {
      const candidateSize = SIZE_ORDER[i];
      const slotId = this.freeBySize[candidateSize].pop();
      if (slotId) {
        this.activeTickets.set(pickupCode, { slotId, size: candidateSize });
        return slotId;
      }
    }
    throw new Error(\`No available locker for package size \${packageSize}\`);
  }

  pickup(pickupCode: string): string {
    const reservation = this.activeTickets.get(pickupCode);
    if (!reservation) throw new Error("Invalid or already-claimed pickup code");
    this.activeTickets.delete(pickupCode);
    this.freeBySize[reservation.size].push(reservation.slotId);
    return reservation.slotId;
  }
}`,
    concurrencyAndEdgeCases: [
      "Use hash-based cryptographically random OTP codes and rate-limit `pickup()` attempts.",
      "In a real DB, guard `deposit()` by inserting a reservation row joined to `UPDATE slots SET occupied = true WHERE id = ... AND occupied = false`."
    ],
    resources: [
      {
        label: "Awesome Low-Level Design Reference",
        url: "https://github.com/ashishps1/awesome-low-level-design",
        kind: "Guide"
      }
    ]
  }
];

export const HLD_MODULES: HldModule[] = [
  {
    id: "token-bucket-limiter",
    kind: "building-block",
    kindLabel: "Building Block",
    title: "Distributed Token Bucket Rate Limiter",
    summary:
      "Protects APIs from abusive traffic spikes while still allowing short legitimate bursts—atomic across servers using a single Redis Lua script.",
    analogy: "A refillable arcade bucket: tokens drip in steadily at N/sec up to cap C, and each API call spends 1 token.",
    capacityMath: [
      { label: "Per-key memory", value: "~100 bytes" },
      { label: "10M active keys", value: "~1 GB Redis RAM" },
      { label: "Redis overhead", value: "< 1 ms / check" }
    ],
    topology: [
      { node: "API Client", role: "Sends HTTP request with API key / IP" },
      { node: "API Gateway", role: "Executes atomic Token Bucket check" },
      { node: "Redis Cluster", role: "Stores (tokens, lastRefillTs) via Lua" },
      { node: "Upstream App", role: "Receives traffic or fast HTTP 429" }
    ],
    codeTitle: "token-bucket.ts",
    codeLanguage: "typescript",
    code: `export class TokenBucket {
  private tokens: number;
  private lastRefillMs: number;

  constructor(
    private readonly capacity: number,
    private readonly refillPerSec: number,
    nowMs = Date.now()
  ) {
    this.tokens = capacity;
    this.lastRefillMs = nowMs;
  }

  allow(cost = 1, nowMs = Date.now()): { allowed: boolean; remaining: number } {
    const elapsedSec = Math.max(0, (nowMs - this.lastRefillMs) / 1000);
    this.tokens = Math.min(this.capacity, this.tokens + elapsedSec * this.refillPerSec);
    this.lastRefillMs = nowMs;

    if (this.tokens >= cost) {
      this.tokens -= cost;
      return { allowed: true, remaining: Math.floor(this.tokens) };
    }
    return { allowed: false, remaining: 0 };
  }
}`,
    breaksAt10x: [
      {
        bottleneck: "Race conditions doing GET tokens + SET tokens across multiple API pods",
        fix: "Wrap refill + decrement inside an atomic Redis Lua script or `EVALSHA`."
      },
      {
        bottleneck: "Redis outage blocking every user request",
        fix: "Fail-open with short socket timeouts (< 20 ms) + fallback in-memory local cap per pod."
      }
    ],
    resources: [
      {
        label: "Redis Glossary: Rate Limiting Patterns",
        url: "https://redis.io/glossary/rate-limiting/",
        kind: "Docs"
      }
    ]
  },
  {
    id: "cache-stampede-guard",
    kind: "building-block",
    kindLabel: "Building Block",
    title: "Cache-Aside + Singleflight Stampede Protection",
    summary:
      "Prevents 5,000 concurrent requests from slamming Postgres the instant a viral Redis cache key expires.",
    analogy: "If 50 students ask the same question right after the whiteboard is erased, one student checks the textbook once and shares the answer with all 50.",
    capacityMath: [
      { label: "Cache Hit latency", value: "~1–2 ms" },
      { label: "DB Fallback latency", value: "~15–80 ms" },
      { label: "DB load drop", value: "Up to 99%" }
    ],
    topology: [
      { node: "App Server", role: "Reads Redis first; misses fall into Singleflight map" },
      { node: "In-Flight Map", role: "Deduplicates concurrent lookups for identical key" },
      { node: "Postgres Primary", role: "Receives only 1 query instead of 5,000" }
    ],
    codeTitle: "singleflight-cache-aside.ts",
    codeLanguage: "typescript",
    code: `export class SingleflightLoader<T> {
  private readonly inFlight = new Map<string, Promise<T>>();

  async loadOnce(key: string, fetcher: () => Promise<T>): Promise<T> {
    const existing = this.inFlight.get(key);
    if (existing) return existing;

    const promise = fetcher().finally(() => {
      this.inFlight.delete(key);
    });
    this.inFlight.set(key, promise);
    return promise;
  }
}

// Combine with randomized TTL jitter (+0..15%) so keys don't expire together!`,
    breaksAt10x: [
      {
        bottleneck: "Cache penetration: attackers querying nonexistent IDs bypass Redis every time",
        fix: "Cache null/empty sentinel values with short 30s TTL or check a Bloom filter first."
      },
      {
        bottleneck: "Stale data after DB writes",
        fix: "Invalidate (DELETE) cache key after DB commit, or use Change Data Capture (CDC) invalidation."
      }
    ],
    resources: [
      {
        label: "AWS Caching Best Practices",
        url: "https://aws.amazon.com/caching/best-practices/",
        kind: "Guide"
      }
    ]
  },
  {
    id: "consistent-hashing-ring",
    kind: "building-block",
    kindLabel: "Building Block",
    title: "Consistent Hashing with Virtual Nodes",
    summary:
      "Distributes keys evenly across cache or database shards so adding/removing 1 server moves only ~1/N of keys instead of triggering a full cache miss storm.",
    analogy: "Placing seats around a circular table: adding one extra chair only shifts the few people right next to it, not everyone in the room.",
    capacityMath: [
      { label: "Naive `hash % N` miss on resize", value: "~85–95% keys moved" },
      { label: "Consistent Hash miss", value: "~1 / N keys moved" },
      { label: "Virtual nodes/server", value: "100–200 vnodes" }
    ],
    topology: [
      { node: "Router / Client", role: "Hashes key onto 32-bit ring [0..2^32)" },
      { node: "Virtual Nodes Ring", role: "Binary-searches clockwise for next node token" },
      { node: "Shard N", role: "Owns only its assigned key arcs" }
    ],
    codeTitle: "consistent-hash-ring.ts",
    codeLanguage: "typescript",
    code: `function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export class ConsistentHashRing {
  private ring: Array<{ token: number; nodeId: string }> = [];

  constructor(nodes: string[], private readonly vnodes = 64) {
    for (const id of nodes) this.addNode(id);
  }

  addNode(nodeId: string): void {
    for (let v = 0; v < this.vnodes; v++) {
      this.ring.push({ token: fnv1a(\`\${nodeId}#\${v}\`), nodeId });
    }
    this.ring.sort((a, b) => a.token - b.token);
  }

  getNode(key: string): string | null {
    if (this.ring.length === 0) return null;
    const h = fnv1a(key);
    let lo = 0;
    let hi = this.ring.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (this.ring[mid].token >= h) hi = mid - 1;
      else lo = mid + 1;
    }
    return this.ring[lo < this.ring.length ? lo : 0].nodeId;
  }
}`,
    breaksAt10x: [
      {
        bottleneck: "One celebrity key (hot shard) receives 40% of traffic",
        fix: "Split hot keys with random suffix salting (`hotKey#0..#9`) on reads/replicas."
      },
      {
        bottleneck: "Few physical servers cause uneven load skew",
        fix: "Increase virtual nodes (`100–200` per physical host) to smooth distribution variance."
      }
    ],
    resources: [
      {
        label: "ByteByteGo: Consistent Hashing Explained",
        url: "https://bytebytego.com/courses/system-design-interview/design-consistent-hashing",
        kind: "Guide"
      }
    ]
  },
  {
    id: "transactional-outbox",
    kind: "building-block",
    kindLabel: "Building Block",
    title: "Transactional Outbox + Idempotent Consumer",
    summary:
      "Guarantees a database update and a Kafka/SQS event publish never go out of sync during crashes (solving the Dual-Write problem).",
    analogy: "Dropping the invoice AND the mailing envelope inside the same sealed folder before a courier picks up the envelope asynchronously.",
    capacityMath: [
      { label: "Relay latency", value: "50–300 ms (poll or CDC)" },
      { label: "Duplicate safety", value: "At-least-once + Dedup key" }
    ],
    topology: [
      { node: "Service Transaction", role: "Writes business row + `outbox` row atomically" },
      { node: "Outbox Relay / CDC", role: "Streams new `outbox` rows to Kafka/SQS" },
      { node: "Consumer + Dedup Table", role: "Processes event idempotently once per `event_id`" }
    ],
    codeTitle: "outbox-and-idempotent-consumer.sql",
    codeLanguage: "sql",
    code: `-- Step 1: Producer commits domain write + event atomically
BEGIN;
INSERT INTO invoices (id, user_id, total_cents) VALUES ('inv_91', 42, 1999);
INSERT INTO outbox_events (event_id, topic, payload)
VALUES ('evt_91', 'invoice.created', '{"invoiceId":"inv_91","userId":42}');
COMMIT;

-- Step 2: Consumer guards against duplicate at-least-once delivery
INSERT INTO processed_events (event_id)
VALUES ('evt_91')
ON CONFLICT (event_id) DO NOTHING
RETURNING event_id; -- Only run side-effect if a row was actually inserted!`,
    breaksAt10x: [
      {
        bottleneck: "`outbox_events` table bloats to 100M rows and slows down polling",
        fix: "Archive/delete published rows in batches or stream WAL directly via Debezium CDC."
      }
    ],
    resources: [
      {
        label: "Microservices.io: Transactional Outbox Pattern",
        url: "https://microservices.io/patterns/data/transactional-outbox.html",
        kind: "Guide"
      }
    ]
  },
  {
    id: "case-notification-system",
    kind: "case-study",
    kindLabel: "Case Study 01",
    title: "Scalable Notification Service (Push, Email, SMS)",
    summary:
      "Decouples latency-sensitive product APIs from slow third-party providers (APNs, FCM, SendGrid, Twilio) using priority queues, rate pacing, and Dead Letter Queues.",
    analogy: "A hospital triage desk separating emergency OTP codes from promotional newsletters instead of putting everyone in one waiting line.",
    capacityMath: [
      { label: "Daily Notifications", value: "50M / day (~600/s avg)" },
      { label: "Peak OTP Spike", value: "5,000 / sec" },
      { label: "Target OTP Delivery", value: "< 3 seconds P99" }
    ],
    topology: [
      { node: "Product APIs", role: "POST /v1/notify with template + priority" },
      { node: "Preference & Dedup", role: "Checks user opt-out & idempotency key" },
      { node: "Priority Queues", role: "High (OTP) vs Normal (Alerts) vs Bulk (Digest)" },
      { node: "Channel Workers", role: "Call FCM / SendGrid / Twilio + DLQ on 5xx" }
    ],
    codeTitle: "notification-priority-router.ts",
    codeLanguage: "typescript",
    code: `type Channel = "push" | "email" | "sms";
type Priority = "critical" | "standard" | "bulk";

export interface NotificationJob {
  idempotencyKey: string;
  userId: string;
  channel: Channel;
  priority: Priority;
  templateId: string;
}

export function selectQueueName(job: NotificationJob): string {
  // Isolate OTP/security messages so bulk marketing never delays logins
  return \`notify.\${job.priority}.\${job.channel}\`;
}`,
    breaksAt10x: [
      {
        bottleneck: "Marketing campaign floods 5M emails and starves 2FA OTP SMS delivery",
        fix: "Separate Kafka topics / SQS queues and dedicated worker pools per priority tier."
      },
      {
        bottleneck: "Third-party provider rate limits (`429`) cause infinite immediate retries",
        fix: "Respect `Retry-After`, apply exponential backoff, and route exhausted jobs to DLQ."
      }
    ],
    resources: [
      {
        label: "ByteByteGo: Design a Notification System",
        url: "https://bytebytego.com/courses/system-design-interview/design-a-notification-system",
        kind: "Guide"
      }
    ]
  },
  {
    id: "case-realtime-chat",
    kind: "case-study",
    kindLabel: "Case Study 02",
    title: "Real-Time 1:1 & Group Chat (WebSockets + Redis Pub/Sub)",
    summary:
      "Routes bidirectional chat messages across horizontally scaled stateful WebSocket gateways with durable message ordering and offline push fallback.",
    analogy: "Office receptionists at different building doors sharing a walkie-talkie channel so any receptionist can page someone sitting inside another wing.",
    capacityMath: [
      { label: "DAU / Concurrent Conns", value: "20M DAU · 5M online WebSockets" },
      { label: "Message Rate", value: "200k msgs/sec peak" },
      { label: "History Storage", value: "Wide-column DB partitioned by conversation_id" }
    ],
    topology: [
      { node: "Client App", role: "Holds persistent TLS WebSocket to Gateway A" },
      { node: "Presence & Session", role: "Redis maps `userId -> Gateway B` + online TTL" },
      { node: "Message Service", role: "Persists message with monotonic Snowflake/ULID ID" },
      { node: "Pub/Sub / NATS", role: "Pushes frame to Gateway B or Offline Push Queue" }
    ],
    codeTitle: "chat-message-partition.sql",
    codeLanguage: "sql",
    code: `-- Monotonic client/server IDs (ULID / Snowflake) keep chat timeline strictly ordered
CREATE TABLE chat_messages (
  conversation_id UUID NOT NULL,
  message_id      BIGINT NOT NULL, -- Time-sortable 64-bit Snowflake ID
  sender_id       UUID NOT NULL,
  body            TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, message_id)
);`,
    breaksAt10x: [
      {
        bottleneck: "Huge 5,000-member group chat amplifies every send into 5,000 Redis lookups",
        fix: "Cache active channel member gateway mappings on channel join and batch frames per gateway."
      },
      {
        bottleneck: "Thundering herd reconnect when a WebSocket server deploys/crashes",
        fix: "Stagger reconnect jitter on clients and keep heartbeat intervals around 25–30s."
      }
    ],
    resources: [
      {
        label: "Discord Engineering: How Discord Stores Trillions of Messages",
        url: "https://discord.com/blog/how-discord-stores-trillions-of-messages",
        kind: "Blog"
      }
    ]
  },
  {
    id: "case-news-feed",
    kind: "case-study",
    kindLabel: "Case Study 03",
    title: "Social News Feed (Hybrid Fan-Out on Write vs. Read)",
    summary:
      "Solves the celebrity problem by pushing normal users' posts into followers' Redis feeds eagerly (fast reads) while merging celebrity posts dynamically at read time.",
    analogy: "Delivering morning newspapers to regular subscribers' doorsteps, while keeping a superstar magazine on a central rack everyone grabs when they walk in.",
    capacityMath: [
      { label: "Read : Write Ratio", value: "100 : 1 (Read heavy)" },
      { label: "Celebrity Threshold", value: "> 50k followers -> Read-time merge" },
      { label: "Timeline Read P99", value: "< 50 ms" }
    ],
    topology: [
      { node: "Post Service", role: "Saves post to DB + checks author follower count" },
      { node: "Fan-Out Worker", role: "Pushes postId to Redis sorted sets (< 50k followers)" },
      { node: "Feed Aggregator", role: "Reads user prebuilt timeline + merges top followed celebs" }
    ],
    codeTitle: "hybrid-feed-fanout.ts",
    codeLanguage: "typescript",
    code: `export async function publishPostFanout(
  authorId: string,
  postId: string,
  followerIds: string[],
  celebThreshold = 50_000,
  pushToFeedCache: (userId: string, postId: string) => Promise<void>
) {
  // Celebrity accounts skip eager fan-out; readers merge their posts on demand
  if (followerIds.length > celebThreshold) {
    return { mode: "fanout-on-read" as const, pushedCount: 0 };
  }

  for (const followerId of followerIds) {
    await pushToFeedCache(followerId, postId);
  }
  return { mode: "fanout-on-write" as const, pushedCount: followerIds.length };
}`,
    breaksAt10x: [
      {
        bottleneck: "User with 40M followers posts and clogs fan-out queue for 20 minutes",
        fix: "Enforce hybrid celebrity cutoff strictly before enqueuing fan-out jobs."
      },
      {
        bottleneck: "Caching full post JSON inside every follower timeline bloats RAM",
        fix: "Store only `(postId, timestamp)` in Redis feeds; hydrate post objects once via batch MGET."
      }
    ],
    resources: [
      {
        label: "System Design Primer: Social Network / News Feed",
        url: "https://github.com/donnemartin/system-design-primer#design-a-social-network",
        kind: "Guide"
      }
    ]
  },
  {
    id: "case-job-scheduler",
    kind: "case-study",
    kindLabel: "Case Study 04",
    title: "Distributed Delayed Job Scheduler (Leases & Fencing)",
    summary:
      "Runs millions of delayed webhooks, billing renewals, and cron jobs reliably without duplicate execution even if workers crash mid-flight.",
    analogy: "Checking out a library book with a strict 5-minute lease stamp—if you vanish before returning it, another worker picks it up with a newer stamp.",
    capacityMath: [
      { label: "Scheduled Jobs", value: "100M future jobs" },
      { label: "Dispatch Jitter", value: "< 500 ms" },
      { label: "Partition Key", value: "Hash(jobId) across time buckets" }
    ],
    topology: [
      { node: "Submission API", role: "Stores job with `run_at` in partitioned DB / Redis ZSET" },
      { node: "Ticker / Sharder", role: "Scans due time-buckets `(now - 1s..now)`" },
      { node: "Worker Pool", role: "Acquires lease + executes with idempotent fencing token" }
    ],
    codeTitle: "lease-claim-job.sql",
    codeLanguage: "sql",
    code: `-- Atomic lease claim prevents 2 workers from executing the same delayed job
UPDATE scheduled_jobs
SET
  status = 'RUNNING',
  lease_expires_at = now() + interval '30 seconds',
  attempt = attempt + 1,
  fencing_token = fencing_token + 1
WHERE id = (
  SELECT id FROM scheduled_jobs
  WHERE (status = 'PENDING' AND run_at <= now())
     OR (status = 'RUNNING' AND lease_expires_at < now())
  ORDER BY run_at ASC
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
RETURNING *;`,
    breaksAt10x: [
      {
        bottleneck: "Full table scan on `run_at <= now()` across 100M historical jobs",
        fix: "Partial index `WHERE status IN ('PENDING', 'RUNNING')` + delete/archive completed jobs daily."
      }
    ],
    resources: [
      {
        label: "Martin Kleppmann: How to Do Distributed Locking (Fencing Tokens)",
        url: "https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html",
        kind: "Blog"
      }
    ]
  },
  {
    id: "case-file-upload-sync",
    kind: "case-study",
    kindLabel: "Case Study 05",
    title: "Large File Upload & Sync Pipeline (Presigned URLs + Chunks)",
    summary:
      "Keeps application servers completely out of the heavy binary path by issuing direct-to-S3 presigned URLs for chunked resumable uploads.",
    analogy: "Instead of carrying heavy luggage through the hotel front desk, guests get a keycard straight to the loading bay.",
    capacityMath: [
      { label: "Chunk Size", value: "5–16 MB per part" },
      { label: "App Server Bandwidth", value: "Near 0 MB (Metadata JSON only)" },
      { label: "Deduplication", value: "SHA-256 content-addressed blocks" }
    ],
    topology: [
      { node: "Client SDK", role: "Splits 2 GB file into 5 MB SHA-256 chunks" },
      { node: "Metadata API", role: "Checks existing hashes; returns S3 Presigned PUT URLs" },
      { node: "Object Storage (S3)", role: "Receives binary chunks directly over TLS" },
      { node: "Async Worker", role: "Virus scans + generates thumbnails + triggers sync event" }
    ],
    codeTitle: "chunk-manifest.ts",
    codeLanguage: "typescript",
    code: `export interface ChunkManifest {
  fileId: string;
  fileName: string;
  totalBytes: number;
  chunks: Array<{ index: number; sha256: string; bytes: number }>;
}

export function diffMissingChunks(
  manifest: ChunkManifest,
  alreadyStoredHashes: Set<string>
): number[] {
  // Resume / deduplicate: client uploads ONLY unseen block hashes
  return manifest.chunks
    .filter((chunk) => !alreadyStoredHashes.has(chunk.sha256))
    .map((chunk) => chunk.index);
}`,
    breaksAt10x: [
      {
        bottleneck: "Proxying binary multipart bodies through Node/Go API pods exhausts memory",
        fix: "Always offload upload bytes directly to Object Storage via short-lived Presigned URLs."
      }
    ],
    resources: [
      {
        label: "AWS S3 Docs: Uploading Objects with Presigned URLs",
        url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html",
        kind: "Docs"
      }
    ]
  }
];

export const CAPSTONE_PROJECT = {
  title: "Capstone Project: TinyLink + Real-Time Click Telemetry",
  subtitle:
    "An end-to-end production URL Shortener & Analytics Engine unifying Networking, DBMS, LLD patterns, and HLD scaling in 7 practical build milestones.",
  whyThisProject:
    "Most tutorials stop after building a 20-line Base62 converter. TinyLink takes you from HTTP 301/302 networking and Postgres B-Tree schemas to clean TypeScript LLD services, Redis stampede protection, and async click-analytics batching—everything interviewers and real engineering teams test.",
  targetScale: [
    { label: "New Links / Day", value: "1M writes/day (~12 avg QPS)" },
    { label: "Redirects / Day", value: "100M reads/day (~1,150 avg, ~3,500 peak QPS)" },
    { label: "Read : Write Ratio", value: "100 : 1 (Ideal for Redis caching)" },
    { label: "Redirect Latency P99", value: "< 25 ms globally" }
  ],
  milestones: [
    {
      id: "m1-networking-contract",
      stepNumber: 1,
      dayRange: "Day 24",
      phaseLabel: "Networking & API Contract",
      title: "HTTP 301 vs. 302 Semantics & Safe REST Endpoints",
      goal: "Design clean API contracts (`POST /api/links`, `GET /:code`, `GET /api/links/:code/stats`) and pick the right redirect status code so click analytics actually work.",
      deliverables: [
        "Decide between `301 Moved Permanently` (cached aggressively by browsers -> breaks analytics!) vs `302 Found` / `307` (passes through edge/API so clicks are counted).",
        "Validate URLs strictly (allow `https://` & `http://` only; block `javascript:` XSS schemes and internal SSRF IPs like `169.254.169.254`).",
        "Set explicit `Cache-Control: private, max-age=0` on tracked `302` redirects."
      ],
      topology: [
        { node: "Browser", role: "GET https://cdahub.click/go/sql" },
        { node: "Edge / TLS", role: "Terminates HTTPS + preserves client country/UA headers" },
        { node: "Redirect Handler", role: "Returns 302 Location + fires non-blocking telemetry" }
      ],
      codeTitle: "milestone1-url-validator.ts",
      codeLanguage: "typescript",
      code: `export function sanitizeTargetUrl(raw: string): string {
  const parsed = new URL(raw.trim());
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http and https URLs are allowed");
  }
  const host = parsed.hostname.toLowerCase();
  if (host === "localhost" || host.startsWith("127.") || host === "169.254.169.254") {
    throw new Error("Blocked internal/metadata host");
  }
  return parsed.toString();
}`,
      selfCheck: [
        "Why does HTTP 301 undercount clicks compared to 302?",
        "What security vulnerability happens if you accept `javascript:alert(1)`?"
      ],
      tutorPrompt:
        "Review Milestone 1 of my TinyLink Capstone: why should tracked short links return HTTP 302 instead of 301, and how do I validate target URLs against XSS/SSRF?"
    },
    {
      id: "m2-dbms-schema",
      stepNumber: 2,
      dayRange: "Day 25",
      phaseLabel: "DBMS & Indexing",
      title: "Postgres Schema, B+ Tree Indexes & Partitioned Clicks",
      goal: "Model OLTP link metadata separately from high-volume append-only click events with zero full-table scans.",
      deliverables: [
        "Create `short_links` with unique index on `short_code` and partial index for active non-expired rows.",
        "Store raw click events in a monthly range-partitioned table (`click_events`) or OLAP store so old partitions drop cleanly in O(1).",
        "Verify `EXPLAIN ANALYZE` performs an Index Only Scan on redirect lookup."
      ],
      topology: [
        { node: "short_links (OLTP)", role: "Lookup by unique `short_code` in < 1 ms" },
        { node: "click_events (Append)", role: "Partitioned by `clicked_at` month for fast retention drops" }
      ],
      codeTitle: "milestone2-tinylink-schema.sql",
      codeLanguage: "sql",
      code: `CREATE TABLE short_links (
  id           BIGINT PRIMARY KEY,
  short_code   VARCHAR(16) NOT NULL UNIQUE,
  target_url   TEXT NOT NULL,
  owner_id     UUID NOT NULL,
  expires_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Fast user dashboard pagination
CREATE INDEX idx_short_links_owner_recent
  ON short_links (owner_id, created_at DESC);

-- Partitioned click log avoids bloated vacuum/delete overhead
CREATE TABLE click_events (
  short_code   VARCHAR(16) NOT NULL,
  clicked_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  country      CHAR(2),
  referrer     TEXT
) PARTITION BY RANGE (clicked_at);`,
      selfCheck: [
        "Why is `UNIQUE (short_code)` automatically backed by a B+ Tree index in Postgres?",
        "Why is dropping a monthly partition much faster than running `DELETE FROM click_events WHERE clicked_at < ...`?"
      ],
      tutorPrompt:
        "Quiz me on Milestone 2 of TinyLink: explain how our Postgres B+ Tree indexes speed up short_code redirects and why we partition click_events."
    },
    {
      id: "m3-lld-core",
      stepNumber: 3,
      dayRange: "Day 26",
      phaseLabel: "LLD & Clean Code",
      title: "Base62 Encoder + Dependency-Injected Shortener Service",
      goal: "Write modular, unit-testable TypeScript domain services using Strategy + Repository interfaces.",
      deliverables: [
        "Implement deterministic Base62 encoding over a collision-free unique numeric ID (or pre-allocated range counter).",
        "Separate `ShortCodeStrategy`, `LinkRepository`, and `LinkCache` behind interfaces.",
        "Support optional custom aliases cleanly without colliding with reserved routes (`/api`, `/health`)."
      ],
      topology: [
        { node: "LinkController", role: "Validates HTTP body + checks RateLimiter" },
        { node: "LinkService (LLD)", role: "Depends on Repo, Cache, and CodeStrategy interfaces" },
        { node: "Base62Strategy", role: "Converts unique 64-bit counter -> 7-char short code" }
      ],
      codeTitle: "milestone3-base62-service.ts",
      codeLanguage: "typescript",
      code: `const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function encodeBase62(num: number): string {
  if (num === 0) return ALPHABET[0];
  let n = num;
  let out = "";
  while (n > 0) {
    out = ALPHABET[n % 62] + out;
    n = Math.floor(n / 62);
  }
  return out;
}

export interface LinkRepository {
  save(shortCode: string, targetUrl: string, ownerId: string): Promise<void>;
  findByCode(shortCode: string): Promise<string | null>;
}

export class LinkService {
  constructor(
    private readonly repo: LinkRepository,
    private readonly nextId: () => Promise<number>
  ) {}

  async createShortLink(targetUrl: string, ownerId: string, customAlias?: string): Promise<string> {
    const code = customAlias ? customAlias.trim() : encodeBase62(await this.nextId());
    await this.repo.save(code, targetUrl, ownerId);
    return code;
  }
}`,
      selfCheck: [
        "How many unique codes can 7 Base62 characters hold (`62^7 ≈ 3.5 trillion`)?",
        "Why is encoding a sequential/range-allocated ID safer than taking random MD5 substrings?"
      ],
      tutorPrompt:
        "Review Milestone 3 LLD: compare Base62 of a unique range ID vs hashing the URL with MD5/SHA256—what edge cases does each have?"
    },
    {
      id: "m4-redis-cache",
      stepNumber: 4,
      dayRange: "Day 27",
      phaseLabel: "HLD Caching",
      title: "Redis Cache-Aside, Singleflight & Penetration Guard",
      goal: "Serve 99%+ of 3,500 peak QPS redirects from Redis in < 2 ms without letting expired viral links crush Postgres.",
      deliverables: [
        "Cache positive `(short_code -> target_url)` entries with randomized TTL jitter (`24h + random 0..1h`).",
        "Cache negative `NOT_FOUND` tombstones for 30s to block 404 cache-penetration attacks.",
        "Wrap DB fallback reads in Singleflight coalescing so 1,000 concurrent misses run only 1 SQL query."
      ],
      topology: [
        { node: "Redirect Route", role: "1. Read Redis `link:{code}`" },
        { node: "Negative Sentinel", role: "If `'__404__'` -> return 404 immediately" },
        { node: "Singleflight -> DB", role: "Coalesces cold misses -> sets Redis + returns 302" }
      ],
      codeTitle: "milestone4-redirect-resolver.ts",
      codeLanguage: "typescript",
      code: `interface CacheStore {
  get(key: string): Promise<string | null>;
  set(key: string, val: string, ttlSec: number): Promise<void>;
}

const MISSING = "__NOT_FOUND__";

export async function resolveRedirect(
  code: string,
  cache: CacheStore,
  dbLookup: (code: string) => Promise<string | null>
): Promise<string | null> {
  const cached = await cache.get(\`link:\${code}\`);
  if (cached === MISSING) return null;
  if (cached) return cached;

  const target = await dbLookup(code);
  const jitter = Math.floor(Math.random() * 1800);
  if (!target) {
    await cache.set(\`link:\${code}\`, MISSING, 30); // Penetration shield
    return null;
  }
  await cache.set(\`link:\${code}\`, target, 86_400 + jitter);
  return target;
}`,
      selfCheck: [
        "Why do we add random `jitter` to the 24-hour TTL?",
        "How does caching `__NOT_FOUND__` protect Postgres from random URL scans?"
      ],
      tutorPrompt:
        "Walk me through Milestone 4: if a link expires at the same moment 2,000 users click it, how do Singleflight + jittered TTL keep Postgres safe?"
    },
    {
      id: "m5-rate-limit-guard",
      stepNumber: 5,
      dayRange: "Day 28",
      phaseLabel: "HLD Protection",
      title: "Token Bucket Rate Limiting on Link Creation",
      goal: "Prevent bots from exhausting short-code ID space or flooding Postgres via `POST /api/links` while leaving reads fast.",
      deliverables: [
        "Apply strict Token Bucket limits on write endpoint (`10 links/min` free, `200 links/min` pro) keyed by `user_id` + IP.",
        "Return standard `429 Too Many Requests` with `Retry-After` header.",
        "Handle Redis unavailable gracefully (fail-open + local pod fallback)."
      ],
      topology: [
        { node: "POST /api/links", role: "Extracts authenticated userId / client IP" },
        { node: "LimiterMiddleware", role: "Spends 1 token atomically" },
        { node: "429 Guard", role: "Rejects bursts early before touching DB pool" }
      ],
      codeTitle: "milestone5-write-guard.ts",
      codeLanguage: "typescript",
      code: `export function buildRateLimitHeaders(allowed: boolean, remaining: number, resetSec: number) {
  const headers: Record<string, string> = {
    "X-RateLimit-Remaining": String(remaining)
  };
  if (!allowed) {
    headers["Retry-After"] = String(Math.max(1, resetSec));
  }
  return headers;
}`,
      selfCheck: [
        "Should we apply the same strict rate limit to `GET /:code` redirects as `POST /api/links`?",
        "Why must rate limit checks run before DB connection acquisition?"
      ],
      tutorPrompt:
        "Quiz me on Milestone 5: why does rate limiting sit ahead of the Postgres pool, and how would you test HTTP 429 behavior cleanly?"
    },
    {
      id: "m6-async-analytics",
      stepNumber: 6,
      dayRange: "Day 29",
      phaseLabel: "HLD Async Pipelines",
      title: "Non-Blocking Click Telemetry Queue & Batch Writer",
      goal: "Record every click for user dashboards without adding slow SQL `INSERT` latency onto the 302 redirect path.",
      deliverables: [
        "Push click event `{ eventId, shortCode, ts, country }` onto an async queue (Kafka/SQS/in-memory ring buffer).",
        "Batch-flush events every 500 ms or 500 records into `click_events` using a single multi-row INSERT.",
        "Deduplicate retried worker batches with `eventId`."
      ],
      topology: [
        { node: "Redirect Handler", role: "Non-blocking enqueue + returns 302 in < 5 ms" },
        { node: "Event Queue", role: "Buffers traffic spikes smoothly" },
        { node: "Batch Consumer", role: "Writes 500 clicks per SQL round-trip" }
      ],
      codeTitle: "milestone6-click-batcher.ts",
      codeLanguage: "typescript",
      code: `export interface ClickEvent {
  eventId: string;
  shortCode: string;
  clickedAtIso: string;
  country: string;
}

export class ClickTelemetryBatcher {
  private buffer: ClickEvent[] = [];

  constructor(
    private readonly maxBatchSize: number,
    private readonly flushBatch: (batch: ClickEvent[]) => Promise<void>
  ) {}

  enqueue(event: ClickEvent): void {
    this.buffer.push(event);
    if (this.buffer.length >= this.maxBatchSize) {
      void this.flush();
    }
  }

  async flush(): Promise<void> {
    if (this.buffer.length === 0) return;
    const batch = this.buffer.splice(0, this.maxBatchSize);
    await this.flushBatch(batch);
  }
}`,
      selfCheck: [
        "How many DB round-trips does batching 500 click events save at 3,500 QPS?",
        "What happens if the Node process crashes while 200 clicks sit only in memory vs. a durable queue?"
      ],
      tutorPrompt:
        "Review Milestone 6: compare buffering click events in app memory vs publishing to a durable queue like Kafka/SQS—what are the reliability trade-offs?"
    },
    {
      id: "m7-failure-observability",
      stepNumber: 7,
      dayRange: "Day 30",
      phaseLabel: "Resilience & Demo",
      title: "10× Failure Drills, Observability & Portfolio Checklist",
      goal: "Verify TinyLink survives Redis outages, hot viral links, and DB failovers with clear metrics & SLO alerts.",
      deliverables: [
        "Instrument golden signals: Redirect P99 latency, Cache Hit Ratio (target > 95%), 429/5xx error rate, Queue lag.",
        "Run failure drill: simulate Redis down -> confirm DB + Singleflight gracefully serves reads without crashing.",
        "Practice walking through the entire TinyLink architecture end-to-end in 45 minutes using Study Tutor."
      ],
      topology: [
        { node: "Golden Signals", role: "Latency, Traffic, Errors, Saturation" },
        { node: "Alert Rule", role: "Page if P99 > 100 ms OR Cache Hit < 85%" },
        { node: "Graceful Degradation", role: "Skip telemetry before ever failing a 302 redirect" }
      ],
      codeTitle: "milestone7-slo-metrics.ts",
      codeLanguage: "typescript",
      code: `export interface RedirectSloSnapshot {
  p99LatencyMs: number;
  cacheHitRatio: number;
  errorRate5xx: number;
}

export function evaluateHealth(s: RedirectSloSnapshot): "HEALTHY" | "DEGRADED" | "CRITICAL" {
  if (s.errorRate5xx > 0.01) return "CRITICAL";
  if (s.p99LatencyMs > 100 || s.cacheHitRatio < 0.85) return "DEGRADED";
  return "HEALTHY";
}`,
      selfCheck: [
        "If analytics ingestion backs up, should redirects fail or silently shed analytics?",
        "Can you explain every arrow in TinyLink from browser DNS lookup to Postgres partition pruning?"
      ],
      tutorPrompt:
        "Act as a senior interviewer for Milestone 7: let's do a 5-question rapid fire mock review covering TinyLink's networking, DBMS, LLD, and HLD scaling!"
    }
  ] satisfies CapstoneMilestone[]
};

export const SYSTEM_DESIGN_30_DAYS: DailyStudyItem[] = [
  // Week 1: Fundamentals (Networking, DBMS, Concurrency)
  {
    day: 1,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Fundamentals · Networking",
    title: "DNS Resolution, TTL & Anycast Routing",
    estimatedMinutes: 25,
    objective: "Trace how a domain turns into an IP address and why DNS TTL controls failover speed.",
    dailyTask: "Run `probeDns` logic mentally on `cdahub.click` and write down Browser -> OS -> Recursive -> Authoritative steps.",
    targetHref: "/system-design/fundamentals?topic=dns-anycast",
    resource: {
      label: "Cloudflare: What is DNS?",
      url: "https://www.cloudflare.com/learning/dns/what-is-dns/",
      kind: "Guide"
    },
    tutorPrompt: "Quiz me on Day 1 (DNS, TTL, and Anycast): ask me 2 practical debugging scenarios."
  },
  {
    day: 2,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Fundamentals · Networking",
    title: "TCP Handshake, Keep-Alive & UDP",
    estimatedMinutes: 25,
    objective: "Understand connection setup RTT cost and why pooling sockets saves milliseconds.",
    dailyTask: "Read `tcp-keepalive-client.ts` and identify why draining response streams matters.",
    targetHref: "/system-design/fundamentals?topic=tcp-vs-udp",
    resource: {
      label: "HPBN: Building Blocks of TCP",
      url: "https://hpbn.co/building-blocks-of-tcp/",
      kind: "Book"
    },
    tutorPrompt: "Explain when a production team chooses UDP over TCP and quiz me with 1 real-world example."
  },
  {
    day: 3,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Fundamentals · Networking",
    title: "HTTP/1.1, HTTP/2, HTTP/3 & Reverse Proxies",
    estimatedMinutes: 25,
    objective: "Compare request multiplexing vs head-of-line blocking and learn gateway timeout basics.",
    dailyTask: "List 4 jobs an edge Reverse Proxy does before traffic hits your app container.",
    targetHref: "/system-design/fundamentals?topic=http-versions",
    resource: {
      label: "MDN: Evolution of HTTP",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/Evolution_of_HTTP",
      kind: "Docs"
    },
    tutorPrompt: "Compare HTTP/2 vs HTTP/3 simply and ask me a short gateway timeout scenario."
  },
  {
    day: 4,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Fundamentals · Networking",
    title: "Polling vs. SSE vs. WebSockets",
    estimatedMinutes: 25,
    objective: "Know exactly when simple HTTP SSE beats WebSockets—and when full-duplex WebSockets are required.",
    dailyTask: "Inspect `sse-stream-handler.ts` and trace how `Last-Event-ID` prevents lost stream messages.",
    targetHref: "/system-design/fundamentals?topic=realtime-transport",
    resource: {
      label: "MDN: Server-Sent Events Guide",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events",
      kind: "Docs"
    },
    tutorPrompt: "Ask me 3 quick scenarios to test if I pick Polling, SSE, or WebSockets correctly."
  },
  {
    day: 5,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Fundamentals · DBMS",
    title: "B+ Tree Indexes & Left-Prefix Rule",
    estimatedMinutes: 30,
    objective: "Understand how B+ Tree page hops make 100M-row queries instant and why column order matters.",
    dailyTask: "Design a composite `INCLUDE` index for `SELECT url FROM links WHERE owner_id = ? ORDER BY created_at DESC`.",
    targetHref: "/system-design/fundamentals?topic=btree-indexing",
    resource: {
      label: "Use The Index, Luke!",
      url: "https://use-the-index-luke.com/",
      kind: "Guide"
    },
    tutorPrompt: "Give me 2 SQL WHERE queries and ask me which composite B-Tree index works best and why."
  },
  {
    day: 6,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Fundamentals · DBMS",
    title: "ACID, MVCC & Locking (`SKIP LOCKED`)",
    estimatedMinutes: 30,
    objective: "Fix lost-update race bugs and prevent deadlocks using MVCC, optimistic versions, and atomic SQL.",
    dailyTask: "Review both DBMS locking lessons and spot the race condition in naive fetch-then-save wallet code.",
    targetHref: "/system-design/fundamentals?topic=acid-mvcc",
    resource: {
      label: "PostgreSQL Docs: Transaction Isolation",
      url: "https://www.postgresql.org/docs/current/transaction-iso.html",
      kind: "Docs"
    },
    tutorPrompt: "Test me with a concurrent wallet balance update bug and ask how to fix it in Postgres."
  },
  {
    day: 7,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Fundamentals · Concurrency",
    title: "WAL, Pools, Backpressure & Capacity Math",
    estimatedMinutes: 30,
    objective: "Learn PgBouncer sizing, jittered retries, and 60-second QPS/storage estimation.",
    dailyTask: "Calculate avg QPS, peak QPS (3×), and 5-year storage for 5M DAU saving 2 KB events 4×/day.",
    targetHref: "/system-design/fundamentals?topic=capacity-math",
    resource: {
      label: "ByteByteGo: Back-of-the-Envelope Math",
      url: "https://blog.bytebytego.com/p/back-of-the-envelope-estimation",
      kind: "Blog"
    },
    tutorPrompt: "Give me a fresh app idea and ask me to calculate QPS and 5-year storage in 4 lines."
  },

  // Week 2: LLD & Code Craft
  {
    day: 8,
    week: 2,
    phase: "lld",
    phaseLabel: "LLD · Principles",
    title: "SOLID Refactoring in Real Services",
    estimatedMinutes: 25,
    objective: "Break coupled vendor calls into testable interfaces using Dependency Inversion.",
    dailyTask: "Write fake in-memory `PaymentGateway` and `OrderRepository` mocks for `OrderService` in 10 lines.",
    targetHref: "/system-design/lld?module=solid-dependency-inversion",
    resource: {
      label: "Refactoring.Guru: Design Principles",
      url: "https://refactoring.guru/design-patterns",
      kind: "Guide"
    },
    tutorPrompt: "Show me a tightly coupled class and ask me to refactor it with SOLID interfaces."
  },
  {
    day: 9,
    week: 2,
    phase: "lld",
    phaseLabel: "LLD · Patterns",
    title: "Strategy + Factory for Pluggable Quotas",
    estimatedMinutes: 25,
    objective: "Replace rigid `if/else` plan branches with clean swappable strategy objects.",
    dailyTask: "Extend `LimiterFactory` mentally to add an `enterprise` tier without editing callers.",
    targetHref: "/system-design/lld?module=strategy-factory",
    resource: {
      label: "Refactoring.Guru: Strategy Pattern",
      url: "https://refactoring.guru/design-patterns/strategy",
      kind: "Guide"
    },
    tutorPrompt: "Ask me how Strategy + Factory solves shipping fee or discount rules in LLD interviews."
  },
  {
    day: 10,
    week: 2,
    phase: "lld",
    phaseLabel: "LLD · Patterns",
    title: "State Machine + Observer Lifecycle Guards",
    estimatedMinutes: 25,
    objective: "Eliminate illegal state transitions and duplicate webhook alerts using declarative transition maps.",
    dailyTask: "Draw the `CREATED -> PAID -> SHIPPED / CANCELLED` edges and verify idempotent duplicate transitions.",
    targetHref: "/system-design/lld?module=state-machine-observer",
    resource: {
      label: "Refactoring.Guru: State Pattern",
      url: "https://refactoring.guru/design-patterns/state",
      kind: "Guide"
    },
    tutorPrompt: "Quiz me on designing an idempotent payment State Machine that handles retried webhooks."
  },
  {
    day: 11,
    week: 2,
    phase: "lld",
    phaseLabel: "LLD · Machine Coding",
    title: "Code an O(1) LRU Cache with TTL",
    estimatedMinutes: 30,
    objective: "Understand how hash map + insertion ordering achieves constant-time eviction and lazy TTL expiry.",
    dailyTask: "Trace `get('a')`, `set('b')`, `set('c')`, `get('a')`, `set('d')` on capacity=3 step-by-step.",
    targetHref: "/system-design/lld?module=lru-cache-ttl",
    resource: {
      label: "System Design Primer: Cache Eviction",
      url: "https://github.com/donnemartin/system-design-primer#cache",
      kind: "Guide"
    },
    tutorPrompt: "Walk me through implementing LRU Cache in TypeScript or Python and test me on TTL edge cases."
  },
  {
    day: 12,
    week: 2,
    phase: "lld",
    phaseLabel: "LLD · Machine Coding",
    title: "Smart Package Locker Allocator",
    estimatedMinutes: 30,
    objective: "Practice clean class boundaries, upward size matching (`S -> M -> L`), and secure release state.",
    dailyTask: "Extend `LockerBank` logic to enforce a 72-hour expiration release job.",
    targetHref: "/system-design/lld?module=locker-allocator",
    resource: {
      label: "Awesome Low-Level Design Repo",
      url: "https://github.com/ashishps1/awesome-low-level-design",
      kind: "Guide"
    },
    tutorPrompt: "Run a quick 15-minute LLD machine coding prompt with me for a Parking Lot or Locker System."
  },
  {
    day: 13,
    week: 2,
    phase: "lld",
    phaseLabel: "LLD · API & Error Craft",
    title: "Idempotent API Design & Clean Error Contracts",
    estimatedMinutes: 25,
    objective: "Connect LLD interfaces to HTTP reliability (`Idempotency-Key`, structured 4xx/5xx codes).",
    dailyTask: "Write the TypeScript interface for an `IdempotencyStore` caching response status + body for 24h.",
    targetHref: "/system-design/hld?study=transactional-outbox",
    resource: {
      label: "Stripe Engineering: Designing Robust APIs with Idempotency",
      url: "https://stripe.com/blog/idempotency",
      kind: "Blog"
    },
    tutorPrompt: "Explain how Stripe-style Idempotency-Key middleware works end-to-end with concurrent duplicate requests."
  },
  {
    day: 14,
    week: 2,
    phase: "lld",
    phaseLabel: "LLD · Week 2 Review",
    title: "Week 2 Checkpoint: LLD Synthesis Exercise",
    estimatedMinutes: 30,
    objective: "Combine Strategy, State Machine, and Repository interfaces cleanly on a small ticketing system.",
    dailyTask: "Sketch 4 core TypeScript interfaces (`Hold`, `BookingRepo`, `PricingStrategy`, `StateMachine`) in your notes.",
    targetHref: "/system-design/lld",
    resource: {
      label: "Refactoring.Guru: Catalog Overview",
      url: "https://refactoring.guru/design-patterns",
      kind: "Guide"
    },
    tutorPrompt: "Give me a quick 3-question Week 2 review quiz on SOLID, Strategy, State Machine, and LRU Cache."
  },

  // Week 3: HLD Building Blocks & Case Studies
  {
    day: 15,
    week: 3,
    phase: "hld",
    phaseLabel: "HLD · Building Block",
    title: "Token Bucket Rate Limiter Internals",
    estimatedMinutes: 25,
    objective: "Implement smooth refill + burst control and see why distributed pods need Redis Lua atomicity.",
    dailyTask: "Calculate Redis RAM needed for 5M active IP keys storing 100 bytes each.",
    targetHref: "/system-design/hld?study=token-bucket-limiter",
    resource: {
      label: "Redis Docs: Rate Limiting",
      url: "https://redis.io/glossary/rate-limiting/",
      kind: "Docs"
    },
    tutorPrompt: "Compare Token Bucket vs Fixed Window Counter and explain why Redis Lua makes Token Bucket atomic."
  },
  {
    day: 16,
    week: 3,
    phase: "hld",
    phaseLabel: "HLD · Building Block",
    title: "Cache-Aside + Singleflight Stampede Guard",
    estimatedMinutes: 25,
    objective: "Protect Postgres from cache expiration storms, null penetration, and stale read inconsistencies.",
    dailyTask: "Trace `SingleflightLoader` when 500 identical requests hit an empty key in the same millisecond.",
    targetHref: "/system-design/hld?study=cache-stampede-guard",
    resource: {
      label: "AWS Caching Best Practices",
      url: "https://aws.amazon.com/caching/best-practices/",
      kind: "Guide"
    },
    tutorPrompt: "Quiz me on Cache Stampede, Cache Penetration, and Cache Avalanche with real fixes."
  },
  {
    day: 17,
    week: 3,
    phase: "hld",
    phaseLabel: "HLD · Building Block",
    title: "Consistent Hashing Ring & Virtual Nodes",
    estimatedMinutes: 25,
    objective: "Understand shard scaling without losing ~90% of cache keys and mitigating hot-key skew.",
    dailyTask: "Trace `ConsistentHashRing.getNode` binary search and explain why 100+ vnodes smooth variance.",
    targetHref: "/system-design/hld?study=consistent-hashing-ring",
    resource: {
      label: "ByteByteGo: Consistent Hashing",
      url: "https://bytebytego.com/courses/system-design-interview/design-consistent-hashing",
      kind: "Guide"
    },
    tutorPrompt: "Walk me through what happens on a consistent hashing ring when 1 of 4 cache nodes crashes."
  },
  {
    day: 18,
    week: 3,
    phase: "hld",
    phaseLabel: "HLD · Building Block",
    title: "Transactional Outbox & Reliable Messaging",
    estimatedMinutes: 25,
    objective: "Solve the Dual-Write failure between DB commits and Kafka/SQS queues cleanly.",
    dailyTask: "Study the 2-step SQL outbox + `ON CONFLICT DO NOTHING` deduplication table.",
    targetHref: "/system-design/hld?study=transactional-outbox",
    resource: {
      label: "Microservices.io: Transactional Outbox",
      url: "https://microservices.io/patterns/data/transactional-outbox.html",
      kind: "Guide"
    },
    tutorPrompt: "Why does committing to Postgres and then calling Kafka fail in production, and how does Outbox fix it?"
  },
  {
    day: 19,
    week: 3,
    phase: "hld",
    phaseLabel: "HLD · Case Study",
    title: "Case Study: Priority Notification System",
    estimatedMinutes: 30,
    objective: "Isolate critical OTP alerts from noisy marketing blasts using queue lanes and Dead Letter Queues.",
    dailyTask: "Map out what breaks when SendGrid throttles `429` for 10 minutes and how DLQ recovery works.",
    targetHref: "/system-design/hld?study=case-notification-system",
    resource: {
      label: "ByteByteGo: Notification System",
      url: "https://bytebytego.com/courses/system-design-interview/design-a-notification-system",
      kind: "Guide"
    },
    tutorPrompt: "Mock interview me briefly on designing a Notification System handling OTPs + marketing digests."
  },
  {
    day: 20,
    week: 3,
    phase: "hld",
    phaseLabel: "HLD · Case Study",
    title: "Case Study: Real-Time Chat Architecture",
    estimatedMinutes: 30,
    objective: "Connect stateful WebSocket gateways to Redis Pub/Sub routing and Snowflake-ordered message storage.",
    dailyTask: "Trace how User A on Gateway 1 sends a message to User B on Gateway 4 (or offline push).",
    targetHref: "/system-design/hld?study=case-realtime-chat",
    resource: {
      label: "Discord: Trillions of Messages Architecture",
      url: "https://discord.com/blog/how-discord-stores-trillions-of-messages",
      kind: "Blog"
    },
    tutorPrompt: "Ask me 3 follow-up questions on scaling a 1:1 & group Chat System to 5M concurrent WebSockets."
  },
  {
    day: 21,
    week: 3,
    phase: "hld",
    phaseLabel: "HLD · Case Study",
    title: "Case Study: Social News Feed (Hybrid Fan-Out)",
    estimatedMinutes: 30,
    objective: "Balance eager precomputed feeds against on-demand celebrity read merges.",
    dailyTask: "Calculate why eager fan-out for a 40M-follower celebrity overwhelms workers.",
    targetHref: "/system-design/hld?study=case-news-feed",
    resource: {
      label: "System Design Primer: News Feed",
      url: "https://github.com/donnemartin/system-design-primer#design-a-social-network",
      kind: "Guide"
    },
    tutorPrompt: "Test me on Fan-out on Write vs Fan-out on Read and how hybrid social timelines work."
  },
  {
    day: 22,
    week: 3,
    phase: "hld",
    phaseLabel: "HLD · Case Study",
    title: "Case Study: Distributed Job Scheduler",
    estimatedMinutes: 30,
    objective: "Prevent split-brain double execution using DB leases, heartbeats, and fencing tokens.",
    dailyTask: "Trace `FOR UPDATE SKIP LOCKED` + `fencing_token + 1` recovery when a worker hangs under GC pause.",
    targetHref: "/system-design/hld?study=case-job-scheduler",
    resource: {
      label: "Kleppmann: Distributed Locks & Fencing",
      url: "https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html",
      kind: "Blog"
    },
    tutorPrompt: "Explain why a simple Redis SETNX lock without fencing tokens can still double-run scheduled jobs."
  },
  {
    day: 23,
    week: 3,
    phase: "hld",
    phaseLabel: "HLD · Case Study",
    title: "Case Study: Chunked Upload & Sync Pipeline",
    estimatedMinutes: 25,
    objective: "Bypass API memory completely using S3 presigned URLs and SHA-256 chunk deduplication.",
    dailyTask: "Trace `diffMissingChunks` for resuming an interrupted 2 GB video upload at 70%.",
    targetHref: "/system-design/hld?study=case-file-upload-sync",
    resource: {
      label: "AWS S3: Presigned URLs Guide",
      url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html",
      kind: "Docs"
    },
    tutorPrompt: "Quiz me on designing Dropbox-style chunked uploads without blowing up API server RAM."
  },

  // Week 4: Capstone Build (TinyLink + Click Telemetry)
  {
    day: 24,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Step 1",
    title: "TinyLink Step 1: Networking, 302 vs. 301 & Input Guard",
    estimatedMinutes: 25,
    objective: "Lock down redirect semantics, SSRF/XSS URL validation, and HTTP cache headers.",
    dailyTask: "Review Milestone 1 and verify why tracked links return `302` with `Cache-Control: private, max-age=0`.",
    targetHref: "/system-design/capstone?milestone=m1-networking-contract",
    resource: {
      label: "MDN: HTTP Redirections (301 vs 302)",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Redirections",
      kind: "Docs"
    },
    tutorPrompt:
      "Review Milestone 1 of my TinyLink Capstone: why should tracked short links return HTTP 302 instead of 301, and how do I block SSRF URLs?"
  },
  {
    day: 25,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Step 2",
    title: "TinyLink Step 2: Postgres B+ Tree & Partitioned Clicks",
    estimatedMinutes: 30,
    objective: "Design `short_links` OLTP table alongside monthly range-partitioned `click_events`.",
    dailyTask: "Write down the exact composite index for user dashboards and check why partitioning avoids slow deletes.",
    targetHref: "/system-design/capstone?milestone=m2-dbms-schema",
    resource: {
      label: "PostgreSQL Docs: Table Partitioning",
      url: "https://www.postgresql.org/docs/current/ddl-partitioning.html",
      kind: "Docs"
    },
    tutorPrompt:
      "Quiz me on Milestone 2 of TinyLink: explain our Postgres B+ Tree indexes and why click_events uses monthly range partitioning."
  },
  {
    day: 26,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Step 3",
    title: "TinyLink Step 3: Base62 Encoder & Clean LLD Service",
    estimatedMinutes: 30,
    objective: "Build `LinkService` with clean repository/ID interfaces and collision-free Base62 codes.",
    dailyTask: "Calculate max links at 7 Base62 chars (`62^7`) and add reserved path guard (`/api`, `/health`).",
    targetHref: "/system-design/capstone?milestone=m3-lld-core",
    resource: {
      label: "System Design Primer: URL Shortener",
      url: "https://github.com/donnemartin/system-design-primer#design-pastebin",
      kind: "Guide"
    },
    tutorPrompt:
      "Review Milestone 3 LLD: compare Base62 of a unique range ID vs MD5 hashing for generating short links."
  },
  {
    day: 27,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Step 4",
    title: "TinyLink Step 4: Redis Cache-Aside + Penetration Shield",
    estimatedMinutes: 30,
    objective: "Handle 3,500 peak QPS redirects in < 2 ms while neutralizing 404 scans and viral expirations.",
    dailyTask: "Trace `resolveRedirect` for a valid hit, a viral miss under Singleflight, and an attacker 404 flood.",
    targetHref: "/system-design/capstone?milestone=m4-redis-cache",
    resource: {
      label: "Redis: Caching Strategies",
      url: "https://redis.io/docs/latest/develop/use-cases/caching/",
      kind: "Docs"
    },
    tutorPrompt:
      "Walk me through Milestone 4: how do negative tombstones, jittered TTLs, and Singleflight protect Postgres?"
  },
  {
    day: 28,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Step 5",
    title: "TinyLink Step 5: Token Bucket Write Protection",
    estimatedMinutes: 25,
    objective: "Protect link creation endpoints with atomic Token Bucket quotas and HTTP `429 Retry-After`.",
    dailyTask: "Wire `TokenBucket` limits for free vs pro keys and define fail-open behavior if Redis blips.",
    targetHref: "/system-design/capstone?milestone=m5-rate-limit-guard",
    resource: {
      label: "Redis Glossary: Rate Limiting",
      url: "https://redis.io/glossary/rate-limiting/",
      kind: "Docs"
    },
    tutorPrompt:
      "Quiz me on Milestone 5: why do we limit writes aggressively while keeping reads fast, and what happens if Redis goes down?"
  },
  {
    day: 29,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Step 6",
    title: "TinyLink Step 6: Async Click Telemetry & Batch Writer",
    estimatedMinutes: 30,
    objective: "Keep redirects ultra-fast by offloading analytics inserts to an async queue + batch SQL flush.",
    dailyTask: "Read `ClickTelemetryBatcher` and calculate DB write reduction when batching 500 clicks at once.",
    targetHref: "/system-design/capstone?milestone=m6-async-analytics",
    resource: {
      label: "PostgreSQL Docs: Multi-Row Inserts & Performance",
      url: "https://www.postgresql.org/docs/current/populate.html",
      kind: "Docs"
    },
    tutorPrompt:
      "Review Milestone 6: compare in-memory click batching vs a durable queue like Kafka/SQS when traffic spikes."
  },
  {
    day: 30,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Step 7 (Finale)",
    title: "TinyLink Step 7: 10× Failure Drills & Mock Walkthrough",
    estimatedMinutes: 35,
    objective: "Synthesize every layer—Networking, DBMS, LLD, and HLD—in an end-to-end 45-minute walkthrough.",
    dailyTask: "Run the Study Tutor mock interview and explain every TinyLink failure mode without notes.",
    targetHref: "/system-design/capstone?milestone=m7-failure-observability",
    resource: {
      label: "Google SRE Book: Monitoring Distributed Systems",
      url: "https://sre.google/sre-book/monitoring-distributed-systems/",
      kind: "Book"
    },
    tutorPrompt:
      "Give me a 45-minute style 5-question rapid-fire mock interview covering TinyLink end-to-end: DNS/302, Postgres B+ Tree, Base62 LLD, Redis Singleflight, and async telemetry!"
  }
];
