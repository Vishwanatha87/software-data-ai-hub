export type FundamentalGroup = "networking" | "api-auth" | "dbms" | "metrics";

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

export type HldKind = "scaling-block" | "distributed-reliability" | "case-study";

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
  level?: "Beginner" | "Intermediate" | "Advanced";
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
  { id: "api-auth", label: "APIs, Contracts & Auth" },
  { id: "dbms", label: "Database Fundamentals" },
  { id: "metrics", label: "Core Metrics & SLAs" }
];

export const FUNDAMENTALS_TOPICS: FundamentalTopic[] = [
  {
    id: "url-to-browser-milestone",
    group: "networking",
    groupLabel: "Phase 1 Milestone · Networking",
    title: "What Happens When You Type a URL Into a Browser?",
    tldr: "A single browser navigation walks through DNS lookup -> TCP 3-way handshake -> TLS encryption -> Load Balancer / Reverse Proxy -> Cache or Database -> HTTP HTML render.",
    analogy: "Looking up a restaurant's street address (DNS), calling ahead to open a line (TCP), speaking in a private code (TLS), walking past reception (Load Balancer), and getting your meal (HTTP response).",
    howItWorks: [
      "DNS Resolution: Browser -> OS cache -> Recursive Resolver -> Root -> TLD (.click) -> Authoritative DNS returns the server IP.",
      "TCP & TLS: Client and edge proxy complete TCP (SYN/SYN-ACK/ACK) and TLS 1.3 key exchange before HTTP bytes travel.",
      "Reverse Proxy / Load Balancer: Terminates TLS, applies rate limits, and forwards the request to an API worker.",
      "Application + Cache + DB: App checks Redis cache first; on a miss, reads Postgres via an indexed query and renders JSON/HTML back to the browser."
    ],
    realNumbers: "Warm cached page load: ~30–100 ms · Cold DNS + TCP + TLS setup adds ~60–180 ms on first visit",
    codeTitle: "trace_request_lifecycle.py",
    codeLanguage: "python",
    code: `import socket
import ssl
import time

def measure_connect_stages(host: str, port: int = 443) -> dict[str, float]:
    # 1. DNS Lookup
    t0 = time.perf_counter()
    ip_addr = socket.gethostbyname(host)
    dns_ms = (time.perf_counter() - t0) * 1000

    # 2. TCP 3-Way Handshake
    t1 = time.perf_counter()
    raw_sock = socket.create_connection((ip_addr, port), timeout=3.0)
    tcp_ms = (time.perf_counter() - t1) * 1000

    # 3. TLS Handshake
    t2 = time.perf_counter()
    ctx = ssl.create_default_context()
    with ctx.wrap_socket(raw_sock, server_hostname=host):
        tls_ms = (time.perf_counter() - t2) * 1000

    return {
        "dns_ms": round(dns_ms, 2),
        "tcp_ms": round(tcp_ms, 2),
        "tls_ms": round(tls_ms, 2),
    }`,
    commonMistakes: [
      "Thinking HTTPS encryption starts before DNS—DNS queries normally happen first (unless DNS-over-HTTPS is enabled).",
      "Skipping HTTP Keep-Alive between microservices, forcing repeated TCP + TLS handshakes on every internal call."
    ],
    resources: [
      {
        label: "ByteByteGo: What Happens When You Type a URL?",
        url: "https://bytebytego.com/guides/what-happens-when-you-type-a-url-into-your-browser/",
        kind: "Guide"
      },
      {
        label: "Cloudflare Learning: What is DNS?",
        url: "https://www.cloudflare.com/learning/dns/what-is-dns/",
        kind: "Guide"
      }
    ]
  },
  {
    id: "tcp-vs-udp",
    group: "networking",
    groupLabel: "Networking & Protocols",
    title: "TCP vs. UDP, IP Routing & Connection Reuse",
    tldr: "TCP guarantees ordered, lossless delivery with congestion control; UDP skips handshakes and retries for minimal latency in video calls, DNS, and HTTP/3 (QUIC).",
    analogy: "TCP is tracked courier delivery requiring signatures per box; UDP is shouting live updates over a stadium megaphone.",
    howItWorks: [
      "Client-server communication splits messages into IP packets routed across hops by IP addresses.",
      "TCP guarantees every packet arrives in order via sequence numbers, ACKs, and retransmissions (costing 1 RTT for SYN/SYN-ACK/ACK).",
      "HTTP connection pools reuse already-open TCP sockets so steady API traffic skips handshake overhead.",
      "UDP sends datagrams immediately without handshakes—used for DNS, WebRTC media, and QUIC (HTTP/3)."
    ],
    realNumbers: "Same-region RTT: ~1–3 ms · Cross-continent RTT: ~70–150 ms · Connection pool reuse saves 2–150 ms/call",
    codeTitle: "http_connection_pool.py",
    codeLanguage: "python",
    code: `import urllib.request
from http.client import HTTPSConnection

# Reusing one HTTPSConnection skips repeated TCP + TLS handshakes
def fetch_multiple_paths(host: str, paths: list[str]) -> list[int]:
    conn = HTTPSConnection(host, timeout=3.0)
    statuses: list[int] = []
    try:
        for path in paths:
            conn.request("GET", path, headers={"Connection": "keep-alive"})
            resp = conn.getresponse()
            resp.read()  # Drain body so the socket stays healthy for reuse
            statuses.append(resp.status)
    finally:
        conn.close()
    return statuses`,
    commonMistakes: [
      "Leaving HTTP responses unread without draining/closing, leaking sockets until ephemeral ports run out.",
      "Never setting socket timeouts—half-dead TCP connections stall worker processes indefinitely."
    ],
    resources: [
      {
        label: "Cloudflare: TCP vs UDP Overview",
        url: "https://www.cloudflare.com/learning/ddos/glossary/tcp-ip/",
        kind: "Guide"
      }
    ]
  },
  {
    id: "realtime-transport",
    group: "networking",
    groupLabel: "Networking & Protocols",
    title: "HTTP/HTTPS, Polling, SSE vs. WebSockets",
    tldr: "Use stateless HTTP/HTTPS for request-response, Server-Sent Events (SSE) for 1-way server streams (AI chat, notifications), and WebSockets only for bidirectional live apps.",
    analogy: "Polling is checking your mailbox every 10 seconds; SSE is a radio broadcast; WebSockets is an open two-way phone call.",
    howItWorks: [
      "HTTP/2 multiplexes parallel streams over one TLS socket; HTTP/3 runs over QUIC/UDP to avoid packet-loss stalls.",
      "SSE keeps one plain HTTP response stream open (`text/event-stream`) with automatic browser reconnects.",
      "WebSockets upgrade HTTP (`101 Switching Protocols`) to full-duplex frames, requiring sticky routing or Redis Pub/Sub across backend pods."
    ],
    realNumbers: "Idle WebSocket RAM: ~10–30 KB/conn · 1M concurrent WebSockets requires scaled gateway fleet + Pub/Sub",
    codeTitle: "sse_generator.py",
    codeLanguage: "python",
    code: `import json
import time
from typing import Iterator

def sse_event_stream(messages: list[str]) -> Iterator[str]:
    """Minimal SSE generator compatible with FastAPI StreamingResponse or Flask."""
    for idx, msg in enumerate(messages, start=1):
        payload = json.dumps({"id": idx, "text": msg})
        yield f"id: {idx}\\nevent: update\\ndata: {payload}\\n\\n"
        time.sleep(0.2)`,
    commonMistakes: [
      "Choosing WebSockets for 1-way AI streaming when simple HTTP SSE works reliably behind every CDN/proxy.",
      "Keeping WebSocket user lists only inside local Python memory without Redis Pub/Sub across containers."
    ],
    resources: [
      {
        label: "MDN: Server-Sent Events (SSE) Guide",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events",
        kind: "Docs"
      }
    ]
  },
  {
    id: "rest-graphql-grpc",
    group: "api-auth",
    groupLabel: "APIs, Contracts & Auth",
    title: "REST vs. GraphQL vs. gRPC, Pagination & Idempotency",
    tldr: "Use REST + JSON for public APIs, gRPC (HTTP/2 + Protobuf) for fast internal microservices, GraphQL when clients need flexible nested fields, and cursor pagination + Idempotency keys for reliability.",
    analogy: "REST is a fixed restaurant menu; GraphQL is a custom salad bowl order; gRPC is fast shorthand between kitchen stations.",
    howItWorks: [
      "REST uses resource URLs + HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) and works natively with browser/CDN caching.",
      "Offset pagination (`OFFSET 100000`) scans and discards rows slowly; Cursor pagination (`WHERE id < last_id LIMIT 20`) stays O(1) at any depth.",
      "Idempotency keys (`Idempotency-Key` header) stop retried `POST /payments` calls from charging twice.",
      "gRPC sends compact binary Protobuf frames over HTTP/2—ideal for tight microservice-to-microservice latency."
    ],
    realNumbers: "Cursor pagination at page 10,000: < 2 ms vs OFFSET scan: 500+ ms · Protobuf payloads are ~2–5× smaller than JSON",
    codeTitle: "cursor_and_idempotency.py",
    codeLanguage: "python",
    code: `from dataclasses import dataclass

@dataclass
class CachedResponse:
    status_code: int
    body: dict

class IdempotentOrderEndpoint:
    def __init__(self) -> None:
        self.store: dict[str, CachedResponse] = {}

    def create_order(self, idem_key: str, amount_cents: int) -> CachedResponse:
        # Retried mobile/network requests safely return the original outcome
        if idem_key in self.store:
            return self.store[idem_key]

        resp = CachedResponse(status_code=201, body={"paid_cents": amount_cents})
        self.store[idem_key] = resp
        return resp`,
    commonMistakes: [
      "Using `OFFSET` pagination on large infinite-scroll feeds (causes duplicates/skips and slow queries).",
      "Exposing internal gRPC schemas straight to mobile browsers instead of fronting with REST/GraphQL."
    ],
    resources: [
      {
        label: "Stripe Engineering: Idempotent API Design",
        url: "https://stripe.com/blog/idempotency",
        kind: "Blog"
      },
      {
        label: "ByteByteGo: REST vs GraphQL vs gRPC",
        url: "https://blog.bytebytego.com/p/rest-api-vs-graphql-vs-grpc",
        kind: "Blog"
      }
    ]
  },
  {
    id: "auth-oauth-jwt",
    group: "api-auth",
    groupLabel: "APIs, Contracts & Auth",
    title: "Authentication Standards: API Keys, JWT & OAuth 2.0",
    tldr: "API Keys identify calling apps/projects; signed short-lived JWTs verify stateless user identity; OAuth 2.0 delegates scoped third-party permissions without sharing passwords.",
    analogy: "API Key is your building keycard; JWT is a stamped event wristband checked at every stage; OAuth 2.0 is a hotel valet key limiting trunk access.",
    howItWorks: [
      "JWT (`header.payload.signature`) lets every backend service verify `user_id` and expiry locally using a public key—zero DB round-trip.",
      "Keep JWT lifetimes short (5–15 min) paired with revocable Refresh Tokens so stolen tokens expire quickly.",
      "Never put sensitive secrets inside a JWT payload—base64 is readable by anyone; the signature only proves tampering didn't occur.",
      "OAuth 2.0 Authorization Code + PKCE lets users sign in via Google/GitHub safely without ever exposing their password."
    ],
    realNumbers: "Local JWT HMAC/RSA verify: < 0.1 ms · Recommended access token TTL: 5–15 min",
    codeTitle: "hmac_token_guard.py",
    codeLanguage: "python",
    code: `import base64
import hashlib
import hmac
import json
import time

def sign_token(payload: dict, secret: bytes, ttl_sec: int = 900) -> str:
    claims = {**payload, "exp": int(time.time()) + ttl_sec}
    encoded = base64.urlsafe_b64encode(json.dumps(claims).encode()).decode().rstrip("=")
    sig = hmac.new(secret, encoded.encode(), hashlib.sha256).hexdigest()
    return f"{encoded}.{sig}"

def verify_token(token: str, secret: bytes) -> dict:
    encoded, sig = token.split(".", 1)
    expected = hmac.new(secret, encoded.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):  # Constant-time check blocks timing attacks
        raise ValueError("Invalid token signature")
    padded = encoded + "=" * (-len(encoded) % 4)
    claims = json.loads(base64.urlsafe_b64decode(padded))
    if claims["exp"] < time.time():
        raise ValueError("Token expired")
    return claims`,
    commonMistakes: [
      "Comparing signatures with `==` instead of `hmac.compare_digest` (vulnerable to timing attacks).",
      "Issuing 30-day non-revocable JWTs—impossible to immediately log out compromised accounts without a blocklist."
    ],
    resources: [
      {
        label: "OAuth 2.0 Simplified: Practical Guide",
        url: "https://aaronparecki.com/oauth-2-simplified/",
        kind: "Guide"
      }
    ]
  },
  {
    id: "acid-normalization",
    group: "dbms",
    groupLabel: "Database Fundamentals",
    title: "SQL Modeling, Normalization, ACID & MVCC",
    tldr: "Normalize transactional tables (1NF–3NF) to eliminate conflicting duplicate copies, and rely on ACID + MVCC so concurrent reads and writes stay consistent.",
    analogy: "Keeping one authoritative customer address card referenced by order IDs instead of retyping the address on 50 receipts.",
    howItWorks: [
      "Normalization avoids update anomalies: update a user's email in `users` once instead of hunting across 10 tables.",
      "Denormalize selectively (or store snapshots like `price_at_purchase_cents`) only when historical accuracy or read speed justifies duplication.",
      "MVCC creates row snapshots per transaction so readers never block writers.",
      "Always prevent lost updates with atomic SQL (`balance = balance - amount WHERE balance >= amount`) or `SELECT ... FOR UPDATE`."
    ],
    realNumbers: "Read-modify-write in Python without locks drops updates as soon as concurrency > 5 req/sec",
    codeTitle: "acid_atomic_transfer.sql",
    codeLanguage: "sql",
    code: `BEGIN;

-- Conditional update avoids lost updates under concurrent Read Committed requests
UPDATE accounts
SET balance_cents = balance_cents - 500
WHERE id = 101 AND balance_cents >= 500
RETURNING balance_cents;

INSERT INTO ledger_entries (from_id, to_id, amount_cents)
VALUES (101, 205, 500);

COMMIT;`,
    commonMistakes: [
      "Checking `if user.balance >= 500:` in Python and running `UPDATE` separately without a DB lock or conditional WHERE guard.",
      "Over-normalizing analytics logs where wide append-only schemas perform far better."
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
    id: "btree-hash-indexing",
    group: "dbms",
    groupLabel: "Database Fundamentals",
    title: "B+ Tree vs. Hash Indexing & Composite Left-Prefix",
    tldr: "B+ Tree indexes speed up point lookups AND range/sort queries (`>`, `ORDER BY`) in O(log N) hops; Hash indexes support fast `=` lookups only.",
    analogy: "B+ Tree is a sorted encyclopedia index (great for 'find names A–D'); Hash index is a locker key (instant for exact slot #42, useless for ranges).",
    howItWorks: [
      "B+ Trees keep keys sorted in shallow 3–4 level trees with linked leaf nodes, making `WHERE ts >= ... ORDER BY ts DESC` blazingly fast.",
      "Composite index `(user_id, created_at DESC)` satisfies queries on `(user_id)` or `(user_id, created_at)`, NOT `created_at` alone.",
      "Hash indexes take less space for pure equality (`=`) lookups on long strings, though B-Tree is the default workhorse in Postgres.",
      "Every extra index speeds up `SELECT` reads but slightly slows down `INSERT/UPDATE` writes—only index real query paths."
    ],
    realNumbers: "B+ Tree height for 100M rows: ~4 page hops (< 1 ms) vs Full Sequential Scan: several seconds",
    codeTitle: "btree_and_hash_indexes.sql",
    codeLanguage: "sql",
    code: `-- Default B+ Tree: fast equality, ranges, and sorting (left-prefix rule applies)
CREATE INDEX CONCURRENTLY idx_orders_user_recent
  ON orders (user_id, created_at DESC)
  INCLUDE (status, total_cents);

-- Hash index: smaller equality-only lookup on high-cardinality tokens
CREATE INDEX CONCURRENTLY idx_sessions_token_hash
  ON sessions USING HASH (session_token);

EXPLAIN ANALYZE
SELECT status, total_cents FROM orders WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;`,
    commonMistakes: [
      "Putting low-selectivity boolean columns (`is_deleted`) as the leading column of an index.",
      "Building indexes synchronously without `CONCURRENTLY`, blocking production table writes."
    ],
    resources: [
      {
        label: "Use The Index, Luke! (Visual SQL Index Guide)",
        url: "https://use-the-index-luke.com/",
        kind: "Guide"
      }
    ]
  },
  {
    id: "wal-locking-pooling",
    group: "dbms",
    groupLabel: "Database Fundamentals",
    title: "WAL, Locking (`SKIP LOCKED`) & Connection Pooling",
    tldr: "Databases stay fast and crash-safe using sequential Write-Ahead Logs (WAL), prevent worker collisions with `SKIP LOCKED`, and scale thousands of API requests via connection poolers.",
    analogy: "Writing every order into a sequential notepad at the register (WAL) while a door host (PgBouncer) shares 20 kitchen windows fairly across 500 waiters.",
    howItWorks: [
      "Postgres logs mutations sequentially to the WAL before flushing dirty 8 KB heap pages asynchronously.",
      "`SELECT ... FOR UPDATE SKIP LOCKED` lets parallel background workers grab distinct pending rows without locking out each other.",
      "Each active Postgres backend costs ~5–10 MB RAM, so put stateless Python/API replicas behind PgBouncer."
    ],
    realNumbers: "Direct Postgres pool on 4 vCPU: ~20–100 connections · Behind PgBouncer: 5,000+ client connections",
    codeTitle: "skip_locked_worker.sql",
    codeLanguage: "sql",
    code: `-- Pick 10 unclaimed background jobs safely across N concurrent Python workers
SELECT id, payload
FROM job_queue
WHERE status = 'PENDING' AND run_at <= now()
ORDER BY run_at ASC
LIMIT 10
FOR UPDATE SKIP LOCKED;`,
    commonMistakes: [
      "Giving 50 Python workers a DB pool of 50 each (= 2,500 connections crashing Postgres).",
      "Reading from an async replica right after a primary write (causing missing-item glitches due to replication lag)."
    ],
    resources: [
      {
        label: "PostgreSQL Docs: Write-Ahead Logging",
        url: "https://www.postgresql.org/docs/current/wal-intro.html",
        kind: "Docs"
      }
    ]
  },
  {
    id: "metrics-availability-math",
    group: "metrics",
    groupLabel: "Core Metrics & SLAs",
    title: "Latency vs. Throughput, Availability Nines & Capacity Math",
    tldr: "Latency measures how fast 1 request finishes (track P95/P99, not averages); throughput is total requests/sec; 'four nines' (99.99%) allows only ~52.6 minutes of downtime per year.",
    analogy: "Highway speed limit (latency) vs total cars crossing a bridge per hour (throughput)—widening lanes raises throughput without making a single car drive faster.",
    howItWorks: [
      "Measure tail latency (`P95`, `P99`): averages hide terrible spikes affecting thousands of paying users daily.",
      "Availability nines: `99.9%` = ~8.77 hrs/yr downtime; `99.95%` = ~4.38 hrs/yr; `99.99%` = ~52.6 min/yr.",
      "SLA is the external contract with penalties; SLO is the stricter internal engineering target (`SLO > SLA`).",
      "Always run 60-second QPS + storage estimation (`86,400 sec/day ≈ 10^5`) before picking databases or shards."
    ],
    realNumbers: "99.9% = 43.8 min/mo downtime · 99.99% = 4.38 min/mo · 10M DAU * 5 req/day = ~580 avg QPS (~1,740 peak QPS)",
    codeTitle: "capacity_and_nines.py",
    codeLanguage: "python",
    code: `def estimate_capacity(
    dau: int,
    reqs_per_user_per_day: int,
    avg_payload_bytes: int,
    peak_multiplier: float = 3.0,
) -> dict[str, float]:
    daily_requests = dau * reqs_per_user_per_day
    avg_qps = daily_requests / 86_400
    peak_qps = avg_qps * peak_multiplier
    daily_gb = (daily_requests * avg_payload_bytes) / 1e9
    return {
        "avg_qps": round(avg_qps, 1),
        "peak_qps": round(peak_qps, 1),
        "daily_gb": round(daily_gb, 2),
        "five_year_tb": round((daily_gb * 365 * 5) / 1000, 2),
    }

def allowed_downtime_minutes_per_year(availability_pct: float) -> float:
    return round((1 - availability_pct / 100) * 365 * 24 * 60, 2)`,
    commonMistakes: [
      "Quoting mean latency (`12 ms`) while P99 latency is `1,800 ms`.",
      "Promising `99.99%` availability while depending on a third-party webhook rated at `99.9%` without async decoupling."
    ],
    resources: [
      {
        label: "Google SRE Book: Service Level Objectives (SLOs)",
        url: "https://sre.google/sre-book/service-level-objectives/",
        kind: "Book"
      },
      {
        label: "ByteByteGo: Back-of-the-Envelope Cheat Sheet",
        url: "https://blog.bytebytego.com/p/back-of-the-envelope-estimation",
        kind: "Blog"
      }
    ]
  }
];

export const LLD_CATEGORIES: Array<{ id: LldCategory | "all"; label: string }> = [
  { id: "all", label: "All Modules" },
  { id: "solid", label: "SOLID Principles" },
  { id: "patterns", label: "Design Patterns" },
  { id: "machine-coding", label: "Machine Coding" }
];

export const LLD_MODULES: LldModule[] = [
  {
    id: "solid-dependency-inversion",
    category: "solid",
    categoryLabel: "SOLID Principles",
    title: "SOLID in Practice: Refactoring a Monolithic Order Handler (Python)",
    problemStatement:
      "A giant `process_order()` function directly calls Stripe HTTP APIs, runs SQL queries, and sends emails—making unit tests slow and swapping providers risky.",
    designInsights: [
      "Single Responsibility (S): Separate payment capture, order persistence, and receipt notifications.",
      "Open/Closed & Dependency Inversion (O/D): High-level `OrderService` depends on `Protocol` interfaces, not concrete SDK classes.",
      "Interface Segregation (I): Tiny Protocols make writing fast in-memory fakes effortless in pytest."
    ],
    keyClasses: [
      { name: "PaymentGateway (Protocol)", responsibility: "Idempotently charges an order amount" },
      { name: "OrderRepository (Protocol)", responsibility: "Saves order status and transaction ID" },
      { name: "OrderService", responsibility: "Orchestrates checkout cleanly with injected dependencies" }
    ],
    codeTitle: "order_service_solid.py",
    codeLanguage: "python",
    code: `from typing import Protocol

class PaymentGateway(Protocol):
    def charge(self, order_id: str, amount_cents: int) -> str: ...

class OrderRepository(Protocol):
    def mark_paid(self, order_id: str, tx_id: str) -> None: ...

class Notifier(Protocol):
    def send_receipt(self, user_id: str, order_id: str) -> None: ...

class OrderService:
    def __init__(self, payments: PaymentGateway, repo: OrderRepository, notifier: Notifier) -> None:
        self.payments = payments
        self.repo = repo
        self.notifier = notifier

    def checkout(self, order_id: str, user_id: str, amount_cents: int) -> str:
        if amount_cents <= 0:
            raise ValueError("amount_cents must be positive")
        tx_id = self.payments.charge(order_id, amount_cents)
        self.repo.mark_paid(order_id, tx_id)
        self.notifier.send_receipt(user_id, order_id)
        return tx_id`,
    concurrencyAndEdgeCases: [
      "Pass `order_id` as an idempotency key to `payments.charge` so retries cannot double charge.",
      "If `send_receipt` fails after payment commits, push an outbox event instead of failing checkout."
    ],
    resources: [
      {
        label: "Refactoring.Guru: SOLID & Design Patterns",
        url: "https://refactoring.guru/design-patterns",
        kind: "Guide"
      }
    ]
  },
  {
    id: "strategy-factory",
    category: "patterns",
    categoryLabel: "Design Patterns",
    title: "Strategy + Factory: Pluggable Rate-Limit Policies (Python)",
    problemStatement:
      "Avoid nested `if tier == 'free': ... elif tier == 'pro': ...` branches duplicated across routes when adding new customer plans or quota algorithms.",
    designInsights: [
      "Strategy hides interchangeable quota algorithms behind a single `allow(key, now)` method.",
      "Factory maps plan tier strings (`'free'`, `'pro'`) to preconfigured strategy objects.",
      "Adding an `'enterprise'` plan takes one dictionary entry—zero edits to API middleware."
    ],
    keyClasses: [
      { name: "RateLimitPolicy (ABC)", responsibility: "Abstract interface returning True/False" },
      { name: "SlidingWindowPolicy", responsibility: "Counts exact requests inside trailing window" },
      { name: "LimiterFactory", responsibility: "Selects strategy cleanly by tenant plan" }
    ],
    codeTitle: "strategy_factory_limiter.py",
    codeLanguage: "python",
    code: `from abc import ABC, abstractmethod
from collections import defaultdict, deque
import time

class RateLimitPolicy(ABC):
    @abstractmethod
    def allow(self, client_key: str, now_sec: float | None = None) -> bool: ...

class SlidingWindowPolicy(RateLimitPolicy):
    def __init__(self, max_requests: int, window_sec: float) -> None:
        self.max_requests = max_requests
        self.window_sec = window_sec
        self.hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, client_key: str, now_sec: float | None = None) -> bool:
        now = time.monotonic() if now_sec is None else now_sec
        q = self.hits[client_key]
        while q and q[0] <= now - self.window_sec:
            q.popleft()
        if len(q) >= self.max_requests:
            return False
        q.append(now)
        return True

class LimiterFactory:
    def __init__(self) -> None:
        self._policies: dict[str, RateLimitPolicy] = {
            "free": SlidingWindowPolicy(10, 60.0),
            "pro": SlidingWindowPolicy(200, 60.0),
        }

    def for_tier(self, tier: str) -> RateLimitPolicy:
        return self._policies.get(tier, self._policies["free"])`,
    concurrencyAndEdgeCases: [
      "Add a `threading.Lock` per key or use Redis sorted sets (`ZREMRANGEBYSCORE`) across multi-worker APIs.",
      "Periodically prune empty deques so idle IPs don't grow RAM endlessly."
    ],
    resources: [
      {
        label: "Refactoring.Guru: Strategy Pattern in Python",
        url: "https://refactoring.guru/design-patterns/strategy/python/example",
        kind: "Guide"
      }
    ]
  },
  {
    id: "state-machine-observer",
    category: "patterns",
    categoryLabel: "Design Patterns",
    title: "State Machine + Observer: Order Lifecycle Integrity (Python)",
    problemStatement:
      "Out-of-order webhooks can accidentally move a `CANCELLED` order back to `PAID` or fire duplicate shipping alerts unless state jumps are guarded explicitly.",
    designInsights: [
      "Declare valid transitions explicitly (`CREATED -> PAID -> SHIPPED`) in one transition dictionary.",
      "No-op idempotently on duplicate events (`PAID -> PAID`) while raising `ValueError` on illegal jumps.",
      "Observers subscribe to verified transitions (analytics, warehouse, email) decoupled from state guards."
    ],
    keyClasses: [
      { name: "ALLOWED_TRANSITIONS", responsibility: "Declarative map of valid target states" },
      { name: "OrderStateMachine", responsibility: "Enforces legal transitions and fires observers" }
    ],
    codeTitle: "order_state_machine.py",
    codeLanguage: "python",
    code: `from typing import Callable

ALLOWED_TRANSITIONS: dict[str, set[str]] = {
    "CREATED": {"PAID", "CANCELLED"},
    "PAID": {"SHIPPED", "CANCELLED"},
    "SHIPPED": set(),
    "CANCELLED": set(),
}

class OrderStateMachine:
    def __init__(self) -> None:
        self.state = "CREATED"
        self.listeners: list[Callable[[str, str], None]] = []

    def on_transition(self, fn: Callable[[str, str], None]) -> None:
        self.listeners.append(fn)

    def transition_to(self, next_state: str) -> str:
        if next_state == self.state:
            return self.state  # Safe no-op for retried webhooks
        if next_state not in ALLOWED_TRANSITIONS[self.state]:
            raise ValueError(f"Illegal transition: {self.state} -> {next_state}")
        prev = self.state
        self.state = next_state
        for listener in self.listeners:
            listener(prev, next_state)
        return self.state`,
    concurrencyAndEdgeCases: [
      "In Postgres, enforce `UPDATE orders SET status = %s WHERE id = %s AND status = %s` to prevent race conditions.",
      "Keep observer hooks async/queued so a slow email server never rolls back state."
    ],
    resources: [
      {
        label: "Refactoring.Guru: State Pattern in Python",
        url: "https://refactoring.guru/design-patterns/state/python/example",
        kind: "Guide"
      }
    ]
  },
  {
    id: "lru-cache-ttl",
    category: "machine-coding",
    categoryLabel: "Machine Coding",
    title: "Machine Coding: Thread-Safe O(1) LRU Cache with TTL (Python)",
    problemStatement:
      "Implement an in-memory bounded cache that evicts the Least Recently Used key in O(1) time, expires stale keys via TTL, and stays thread-safe.",
    designInsights: [
      "Python's `collections.OrderedDict` gives O(1) `move_to_end(key)` and `popitem(last=False)` cleanly.",
      "Guard reads/writes with `threading.RLock()` when shared across multi-threaded web workers.",
      "Perform lazy TTL eviction on `get()` so expired keys never leak stale responses."
    ],
    keyClasses: [
      { name: "TtlLruCache", responsibility: "Thread-safe O(1) LRU eviction + per-key expiration timestamps" }
    ],
    codeTitle: "ttl_lru_cache.py",
    codeLanguage: "python",
    code: `from collections import OrderedDict
import threading
import time
from typing import Any

class TtlLruCache:
    def __init__(self, capacity: int, default_ttl_sec: float = 60.0) -> None:
        if capacity <= 0:
            raise ValueError("capacity must be > 0")
        self.capacity = capacity
        self.default_ttl_sec = default_ttl_sec
        self._store: OrderedDict[str, tuple[Any, float]] = OrderedDict()
        self._lock = threading.RLock()

    def get(self, key: str) -> Any | None:
        with self._lock:
            item = self._store.get(key)
            if item is None:
                return None
            value, expires_at = item
            if time.monotonic() >= expires_at:
                del self._store[key]
                return None
            self._store.move_to_end(key)
            return value

    def set(self, key: str, value: Any, ttl_sec: float | None = None) -> None:
        ttl = self.default_ttl_sec if ttl_sec is None else ttl_sec
        with self._lock:
            if key in self._store:
                self._store.move_to_end(key)
            elif len(self._store) >= self.capacity:
                self._store.popitem(last=False)
            self._store[key] = (value, time.monotonic() + ttl)`,
    concurrencyAndEdgeCases: [
      "What if 50% of keys expire without being read again? Run a periodic sweep of N oldest keys.",
      "Consider `cachetools.TTLCache` in production, while knowing `OrderedDict` internals for interviews."
    ],
    resources: [
      {
        label: "Python Docs: collections.OrderedDict",
        url: "https://docs.python.org/3/library/collections.html#collections.OrderedDict",
        kind: "Docs"
      }
    ]
  },
  {
    id: "locker-allocator",
    category: "machine-coding",
    categoryLabel: "Machine Coding",
    title: "Machine Coding: Thread-Safe Package Locker Allocator (Python)",
    problemStatement:
      "Design an Amazon-style Locker Service that assigns the smallest fitting open slot (`S -> M -> L`), handles concurrent threads safely, and frees slots cleanly on pickup.",
    designInsights: [
      "Bucket empty slot IDs by size (`S`, `M`, `L`) for O(1) allocation instead of scanning every compartment.",
      "Fall back upward (`S -> M -> L`) if smaller slots are full, guarded under a lock.",
      "Never store raw pickup codes—in production store HMAC/SHA-256 hashes of OTPs."
    ],
    keyClasses: [
      { name: "LockerBank", responsibility: "Allocates slots by size, verifies pickup codes, and releases slots safely" }
    ],
    codeTitle: "locker_allocator.py",
    codeLanguage: "python",
    code: `import threading

SIZE_ORDER = ("S", "M", "L")

class LockerBank:
    def __init__(self, slots: list[tuple[str, str]]) -> None:
        self._free: dict[str, list[str]] = {s: [] for s in SIZE_ORDER}
        self._tickets: dict[str, tuple[str, str]] = {}
        self._lock = threading.Lock()
        for slot_id, size in slots:
            self._free[size].append(slot_id)

    def deposit(self, pkg_size: str, pickup_code: str) -> str:
        start = SIZE_ORDER.index(pkg_size)
        with self._lock:
            for size in SIZE_ORDER[start:]:
                if self._free[size]:
                    slot_id = self._free[size].pop()
                    self._tickets[pickup_code] = (slot_id, size)
                    return slot_id
        raise RuntimeError(f"No locker available for package size {pkg_size}")

    def pickup(self, pickup_code: str) -> str:
        with self._lock:
            ticket = self._tickets.pop(pickup_code, None)
            if ticket is None:
                raise ValueError("Invalid or already claimed pickup code")
            slot_id, size = ticket
            self._free[size].append(slot_id)
            return slot_id`,
    concurrencyAndEdgeCases: [
      "In SQL-backed services, pair slot selection with `UPDATE slots SET occupied = true WHERE id = ... AND occupied = false`.",
      "Enforce pickup attempt limits per locker ID to prevent OTP brute-force."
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
  // Phase 2: Core Scaling Building Blocks
  {
    id: "scaling-load-balancing",
    kind: "scaling-block",
    kindLabel: "Phase 2 · Scaling Block",
    title: "Vertical vs. Horizontal Scaling, Stateless Services & L4/L7 Load Balancers",
    summary:
      "Scale by making API servers stateless (moving sessions to Redis/DB) and distributing traffic with L4 (TCP) or L7 (HTTP path/header) load balancers.",
    analogy: "Upgrading one chef's stove (vertical scaling) vs hiring 10 identical chefs fed orders by a host (horizontal scaling + load balancer).",
    capacityMath: [
      { label: "L4 Load Balancer", value: "Packet/TCP level (Ultra fast)" },
      { label: "L7 Load Balancer", value: "HTTP path/header aware + TLS" },
      { label: "Session State", value: "Redis (externalized, never in-pod)" }
    ],
    topology: [
      { node: "Client Traffic", role: "Reaches Anycast DNS -> Edge L4/L7 LB" },
      { node: "Load Balancer", role: "Runs Round Robin / Least Connections + Health Checks" },
      { node: "Stateless App Pods", role: "Auto-scale N replicas reading shared Redis/DB" }
    ],
    codeTitle: "least_connections_lb.py",
    codeLanguage: "python",
    code: `from dataclasses import dataclass

@dataclass
class BackendNode:
    url: str
    active_conns: int = 0
    healthy: bool = True

class LeastConnectionsBalancer:
    def __init__(self, backends: list[BackendNode]) -> None:
        self.backends = backends

    def pick_node(self) -> BackendNode:
        healthy = [b for b in self.backends if b.healthy]
        if not healthy:
            raise RuntimeError("503 Service Unavailable: no healthy upstreams")
        # Route new requests to the server handling the fewest live connections
        chosen = min(healthy, key=lambda b: b.active_conns)
        chosen.active_conns += 1
        return chosen`,
    breaksAt10x: [
      {
        bottleneck: "User sessions stored in local Python memory break when Round Robin hits Pod B",
        fix: "Keep API containers 100% stateless; store sessions in Redis or stateless signed tokens."
      },
      {
        bottleneck: "Slow endpoints make Round Robin overload one unlucky server",
        fix: "Switch to Least Connections and add active `/healthz` checks."
      }
    ],
    resources: [
      {
        label: "NGINX: Choosing a Load Balancing Algorithm",
        url: "https://www.nginx.com/blog/choosing-nginx-plus-load-balancing-techniques/",
        kind: "Blog"
      }
    ]
  },
  {
    id: "caching-cdns-stampede",
    kind: "scaling-block",
    kindLabel: "Phase 2 · Scaling Block",
    title: "Caching Strategies (Aside, Write-Through/Back), CDNs & Stampedes",
    summary:
      "Cut latency from 50 ms to 2 ms using CDNs for static/edge assets and Redis Cache-Aside + Singleflight coalescing for hot DB records.",
    analogy: "Keeping yesterday's answers on your desk (Cache-Aside) and sending 1 scout to the library when a whole classroom asks the same missing question (Singleflight).",
    capacityMath: [
      { label: "CDN Edge Hit", value: "~5–20 ms worldwide" },
      { label: "Redis Hit", value: "~1–2 ms" },
      { label: "Cache-Aside vs Write-Back", value: "Safe durability vs high write speed" }
    ],
    topology: [
      { node: "CDN Edge", role: "Caches static assets/public pages near users" },
      { node: "Redis (Cache-Aside)", role: "Serves hot reads; misses lock per key" },
      { node: "Postgres Primary", role: "Singleflight ensures only 1 DB read per expired key" }
    ],
    codeTitle: "singleflight_cache_aside.py",
    codeLanguage: "python",
    code: `import asyncio
from typing import Awaitable, Callable, TypeVar

T = TypeVar("T")

class SingleflightLoader:
    """Coalesces duplicate concurrent cache misses for the same key into 1 DB query."""

    def __init__(self) -> None:
        self._in_flight: dict[str, asyncio.Future] = {}

    async def load_once(self, key: str, fetcher: Callable[[], Awaitable[T]]) -> T:
        if key in self._in_flight:
            return await self._in_flight[key]

        loop = asyncio.get_running_loop()
        fut: asyncio.Future[T] = loop.create_future()
        self._in_flight[key] = fut
        try:
            result = await fetcher()
            fut.set_result(result)
            return result
        except Exception as exc:
            fut.set_exception(exc)
            raise
        finally:
            self._in_flight.pop(key, None)`,
    breaksAt10x: [
      {
        bottleneck: "Write-Back cache loses un-flushed updates if Redis crashes",
        fix: "Only use Write-Back for loss-tolerant counters/views; use Cache-Aside or Write-Through for billing."
      },
      {
        bottleneck: "Cache Penetration: bots request nonexistent IDs bypassing Redis every time",
        fix: "Cache short-TTL null sentinels (`'__404__'`) or check an in-memory Bloom Filter."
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
    id: "data-scaling-sharding",
    kind: "scaling-block",
    kindLabel: "Phase 2 · Scaling Block",
    title: "SQL vs. NoSQL, Read Replicas, Sharding & Consistent Hashing",
    summary:
      "Start with SQL + Read Replicas; pick NoSQL (KV, Document, Wide-Column, Graph) for specialized access patterns, and partition/shard via Consistent Hashing when one node maxes out.",
    analogy: "Starting with 1 big organized ledger, adding copy-desks for readers (Replicas), then splitting volumes A–M / N–Z across buildings (Sharding).",
    capacityMath: [
      { label: "Naive `hash % N` resize", value: "~85–95% keys remapped" },
      { label: "Consistent Hash resize", value: "~1 / N keys remapped" },
      { label: "Virtual Nodes / host", value: "100–200 vnodes" }
    ],
    topology: [
      { node: "SQL vs NoSQL Choice", role: "ACID joins -> Postgres · Massive write logs -> Cassandra · Feeds/Graphs -> KV/Graph" },
      { node: "Consistent Hash Ring", role: "Maps keys onto a [0..2^32) ring with virtual nodes" },
      { node: "Shard N", role: "Handles isolated partition without global locks" }
    ],
    codeTitle: "consistent_hash_ring.py",
    codeLanguage: "python",
    code: `from bisect import bisect_left
import hashlib

def _hash32(val: str) -> int:
    return int(hashlib.md5(val.encode()).hexdigest()[:8], 16)

class ConsistentHashRing:
    def __init__(self, nodes: list[str], vnodes: int = 64) -> None:
        self.vnodes = vnodes
        self.tokens: list[int] = []
        self.ring: dict[int, str] = {}
        for node in nodes:
            self.add_node(node)

    def add_node(self, node_id: str) -> None:
        for v in range(self.vnodes):
            tok = _hash32(f"{node_id}#{v}")
            self.ring[tok] = node_id
            self.tokens.append(tok)
        self.tokens.sort()

    def get_node(self, key: str) -> str:
        idx = bisect_left(self.tokens, _hash32(key))
        return self.ring[self.tokens[idx % len(self.tokens)]]`,
    breaksAt10x: [
      {
        bottleneck: "Celebrity user / tenant causes hot-shard overload despite hashing",
        fix: "Choose high-cardinality shard keys (`message_id` or `tenant_id#bucket`) and salt hot keys."
      },
      {
        bottleneck: "Cross-shard JOINs destroy latency",
        fix: "Keep related entity rows co-located under the same partition key (`user_id`)."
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
    id: "queues-dlq-backpressure",
    kind: "scaling-block",
    kindLabel: "Phase 2 · Scaling Block",
    title: "Async Message Queues (Kafka/SQS), Backpressure, Retries & DLQs",
    summary:
      "Absorb spiky traffic safely with message queues, exponential backoff + jitter on transient errors, and Dead Letter Queues (DLQs) for poison messages.",
    analogy: "Printing an order ticket at the restaurant counter so 100 hungry diners don't freeze the cashier while the kitchen cooks asynchronously.",
    capacityMath: [
      { label: "Queue vs Stream", value: "SQS/RabbitMQ (task ack) vs Kafka (replayable log)" },
      { label: "API Handler Target", value: "< 50 ms enqueue latency" }
    ],
    topology: [
      { node: "Producer API", role: "Publishes event rapidly + returns HTTP 202 Accepted" },
      { node: "Queue / Kafka Topic", role: "Buffers spikes & applies backpressure if full" },
      { node: "Worker + Retry/DLQ", role: "Retries 3× with jitter -> moves poison jobs to DLQ" }
    ],
    codeTitle: "retry_backoff_dlq.py",
    codeLanguage: "python",
    code: `import random
import time
from typing import Callable, TypeVar

T = TypeVar("T")

def run_with_dlq(
    job: dict,
    handler: Callable[[dict], T],
    dlq: list[dict],
    max_attempts: int = 3,
    base_delay_sec: float = 0.1,
) -> T | None:
    for attempt in range(max_attempts):
        try:
            return handler(job)
        except Exception as exc:
            if attempt == max_attempts - 1:
                dlq.append({"job": job, "error": str(exc)})
                return None
            # Exponential backoff with full jitter avoids thundering herd retries
            cap = min(2.0, base_delay_sec * (2 ** attempt))
            time.sleep(random.uniform(0, cap))
    return None`,
    breaksAt10x: [
      {
        bottleneck: "One malformed poison event crashes consumer in an infinite retry loop",
        fix: "Always enforce `max_receive_count = 3..5` and inspect/replay via a Dead Letter Queue."
      }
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
    id: "rate-limiting-gateways",
    kind: "scaling-block",
    kindLabel: "Phase 2 · Scaling Block",
    title: "Traffic Protection: Token Bucket, Leaky Bucket & Sliding Window",
    summary:
      "Stop scrapers and runaway retry loops at the API Gateway using Token Bucket (allows short bursts) or Leaky Bucket (smooth fixed egress rate).",
    analogy: "Token Bucket is an arcade coin bucket refilled steadily (you can spend a saved handful at once); Leaky Bucket is a funnel dripping out at one steady speed.",
    capacityMath: [
      { label: "Per-user Redis footprint", value: "~100 bytes" },
      { label: "10M active keys", value: "~1 GB RAM" },
      { label: "Check latency", value: "< 1 ms (Redis Lua)" }
    ],
    topology: [
      { node: "Client Request", role: "Carries API key or IP" },
      { node: "API Gateway", role: "Runs atomic Redis Lua limiter check" },
      { node: "Upstream App", role: "Proceeds or rejects fast with HTTP 429 + Retry-After" }
    ],
    codeTitle: "token_bucket.py",
    codeLanguage: "python",
    code: `import time

class TokenBucket:
    def __init__(self, capacity: float, refill_per_sec: float) -> None:
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self.tokens = capacity
        self.last_refill = time.monotonic()

    def allow(self, cost: float = 1.0) -> tuple[bool, int]:
        now = time.monotonic()
        elapsed = max(0.0, now - self.last_refill)
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_per_sec)
        self.last_refill = now
        if self.tokens >= cost:
            self.tokens -= cost
            return True, int(self.tokens)
        return False, 0`,
    breaksAt10x: [
      {
        bottleneck: "Non-atomic GET + SET across multiple API servers drops quota accuracy",
        fix: "Execute refill and token decrement inside one atomic Redis Lua script (`EVALSHA`)."
      }
    ],
    resources: [
      {
        label: "Redis Glossary: Rate Limiting Algorithms",
        url: "https://redis.io/glossary/rate-limiting/",
        kind: "Docs"
      }
    ]
  },

  // Phase 3: Distributed Systems & Reliability
  {
    id: "cap-pacelc-consistency",
    kind: "distributed-reliability",
    kindLabel: "Phase 3 · Distributed Theory",
    title: "CAP, PACELC & Consistency Models (Strong, Eventual, Causal)",
    summary:
      "During a network partition (P), choose Consistency (CP: reject stale reads) or Availability (AP: stay online). Even without partitions (E), PACELC forces a latency (L) vs consistency (C) trade-off.",
    analogy: "Two ticket booths lose phone sync: CP stops selling tickets until synced; AP keeps selling and reconciles refunds later.",
    capacityMath: [
      { label: "CP Systems", value: "Postgres Primary, Raft/etcd, ZooKeeper" },
      { label: "AP / Tunable", value: "Cassandra, DynamoDB, Redis Replicas" }
    ],
    topology: [
      { node: "Normal Traffic (E)", role: "Trade Latency (async replica) vs Consistency (quorum wait)" },
      { node: "Network Partition (P)", role: "Choose CP (halt minority writes) or AP (serve available nodes)" }
    ],
    codeTitle: "quorum_consistency.py",
    codeLanguage: "python",
    code: `def is_strongly_consistent(n_replicas: int, w_writes: int, r_reads: int) -> bool:
    """
    Dynamo-style quorum rule: if W + R > N, every read set overlaps
    with at least one replica holding the newest write.
    """
    return (w_writes + r_reads) > n_replicas

# Example: N=3, W=2, R=2 -> 2 + 2 > 3 (Strong overlap, tolerates 1 node down)`,
    breaksAt10x: [
      {
        bottleneck: "Read-after-write confusion when a user posts a comment and refreshes a lagging replica",
        fix: "Route a user's own reads to the primary (or enforce causal session tokens) for 5s after writes."
      }
    ],
    resources: [
      {
        label: "Martin Kleppmann: Please Stop Calling Databases CP or AP",
        url: "https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html",
        kind: "Blog"
      }
    ]
  },
  {
    id: "consensus-locks-snowflake",
    kind: "distributed-reliability",
    kindLabel: "Phase 3 · Coordination",
    title: "Leader Election, Raft Intuition, Distributed Locks & Snowflake IDs",
    summary:
      "Understand how Raft elects one leader via majority quorums, why distributed locks need monotonic fencing tokens, and how 64-bit Snowflake IDs stay time-sortable without central bottlenecks.",
    analogy: "A parliamentary majority vote picking one chair per term (Raft) + a numbered badge issued on every win so a sleepy ex-leader can't overwrite newer work (fencing token).",
    capacityMath: [
      { label: "Raft Quorum", value: "Floor(N / 2) + 1 nodes (3 nodes -> 2)" },
      { label: "Snowflake ID size", value: "64 bits (41b ts + 10b worker + 12b seq)" },
      { label: "Max IDs/worker/ms", value: "4,096 IDs per millisecond" }
    ],
    topology: [
      { node: "Consensus (Raft/etcd)", role: "Elects leader via majority heartbeat votes" },
      { node: "Fencing Token", role: "Increments monotonically on every lock grant" },
      { node: "Snowflake Generator", role: "Creates globally unique sortable IDs locally in RAM" }
    ],
    codeTitle: "snowflake_id_generator.py",
    codeLanguage: "python",
    code: `import threading
import time

class SnowflakeGenerator:
    """64-bit time-sortable unique ID: [41b ms][10b worker_id][12b seq]."""

    def __init__(self, worker_id: int, epoch_ms: int = 1700000000000) -> None:
        if not (0 <= worker_id < 1024):
            raise ValueError("worker_id must be 0..1023")
        self.worker_id = worker_id
        self.epoch_ms = epoch_ms
        self.last_ms = -1
        self.seq = 0
        self._lock = threading.Lock()

    def next_id(self) -> int:
        with self._lock:
            now_ms = int(time.time() * 1000)
            if now_ms == self.last_ms:
                self.seq = (self.seq + 1) & 0xFFF
                if self.seq == 0:
                    while now_ms <= self.last_ms:
                        now_ms = int(time.time() * 1000)
            else:
                self.seq = 0
            self.last_ms = now_ms
            return ((now_ms - self.epoch_ms) << 22) | (self.worker_id << 12) | self.seq`,
    breaksAt10x: [
      {
        bottleneck: "Using Redis SETNX lock without fencing tokens allows a GC-paused worker to corrupt DB writes",
        fix: "Pass a monotonic lease/fencing version to storage so stale tokens are rejected."
      }
    ],
    resources: [
      {
        label: "The Secret Lives of Data: Interactive Raft Guide",
        url: "https://thesecretlivesofdata.com/raft/",
        kind: "Guide"
      },
      {
        label: "Kleppmann: How to Do Distributed Locking",
        url: "https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html",
        kind: "Blog"
      }
    ]
  },
  {
    id: "fault-tolerance-resilience",
    kind: "distributed-reliability",
    kindLabel: "Phase 3 · Fault Tolerance",
    title: "Circuit Breakers, Bulkheads, Timeouts & Graceful Degradation",
    summary:
      "Stop one slow downstream dependency from sinking your entire app by tripping Circuit Breakers fast, isolating thread pools (Bulkheads), and serving fallback responses.",
    analogy: "Watertight ship compartments (Bulkheads) + a home fuse box (Circuit Breaker) flipping open before overheating wires burn down the house.",
    capacityMath: [
      { label: "Circuit States", value: "CLOSED -> OPEN -> HALF-OPEN probe" },
      { label: "Fail-fast latency", value: "< 1 ms when OPEN (saves threads)" }
    ],
    topology: [
      { node: "Service Call", role: "Wrapped in strict 1.5s timeout + Bulkhead semaphore" },
      { node: "Circuit Breaker", role: "Trips OPEN after consecutive failures; skips broken upstream" },
      { node: "Fallback Path", role: "Serves cached/degraded result instead of HTTP 500" }
    ],
    codeTitle: "circuit_breaker.py",
    codeLanguage: "python",
    code: `import time
from typing import Callable, TypeVar

T = TypeVar("T")

class CircuitBreaker:
    def __init__(self, failure_threshold: int = 3, recovery_sec: float = 15.0) -> None:
        self.failure_threshold = failure_threshold
        self.recovery_sec = recovery_sec
        self.failures = 0
        self.opened_at: float | None = None

    def call(self, fn: Callable[[], T], fallback: Callable[[], T]) -> T:
        if self.opened_at is not None:
            if time.monotonic() - self.opened_at < self.recovery_sec:
                return fallback()  # Fast-fail without waiting on dead service
            # Half-open probe window
        try:
            result = fn()
            self.failures = 0
            self.opened_at = None
            return result
        except Exception:
            self.failures += 1
            if self.failures >= self.failure_threshold:
                self.opened_at = time.monotonic()
            return fallback()`,
    breaksAt10x: [
      {
        bottleneck: "Recommendations API stalls for 10 seconds and drags down product checkout pages",
        fix: "Put non-critical widgets behind separate bulkheads + Circuit Breakers with empty fallbacks."
      }
    ],
    resources: [
      {
        label: "Martin Fowler: Circuit Breaker Pattern",
        url: "https://martinfowler.com/bliki/CircuitBreaker.html",
        kind: "Blog"
      }
    ]
  },
  {
    id: "saga-outbox-cdc-multiregion",
    kind: "distributed-reliability",
    kindLabel: "Phase 3 · Integrity & Telemetry",
    title: "2PC vs. Saga, Transactional Outbox, CDC & Observability",
    summary:
      "Replace fragile Two-Phase Commit (2PC) locks across microservices with compensating Saga steps, Outbox/CDC event streaming, and the 3 pillars of Observability (Logs, Metrics, Traces).",
    analogy: "2PC freezes all vendors on one phone call until everyone confirms; Saga lets each team finish asynchronously and triggers a refund step if one later fails.",
    capacityMath: [
      { label: "Outbox/CDC lag", value: "50–300 ms" },
      { label: "3 Observability Pillars", value: "Structured Logs + Metrics + Trace IDs" }
    ],
    topology: [
      { node: "Local ACID + Outbox", role: "Saves order + event row in 1 DB transaction" },
      { node: "CDC / Debezium", role: "Streams WAL commits to Kafka without dual writes" },
      { node: "Observability", role: "Propagates `trace_id` across APIs, queues & multi-region replicas" }
    ],
    codeTitle: "outbox_saga_and_tracing.sql",
    codeLanguage: "sql",
    code: `-- Atomic local commit + Outbox (solves Dual-Write between Postgres & Kafka)
BEGIN;
INSERT INTO bookings (id, flight_id, status) VALUES ('bk_81', 'FL-204', 'RESERVED');
INSERT INTO outbox_events (event_id, topic, payload)
VALUES ('evt_81', 'booking.reserved', '{"bookingId":"bk_81","traceId":"tr_9f1a"}');
COMMIT;

-- Consumer idempotency table avoids duplicate Saga execution on retries
INSERT INTO processed_events (event_id) VALUES ('evt_81')
ON CONFLICT (event_id) DO NOTHING;`,
    breaksAt10x: [
      {
        bottleneck: "Multi-region Active-Active writes collide on the same row simultaneously",
        fix: "Use Active-Passive for strict financial ledgers, or Last-Write-Wins/CRDTs for collaborative state."
      }
    ],
    resources: [
      {
        label: "Microservices.io: Saga & Outbox Patterns",
        url: "https://microservices.io/patterns/data/saga.html",
        kind: "Guide"
      },
      {
        label: "OpenTelemetry: Observability Concepts",
        url: "https://opentelemetry.io/docs/concepts/observability-primer/",
        kind: "Docs"
      }
    ]
  },

  // Phase 4: Repeatable 5-Step Framework + Progressive Practice Problems
  {
    id: "five-step-design-framework",
    kind: "case-study",
    kindLabel: "Phase 4 · Framework",
    level: "Beginner",
    title: "The Repeatable 5-Step System Design Framework (+ Pastebin)",
    summary:
      "Never stare at a blank board: run every design problem through the exact 5-step script—Clarify -> Estimate -> High-Level Design -> Deep Dive -> Trade-offs—demonstrated on Pastebin.",
    analogy: "A pilot pre-flight checklist: instead of guessing randomly under pressure, you check requirements, fuel math, flight path, turbulence, and alternates in order.",
    capacityMath: [
      { label: "1. Clarify (3 min)", value: "Functional vs Non-functional (SLA/scale)" },
      { label: "2. Estimate (4 min)", value: "Write QPS, Read QPS, 5-yr storage" },
      { label: "3–5. HLD -> Deep Dive -> Trade-offs", value: "APIs -> Bottlenecks -> Option A vs B" }
    ],
    topology: [
      { node: "1. Requirements", role: "Create paste < 10 MB, short URL, optional TTL" },
      { node: "2. Estimation", role: "1M writes/day (~12 QPS), 10M reads/day (~115 QPS)" },
      { node: "3. HLD", role: "API -> Postgres (metadata) + S3 (paste text) + Redis" },
      { node: "4–5. Deep Dive", role: "Sweep expired TTL rows lazily + explain S3 vs DB blobs" }
    ],
    codeTitle: "five_step_pastebin_model.py",
    codeLanguage: "python",
    code: `from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

@dataclass
class PasteRecord:
    slug: str
    s3_object_key: str   # Keep multi-MB paste text in S3, NOT inside Postgres rows!
    expires_at: datetime | None

def build_paste(slug: str, ttl_hours: int | None) -> PasteRecord:
    exp = datetime.now(timezone.utc) + timedelta(hours=ttl_hours) if ttl_hours else None
    return PasteRecord(slug=slug, s3_object_key=f"pastes/{slug}.txt", expires_at=exp)`,
    breaksAt10x: [
      {
        bottleneck: "Storing 1 MB text blobs inside Postgres balloons backups and evicts buffer RAM",
        fix: "Store only small metadata + S3 key in Postgres; stream large text payloads straight from Object Storage + CDN."
      }
    ],
    resources: [
      {
        label: "Hello Interview: System Design in a Hurry (Framework)",
        url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery",
        kind: "Guide"
      }
    ]
  },
  {
    id: "case-notification-system",
    kind: "case-study",
    kindLabel: "Intermediate Case",
    level: "Intermediate",
    title: "Scalable Notification Service (Push, Email, SMS)",
    summary:
      "Decouple latency-sensitive logins/payments from slow 3rd-party providers (APNs, FCM, SendGrid, Twilio) using priority lanes, dedup keys, and DLQs.",
    analogy: "A hospital triage separating emergency 2FA OTPs from bulk promotional newsletters.",
    capacityMath: [
      { label: "Daily Sends", value: "50M / day (~600/s avg)" },
      { label: "Peak OTP Spike", value: "5,000 / sec" },
      { label: "OTP Target P99", value: "< 3 seconds" }
    ],
    topology: [
      { node: "Product APIs", role: "POST /notify with priority + idempotency_key" },
      { node: "Preference Guard", role: "Checks user opt-out & rate cap" },
      { node: "Priority Queues", role: "Separate `critical` (OTP) vs `bulk` (Digest) topics" },
      { node: "Channel Workers", role: "Dispatch via FCM/SendGrid/Twilio + DLQ fallback" }
    ],
    codeTitle: "notification_router.py",
    codeLanguage: "python",
    code: `from dataclasses import dataclass

@dataclass
class NotificationJob:
    idempotency_key: str
    user_id: str
    channel: str     # "push" | "email" | "sms"
    priority: str    # "critical" | "standard" | "bulk"

def select_queue_topic(job: NotificationJob) -> str:
    # Isolate critical 2FA logins from bulk promotional newsletters
    return f"notify.{job.priority}.{job.channel}"`,
    breaksAt10x: [
      {
        bottleneck: "Weekly marketing newsletter floods workers and delays login OTP codes by 10 minutes",
        fix: "Isolate `critical` and `bulk` into completely separate Kafka topics and autoscaled worker groups."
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
    id: "case-news-feed",
    kind: "case-study",
    kindLabel: "Intermediate Case",
    level: "Intermediate",
    title: "Social Media News Feed (Twitter/X Hybrid Fan-Out)",
    summary:
      "Balance ultra-fast timeline reads with celebrity write amplification by pushing normal posts eagerly to Redis feeds while merging celebrity posts on read.",
    analogy: "Delivering morning papers to regular readers' doorsteps while keeping superstar magazines at the front counter for readers to grab.",
    capacityMath: [
      { label: "Read : Write Ratio", value: "100 : 1 (Read heavy)" },
      { label: "Celebrity Cutoff", value: "> 50k followers -> Fan-out on Read" },
      { label: "Timeline Read P99", value: "< 50 ms" }
    ],
    topology: [
      { node: "Post API", role: "Saves post + checks author follower count" },
      { node: "Fan-Out Worker", role: "Writes post_id into followers' Redis ZSETs (< 50k followers)" },
      { node: "Timeline Service", role: "Reads prebuilt ZSET + merges top followed celebrities" }
    ],
    codeTitle: "hybrid_feed_fanout.py",
    codeLanguage: "python",
    code: `def publish_post_fanout(
    post_id: str,
    follower_ids: list[str],
    push_to_feed: callable,
    celebrity_threshold: int = 50_000,
) -> str:
    if len(follower_ids) > celebrity_threshold:
        # Skip massive Redis write storm; followers merge on read
        return "fanout-on-read"
    for fid in follower_ids:
        push_to_feed(fid, post_id)
    return "fanout-on-write"`,
    breaksAt10x: [
      {
        bottleneck: "Caching full post text inside 10M follower lists wastes terabytes of RAM",
        fix: "Store only `(post_id, timestamp)` in Redis timelines; hydrate bodies via batch cache lookup."
      }
    ],
    resources: [
      {
        label: "System Design Primer: Social News Feed",
        url: "https://github.com/donnemartin/system-design-primer#design-a-social-network",
        kind: "Guide"
      }
    ]
  },
  {
    id: "case-web-crawler",
    kind: "case-study",
    kindLabel: "Intermediate Case",
    level: "Intermediate",
    title: "Polite Distributed Web Crawler (Frontier + Bloom Filter)",
    summary:
      "Crawl billions of pages without DDoS-ing small hosts using per-domain politeness queues, robots.txt caching, and a memory-efficient URL seen filter.",
    analogy: "Visiting every bookstore in town while waiting politely in turn at each shop door and ticking off a compact pocket checklist so you never loop back.",
    capacityMath: [
      { label: "1B pages / month", value: "~400 pages/sec avg (~1,200 peak)" },
      { label: "1B URL hashes in set", value: "~32 GB raw vs ~1.2 GB Bloom Filter" }
    ],
    topology: [
      { node: "URL Frontier", role: "Priority queue partitioned by `domain` for politeness delays" },
      { node: "Fetcher Pool", role: "Checks cached robots.txt + downloads HTML with timeout" },
      { node: "Dedup & Parser", role: "SimHash content dedup + Bloom Filter check -> pushes new links" }
    ],
    codeTitle: "polite_crawler_frontier.py",
    codeLanguage: "python",
    code: `from collections import deque
import time
from urllib.parse import urlparse

class PoliteFrontier:
    def __init__(self, min_domain_gap_sec: float = 1.0) -> None:
        self.min_gap = min_domain_gap_sec
        self.queues: dict[str, deque[str]] = {}
        self.last_fetched: dict[str, float] = {}
        self.seen: set[str] = set()  # Scale to Bloom filter + RocksDB beyond 10M URLs

    def enqueue(self, url: str) -> None:
        if url in self.seen:
            return
        self.seen.add(url)
        host = urlparse(url).netloc
        self.queues.setdefault(host, deque()).append(url)

    def next_ready_url(self) -> str | None:
        now = time.monotonic()
        for host, q in self.queues.items():
            if q and (now - self.last_fetched.get(host, 0.0)) >= self.min_gap:
                self.last_fetched[host] = now
                return q.popleft()
        return None`,
    breaksAt10x: [
      {
        bottleneck: "Crawler traps (`/calendar/year/9999/...`) spin infinite URL depth",
        fix: "Cap max URL depth, strip noisy query parameters, and enforce per-domain page caps."
      }
    ],
    resources: [
      {
        label: "System Design Primer: Design a Web Crawler",
        url: "https://github.com/donnemartin/system-design-primer#design-a-web-crawler",
        kind: "Guide"
      }
    ]
  },
  {
    id: "case-realtime-chat",
    kind: "case-study",
    kindLabel: "Advanced Case",
    level: "Advanced",
    title: "Real-Time Chat (WhatsApp): WebSockets, Pub/Sub & Storage",
    summary:
      "Deliver low-latency 1:1 & group messages across stateful WebSocket gateways routed via Redis/NATS Pub/Sub with time-sortable Snowflake message IDs.",
    analogy: "Wing receptionists holding persistent client lines while relaying messages between floors over an internal intercom.",
    capacityMath: [
      { label: "Concurrent WebSockets", value: "5M+ online connections" },
      { label: "Message Partition Key", value: "(conversation_id, message_id)" },
      { label: "Delivery Guarantee", value: "At-least-once + client dedup + offline Push" }
    ],
    topology: [
      { node: "Sender Client", role: "Sends message with `client_msg_id` over TLS WebSocket" },
      { node: "Chat Service", role: "Assigns Snowflake ID + saves wide-column row" },
      { node: "Pub/Sub / NATS", role: "Routes to recipient's connected Gateway or Offline Push Queue" }
    ],
    codeTitle: "chat_messages_partition.sql",
    codeLanguage: "sql",
    code: `CREATE TABLE chat_messages (
  conversation_id UUID NOT NULL,
  message_id      BIGINT NOT NULL, -- Monotonic 64-bit Snowflake ID orders history cleanly
  sender_id       UUID NOT NULL,
  body            TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, message_id)
);`,
    breaksAt10x: [
      {
        bottleneck: "5,000-member group chat amplifies every send into 5,000 presence checks",
        fix: "Maintain per-group gateway routing tables and multicast frames per gateway pod."
      }
    ],
    resources: [
      {
        label: "Discord Engineering: Trillions of Messages Architecture",
        url: "https://discord.com/blog/how-discord-stores-trillions-of-messages",
        kind: "Blog"
      }
    ]
  },
  {
    id: "case-video-streaming",
    kind: "case-study",
    kindLabel: "Advanced Case",
    level: "Advanced",
    title: "Video Streaming (YouTube / Netflix): Chunked DAG & Adaptive HLS",
    summary:
      "Split raw uploads into 4-second GOP segments, transcode parallel resolution ladders (`1080p`, `720p`, `480p`, `360p`) via a DAG pipeline, and stream via CDN manifests.",
    analogy: "Slicing a movie reel into 4-second Lego chapters printed in 4 qualities so your player swaps smoothly from 1080p to 480p on slow subway Wi-Fi.",
    capacityMath: [
      { label: "Direct Upload", value: "S3 Presigned Multipart URLs" },
      { label: "Segment Size", value: "2–6 sec `.ts/.m4s` chunks" },
      { label: "CDN Offload", value: "> 95% video bytes served at ISP Edge" }
    ],
    topology: [
      { node: "Uploader Client", role: "Uploads chunks directly to Raw Object Storage" },
      { node: "Transcode DAG", role: "Splits video -> encodes 360p/720p/1080p chunks in parallel" },
      { node: "HLS/DASH Manifest", role: "Player pulls `.m3u8` + adapts bitrate per chunk from CDN" }
    ],
    codeTitle: "hls_abr_selector.py",
    codeLanguage: "python",
    code: `BITRATE_LADDER_KBPS = [
    ("360p", 800),
    ("480p", 1400),
    ("720p", 2800),
    ("1080p", 5500),
]

def choose_hls_rendition(measured_kbps: float, safety_factor: float = 0.8) -> str:
    """Adaptive Bitrate (ABR): stay 20% below measured bandwidth to prevent buffering."""
    budget = measured_kbps * safety_factor
    chosen = BITRATE_LADDER_KBPS[0][0]
    for label, req_kbps in BITRATE_LADDER_KBPS:
        if req_kbps <= budget:
            chosen = label
    return chosen`,
    breaksAt10x: [
      {
        bottleneck: "1-hour 4K video encoded sequentially on 1 machine takes 8 hours",
        fix: "Split at scene/GOP boundaries and map-reduce chunks across worker fleets."
      }
    ],
    resources: [
      {
        label: "Cloudflare: What is Adaptive Bitrate (HLS/DASH)?",
        url: "https://www.cloudflare.com/learning/video/what-is-adaptive-bitrate-streaming/",
        kind: "Guide"
      }
    ]
  },
  {
    id: "case-ride-dispatch",
    kind: "case-study",
    kindLabel: "Advanced Case",
    level: "Advanced",
    title: "Ride-Sharing Dispatch (Uber): Geohash / H3 & Location Streams",
    summary:
      "Index millions of moving drivers by compact spatial grid cells (Geohash / Uber H3) updated every 4 seconds in memory rather than hammering SQL geo-queries.",
    analogy: "Dividing a city map into numbered hexagonal tiles so dispatch only inspects your tile plus its 6 immediate neighbors.",
    capacityMath: [
      { label: "Active Drivers", value: "1M drivers * ping every 4s = 250k writes/sec" },
      { label: "Location Store", value: "In-memory sharded Redis/ring + Geohash index" },
      { label: "Match Guard", value: "Distributed lock / version check per ride offer" }
    ],
    topology: [
      { node: "Driver App", role: "Streams GPS `(lat, lng)` every 4s via Gateway" },
      { node: "Spatial Index (Geohash/H3)", role: "Maps driver to cell ID in O(1) RAM" },
      { node: "Dispatch Matcher", role: "Queries rider cell + 8 neighbors -> locks top driver" }
    ],
    codeTitle: "geohash_grid_index.py",
    codeLanguage: "python",
    code: `from collections import defaultdict

def quantize_cell(lat: float, lng: float, step: float = 0.02) -> tuple[int, int]:
    """Simple ~2 km spatial grid bucket (production systems use Geohash / Uber H3)."""
    return int(lat // step), int(lng // step)

class SpatialDriverIndex:
    def __init__(self) -> None:
        self.cells: dict[tuple[int, int], dict[str, tuple[float, float]]] = defaultdict(dict)

    def update_driver(self, driver_id: str, lat: float, lng: float) -> None:
        cell = quantize_cell(lat, lng)
        self.cells[cell][driver_id] = (lat, lng)

    def nearby_drivers(self, lat: float, lng: float) -> list[str]:
        cx, cy = quantize_cell(lat, lng)
        matches: list[str] = []
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                matches.extend(self.cells[(cx + dx, cy + dy)].keys())
        return matches`,
    breaksAt10x: [
      {
        bottleneck: "Updating every driver GPS coordinate inside Postgres triggers massive B-Tree churn",
        fix: "Keep live ephemeral coordinates in sharded RAM/Redis; persist only trip start/end + route summary to SQL."
      }
    ],
    resources: [
      {
        label: "Uber Engineering: H3 Hexagonal Spatial Index",
        url: "https://www.uber.com/blog/h3/",
        kind: "Blog"
      }
    ]
  },
  {
    id: "case-distributed-kv",
    kind: "case-study",
    kindLabel: "Advanced Case",
    level: "Advanced",
    title: "Distributed Key-Value Store (DynamoDB): Quorums & Vector Clocks",
    summary:
      "Combine Consistent Hashing, tunable `N/R/W` quorums, hinted handoff for temporary node failures, and Merkle trees for background anti-entropy sync.",
    analogy: "Asking at least 2 of 3 clerks before confirming a balance change (`W=2`) and checking 2 clerks on reads (`R=2`) so at least one clerk holds the latest sticky note.",
    capacityMath: [
      { label: "Default Quorum", value: "N = 3, W = 2, R = 2 (W + R > N)" },
      { label: "Node Failure Sync", value: "Hinted Handoff + Read Repair + Merkle Trees" }
    ],
    topology: [
      { node: "Coordinator Node", role: "Finds N preference replicas on Consistent Hash Ring" },
      { node: "Quorum Fan-Out", role: "Sends write/read in parallel; returns as soon as W or R ack" },
      { node: "Anti-Entropy", role: "Merkle Trees compare hash buckets silently to heal drift" }
    ],
    codeTitle: "dynamo_quorum_client.py",
    codeLanguage: "python",
    code: `from typing import Any

def quorum_write(replicas: list[dict[str, tuple[Any, int]]], key: str, value: Any, version: int, w: int) -> bool:
    acks = 0
    for node_store in replicas:
        cur = node_store.get(key)
        if cur is None or version > cur[1]:
            node_store[key] = (value, version)
            acks += 1
        if acks >= w:
            return True
    return False

def quorum_read(replicas: list[dict[str, tuple[Any, int]]], key: str, r: int) -> tuple[Any, int] | None:
    responses = [node[key] for node in replicas[:r] if key in node]
    if not responses:
        return None
    # Return the entry carrying the highest monotonic version / vector clock
    return max(responses, key=lambda entry: entry[1])`,
    breaksAt10x: [
      {
        bottleneck: "Comparing billions of raw keys between out-of-sync replicas saturates network bandwidth",
        fix: "Exchange compact Merkle Tree hashes to pinpoint and sync only differing key ranges."
      }
    ],
    resources: [
      {
        label: "All Things Distributed: Amazon Dynamo Paper Summary",
        url: "https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html",
        kind: "Blog"
      }
    ]
  }
];

export const CAPSTONE_PROJECT = {
  title: "Capstone Project: TinyLink + Real-Time Click Telemetry (Python + SQL)",
  subtitle:
    "An end-to-end URL Shortener & Click Analytics platform tying Phase 1 Networking & SQL, Phase 2 Caching/Rate Limits & Python LLD, and Phase 3 Reliability into one build.",
  whyThisProject:
    "Most tutorials stop after encoding a short slug. TinyLink walks you through HTTP 302 vs 301 headers, Postgres B+ Tree + range partitioning, modular Python LLD services, Redis Singleflight stampede guards, Token Bucket write protection, and async click batching.",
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
      dayRange: "Day 25",
      phaseLabel: "Networking & Security",
      title: "HTTP 301 vs. 302 Semantics & SSRF/XSS URL Validation",
      goal: "Design clean API endpoints (`POST /api/links`, `GET /{code}`, `GET /api/links/{code}/stats`) and prevent browsers from caching past click analytics.",
      deliverables: [
        "Choose `302 Found` (or `307`) with `Cache-Control: private, max-age=0` instead of `301` so repeat clicks still hit our redirect service for analytics.",
        "Validate URL schemes in Python (`http` / `https` only; reject `javascript:` XSS and cloud metadata SSRF hosts like `169.254.169.254`)."
      ],
      topology: [
        { node: "Browser", role: "GET https://cdahub.click/go/sql" },
        { node: "TLS Edge Proxy", role: "Terminates HTTPS + adds X-Forwarded-For / Country" },
        { node: "Python Redirect Route", role: "Returns 302 Location + enqueues click asynchronously" }
      ],
      codeTitle: "milestone1_url_validator.py",
      codeLanguage: "python",
      code: `from urllib.parse import urlparse

BLOCKED_HOSTS = {"localhost", "127.0.0.1", "0.0.0.0", "169.254.169.254"}

def sanitize_target_url(raw_url: str) -> str:
    parsed = urlparse(raw_url.strip())
    if parsed.scheme not in {"http", "https"}:
        raise ValueError("Only http and https URLs are supported")
    host = (parsed.hostname or "").lower()
    if not host or host in BLOCKED_HOSTS or host.startswith("127."):
        raise ValueError("Blocked internal or metadata hostname")
    return parsed.geturl()`,
      selfCheck: [
        "Why does HTTP 301 cause inaccurate click analytics?",
        "Why must we block `169.254.169.254` and `javascript:` URLs on link creation?"
      ],
      tutorPrompt:
        "Review Milestone 1 of my TinyLink Capstone: why should tracked links use HTTP 302 instead of 301, and how does sanitize_target_url stop SSRF?"
    },
    {
      id: "m2-dbms-schema",
      stepNumber: 2,
      dayRange: "Day 26",
      phaseLabel: "DBMS & Partitioning",
      title: "Postgres B+ Tree Indexes & Range-Partitioned Click Events",
      goal: "Isolate OLTP short-link lookups from massive append-only click logs so queries stay < 1 ms and old analytics drop cleanly.",
      deliverables: [
        "Back `short_links(short_code)` with a UNIQUE B+ Tree index for O(log N) redirects.",
        "Add composite `(owner_id, created_at DESC)` index for creator dashboards.",
        "Range-partition `click_events` by month so purging old data is a fast `DROP TABLE`."
      ],
      topology: [
        { node: "short_links (OLTP)", role: "Unique `short_code` lookup in < 1 ms" },
        { node: "click_events (Partitioned)", role: "Monthly range partitions keep vacuum overhead tiny" }
      ],
      codeTitle: "milestone2_tinylink_schema.sql",
      codeLanguage: "sql",
      code: `CREATE TABLE short_links (
  id           BIGINT PRIMARY KEY,
  short_code   VARCHAR(16) NOT NULL UNIQUE,
  target_url   TEXT NOT NULL,
  owner_id     UUID NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_links_owner_recent ON short_links (owner_id, created_at DESC);

CREATE TABLE click_events (
  short_code   VARCHAR(16) NOT NULL,
  clicked_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  country      CHAR(2),
  referrer     TEXT
) PARTITION BY RANGE (clicked_at);`,
      selfCheck: [
        "How does `UNIQUE (short_code)` speed up redirects without manual index tuning?",
        "Why is dropping an expired monthly partition way faster than `DELETE WHERE clicked_at < ...`?"
      ],
      tutorPrompt:
        "Quiz me on Milestone 2 of TinyLink: explain Postgres B+ Tree indexing and monthly table partitioning."
    },
    {
      id: "m3-lld-core",
      stepNumber: 3,
      dayRange: "Day 27",
      phaseLabel: "Python LLD & Base62",
      title: "Collision-Free Base62 Encoder & Protocol-Injected Service",
      goal: "Implement clean, unit-testable Python domain services converting distributed counter/Snowflake IDs into 7-char Base62 slugs.",
      deliverables: [
        "Encode unique integer IDs deterministically to Base62 (`62^7 ≈ 3.5 trillion` combinations).",
        "Depend on `LinkRepository` Protocol so business rules test cleanly without a live DB."
      ],
      topology: [
        { node: "FastAPI Handler", role: "Parses request + checks TokenBucket limiter" },
        { node: "LinkService (Python LLD)", role: "Generates Base62 slug or reserves custom alias" },
        { node: "LinkRepository", role: "Persists `(short_code, target_url)` cleanly" }
      ],
      codeTitle: "milestone3_base62_service.py",
      codeLanguage: "python",
      code: `from typing import Callable, Protocol

ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode_base62(num: int) -> str:
    if num == 0:
        return ALPHABET[0]
    chars: list[str] = []
    while num > 0:
        num, rem = divmod(num, 62)
        chars.append(ALPHABET[rem])
    return "".join(reversed(chars))

class LinkRepository(Protocol):
    def save(self, short_code: str, target_url: str, owner_id: str) -> None: ...

class LinkService:
    def __init__(self, repo: LinkRepository, next_id: Callable[[], int]) -> None:
        self.repo = repo
        self.next_id = next_id

    def create_short_link(self, target_url: str, owner_id: str, custom_alias: str | None = None) -> str:
        code = custom_alias.strip() if custom_alias else encode_base62(self.next_id())
        self.repo.save(code, target_url, owner_id)
        return code`,
      selfCheck: [
        "How many slugs fit in 7 Base62 characters (`62^7`)?",
        "Why is Base62 over an allocated ID safer than taking the first 7 chars of MD5(url)?"
      ],
      tutorPrompt:
        "Review Milestone 3 LLD in Python: compare Base62 of a unique range ID vs truncating a URL MD5 hash."
    },
    {
      id: "m4-redis-cache",
      stepNumber: 4,
      dayRange: "Day 28",
      phaseLabel: "HLD Caching & Protection",
      title: "Redis Cache-Aside, Jittered TTL & Penetration Shield",
      goal: "Serve 3,500 peak QPS redirects in < 2 ms while neutralizing 404 brute-force scans and simultaneous viral cache expirations.",
      deliverables: [
        "Add randomized TTL jitter (`86400 + random(0..1800)`) so popular keys don't expire together.",
        "Cache short 30-second `__NOT_FOUND__` sentinels to stop nonexistent-key DB floods."
      ],
      topology: [
        { node: "Redirect Route", role: "1. Read Redis `link:{code}`" },
        { node: "Negative Tombstone", role: "If `'__NOT_FOUND__'` -> return 404 fast" },
        { node: "Singleflight -> Postgres", role: "Coalesces cold misses -> warms Redis -> returns 302" }
      ],
      codeTitle: "milestone4_redirect_resolver.py",
      codeLanguage: "python",
      code: `import random
from typing import Callable, Protocol

MISSING_SENTINEL = "__NOT_FOUND__"

class CacheStore(Protocol):
    def get(self, key: str) -> str | None: ...
    def set(self, key: str, value: str, ttl_sec: int) -> None: ...

def resolve_redirect(code: str, cache: CacheStore, db_lookup: Callable[[str], str | None]) -> str | None:
    cached = cache.get(f"link:{code}")
    if cached == MISSING_SENTINEL:
        return None
    if cached is not None:
        return cached

    target = db_lookup(code)
    if target is None:
        cache.set(f"link:{code}", MISSING_SENTINEL, ttl_sec=30)
        return None
    cache.set(f"link:{code}", target, ttl_sec=86_400 + random.randint(0, 1800))
    return target`,
      selfCheck: [
        "Why do we add `random.randint(0, 1800)` to our 24-hour TTL?",
        "How does caching `__NOT_FOUND__` protect Postgres from invalid-slug scans?"
      ],
      tutorPrompt:
        "Explain how Milestone 4 combines Singleflight, negative caching, and jittered TTLs to protect Postgres."
    },
    {
      id: "m5-async-telemetry-slo",
      stepNumber: 5,
      dayRange: "Day 29–30",
      phaseLabel: "Async Queues & SLO Drills",
      title: "Token Bucket Limits, Async Click Batcher & SLO Health Checks",
      goal: "Protect write APIs with Token Bucket rate limits, batch click inserts asynchronously so redirects stay sub-5 ms, and verify failure-mode degradation.",
      deliverables: [
        "Rate limit `POST /api/links` per API key/IP before acquiring a Postgres connection.",
        "Enqueue click telemetry into an async batcher flushing 500 clicks per SQL round-trip.",
        "Degrade analytics silently before ever failing a 302 redirect if queues saturate."
      ],
      topology: [
        { node: "Token Bucket", role: "Guards write endpoints with HTTP 429 + Retry-After" },
        { node: "Click Batcher / Queue", role: "Buffers clicks -> flushes 500 rows per SQL insert" },
        { node: "Golden Signal SLOs", role: "Alert if P99 > 100 ms or Cache Hit Ratio < 85%" }
      ],
      codeTitle: "milestone5_batcher_and_slo.py",
      codeLanguage: "python",
      code: `from dataclasses import dataclass
from typing import Callable

@dataclass
class ClickEvent:
    event_id: str
    short_code: str
    country: str

class ClickTelemetryBatcher:
    def __init__(self, max_batch: int, flush_fn: Callable[[list[ClickEvent]], None]) -> None:
        self.max_batch = max_batch
        self.flush_fn = flush_fn
        self._buf: list[ClickEvent] = []

    def enqueue(self, evt: ClickEvent) -> None:
        self._buf.append(evt)
        if len(self._buf) >= self.max_batch:
            self.flush()

    def flush(self) -> None:
        if not self._buf:
            return
        batch, self._buf = self._buf[: self.max_batch], self._buf[self.max_batch :]
        self.flush_fn(batch)

def evaluate_slo(p99_ms: float, cache_hit_ratio: float, err_5xx_rate: float) -> str:
    if err_5xx_rate > 0.01:
        return "CRITICAL"
    if p99_ms > 100 or cache_hit_ratio < 0.85:
        return "DEGRADED"
    return "HEALTHY"`,
      selfCheck: [
        "If click analytics workers fall behind, should `GET /{code}` return HTTP 500 or still redirect `302`?",
        "Walk through every hop of TinyLink from DNS to batch click insertion in 3 minutes."
      ],
      tutorPrompt:
        "Act as a senior interviewer for my final TinyLink Capstone review: run a 5-question rapid-fire mock covering Networking, DBMS, Python LLD, and HLD scaling!"
    }
  ] satisfies CapstoneMilestone[]
};

export const SYSTEM_DESIGN_30_DAYS: DailyStudyItem[] = [
  // Week 1 (Phase 1: Foundations & Prerequisites)
  {
    day: 1,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Phase 1 · Networking Milestone",
    title: "What Happens When You Type a URL Into a Browser?",
    estimatedMinutes: 25,
    objective: "Trace DNS -> TCP -> TLS -> Load Balancer -> Cache/DB -> HTTP render end-to-end.",
    dailyTask: "Run `measure_connect_stages` mentally and sketch the 4 stages with typical ms budgets.",
    targetHref: "/system-design/fundamentals?topic=url-to-browser-milestone",
    resource: {
      label: "ByteByteGo: Browser URL Journey",
      url: "https://bytebytego.com/guides/what-happens-when-you-type-a-url-into-your-browser/",
      kind: "Guide"
    },
    tutorPrompt: "Ask me to walk step-by-step through what happens when a user opens https://cdahub.click and spot any missing detail."
  },
  {
    day: 2,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Phase 1 · Networking",
    title: "TCP vs. UDP, IP Routing & HTTP Connection Pools",
    estimatedMinutes: 25,
    objective: "Compare ordered TCP handshakes against low-latency UDP/QUIC and socket reuse.",
    dailyTask: "Trace `fetch_multiple_paths` in Python and note why draining `resp.read()` keeps the socket alive.",
    targetHref: "/system-design/fundamentals?topic=tcp-vs-udp",
    resource: {
      label: "Cloudflare: TCP vs UDP Basics",
      url: "https://www.cloudflare.com/learning/ddos/glossary/tcp-ip/",
      kind: "Guide"
    },
    tutorPrompt: "Quiz me with 3 real-world features (video call, checkout API, DNS) and ask whether to use TCP or UDP."
  },
  {
    day: 3,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Phase 1 · Protocols",
    title: "HTTPS, HTTP/2–HTTP/3, Polling vs. SSE vs. WebSockets",
    estimatedMinutes: 25,
    objective: "Pick the simplest transport: plain HTTP, 1-way SSE, or full-duplex WebSockets.",
    dailyTask: "Inspect `sse_event_stream` in Python and list 2 apps better suited to SSE than WebSockets.",
    targetHref: "/system-design/fundamentals?topic=realtime-transport",
    resource: {
      label: "MDN: Server-Sent Events Guide",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events",
      kind: "Docs"
    },
    tutorPrompt: "Test me on picking Polling vs SSE vs WebSockets across live dashboards, AI chatbots, and multiplayer chat."
  },
  {
    day: 4,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Phase 1 · API Design",
    title: "REST vs. GraphQL vs. gRPC, Cursor Pagination & Idempotency",
    estimatedMinutes: 25,
    objective: "Design clean APIs with cursor pagination and safe retried POST idempotency.",
    dailyTask: "Trace `IdempotentOrderEndpoint` in Python and explain why `OFFSET 100000` slows down.",
    targetHref: "/system-design/fundamentals?topic=rest-graphql-grpc",
    resource: {
      label: "ByteByteGo: REST vs GraphQL vs gRPC",
      url: "https://blog.bytebytego.com/p/rest-api-vs-graphql-vs-grpc",
      kind: "Blog"
    },
    tutorPrompt: "Compare REST, GraphQL, and gRPC simply and test me on cursor vs offset pagination."
  },
  {
    day: 5,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Phase 1 · Security",
    title: "Authentication Standards: API Keys, JWT & OAuth 2.0",
    estimatedMinutes: 25,
    objective: "Know when to use API keys vs signed short-lived JWTs vs OAuth 2.0 delegated access.",
    dailyTask: "Read `hmac_token_guard.py` and explain why `hmac.compare_digest` protects signatures.",
    targetHref: "/system-design/fundamentals?topic=auth-oauth-jwt",
    resource: {
      label: "OAuth 2.0 Simplified",
      url: "https://aaronparecki.com/oauth-2-simplified/",
      kind: "Guide"
    },
    tutorPrompt: "Quiz me on JWT expiry, why secrets shouldn't go inside JWT payloads, and OAuth 2.0 login flow."
  },
  {
    day: 6,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Phase 1 · DBMS",
    title: "SQL Normalization, ACID, MVCC & B+ Tree / Hash Indexes",
    estimatedMinutes: 30,
    objective: "Model clean normalized tables, avoid lost updates, and read SQL composite indexes.",
    dailyTask: "Trace `idx_orders_user_recent` and verify why `WHERE user_id = ? ORDER BY created_at DESC` uses it.",
    targetHref: "/system-design/fundamentals?topic=btree-hash-indexing",
    resource: {
      label: "Use The Index, Luke!",
      url: "https://use-the-index-luke.com/",
      kind: "Guide"
    },
    tutorPrompt: "Give me 2 SQL queries and ask me whether B-Tree or Hash index fits better and why."
  },
  {
    day: 7,
    week: 1,
    phase: "fundamentals",
    phaseLabel: "Phase 1 · DBMS & Metrics",
    title: "WAL, `SKIP LOCKED`, Latency/Throughput & Availability Nines",
    estimatedMinutes: 30,
    objective: "Master P99 latency, 99.99% downtime math, and 60-second QPS/storage estimation.",
    dailyTask: "Use `estimate_capacity` math for 10M DAU doing 5 reads/day of 2 KB each.",
    targetHref: "/system-design/fundamentals?topic=metrics-availability-math",
    resource: {
      label: "ByteByteGo: Back-of-the-Envelope Math",
      url: "https://blog.bytebytego.com/p/back-of-the-envelope-estimation",
      kind: "Blog"
    },
    tutorPrompt: "Quiz me on calculating avg QPS, peak QPS, and annual downtime for 99.9% vs 99.99% availability."
  },

  // Week 2 (Phase 2 Part A: Python LLD & Clean Code + Load Balancing)
  {
    day: 8,
    week: 2,
    phase: "lld",
    phaseLabel: "Phase 2 · Python LLD",
    title: "SOLID Refactoring with Python Protocols",
    estimatedMinutes: 25,
    objective: "Decouple payment/DB/email code using clean Python `Protocol` interfaces.",
    dailyTask: "Write a 5-line fake `FakeGateway` in your notes that satisfies `PaymentGateway` without Postgres.",
    targetHref: "/system-design/lld?module=solid-dependency-inversion",
    resource: {
      label: "Refactoring.Guru: Design Patterns",
      url: "https://refactoring.guru/design-patterns",
      kind: "Guide"
    },
    tutorPrompt: "Show me a tightly coupled Python handler and ask me to refactor it with Dependency Inversion."
  },
  {
    day: 9,
    week: 2,
    phase: "lld",
    phaseLabel: "Phase 2 · Python LLD",
    title: "Strategy + Factory for Pluggable Quotas (Python)",
    estimatedMinutes: 25,
    objective: "Replace rigid `if/elif` plan branches with clean swappable Python strategy classes.",
    dailyTask: "Trace `SlidingWindowPolicy.allow` with `collections.deque` eviction.",
    targetHref: "/system-design/lld?module=strategy-factory",
    resource: {
      label: "Refactoring.Guru: Strategy in Python",
      url: "https://refactoring.guru/design-patterns/strategy/python/example",
      kind: "Guide"
    },
    tutorPrompt: "Quiz me on combining Strategy + Factory in Python for pricing tiers or rate-limiting rules."
  },
  {
    day: 10,
    week: 2,
    phase: "lld",
    phaseLabel: "Phase 2 · Python LLD",
    title: "State Machine + Observer Order Lifecycle (Python)",
    estimatedMinutes: 25,
    objective: "Stop illegal transitions and duplicate webhook triggers cleanly.",
    dailyTask: "Check why `if next_state == self.state: return self.state` makes webhooks idempotent.",
    targetHref: "/system-design/lld?module=state-machine-observer",
    resource: {
      label: "Refactoring.Guru: State Pattern in Python",
      url: "https://refactoring.guru/design-patterns/state/python/example",
      kind: "Guide"
    },
    tutorPrompt: "Ask me how to guard an e-commerce Order State Machine against duplicate payment webhooks."
  },
  {
    day: 11,
    week: 2,
    phase: "lld",
    phaseLabel: "Phase 2 · Machine Coding",
    title: "Thread-Safe O(1) LRU Cache with TTL (`OrderedDict`)",
    estimatedMinutes: 30,
    objective: "Code an O(1) bounded LRU cache with `threading.RLock()` and lazy TTL expiration.",
    dailyTask: "Trace `move_to_end()` and `popitem(last=False)` across 4 gets/sets at capacity=2.",
    targetHref: "/system-design/lld?module=lru-cache-ttl",
    resource: {
      label: "Python Docs: OrderedDict",
      url: "https://docs.python.org/3/library/collections.html#collections.OrderedDict",
      kind: "Docs"
    },
    tutorPrompt: "Test me on implementing thread-safe LRU Cache with TTL in Python and its time complexity."
  },
  {
    day: 12,
    week: 2,
    phase: "lld",
    phaseLabel: "Phase 2 · Machine Coding",
    title: "Thread-Safe Package Locker Allocator (Python)",
    estimatedMinutes: 30,
    objective: "Practice size-bucketed O(1) allocation (`S -> M -> L`) and concurrent locking.",
    dailyTask: "Extend `LockerBank` mentally to expire unclaimed parcels after 72 hours.",
    targetHref: "/system-design/lld?module=locker-allocator",
    resource: {
      label: "Awesome LLD Repository",
      url: "https://github.com/ashishps1/awesome-low-level-design",
      kind: "Guide"
    },
    tutorPrompt: "Give me a 15-minute Python machine-coding prompt for a Locker or Parking Lot Allocator."
  },
  {
    day: 13,
    week: 2,
    phase: "hld",
    phaseLabel: "Phase 2 · Scaling Blocks",
    title: "Vertical vs. Horizontal Scaling & L4/L7 Load Balancers",
    estimatedMinutes: 25,
    objective: "Externalize session state and route requests cleanly using Least Connections & health checks.",
    dailyTask: "Trace `LeastConnectionsBalancer.pick_node` in Python and note L4 vs L7 routing differences.",
    targetHref: "/system-design/hld?study=scaling-load-balancing",
    resource: {
      label: "NGINX: Load Balancing Techniques",
      url: "https://www.nginx.com/blog/choosing-nginx-plus-load-balancing-techniques/",
      kind: "Blog"
    },
    tutorPrompt: "Compare L4 vs L7 load balancers simply and ask why stateful sessions break horizontal scaling."
  },
  {
    day: 14,
    week: 2,
    phase: "hld",
    phaseLabel: "Phase 2 · Scaling Blocks",
    title: "Caching Strategies (Aside, Write-Through/Back), CDNs & Stampedes",
    estimatedMinutes: 25,
    objective: "Prevent viral expiration thundering herds with `SingleflightLoader` and jittered TTLs.",
    dailyTask: "Compare Write-Through vs Write-Back durability and trace Python `asyncio.Future` coalescing.",
    targetHref: "/system-design/hld?study=caching-cdns-stampede",
    resource: {
      label: "AWS Caching Best Practices",
      url: "https://aws.amazon.com/caching/best-practices/",
      kind: "Guide"
    },
    tutorPrompt: "Quiz me on Cache-Aside vs Write-Through vs Write-Back and how Singleflight fixes cache stampedes."
  },

  // Week 3 (Phase 2 Cont. + Phase 3 Distributed Reliability)
  {
    day: 15,
    week: 3,
    phase: "hld",
    phaseLabel: "Phase 2 · Data Scaling",
    title: "SQL vs. NoSQL, Sharding & Consistent Hashing (Python)",
    estimatedMinutes: 30,
    objective: "Pick the right DB family (KV, Document, Wide-Column, Graph) and shard evenly with vnodes.",
    dailyTask: "Trace `ConsistentHashRing.get_node` using Python `bisect_left`.",
    targetHref: "/system-design/hld?study=data-scaling-sharding",
    resource: {
      label: "ByteByteGo: Consistent Hashing",
      url: "https://bytebytego.com/courses/system-design-interview/design-consistent-hashing",
      kind: "Guide"
    },
    tutorPrompt: "Quiz me with 3 apps and ask which SQL/NoSQL family + shard key fits best."
  },
  {
    day: 16,
    week: 3,
    phase: "hld",
    phaseLabel: "Phase 2 · Async & Protection",
    title: "Message Queues, Backpressure, DLQs & Token Bucket Limiter",
    estimatedMinutes: 30,
    objective: "Buffer spikes with queues/DLQs (`run_with_dlq`) and guard endpoints with `TokenBucket`.",
    dailyTask: "Compare Token Bucket vs Leaky Bucket and review poison-message DLQ handling.",
    targetHref: "/system-design/hld?study=rate-limiting-gateways",
    resource: {
      label: "Redis Glossary: Rate Limiting",
      url: "https://redis.io/glossary/rate-limiting/",
      kind: "Docs"
    },
    tutorPrompt: "Ask me when Kafka beats SQS, why DLQs matter, and how Token Bucket handles traffic bursts."
  },
  {
    day: 17,
    week: 3,
    phase: "hld",
    phaseLabel: "Phase 3 · Distributed Theory",
    title: "CAP, PACELC & Strong vs. Eventual Consistency",
    estimatedMinutes: 25,
    objective: "Navigate CP vs AP trade-offs and quorum overlap math (`W + R > N`).",
    dailyTask: "Plug `N=3, W=1, R=2` vs `N=3, W=2, R=2` into `is_strongly_consistent`.",
    targetHref: "/system-design/hld?study=cap-pacelc-consistency",
    resource: {
      label: "Kleppmann: CAP & Consistency Nuances",
      url: "https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html",
      kind: "Blog"
    },
    tutorPrompt: "Explain CAP vs PACELC simply and ask me a read-your-own-writes consistency scenario."
  },
  {
    day: 18,
    week: 3,
    phase: "hld",
    phaseLabel: "Phase 3 · Coordination",
    title: "Raft Leader Election, Fencing Tokens & Snowflake IDs (Python)",
    estimatedMinutes: 30,
    objective: "Understand quorum leader election, safe distributed locks, and 64-bit time-sortable IDs.",
    dailyTask: "Trace the 41-bit timestamp + 10-bit worker + 12-bit sequence bit-shifts in `SnowflakeGenerator`.",
    targetHref: "/system-design/hld?study=consensus-locks-snowflake",
    resource: {
      label: "Interactive Raft Visual Guide",
      url: "https://thesecretlivesofdata.com/raft/",
      kind: "Guide"
    },
    tutorPrompt: "Quiz me on why distributed locks need fencing tokens and how Snowflake IDs avoid DB bottlenecks."
  },
  {
    day: 19,
    week: 3,
    phase: "hld",
    phaseLabel: "Phase 3 · Fault Tolerance",
    title: "Circuit Breakers, Bulkheads & Graceful Degradation (Python)",
    estimatedMinutes: 25,
    objective: "Isolate failing upstreams before cascading outages freeze all worker threads.",
    dailyTask: "Trace `CircuitBreaker.call` transitions: CLOSED -> OPEN fast fallback -> HALF-OPEN.",
    targetHref: "/system-design/hld?study=fault-tolerance-resilience",
    resource: {
      label: "Martin Fowler: Circuit Breaker",
      url: "https://martinfowler.com/bliki/CircuitBreaker.html",
      kind: "Blog"
    },
    tutorPrompt: "Test me on Circuit Breakers vs Bulkheads during a slow downstream recommendations outage."
  },
  {
    day: 20,
    week: 3,
    phase: "hld",
    phaseLabel: "Phase 3 · Data Integrity & Observability",
    title: "2PC vs. Saga, Transactional Outbox, CDC & Observability",
    estimatedMinutes: 30,
    objective: "Avoid distributed 2PC locks with Saga + Outbox/CDC and trace requests via Logs, Metrics & Traces.",
    dailyTask: "Review the Outbox SQL pattern and list all 3 pillars of Observability.",
    targetHref: "/system-design/hld?study=saga-outbox-cdc-multiregion",
    resource: {
      label: "Microservices.io: Saga Pattern",
      url: "https://microservices.io/patterns/data/saga.html",
      kind: "Guide"
    },
    tutorPrompt: "Compare Two-Phase Commit vs Saga for an order + flight booking flow, plus how Outbox + CDC fits."
  },

  // Week 4 (Phase 4: 5-Step Framework, Progressive Case Studies & TinyLink Capstone)
  {
    day: 21,
    week: 4,
    phase: "hld",
    phaseLabel: "Phase 4 · Framework (Beginner)",
    title: "Master the 5-Step Design Script (+ Pastebin)",
    estimatedMinutes: 25,
    objective: "Run any design cleanly: Clarify -> Estimate -> HLD -> Deep Dive -> Trade-offs.",
    dailyTask: "Write a 5-bullet outline for Pastebin keeping large text in S3 instead of Postgres rows.",
    targetHref: "/system-design/hld?study=five-step-design-framework",
    resource: {
      label: "Hello Interview: 5-Step Delivery Framework",
      url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery",
      kind: "Guide"
    },
    tutorPrompt: "Walk me through Pastebin using the 5-Step Framework and grade my requirements & estimation."
  },
  {
    day: 22,
    week: 4,
    phase: "hld",
    phaseLabel: "Phase 4 · Intermediate Cases",
    title: "Notification Service, Social News Feed & Polite Web Crawler",
    estimatedMinutes: 35,
    objective: "Practice priority queue isolation, hybrid celebrity fan-out, and Bloom-filter crawlers.",
    dailyTask: "Read `PoliteFrontier` in Python and contrast fan-out on write vs read.",
    targetHref: "/system-design/hld?study=case-web-crawler",
    resource: {
      label: "ByteByteGo: Notification System",
      url: "https://bytebytego.com/courses/system-design-interview/design-a-notification-system",
      kind: "Guide"
    },
    tutorPrompt: "Pick one of Notification System, News Feed, or Web Crawler and give me a quick 3-question drill."
  },
  {
    day: 23,
    week: 4,
    phase: "hld",
    phaseLabel: "Phase 4 · Advanced Cases I",
    title: "Real-Time Chat (WhatsApp) & Adaptive Video Streaming (YouTube)",
    estimatedMinutes: 35,
    objective: "Scale stateful WebSocket gateways + Pub/Sub and chunked HLS bitrate streaming via CDNs.",
    dailyTask: "Trace `choose_hls_rendition` in Python and explain why video streams serve >95% from CDNs.",
    targetHref: "/system-design/hld?study=case-video-streaming",
    resource: {
      label: "Discord: Trillions of Messages",
      url: "https://discord.com/blog/how-discord-stores-trillions-of-messages",
      kind: "Blog"
    },
    tutorPrompt: "Quiz me on Chat message ordering with Snowflake IDs and YouTube chunked HLS transcoding."
  },
  {
    day: 24,
    week: 4,
    phase: "hld",
    phaseLabel: "Phase 4 · Advanced Cases II",
    title: "Ride-Sharing Dispatch (Uber H3) & DynamoDB Quorums",
    estimatedMinutes: 35,
    objective: "Index moving GPS points in memory grids (`SpatialDriverIndex`) and tune `N/R/W` quorums.",
    dailyTask: "Trace `quorum_read` and `nearby_drivers` checking the 3×3 spatial grid.",
    targetHref: "/system-design/hld?study=case-ride-dispatch",
    resource: {
      label: "Uber Engineering: H3 Spatial Index",
      url: "https://www.uber.com/blog/h3/",
      kind: "Blog"
    },
    tutorPrompt: "Mock interview me briefly on either Uber driver spatial indexing or DynamoDB quorums."
  },

  // Days 25-30: TinyLink + Click Telemetry Capstone (Python + SQL)
  {
    day: 25,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Milestone 1",
    title: "TinyLink Step 1: HTTP 302 Semantics & SSRF Validation (Python)",
    estimatedMinutes: 25,
    objective: "Pick `302` vs `301` redirect codes for analytics accuracy and validate untrusted URLs.",
    dailyTask: "Review `sanitize_target_url` and block private/metadata IP hosts.",
    targetHref: "/system-design/capstone?milestone=m1-networking-contract",
    resource: {
      label: "MDN: HTTP Redirections (301 vs 302)",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Redirections",
      kind: "Docs"
    },
    tutorPrompt: "Review Milestone 1 of my TinyLink Capstone: why 302 over 301 and how to block SSRF?"
  },
  {
    day: 26,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Milestone 2",
    title: "TinyLink Step 2: Postgres B+ Tree & Partitioned Click Schema",
    estimatedMinutes: 30,
    objective: "Model `short_links` OLTP lookups separately from monthly range-partitioned `click_events`.",
    dailyTask: "Verify why dropping old click partitions beats giant `DELETE` statements.",
    targetHref: "/system-design/capstone?milestone=m2-dbms-schema",
    resource: {
      label: "PostgreSQL Docs: Table Partitioning",
      url: "https://www.postgresql.org/docs/current/ddl-partitioning.html",
      kind: "Docs"
    },
    tutorPrompt: "Quiz me on TinyLink's Postgres B+ Tree indexes and monthly partition design."
  },
  {
    day: 27,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Milestone 3",
    title: "TinyLink Step 3: Base62 Encoder & Python LLD Service",
    estimatedMinutes: 30,
    objective: "Implement collision-free `encode_base62` + `LinkService` using `Protocol` injection.",
    dailyTask: "Trace `divmod(num, 62)` and calculate total capacity at 7 characters (`62^7`).",
    targetHref: "/system-design/capstone?milestone=m3-lld-core",
    resource: {
      label: "System Design Primer: URL Shortener",
      url: "https://github.com/donnemartin/system-design-primer#design-pastebin",
      kind: "Guide"
    },
    tutorPrompt: "Compare Base62 over distributed range IDs vs URL hashing for generating TinyLink short slugs."
  },
  {
    day: 28,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Milestone 4",
    title: "TinyLink Step 4: Redis Cache-Aside, Jitter & Penetration Guard",
    estimatedMinutes: 30,
    objective: "Serve 3,500 peak QPS reads in < 2 ms while shielding Postgres from 404 floods.",
    dailyTask: "Trace `resolve_redirect` for a hit, a DB fallback, and a `__NOT_FOUND__` tombstone.",
    targetHref: "/system-design/capstone?milestone=m4-redis-cache",
    resource: {
      label: "Redis Docs: Caching Strategies",
      url: "https://redis.io/docs/latest/develop/use-cases/caching/",
      kind: "Docs"
    },
    tutorPrompt: "Explain how negative caching + jittered TTLs + Singleflight protect TinyLink's Postgres primary."
  },
  {
    day: 29,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Milestone 5A",
    title: "TinyLink Step 5A: Token Bucket Guards & Async Click Batcher",
    estimatedMinutes: 30,
    objective: "Keep redirects ultra-fast by rate-limiting writes and flushing clicks in batches of 500.",
    dailyTask: "Read `ClickTelemetryBatcher` and trace what happens during an analytics queue slowdown.",
    targetHref: "/system-design/capstone?milestone=m5-async-telemetry-slo",
    resource: {
      label: "PostgreSQL Docs: Bulk Data Loading",
      url: "https://www.postgresql.org/docs/current/populate.html",
      kind: "Docs"
    },
    tutorPrompt: "Compare in-memory click batching vs Kafka/SQS buffering for TinyLink analytics."
  },
  {
    day: 30,
    week: 4,
    phase: "capstone",
    phaseLabel: "Capstone · Final Mock Walkthrough",
    title: "TinyLink Step 5B (Finale): 10× Failure Drills & 45-Min Synthesis",
    estimatedMinutes: 35,
    objective: "Walk through every layer end-to-end—Networking, DBMS, Python LLD, HLD & SLOs.",
    dailyTask: "Run the Study Tutor final mock interview and explain every TinyLink trade-off aloud.",
    targetHref: "/system-design/capstone?milestone=m5-async-telemetry-slo",
    resource: {
      label: "Google SRE Book: Monitoring Distributed Systems",
      url: "https://sre.google/sre-book/monitoring-distributed-systems/",
      kind: "Book"
    },
    tutorPrompt:
      "Act as a senior interviewer for Day 30 finale: run a 5-question rapid-fire mock covering TinyLink's HTTP 302, Postgres partitioning, Python Base62 LLD, Redis Singleflight, and async telemetry!"
  }
];
