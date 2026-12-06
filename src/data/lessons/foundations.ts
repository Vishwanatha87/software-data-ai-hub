import type { LessonContent } from "@/types/learning";

export const FOUNDATIONS_LESSONS: Record<string, LessonContent> = {
  "programming-fundamentals": {
    id: "programming-fundamentals",
    overview:
      "Programming fundamentals cover how software represents state (variables and data types), controls execution (conditionals and loops), isolates behavior (pure vs stateful functions), and handles failure explicitly.",
    whyItMatters:
      "Distributed bugs and AI pipeline failures frequently trace back to basics: implicit mutable state, swallowed exceptions, or unclear function boundaries.",
    realWorldAnalogy:
      "A kitchen recipe with typed ingredients (inputs), clear prep steps (pure functions), error checks ('if oven fails, alert chef'), and plated output.",
    diagrams: [
      {
        id: "diag-prog-flow",
        kind: "mermaid",
        title: "Deterministic Function Boundary & Error Handling",
        caption: "Validate untrusted inputs at the boundary before mutating downstream state.",
        code: `flowchart LR
  Input["Raw Input"] --> Validate{"Schema Valid?"}
  Validate -- "No" --> Err["Return Typed Error"]
  Validate -- "Yes" --> Transform["Pure Transformation"]
  Transform --> Persist["Persist State / Side Effect"]
  Persist --> Output["Structured Result"]`,
        fallbackSteps: [
          { label: "Raw Input", detail: "Untrusted caller arguments enter the function." },
          { label: "Validation Gate", detail: "Reject invalid types/ranges early (guard clauses)." },
          { label: "Pure Logic", detail: "Compute result deterministically without side effects." },
          { label: "Side Effect & Output", detail: "Commit changes safely and return typed result." }
        ]
      }
    ],
    internalWorking: [
      "Expressions evaluate values; statements control execution flow.",
      "Prefer early returns (guard clauses) over deeply nested if/else pyramids.",
      "Separate pure business logic (easy to unit test) from I/O side effects (DB writes, HTTP calls).",
      "Fail loudly with explicit typed errors instead of returning silent null or empty strings."
    ],
    codeExamples: [
      {
        title: "Guard clauses and explicit error boundary (Python)",
        language: "python",
        code: `from dataclasses import dataclass

@dataclass(frozen=True)
class DiscountResult:
    final_cents: int
    applied_pct: int

def apply_discount(subtotal_cents: int, pct: int) -> DiscountResult:
    if subtotal_cents < 0:
        raise ValueError("subtotal_cents cannot be negative")
    if not (0 <= pct <= 90):
        raise ValueError("discount pct must be between 0 and 90")

    savings = (subtotal_cents * pct) // 100
    return DiscountResult(final_cents=subtotal_cents - savings, applied_pct=pct)`
      }
    ],
    practicalExample: {
      scenario: "Billing calculation service calculating integer cents instead of binary floating-point.",
      metricsOrNumbers: "Avoids classic 0.1 + 0.2 = 0.30000000000000004 rounding drift.",
      walkthrough: [
        "Store currency in integer minor units (cents) rather than float.",
        "Validate negative amounts and out-of-range discounts upfront.",
        "Return an immutable result object so callers cannot accidentally mutate shared state."
      ]
    },
    commonMistakes: [
      "Mutating caller-owned lists or dictionaries in place without documenting it.",
      "Using bare `except Exception: pass` which hides real bugs in production.",
      "Mixing HTTP/database I/O directly inside calculation functions, making unit tests slow."
    ],
    interviewQuestions: [
      {
        question: "Why should you separate pure functions from side effects?",
        difficulty: "Foundational",
        answer:
          "Pure functions depend only on their arguments and produce no side effects, making them deterministic, trivial to unit test without mocks, and safe to parallelize or retry."
      }
    ],
    quiz: [
      {
        id: "q-prog-1",
        question: "Why are early-return guard clauses preferred over deep nested if-blocks?",
        options: [
          "They make the compiler skip type checking",
          "They handle invalid cases upfront and keep the happy path shallow and readable",
          "They eliminate the need for unit tests"
        ],
        correctIndex: 1,
        explanation:
          "Guard clauses reject invalid preconditions immediately, reducing cognitive load and nesting depth."
      },
      {
        id: "q-prog-2",
        question: "What is the safest data representation for monetary totals in code?",
        options: [
          "32-bit floating point",
          "Integer minor units (e.g., cents) or fixed-precision Decimal",
          "Formatted currency strings"
        ],
        correctIndex: 1,
        explanation:
          "Binary floats cannot represent base-10 decimals like 0.10 exactly; integer cents or Decimal prevent rounding drift."
      }
    ],
    resources: [
      { label: "Python Official Tutorial", url: "https://docs.python.org/3/tutorial/", kind: "Docs" },
      { label: "MDN JavaScript Guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide", kind: "Docs" }
    ],
    tutorPrompt: "Give me 3 small exercises to practice guard clauses and pure functions in Python."
  },

  "python-fundamentals": {
    id: "python-fundamentals",
    overview:
      "Modern engineering Python goes far beyond scripts: it uses type hints, dataclasses/Pydantic models, context managers, virtual environments, and asyncio for concurrent I/O.",
    whyItMatters:
      "Almost every AI SDK, RAG ingestion script, data pipeline, and System Design LLD module in CDA Hub is written in typed Python 3.",
    realWorldAnalogy:
      "Think of type hints + dataclasses as blueprints on top of Python's flexible workshop—you keep fast iteration while catching mismatched parts before runtime.",
    diagrams: [
      {
        id: "diag-python-async",
        kind: "mermaid",
        title: "Sync Blocking vs. Asyncio Concurrent I/O",
        caption: "Asyncio overlaps network wait times (e.g., 3 concurrent LLM/API calls) on a single thread.",
        code: `sequenceDiagram
  participant Loop as asyncio Event Loop
  participant A as LLM Call A
  participant B as Vector DB Query
  Loop->>A: await generate() (non-blocking)
  Loop->>B: await search() (concurrently)
  B-->>Loop: top-5 chunks (25ms)
  A-->>Loop: completion ready (420ms)`,
        fallbackSteps: [
          { label: "Start Coroutine A", detail: "Event loop sends LLM HTTP request and suspends A while waiting." },
          { label: "Overlap Coroutine B", detail: "Loop immediately dispatches Vector DB search without waiting for A." },
          { label: "Resume on I/O Ready", detail: "OS epoll/kqueue notifies loop as each socket responds." }
        ]
      }
    ],
    internalWorking: [
      "Type annotations (`str`, `list[int]`, `Protocol`) document contracts and allow static checks via mypy/pyright.",
      "`@dataclass(slots=True, frozen=True)` reduces per-object memory and prevents accidental mutation.",
      "Context managers (`with` / `async with`) guarantee file handles, locks, and DB connections close even when exceptions occur.",
      "`asyncio.gather()` multiplexes thousands of I/O-bound HTTP/DB waits concurrently, whereas CPU-bound work needs multiprocessing or C extensions."
    ],
    codeExamples: [
      {
        title: "Typed async fan-out with context manager & dataclass",
        language: "python",
        code: `import asyncio
from dataclasses import dataclass

@dataclass(frozen=True, slots=True)
class FetchResult:
    source: str
    latency_ms: int

async def fetch_source(name: str, delay_s: float) -> FetchResult:
    await asyncio.sleep(delay_s)  # Simulates non-blocking network I/O
    return FetchResult(source=name, latency_ms=int(delay_s * 1000))

async def gather_context() -> list[FetchResult]:
    # Total wall time ~max(0.12, 0.08) = 120ms instead of 200ms sequential
    return list(await asyncio.gather(
        fetch_source("vector_db", 0.08),
        fetch_source("user_profile_api", 0.12),
    ))`
      }
    ],
    practicalExample: {
      scenario: "An AI orchestrator fetches user permissions, Redis cache, and pgvector chunks concurrently before calling the LLM.",
      metricsOrNumbers: "Running 3 sequential 80ms calls = 240ms; `asyncio.gather` cuts pre-LLM retrieval to ~85ms.",
      walkthrough: [
        "Define typed dataclasses for each subsystem response.",
        "Use `async with` for pooled HTTP/DB clients.",
        "Apply `asyncio.timeout()` so one slow dependency never hangs the request."
      ]
    },
    comparisons: {
      title: "Python Concurrency Primitives",
      columns: ["asyncio", "threading", "multiprocessing"],
      rows: [
        { dimension: "Best For", values: ["High-concurrency network/DB/LLM I/O", "Legacy blocking I/O libraries", "CPU-heavy math/parsing"] },
        { dimension: "GIL Impact", values: ["Single-threaded cooperative", "Shares 1 CPU core due to GIL", "Bypasses GIL with OS processes"] },
        { dimension: "Memory Overhead", values: ["Very low (~KB per coroutine)", "Medium (~MB per thread stack)", "High (separate Python interpreter per worker)"] }
      ]
    },
    commonMistakes: [
      "Using mutable default arguments like `def add(item, items=[])`—always use `items: list | None = None` or `field(default_factory=list)`.",
      "Calling blocking `requests.get()` or `time.sleep()` inside an `async def` function, freezing the entire event loop.",
      "Installing packages globally instead of isolating projects with `venv` / `uv`."
    ],
    interviewQuestions: [
      {
        question: "Why does calling blocking `requests.get()` inside a FastAPI `async def` route hurt throughput?",
        difficulty: "Mid-Level",
        answer:
          "FastAPI runs `async def` endpoints on the main asyncio event loop thread. A synchronous blocking call stalls the entire loop so no other concurrent requests can progress until it finishes."
      }
    ],
    quiz: [
      {
        id: "q-py-1",
        question: "What happens when you define `def append_tag(tag: str, tags: list[str] = []):` in Python?",
        options: [
          "A fresh list is created on every function call",
          "All calls share the same single default list instance across invocations",
          "Python raises a SyntaxError"
        ],
        correctIndex: 1,
        explanation:
          "Default argument expressions are evaluated once at function definition time, so mutable defaults leak state across calls."
      },
      {
        id: "q-py-2",
        question: "Which Python concurrency model best scales 500 simultaneous LLM HTTP requests?",
        options: ["multiprocessing", "asyncio with async HTTP client", "Single-threaded synchronous loop"],
        correctIndex: 1,
        explanation:
          "LLM API calls are I/O-bound (waiting on network sockets), making asyncio lightweight and ideal for overlapping waits."
      }
    ],
    resources: [
      { label: "Python Typing & Protocols Docs", url: "https://docs.python.org/3/library/typing.html", kind: "Docs" },
      { label: "Python asyncio Documentation", url: "https://docs.python.org/3/library/asyncio.html", kind: "Docs" }
    ],
    tutorPrompt: "Quiz me on Python dataclasses, mutable defaults, and when to use asyncio vs multiprocessing."
  },

  "javascript-typescript-fundamentals": {
    id: "javascript-typescript-fundamentals",
    overview:
      "JavaScript powers browser UIs and Node/Edge runtimes using a single-threaded event loop, while TypeScript adds compile-time structural types and discriminated unions to prevent runtime crashes.",
    whyItMatters:
      "Modern full-stack platforms (including CDA Hub on Next.js + React) rely on TypeScript for type-safe API payloads, streaming UI state, and MCP tool schemas.",
    realWorldAnalogy:
      "JavaScript's event loop is like a single fast barista taking orders and handing off espresso brewing (Web APIs/I/O) so the counter never blocks; TypeScript is the order ticket validator catching typos before drinks are made.",
    diagrams: [
      {
        id: "diag-js-eventloop",
        kind: "mermaid",
        title: "JavaScript Event Loop: Call Stack, Microtasks & Macrotasks",
        caption: "Promise callbacks (microtasks) always drain completely before the next timer/I/O macrotask runs.",
        code: `flowchart LR
  Stack["Call Stack"] -->|Empty| Micro["Microtask Queue (Promises)"]
  Micro -->|Drained| Macro["Macrotask Queue (setTimeout, I/O)"]
  Macro --> Stack`,
        fallbackSteps: [
          { label: "Call Stack", detail: "Executes synchronous JS frames until empty." },
          { label: "Microtask Queue", detail: "Resolved Promise `.then`/await continuations drain next." },
          { label: "Macrotask Queue", detail: "Timers and network callbacks execute one per tick." }
        ]
      }
    ],
    internalWorking: [
      "TypeScript types are erased at compile time—they do not validate untrusted network JSON at runtime (pair with Zod or manual checks).",
      "Discriminated unions (`{ status: 'ok'; data: T } | { status: 'error'; message: string }`) make invalid states unrepresentable.",
      "Always `await` or handle Promise rejections; unhandled async rejections crash workers or silently stall UI loading spinners."
    ],
    codeExamples: [
      {
        title: "Discriminated union + exhaustive switch in TypeScript",
        language: "typescript",
        code: `type StreamEvent =
  | { type: "delta"; text: string }
  | { type: "error"; message: string }
  | { type: "done" };

function handleEvent(ev: StreamEvent): string {
  switch (ev.type) {
    case "delta":
      return ev.text;
    case "error":
      throw new Error(ev.message);
    case "done":
      return "";
  }
}`
      }
    ],
    practicalExample: {
      scenario: "Parsing an NDJSON LLM response stream cleanly in a Next.js client provider.",
      walkthrough: [
        "Define a discriminated union for `meta | delta | error | done` events.",
        "Buffer partial UTF-8 chunks across `reader.read()` frames before splitting on `\\n`.",
        "Always clear loading flags inside a `finally` block so UI never gets stuck spinning."
      ]
    },
    commonMistakes: [
      "Using `any` or blind `as MyType` casts on `await res.json()` payloads from external APIs.",
      "Running `for (const id of ids) { await fetch(...) }` sequentially instead of `Promise.all` when calls are independent.",
      "Mutating React state objects directly instead of returning new immutable references."
    ],
    interviewQuestions: [
      {
        question: "Why don't TypeScript interfaces protect you from malformed API responses at runtime?",
        difficulty: "Foundational",
        answer:
          "TypeScript types are stripped completely during compilation to JavaScript. Untrusted JSON from APIs or user input must still be validated at runtime with a schema library like Zod."
      }
    ],
    quiz: [
      {
        id: "q-ts-1",
        question: "Which queue runs first once the JavaScript call stack becomes empty?",
        options: [
          "setTimeout(..., 0) macrotasks",
          "Resolved Promise callbacks in the microtask queue",
          "requestAnimationFrame"
        ],
        correctIndex: 1,
        explanation:
          "The microtask queue (Promise reactions) is drained completely after each stack unwind before moving to the next macrotask."
      }
    ],
    resources: [
      { label: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html", kind: "Docs" }
    ],
    tutorPrompt: "Explain JavaScript microtasks vs macrotasks and give a TypeScript discriminated union example."
  },

  "object-oriented-programming": {
    id: "object-oriented-programming",
    overview:
      "Object-Oriented Programming organizes software around objects that bundle state with the behavior allowed to mutate it, emphasizing encapsulation, abstraction, polymorphism, and composition over deep inheritance.",
    whyItMatters:
      "OOP provides the vocabulary and structural boundaries required for SOLID design, design patterns, and maintainable Low-Level Design (LLD).",
    realWorldAnalogy:
      "A car exposes a clean interface (steering wheel, pedals) while encapsulating combustion/battery internals; swapping a gas engine for an electric motor works because the driver interface stays polymorphic.",
    diagrams: [
      {
        id: "diag-oop-comp",
        kind: "mermaid",
        title: "Composition Over Deep Inheritance",
        caption: "Compose interchangeable policies (Protocol/Interface) rather than building fragile multi-level subclasses.",
        code: `classDiagram
  class RateLimiter {
    -policy: LimitPolicy
    +allow(userId: str) bool
  }
  class LimitPolicy {
    <<interface>>
    +consume(key: str) bool
  }
  class TokenBucketPolicy
  class SlidingWindowPolicy
  RateLimiter *-- LimitPolicy
  LimitPolicy <|.. TokenBucketPolicy
  LimitPolicy <|.. SlidingWindowPolicy`,
        fallbackSteps: [
          { label: "LimitPolicy Interface", detail: "Defines stable `consume(key)` contract." },
          { label: "Concrete Policies", detail: "TokenBucket and SlidingWindow implement the interface independently." },
          { label: "RateLimiter Composition", detail: "Holds a LimitPolicy reference instead of inheriting from it." }
        ]
      }
    ],
    internalWorking: [
      "Encapsulation protects invariants—never let callers mutate internal balances or cache pointers directly.",
      "Polymorphism lets callers invoke `notifier.send(msg)` without caring whether the runtime object is Email, Slack, or PagerDuty.",
      "Prefer composition ('has-a') over inheritance ('is-a') because deep inheritance trees couple child classes tightly to parent internals."
    ],
    codeExamples: [
      {
        title: "Polymorphic Protocol + Composition in Python",
        language: "python",
        code: `from typing import Protocol

class StorageBackend(Protocol):
    def save(self, key: str, payload: bytes) -> None: ...

class DocumentService:
    def __init__(self, storage: StorageBackend) -> None:
        self._storage = storage  # Composition: depends on abstraction

    def upload(self, doc_id: str, data: bytes) -> None:
        if not data:
            raise ValueError("Empty document rejected")
        self._storage.save(f"docs/{doc_id}", data)`
      }
    ],
    practicalExample: {
      scenario: "Swapping local disk storage in unit tests for S3 in production without editing `DocumentService`.",
      walkthrough: [
        "Define `StorageBackend` as a lightweight `Protocol`.",
        "Inject `InMemoryStorage()` in tests and `S3Storage()` in production.",
        "Keep validation invariants inside `DocumentService.upload()`."
      ]
    },
    commonMistakes: [
      "Building 4-level inheritance hierarchies (`Animal -> Mammal -> Dog -> GuardDog`) that break when one feature changes.",
      "Creating anemic data bags where external functions reach in and mutate object fields everywhere."
    ],
    interviewQuestions: [
      {
        question: "When is composition strictly better than inheritance?",
        difficulty: "Foundational",
        answer:
          "Almost always when sharing capabilities across unrelated types or swapping behavior at runtime (e.g., retry policies, payment gateways, storage backends). Inheritance couples subclasses to parent implementation details."
      }
    ],
    quiz: [
      {
        id: "q-oop-1",
        question: "Which OOP mechanism lets `DocumentService` work with both `S3Storage` and `InMemoryStorage` without `if/else` branching?",
        options: ["Deep inheritance", "Polymorphism via shared interface/Protocol", "Global variables"],
        correctIndex: 1,
        explanation:
          "Polymorphism lets different classes fulfill the same interface contract interchangeably."
      }
    ],
    resources: [
      { label: "Refactoring.Guru: Composition vs Inheritance", url: "https://refactoring.guru/design-patterns", kind: "Guide" }
    ],
    tutorPrompt: "Show me how to refactor a 3-level Python inheritance hierarchy into clean composition."
  },

  "sql-fundamentals": {
    id: "sql-fundamentals",
    overview:
      "Structured Query Language (SQL) is the declarative language of relational databases: you describe *what* rows, joins, and aggregations you want, and the query planner decides *how* to fetch them.",
    whyItMatters:
      "Every backend, analytics warehouse, and pgvector RAG filter relies on accurate joins, aggregations, and understanding SQL execution order.",
    realWorldAnalogy:
      "Ordering at a restaurant by specifying the dish (declarative SQL) rather than telling the chef which pan to pick up first (imperative loops).",
    diagrams: [
      {
        id: "diag-sql-order",
        kind: "animated-flow",
        title: "Logical SQL Query Execution Order",
        caption: "SQL is written SELECT-first, but executed FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.",
        steps: [
          { id: "from", label: "1. FROM & JOIN", shortRole: "Gather & join tables", detail: "Identify base tables and match rows using JOIN ON predicates.", componentType: "database" },
          { id: "where", label: "2. WHERE", shortRole: "Filter raw rows", detail: "Discard non-matching rows early (indexes shine here!).", componentType: "gateway" },
          { id: "group", label: "3. GROUP BY & HAVING", shortRole: "Aggregate buckets", detail: "Group rows into summary buckets and filter aggregated metrics.", componentType: "service" },
          { id: "select", label: "4. SELECT", shortRole: "Project columns", detail: "Compute expressions, aliases, and window functions.", componentType: "ai" },
          { id: "limit", label: "5. ORDER BY & LIMIT", shortRole: "Sort & paginate", detail: "Sort final rows and slice the requested page.", componentType: "client" }
        ]
      }
    ],
    internalWorking: [
      "INNER JOIN returns matching rows in both tables; LEFT JOIN preserves all left rows even without a right match (crucial to watch for NULLs).",
      "WHERE filters individual rows *before* grouping; HAVING filters aggregated groups *after* GROUP BY.",
      "CTEs (`WITH ... AS`) make multi-step queries readable; window functions (`ROW_NUMBER() OVER (...)`) compute rankings without collapsing rows."
    ],
    codeExamples: [
      {
        title: "PostgreSQL CTE + Window Function for Latest Order per User",
        language: "sql",
        code: `WITH ranked_orders AS (
  SELECT
    user_id,
    id AS order_id,
    total_cents,
    created_at,
    ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY created_at DESC
    ) AS rn
  FROM orders
  WHERE status = 'paid'
)
SELECT user_id, order_id, total_cents, created_at
FROM ranked_orders
WHERE rn = 1;`
      }
    ],
    practicalExample: {
      scenario: "Finding each paying customer's most recent invoice without triggering N+1 API queries.",
      walkthrough: [
        "Filter `status = 'paid'` in WHERE so indexes prune unpaid carts early.",
        "Use `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC)`.",
        "Select `WHERE rn = 1` in the outer query."
      ]
    },
    commonMistakes: [
      "Writing `LEFT JOIN b ... WHERE b.status = 'active'`—filtering `b` in WHERE turns a LEFT JOIN into an INNER JOIN unless moved into the `ON` clause.",
      "Using `OFFSET 100000` for deep pagination instead of keyset/cursor pagination (`WHERE id > last_seen_id`).",
      "Running 1 query per list item inside a `for` loop (N+1 query bug)."
    ],
    interviewQuestions: [
      {
        question: "What is the difference between `WHERE` and `HAVING` in SQL?",
        difficulty: "Foundational",
        answer:
          "`WHERE` filters individual rows before aggregation and can use table indexes; `HAVING` filters grouped buckets after `GROUP BY`."
      }
    ],
    quiz: [
      {
        id: "q-sql-1",
        question: "Why can `WHERE b.active = true` break a `LEFT JOIN` on table `b`?",
        options: [
          "PostgreSQL forbids WHERE on joined tables",
          "Unmatched left rows have `b.active = NULL`, which fails `= true` and drops them like an INNER JOIN",
          "It sorts the table alphabetically"
        ],
        correctIndex: 1,
        explanation:
          "Put optional right-table predicates in the `LEFT JOIN ... ON` clause so unmatched left rows are preserved."
      }
    ],
    resources: [
      { label: "PostgreSQL Official Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html", kind: "Docs" },
      { label: "Select Star SQL Interactive Book", url: "https://selectstarsql.com/", kind: "Guide" }
    ],
    tutorPrompt: "Give me a SQL practice problem using LEFT JOIN and a window function."
  },

  "operating-systems-processes": {
    id: "operating-systems-processes",
    overview:
      "An Operating System schedules CPU cores across processes (isolated memory spaces) and threads (shared memory execution units), manages virtual memory, and multiplexes network/disk I/O via file descriptors.",
    whyItMatters:
      "Understanding processes, threads, context switches, and non-blocking I/O explains why Nginx/FastAPI/Node handle 10k connections and how Docker containers isolate apps.",
    realWorldAnalogy:
      "A process is an independent kitchen with its own locked pantry (virtual memory); threads are multiple chefs working inside the same kitchen sharing counters (requiring locks around shared bowls).",
    diagrams: [
      {
        id: "diag-os-proc-thread",
        kind: "mermaid",
        title: "Process Isolation vs. Shared-Memory Threads",
        caption: "Processes own separate virtual memory tables; threads share heap memory and open file descriptors.",
        code: `flowchart TB
  subgraph P1["Process A (Isolated Virtual Memory)"]
    Heap1["Shared Heap & File Descriptors"]
    T1["Thread 1 (Stack + Registers)"] --> Heap1
    T2["Thread 2 (Stack + Registers)"] --> Heap1
  end
  subgraph P2["Process B (Separate Memory Space)"]
    Heap2["Isolated Heap"]
    T3["Thread 1"] --> Heap2
  end`,
        fallbackSteps: [
          { label: "Process Isolation", detail: "Each process gets its own virtual address space; crashes don't corrupt sibling processes." },
          { label: "Thread Sharing", detail: "Threads inside one process share heap memory and sockets, making communication fast but requiring synchronization." }
        ]
      }
    ],
    internalWorking: [
      "Virtual memory maps each process's addresses to physical RAM pages via the OS page table and MMU.",
      "Context switching between processes flushes/switches memory mappings (more expensive); switching threads stays in the same address space.",
      "Every open file and TCP socket consumes a file descriptor (`ulimit -n`); leaking connections exhausts OS descriptors.",
      "Non-blocking I/O (`epoll` on Linux, `kqueue` on macOS) lets one thread monitor thousands of ready sockets simultaneously."
    ],
    practicalExample: {
      scenario: "Sizing Gunicorn/Uvicorn web workers on an 8-vCPU production container.",
      metricsOrNumbers: "CPU-bound workers ~ `vCPUs` (8); async I/O workers handle thousands of concurrent sockets per process.",
      walkthrough: [
        "Avoid spawning 200 OS threads/processes on 8 cores—context-switch overhead wastes CPU.",
        "Use async event-loop workers for network/LLM API proxying.",
        "Monitor RSS memory and open file descriptors so OOM killer doesn't terminate workers."
      ]
    },
    comparisons: {
      title: "Processes vs. Threads vs. Async Coroutines",
      columns: ["OS Process", "OS Thread", "Async Coroutine"],
      rows: [
        { dimension: "Memory Space", values: ["Isolated virtual memory", "Shared process heap", "Shared single-thread heap"] },
        { dimension: "Switch Cost", values: ["High (kernel + MMU)", "Medium (kernel scheduler)", "Very low (user-space await)"] },
        { dimension: "Failure Blast Radius", values: ["Crash isolated to process", "Segfault crashes entire process", "Uncaught error must be awaited/caught"] }
      ]
    },
    commonMistakes: [
      "Spawning unbounded OS threads per incoming HTTP request, causing memory exhaustion and thrashing.",
      "Forgetting locks/mutexes when two threads mutate shared in-memory caches."
    ],
    interviewQuestions: [
      {
        question: "What is the key memory difference between a process and a thread?",
        difficulty: "Foundational",
        answer:
          "Processes have isolated virtual address spaces managed by the OS, whereas threads within the same process share heap memory and file descriptors while keeping private stacks and CPU registers."
      }
    ],
    quiz: [
      {
        id: "q-os-1",
        question: "What kernel mechanism enables an event loop (Node.js / Python asyncio) to handle thousands of sockets on one thread?",
        options: ["Busy-waiting while(true) loops", "I/O multiplexing (epoll / kqueue)", "Creating 1 process per packet"],
        correctIndex: 1,
        explanation:
          "`epoll` (Linux) and `kqueue` (BSD/macOS) notify the process only when sockets become readable or writable."
      }
    ],
    resources: [
      { label: "OSTEP: Operating Systems Three Easy Pieces", url: "https://pages.cs.wisc.edu/~remzi/OSTEP/", kind: "Book" }
    ],
    tutorPrompt: "Explain epoll non-blocking I/O and why virtual memory isolates processes."
  },

  "computer-networking": {
    id: "computer-networking",
    overview:
      "Computer networking governs how bytes move reliably (or quickly) across machines via IP packets, DNS name resolution, TCP 3-way handshakes, UDP datagrams, and TLS encryption.",
    whyItMatters:
      "Every distributed system latency budget, load balancer health check, and API timeout depends on round-trip times (RTT) across TCP/TLS/HTTP.",
    realWorldAnalogy:
      "DNS is the phonebook lookup, IP is the street address, TCP is a certified courier that confirms every box arrived in order, and UDP is tossing postcards as fast as possible.",
    diagrams: [
      {
        id: "diag-net-tcp-tls",
        kind: "mermaid",
        title: "TCP 3-Way Handshake + TLS 1.3 Setup",
        caption: "Connection pooling and HTTP Keep-Alive amortize these round-trips across many requests.",
        code: `sequenceDiagram
  participant C as Client
  participant S as Server
  C->>S: SYN (seq=x)
  S-->>C: SYN-ACK (seq=y, ack=x+1)
  C->>S: ACK + TLS ClientHello
  S-->>C: TLS ServerHello + Cert + Finished
  C->>S: HTTP GET /api/data (encrypted)`,
        fallbackSteps: [
          { label: "TCP SYN / SYN-ACK / ACK", detail: "1 RTT to establish reliable sequenced byte stream." },
          { label: "TLS 1.3 Handshake", detail: "1 RTT (or 0-RTT resumed) to verify server certificate and derive session keys." },
          { label: "Encrypted HTTP", detail: "Application payload flows over the established tunnel." }
        ]
      }
    ],
    internalWorking: [
      "DNS translates hostnames (`cdahub.click`) to IP addresses through cached local/recursive/authoritative lookups.",
      "TCP guarantees ordered, lossless delivery with flow control and congestion control—at the cost of handshake RTT and head-of-line blocking.",
      "UDP skips connection state and retransmission, powering DNS queries, QUIC/HTTP3, and real-time voice/video calls."
    ],
    codeExamples: [
      {
        title: "Inspecting DNS, TCP & TLS latency stages (Python)",
        language: "python",
        code: `import socket, ssl, time

def probe_endpoint(host: str, port: int = 443) -> dict[str, float]:
    t0 = time.perf_counter()
    ip = socket.gethostbyname(host)
    dns_ms = (time.perf_counter() - t0) * 1000

    t1 = time.perf_counter()
    sock = socket.create_connection((ip, port), timeout=3.0)
    tcp_ms = (time.perf_counter() - t1) * 1000

    t2 = time.perf_counter()
    with ssl.create_default_context().wrap_socket(sock, server_hostname=host):
        tls_ms = (time.perf_counter() - t2) * 1000

    return {"dns_ms": round(dns_ms, 2), "tcp_ms": round(tcp_ms, 2), "tls_ms": round(tls_ms, 2)}`
      }
    ],
    practicalExample: {
      scenario: "Microservice A creates a fresh HTTPS connection per request to Microservice B across 50ms cross-region RTT.",
      metricsOrNumbers: "Without Keep-Alive pooling: 100ms+ wasted per request on TCP+TLS handshakes. With pooling: ~0ms setup.",
      walkthrough: [
        "Reuse persistent HTTP/2 or Keep-Alive connection pools.",
        "Terminate TLS at the edge load balancer or service mesh.",
        "Always configure connect + read timeouts so hung sockets don't exhaust worker threads."
      ]
    },
    comparisons: {
      title: "TCP vs. UDP",
      columns: ["TCP", "UDP"],
      rows: [
        { dimension: "Reliability", values: ["Guaranteed delivery, ordering & checksums", "Best-effort, packets may drop or reorder"] },
        { dimension: "Setup Overhead", values: ["3-way handshake (1 RTT)", "Connectionless (0 RTT)"] },
        { dimension: "Use Cases", values: ["HTTP/1.1, HTTP/2, Postgres, SSH", "DNS, WebRTC media, Gaming, QUIC (HTTP/3)"] }
      ]
    },
    commonMistakes: [
      "Opening new unpooled TCP/TLS connections inside tight loops.",
      "Setting zero timeout on network clients, allowing a stalled upstream to freeze workers indefinitely."
    ],
    interviewQuestions: [
      {
        question: "Why does HTTP/3 switch transport from TCP to QUIC (built on UDP)?",
        difficulty: "Mid-Level",
        answer:
          "TCP enforces strict byte-stream ordering so one lost packet stalls every multiplexed HTTP/2 stream (TCP head-of-line blocking). QUIC runs independent streams over UDP and combines transport + TLS 1.3 handshake into fewer RTTs."
      }
    ],
    quiz: [
      {
        id: "q-net-1",
        question: "Why is connection pooling critical for backend-to-database or microservice calls?",
        options: [
          "It bypasses DNS completely forever",
          "It avoids paying TCP 3-way + TLS handshake RTT on every query",
          "It converts TCP into UDP"
        ],
        correctIndex: 1,
        explanation:
          "Reusing warm sockets eliminates repeated handshake round-trips and reduces ephemeral port churn."
      }
    ],
    resources: [
      { label: "Cloudflare: What is DNS / TCP / TLS?", url: "https://www.cloudflare.com/learning/", kind: "Guide" }
    ],
    tutorPrompt: "Walk me through the difference between TCP head-of-line blocking and QUIC."
  }
};
