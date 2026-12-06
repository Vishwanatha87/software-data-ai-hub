import { CURRICULUM_NODE_MAP } from "@/data/curriculum";
import { COMPARISONS, GLOSSARY_TERMS, type GlossaryTerm } from "@/data/fieldGuide";
import {
  CAPSTONE_PROJECT,
  FUNDAMENTALS_TOPICS,
  HLD_MODULES,
  LLD_MODULES,
  type FundamentalTopic,
  type HldModule,
  type LldModule
} from "@/data/systemDesign";
import { CURATED_RESOURCES, TRACK_STARTER_TOPICS } from "@/data/tracks";
import type {
  ComponentCategory,
  DiagramSpec,
  LessonContent,
  QuizQuestion
} from "@/types/learning";

function inferCategory(nodeName: string): ComponentCategory {
  const lower = nodeName.toLowerCase();
  if (/(client|browser|user|mobile|driver|rider|sender)/.test(lower)) return "client";
  if (/(gateway|lb|balancer|proxy|cdn|edge|nginx|envoy|limiter|ingress)/.test(lower)) return "gateway";
  if (/(redis|cache|memcache)/.test(lower)) return "cache";
  if (/(postgres|mysql|sql|db|vector|pgvector|qdrant|shard|dynamo|storage|index)/.test(lower)) return "database";
  if (/(queue|kafka|dlq|broker|stream|bus|outbox|cdc)/.test(lower)) return "queue";
  if (/(llm|ai|model|embed|rerank|agent|mcp|rag)/.test(lower)) return "ai";
  if (/(s3|blob|bucket|parquet|file|object)/.test(lower)) return "storage";
  return "service";
}

function topologyToReactFlow(
  diagramId: string,
  title: string,
  topology: Array<{ node: string; role: string }>
): DiagramSpec {
  const nodes = topology.map((hop, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    return {
      id: `hop-${idx}`,
      label: hop.node,
      sublabel: `Step ${idx + 1}`,
      category: inferCategory(hop.node),
      x: 20 + col * 240,
      y: 25 + row * 145,
      responsibility: hop.role
    };
  });

  const edges = topology.slice(0, -1).map((_, idx) => ({
    id: `e-${idx}`,
    source: `hop-${idx}`,
    target: `hop-${idx + 1}`,
    animated: true
  }));

  return {
    id: diagramId,
    kind: "react-flow",
    title,
    caption: "Click any component node to inspect its role in the request flow.",
    nodes,
    edges
  };
}

function defaultQuizFor(lessonId: string, title: string, takeaway: string, mistake: string): QuizQuestion[] {
  return [
    {
      id: `q-${lessonId}-1`,
      question: `Which statement best reflects production best practice for ${title}?`,
      options: [
        mistake,
        takeaway,
        "Avoid instrumentation and handle edge cases manually in production logs."
      ],
      correctIndex: 1,
      explanation: takeaway
    }
  ];
}

function mapCodeLang(lang: string): "python" | "typescript" | "sql" | "json" | "bash" {
  if (lang === "python" || lang === "typescript" || lang === "sql" || lang === "json" || lang === "bash") {
    return lang;
  }
  return "python";
}

function adaptGlossaryTerm(
  lessonId: string,
  term: GlossaryTerm,
  extraDiagram?: DiagramSpec
): LessonContent {
  const nodeMeta = CURRICULUM_NODE_MAP[lessonId];
  const diagrams: DiagramSpec[] = extraDiagram
    ? [extraDiagram]
    : [
        {
          id: `diag-${lessonId}`,
          kind: "animated-flow",
          title: `${term.name} — Execution Flow`,
          caption: term.analogy,
          steps: term.howItWorks.map((step, idx) => ({
            id: `s-${idx}`,
            label: `Step ${idx + 1}`,
            shortRole: term.categoryLabel,
            detail: step,
            componentType: idx === term.howItWorks.length - 1 ? "ai" : "service"
          }))
        }
      ];

  const matchingComparison =
    term.id === "workflow-vs-agent"
      ? COMPARISONS.find((c) => c.id === "workflow-vs-agent")
      : term.id === "mcp"
        ? COMPARISONS.find((c) => c.id === "function-calling-vs-mcp")
        : term.id === "agentic-rag"
          ? COMPARISONS.find((c) => c.id === "naive-rag-vs-agentic-rag")
          : term.id === "fine-tuning"
            ? COMPARISONS.find((c) => c.id === "prompt-rag-finetune")
            : undefined;

  return {
    id: lessonId,
    overview: term.definition,
    whyItMatters: nodeMeta?.whyImportant ?? term.tldr,
    realWorldAnalogy: term.analogy,
    diagrams,
    internalWorking: term.howItWorks,
    codeExamples: [
      {
        title: term.codeTitle,
        language: mapCodeLang(term.codeLanguage),
        code: term.code
      }
    ],
    practicalExample: {
      scenario: term.realWorldExample,
      walkthrough: [
        `When to use: ${term.whenToUse}`,
        `When NOT to use: ${term.whenNotToUse}`
      ]
    },
    comparisons: matchingComparison
      ? {
          title: matchingComparison.title,
          columns: matchingComparison.columns,
          rows: matchingComparison.rows
        }
      : undefined,
    commonMistakes: term.commonMistakes,
    interviewQuestions: [
      {
        question: `When should you use ${term.name}, and when should you avoid it?`,
        difficulty: "Mid-Level",
        answer: `Use when: ${term.whenToUse} Avoid when: ${term.whenNotToUse}`
      }
    ],
    quiz: defaultQuizFor(lessonId, term.name, term.tldr, term.commonMistakes[0] ?? "Skip validation and guardrails."),
    resources: CURATED_RESOURCES.filter((r) => r.track === "ai").map((r) => ({
      label: r.title,
      url: r.url,
      kind: r.kind
    })),
    tutorPrompt: `Explain ${term.name} with a concrete production failure scenario and ask me 1 check question.`
  };
}

function adaptFundamentalTopic(lessonId: string, topic: FundamentalTopic): LessonContent {
  const nodeMeta = CURRICULUM_NODE_MAP[lessonId];
  return {
    id: lessonId,
    overview: topic.tldr,
    whyItMatters: nodeMeta?.whyImportant ?? topic.tldr,
    realWorldAnalogy: topic.analogy,
    diagrams: [
      {
        id: `diag-${lessonId}`,
        kind: "animated-flow",
        title: `${topic.title} — Step-by-Step Flow`,
        caption: topic.realNumbers,
        steps: topic.howItWorks.map((step, idx) => ({
          id: `f-${idx}`,
          label: `Stage ${idx + 1}`,
          shortRole: topic.groupLabel,
          detail: step,
          componentType: inferCategory(step)
        }))
      }
    ],
    internalWorking: topic.howItWorks,
    codeExamples: [
      {
        title: topic.codeTitle,
        language: mapCodeLang(topic.codeLanguage),
        code: topic.code
      }
    ],
    practicalExample: {
      scenario: `${topic.groupLabel}: Real production numbers & mechanics`,
      metricsOrNumbers: topic.realNumbers,
      walkthrough: topic.howItWorks
    },
    commonMistakes: topic.commonMistakes,
    interviewQuestions: [
      {
        question: `Walk through the internal mechanics and real-world numbers for ${topic.title}.`,
        difficulty: "Mid-Level",
        answer: `${topic.howItWorks.join(" ")} (${topic.realNumbers})`
      }
    ],
    quiz: defaultQuizFor(lessonId, topic.title, topic.tldr, topic.commonMistakes[0] ?? "Ignore protocol and index limits."),
    resources: topic.resources.map((r) => ({
      label: r.label,
      url: r.url,
      kind: r.kind
    })),
    tutorPrompt: `Walk me through ${topic.title} and quiz me on its edge cases.`
  };
}

function adaptLldModule(lessonId: string, mod: LldModule): LessonContent {
  const nodeMeta = CURRICULUM_NODE_MAP[lessonId];
  const classLines = mod.keyClasses.map(
    (cls) => `  class ${cls.name.replace(/[^A-Za-z0-9_]/g, "_")} {\n    <<${cls.responsibility.slice(0, 42)}>>\n  }`
  );

  return {
    id: lessonId,
    overview: mod.problemStatement,
    whyItMatters: nodeMeta?.whyImportant ?? mod.problemStatement,
    realWorldAnalogy: `${mod.categoryLabel}: separate volatile business policies from stable orchestration interfaces.`,
    diagrams: [
      {
        id: `diag-${lessonId}`,
        kind: "mermaid",
        title: `${mod.title} — Component & Class Structure`,
        code: `classDiagram\n${classLines.join("\n")}`,
        fallbackSteps: mod.keyClasses.map((c) => ({ label: c.name, detail: c.responsibility }))
      }
    ],
    internalWorking: mod.designInsights,
    architecture: {
      summary: "Core classes and interface responsibilities:",
      components: mod.keyClasses
    },
    codeExamples: [
      {
        title: mod.codeTitle,
        language: mapCodeLang(mod.codeLanguage),
        code: mod.code
      }
    ],
    practicalExample: {
      scenario: mod.problemStatement,
      walkthrough: mod.concurrencyAndEdgeCases
    },
    commonMistakes: mod.concurrencyAndEdgeCases,
    interviewQuestions: [
      {
        question: `How do you keep ${mod.title} thread-safe and extensible for new requirements?`,
        difficulty: "Mid-Level",
        answer: `${mod.designInsights[0] ?? ""} Concurrency guard: ${mod.concurrencyAndEdgeCases[0] ?? ""}`
      }
    ],
    quiz: defaultQuizFor(
      lessonId,
      mod.title,
      mod.designInsights[0] ?? mod.problemStatement,
      "Hardcode all variants inside one monolithic if/elif function without locks."
    ),
    resources: mod.resources.map((r) => ({ label: r.label, url: r.url, kind: r.kind })),
    tutorPrompt: `Give me a follow-up requirement to extend ${mod.title} in Python.`
  };
}

function adaptHldModule(lessonId: string, mod: HldModule): LessonContent {
  const nodeMeta = CURRICULUM_NODE_MAP[lessonId];
  return {
    id: lessonId,
    overview: mod.summary,
    whyItMatters: nodeMeta?.whyImportant ?? mod.summary,
    realWorldAnalogy: mod.analogy,
    diagrams: [topologyToReactFlow(`diag-${lessonId}`, `${mod.title} — Interactive Topology`, mod.topology)],
    internalWorking: mod.topology.map((t) => `${t.node}: ${t.role}`),
    architecture: {
      summary: mod.summary,
      components: mod.topology.map((t) => ({ name: t.node, responsibility: t.role }))
    },
    codeExamples: [
      {
        title: mod.codeTitle,
        language: mapCodeLang(mod.codeLanguage),
        code: mod.code
      }
    ],
    practicalExample: {
      scenario: `Capacity & SLA targets for ${mod.title}`,
      metricsOrNumbers: mod.capacityMath.map((m) => `${m.label}: ${m.value}`).join(" · "),
      walkthrough: mod.breaksAt10x.map((b) => `10x Bottleneck: ${b.bottleneck} → Fix: ${b.fix}`)
    },
    commonMistakes: mod.breaksAt10x.map((b) => `${b.bottleneck} (Fix: ${b.fix})`),
    interviewQuestions: mod.breaksAt10x.map((b) => ({
      question: `How do you mitigate: ${b.bottleneck}?`,
      difficulty: mod.level === "Advanced" ? "Senior" : "Mid-Level",
      answer: b.fix
    })),
    quiz: defaultQuizFor(
      lessonId,
      mod.title,
      mod.breaksAt10x[0]?.fix ?? mod.summary,
      mod.breaksAt10x[0]?.bottleneck ?? "Run everything on a single uncached node."
    ),
    resources: mod.resources.map((r) => ({ label: r.label, url: r.url, kind: r.kind })),
    tutorPrompt: `Stress-test ${mod.title} at 10x traffic and quiz me on the primary bottleneck.`
  };
}

export function buildLegacyAdaptedLessons(): Record<string, LessonContent> {
  const out: Record<string, LessonContent> = {};

  const fundById = Object.fromEntries(FUNDAMENTALS_TOPICS.map((t) => [t.id, t]));
  const lldById = Object.fromEntries(LLD_MODULES.map((m) => [m.id, m]));
  const hldById = Object.fromEntries(HLD_MODULES.map((m) => [m.id, m]));
  const termById = Object.fromEntries(GLOSSARY_TERMS.map((t) => [t.id, t]));

  // Core Engineering bridges
  if (fundById["rest-graphql-grpc"]) {
    out["api-development"] = adaptFundamentalTopic("api-development", fundById["rest-graphql-grpc"]);
  }
  if (fundById["auth-oauth-jwt"]) {
    out["auth-oauth-jwt"] = adaptFundamentalTopic("auth-oauth-jwt", fundById["auth-oauth-jwt"]);
  }

  out["backend-architecture"] = {
    id: "backend-architecture",
    overview:
      "Production backend architecture separates HTTP boundary validation, idempotent business controllers, durable relational transactions, async background queues, and OpenTelemetry observability.",
    whyItMatters:
      "Clean layering keeps synchronous API latencies under 300ms while preventing duplicate payments or unlogged production errors.",
    realWorldAnalogy:
      "A restaurant front-of-house (API validation & auth) handing validated tickets to kitchen stations (services & workers) with a flight recorder logging every order.",
    diagrams: [
      {
        id: "diag-backend-arch",
        kind: "mermaid",
        title: "Layered Backend Service Request Lifecycle",
        code: `flowchart LR
  Req["Client HTTPS"] --> Auth["Auth & Zod/Pydantic Validation"]
  Auth --> Ctrl["Service Logic + Idempotency Key"]
  Ctrl --> DB["PostgreSQL Transaction"]
  Ctrl --> Queue["Async Queue (Slow Jobs)"]
  Ctrl --> OTel["Structured Logs & Traces"]`,
        fallbackSteps: TRACK_STARTER_TOPICS.backend.map((t) => ({ label: t.title, detail: t.summary }))
      }
    ],
    internalWorking: TRACK_STARTER_TOPICS.backend.map((t) => `${t.title}: ${t.summary}`),
    practicalExample: {
      scenario: "Order payment endpoint surviving mobile client network retries.",
      walkthrough: TRACK_STARTER_TOPICS.backend.flatMap((t) => t.keyTakeaways)
    },
    commonMistakes: [
      "Trusting client-supplied user IDs or prices instead of deriving identity from verified auth sessions.",
      "Running slow emails, webhooks, or LLM jobs synchronously inside HTTP request handlers."
    ],
    quiz: defaultQuizFor(
      "backend-architecture",
      "Backend Architecture",
      "Validate payloads at the boundary, enforce idempotency keys, and offload slow work to queues.",
      "Trust client JSON roles and run batch PDF/LLM jobs synchronously on the HTTP thread."
    ),
    resources: CURATED_RESOURCES.filter((r) => r.track === "backend").map((r) => ({
      label: r.title,
      url: r.url,
      kind: r.kind
    })),
    tutorPrompt: "Explain idempotency keys and connection pooling in backend services."
  };

  out["frontend-architecture"] = {
    id: "frontend-architecture",
    overview:
      "Modern frontend engineering balances Server Components (SSG/SSR) with lean interactive Client Components, colocation of UI/URL/server state, design-token accessibility, and Core Web Vitals.",
    whyItMatters:
      "Ships fast initial pages (LCP), snappy interactions (INP), and accessible light/dark interfaces without shipping bloated JavaScript bundles.",
    realWorldAnalogy:
      "Pre-printed handbooks (SSG) vs custom-printed reports (SSR) vs live interactive calculator widgets hydrated only where needed (CSR).",
    diagrams: [
      {
        id: "diag-fe-render",
        kind: "mermaid",
        title: "Next.js App Router Server vs. Client Boundary",
        code: `flowchart TB
  RSC["Server Component (Data Fetch & Static Layout)"] --> HTML["Streamed HTML (Zero Client JS)"]
  RSC --> Client["Client Island ('use client': Filters, Quizzes, Diagrams)"]`,
        fallbackSteps: TRACK_STARTER_TOPICS.frontend.map((t) => ({ label: t.title, detail: t.summary }))
      }
    ],
    internalWorking: TRACK_STARTER_TOPICS.frontend.map((t) => `${t.title}: ${t.summary}`),
    practicalExample: {
      scenario: "Building CDA Hub's interactive lesson reader with zero layout shift.",
      walkthrough: TRACK_STARTER_TOPICS.frontend.flatMap((t) => t.keyTakeaways)
    },
    commonMistakes: [
      "Putting `'use client'` at the top of root layouts and shipping every data file to the browser.",
      "Dumping URL filters and transient drawer toggles into one massive global store."
    ],
    quiz: defaultQuizFor(
      "frontend-architecture",
      "Frontend Architecture",
      "Keep Server Components as default and push `'use client'` boundaries down to interactive islands.",
      "Mark every page `'use client'` and fetch all data inside nested `useEffect` waterfalls."
    ),
    resources: CURATED_RESOURCES.filter((r) => r.track === "frontend").map((r) => ({
      label: r.title,
      url: r.url,
      kind: r.kind
    })),
    tutorPrompt: "Compare SSG, SSR, and CSR in Next.js App Router and how to protect Core Web Vitals."
  };

  out["database-engineering-core"] = {
    id: "database-engineering-core",
    overview: TRACK_STARTER_TOPICS.data[0].summary,
    whyItMatters: "Separates latency-sensitive OLTP transactions from heavy columnar OLAP scans.",
    realWorldAnalogy: TRACK_STARTER_TOPICS.data[0].analogy,
    diagrams: [
      {
        id: "diag-oltp-olap",
        kind: "mermaid",
        title: "OLTP Production Primary vs. Columnar OLAP Warehouse",
        code: `flowchart LR
  App["Production App"] --> OLTP["OLTP Postgres (Row-Oriented ACID)"]
  OLTP -->|CDC / Batch Sync| OLAP["OLAP Warehouse (Parquet / Columnar)"]
  OLAP --> BI["Dashboards & ML Features"]`,
        fallbackSteps: [
          { label: "OLTP", detail: "Fast row-level inserts/updates with B+ Tree indexes." },
          { label: "OLAP", detail: "Columnar scans across billions of historical events." }
        ]
      }
    ],
    internalWorking: [
      ...TRACK_STARTER_TOPICS.data[0].keyTakeaways,
      ...(fundById["wal-locking-pooling"]?.howItWorks ?? [])
    ],
    practicalExample: {
      scenario: "Keeping analytical revenue queries from locking checkout writes.",
      walkthrough: TRACK_STARTER_TOPICS.data[0].keyTakeaways
    },
    commonMistakes: [
      "Running `SELECT COUNT(*)` or multi-year GROUP BY scans directly on the live production OLTP primary."
    ],
    quiz: defaultQuizFor(
      "database-engineering-core",
      "OLTP vs OLAP",
      TRACK_STARTER_TOPICS.data[0].keyTakeaways[0],
      "Run hourly BI full-table scans directly against the primary checkout database."
    ),
    resources: CURATED_RESOURCES.filter((r) => r.track === "data").map((r) => ({
      label: r.title,
      url: r.url,
      kind: r.kind
    })),
    tutorPrompt: "Contrast row-oriented OLTP storage with columnar Parquet/OLAP storage."
  };

  out["etl-elt-pipelines"] = {
    id: "etl-elt-pipelines",
    overview: `${TRACK_STARTER_TOPICS.data[1].summary} ${TRACK_STARTER_TOPICS.data[2].summary}`,
    whyItMatters: "Guarantees retries and backfills never duplicate rows or poison downstream RAG/analytics tables.",
    realWorldAnalogy: TRACK_STARTER_TOPICS.data[1].analogy,
    diagrams: [
      {
        id: "diag-etl-cdc",
        kind: "animated-flow",
        title: "Idempotent Ingestion & Data Quality Contract Flow",
        steps: [
          { id: "src", label: "1. Source / CDC", shortRole: "WAL or Partition", detail: "Capture inserts/updates via watermark or Change Data Capture.", componentType: "database" },
          { id: "val", label: "2. Quality Contract", shortRole: "Schema & Nulls", detail: "Validate types, uniqueness, and freshness; route bad rows to DLQ.", componentType: "gateway" },
          { id: "merge", label: "3. Idempotent Merge", shortRole: "Upsert / Overwrite", detail: "Write deterministically by partition/key so re-runs produce identical tables.", componentType: "storage" }
        ]
      }
    ],
    internalWorking: [
      ...TRACK_STARTER_TOPICS.data[1].keyTakeaways,
      ...TRACK_STARTER_TOPICS.data[2].keyTakeaways
    ],
    practicalExample: {
      scenario: "Re-running yesterday's failed daily ingestion partition safely.",
      walkthrough: TRACK_STARTER_TOPICS.data[1].keyTakeaways
    },
    commonMistakes: [
      "Appending raw batches without deduplication keys, causing 2x revenue counts on retry."
    ],
    quiz: defaultQuizFor(
      "etl-elt-pipelines",
      "Idempotent ETL/ELT",
      "Use partition overwrites or deterministic upsert keys so retries never duplicate rows.",
      "Always use blind INSERT INTO without deduplication or dead-letter handling."
    ),
    resources: CURATED_RESOURCES.filter((r) => r.track === "data").map((r) => ({
      label: r.title,
      url: r.url,
      kind: r.kind
    })),
    tutorPrompt: "Explain how Change Data Capture (CDC) and idempotent upserts prevent duplicate pipeline rows."
  };

  out["batch-stream-processing"] = {
    id: "batch-stream-processing",
    overview: TRACK_STARTER_TOPICS.data[3].summary,
    whyItMatters: "Handles continuous event spikes safely with bounded buffering, watermarks, and consumer lag monitoring.",
    realWorldAnalogy: TRACK_STARTER_TOPICS.data[3].analogy,
    diagrams: [
      {
        id: "diag-stream",
        kind: "mermaid",
        title: "Event Stream Backpressure & Dead-Letter Flow",
        code: `flowchart LR
  Prod["Producers"] --> Bus["Partitioned Stream (Kafka/Queue)"]
  Bus --> Cons["Idempotent Consumers"]
  Cons -- "Transient Fail" --> Retry["Exponential Backoff"]
  Cons -- "Poison Pill" --> DLQ["Dead-Letter Queue"]`,
        fallbackSteps: TRACK_STARTER_TOPICS.data[3].keyTakeaways.map((k, i) => ({
          label: `Rule ${i + 1}`,
          detail: k
        }))
      }
    ],
    internalWorking: TRACK_STARTER_TOPICS.data[3].keyTakeaways,
    practicalExample: {
      scenario: "Processing 50,000 telemetry events/sec during peak traffic without crashing downstream databases.",
      walkthrough: TRACK_STARTER_TOPICS.data[3].keyTakeaways
    },
    commonMistakes: [
      "Assuming at-least-once stream delivery means each event arrives strictly once."
    ],
    quiz: defaultQuizFor(
      "batch-stream-processing",
      "Stream Processing",
      TRACK_STARTER_TOPICS.data[3].keyTakeaways[0],
      "Assume streaming brokers never deliver duplicate messages."
    ),
    resources: CURATED_RESOURCES.filter((r) => r.track === "data").map((r) => ({
      label: r.title,
      url: r.url,
      kind: r.kind
    })),
    tutorPrompt: "Explain watermarking for late events and consumer lag in stream processing."
  };

  // System Design bridges
  const sdFundMap: Array<[string, string]> = [
    ["http-dns-tcp-lifecycle", "url-to-browser-milestone"],
    ["realtime-protocols-sse-ws", "realtime-transport"],
    ["acid-mvcc-isolation", "acid-normalization"],
    ["indexing-query-optimization", "btree-hash-indexing"]
  ];
  for (const [newId, oldId] of sdFundMap) {
    if (fundById[oldId]) out[newId] = adaptFundamentalTopic(newId, fundById[oldId]);
  }

  const sdLldMap: Array<[string, string]> = [
    ["solid-principles-ood", "solid-dependency-inversion"],
    ["design-patterns-python", "strategy-factory"],
    ["concurrency-thread-safety-lld", "lru-cache-ttl"]
  ];
  for (const [newId, oldId] of sdLldMap) {
    if (lldById[oldId]) out[newId] = adaptLldModule(newId, lldById[oldId]);
  }

  const sdHldMap: Array<[string, string]> = [
    ["partitioning-sharding", "data-scaling-sharding"],
    ["requirements-capacity-estimation", "five-step-design-framework"],
    ["caching-and-cdns", "caching-cdns-stampede"],
    ["api-gateways-rate-limiting", "rate-limiting-gateways"],
    ["message-queues-event-driven", "queues-dlq-backpressure"],
    ["cap-pacelc-consistency", "cap-pacelc-consistency"],
    ["consensus-leader-election", "consensus-locks-snowflake"],
    ["distributed-transactions-saga", "saga-outbox-cdc-multiregion"],
    ["fault-tolerance-circuit-breakers", "fault-tolerance-resilience"],
    ["case-whatsapp-chat", "case-realtime-chat"],
    ["case-youtube-netflix", "case-video-streaming"],
    ["case-instagram-feed", "case-news-feed"],
    ["case-uber-dispatch", "case-ride-dispatch"],
    ["case-notification-system", "case-notification-system"]
  ];
  for (const [newId, oldId] of sdHldMap) {
    if (hldById[oldId]) out[newId] = adaptHldModule(newId, hldById[oldId]);
  }

  // AI Engineering bridges
  const aiMap: Array<[string, string]> = [
    ["tokenization-and-tokens", "tokens"],
    ["embeddings-vector-space", "embeddings"],
    ["how-llms-generate", "llm"],
    ["prompt-engineering-system-prompts", "prompt-engineering"],
    ["context-windows-engineering", "context-engineering"],
    ["function-calling-tools", "function-calling"],
    ["structured-outputs-streaming", "structured-outputs"],
    ["document-ingestion-chunking", "chunking"],
    ["vector-databases-hnsw", "vector-db"],
    ["hybrid-search-reranking", "hybrid-search"],
    ["advanced-agentic-rag", "agentic-rag"],
    ["agent-architecture-workflows", "workflow-vs-agent"],
    ["multi-agent-systems", "multi-agent"],
    ["mcp-model-context-protocol", "mcp"],
    ["human-in-the-loop-orchestration", "hitl"],
    ["fine-tuning-lora", "fine-tuning"],
    ["ai-evals-hallucination", "evals"],
    ["guardrails-ai-security", "guardrails"],
    ["ai-tracing-observability", "observability"]
  ];
  for (const [newId, oldId] of aiMap) {
    if (termById[oldId]) out[newId] = adaptGlossaryTerm(newId, termById[oldId]);
  }

  // Practical bridges
  out["project-tinylink-shortener"] = {
    id: "project-tinylink-shortener",
    overview: `${CAPSTONE_PROJECT.subtitle} — ${CAPSTONE_PROJECT.whyThisProject}`,
    whyItMatters:
      "Connects networking, Postgres partitioning, Python LLD, Redis Singleflight, and async queues into one runnable portfolio build.",
    realWorldAnalogy: "Building a production Bitly clone milestone by milestone with explicit verification checks.",
    diagrams: [
      {
        id: "diag-proj-tinylink",
        kind: "mermaid",
        title: "TinyLink 5-Milestone Build Sequence",
        code: `flowchart LR
  M1["M1: HTTP 302 + OpenAPI"] --> M2["M2: Postgres + Partitioning"]
  M2 --> M3["M3: Base62 Python LLD"]
  M3 --> M4["M4: Redis Singleflight + Limiter"]
  M4 --> M5["M5: Async Click Telemetry"]`,
        fallbackSteps: CAPSTONE_PROJECT.milestones.map((m) => ({
          label: `Step ${m.stepNumber}: ${m.title}`,
          detail: m.goal
        }))
      }
    ],
    internalWorking: CAPSTONE_PROJECT.milestones.map(
      (m) => `Step ${m.stepNumber} (${m.dayRange}): ${m.title} — ${m.goal}`
    ),
    codeExamples: [
      {
        title: CAPSTONE_PROJECT.milestones[2].codeTitle,
        language: "python",
        code: CAPSTONE_PROJECT.milestones[2].code
      }
    ],
    practicalExample: {
      scenario: `${CAPSTONE_PROJECT.title} (${CAPSTONE_PROJECT.subtitle})`,
      metricsOrNumbers: CAPSTONE_PROJECT.targetScale.map((s) => `${s.label}: ${s.value}`).join(" · "),
      walkthrough: CAPSTONE_PROJECT.milestones.flatMap((m) => m.deliverables.slice(0, 1))
    },
    commonMistakes: [
      "Using HTTP 301 instead of 302 and losing click analytics.",
      "Writing click telemetry synchronously on the redirect hot path."
    ],
    quiz: defaultQuizFor(
      "project-tinylink-shortener",
      "TinyLink Capstone",
      "Decouple redirect hot-path reads from async click batching and protect Postgres with Redis Singleflight.",
      "Perform synchronous click INSERTs and bypass caching on GET /{code}."
    ),
    resources: [{ label: "Open Full Interactive TinyLink Capstone", url: "/system-design/capstone", kind: "Guide" }],
    tutorPrompt: "Review my TinyLink architecture milestone by milestone."
  };

  out["challenge-system-design-drills"] = {
    id: "challenge-system-design-drills",
    overview:
      "Combine CDA Hub's 30-Day System Design Habit Tracker and 6-Week AI Engineering Roadmap into daily 30–45 minute practice drills.",
    whyItMatters: "Active recall, timed architecture sketches, and code implementation turn passive reading into interview-ready fluency.",
    realWorldAnalogy: "Daily sparring rounds instead of just watching boxing highlights.",
    diagrams: [
      {
        id: "diag-drills",
        kind: "animated-flow",
        title: "Daily 35-Minute Engineering Drill Loop",
        steps: [
          { id: "d1", label: "1. Read & Sketch (10m)", shortRole: "Core mechanism", detail: "Read one canonical lesson and sketch its data flow from memory without peeking.", componentType: "client" },
          { id: "d2", label: "2. Code / Math (15m)", shortRole: "Hands-on artifact", detail: "Implement the Python/SQL snippet or run QPS + storage capacity estimation.", componentType: "service" },
          { id: "d3", label: "3. Quiz & Tutor (10m)", shortRole: "Stress-test 10x", detail: "Pass the lesson knowledge check and ask Study Tutor to challenge your 10x bottlenecks.", componentType: "ai" }
        ]
      }
    ],
    internalWorking: [
      "Week 1: Foundations & Networking (DNS, TCP, APIs, SQL, Indexing).",
      "Week 2: Python LLD & Core Scaling (SOLID, LRU Cache, Load Balancing, Caching).",
      "Week 3: Distributed Reliability & RAG (CAP, Consensus, Sagas, Hybrid Search).",
      "Week 4: Real-World Case Studies, AI Agents & Capstone Shipping."
    ],
    practicalExample: {
      scenario: "Using the 30-Day Tracker alongside the AI 6-Week Roadmap.",
      walkthrough: [
        "Pick one daily drill from `/system-design/tracker` or `/ai/roadmap`.",
        "Record a 2-sentence personal note on the hardest trade-off you uncovered."
      ]
    },
    commonMistakes: [
      "Binge-reading 10 architecture articles in one weekend without implementing code or drawing diagrams."
    ],
    quiz: defaultQuizFor(
      "challenge-system-design-drills",
      "Daily Practice Drills",
      "Pair active diagramming + code implementation + quiz verification in short daily blocks.",
      "Passively read 15 lessons in a row without writing notes or testing recall."
    ),
    resources: [
      { label: "30-Day System Design Tracker", url: "/system-design/tracker", kind: "Tool" },
      { label: "6-Week AI Engineering Roadmap", url: "/ai/roadmap", kind: "Tool" }
    ],
    tutorPrompt: "Give me today's 15-minute timed System Design or AI Engineering drill."
  };

  return out;
}
