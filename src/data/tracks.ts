export interface TrackNavItem {
  label: string;
  href: string;
}

export interface TechnologyTrack {
  id: "ai" | "system-design" | "data" | "frontend" | "backend";
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  href: string;
  status: "Complete" | "Starter Track";
  badgeColor: "teal" | "terracotta" | "ochre" | "slate" | "indigo";
  subpages: TrackNavItem[];
  highlights: string[];
}

export interface StarterTopic {
  title: string;
  tag: string;
  summary: string;
  analogy: string;
  keyTakeaways: string[];
}

export const SITE_META = {
  brandName: "Code · Data · AI",
  fullTitle: "Software, Data & AI Learning Hub",
  tagline: "Practical engineering handbooks organized by technology stack."
};

export const TECHNOLOGY_TRACKS: TechnologyTrack[] = [
  {
    id: "ai",
    name: "AI Engineering",
    shortLabel: "AI",
    tagline: "LLMs, RAG, Agents, MCP & Evals",
    description:
      "A calm, structured guide for engineers moving into production AI—from stateless LLM inference and retrieval pipelines to tool-calling agents and CI evals.",
    href: "/ai",
    status: "Complete",
    badgeColor: "teal",
    subpages: [
      { label: "Architecture", href: "/ai" },
      { label: "Glossary", href: "/ai/glossary" },
      { label: "Compare", href: "/ai/compare" },
      { label: "6-Week Roadmap", href: "/ai/roadmap" },
      { label: "Cheat Sheet", href: "/ai/cheatsheet" },
      { label: "Study Tutor", href: "/ai/tutor" }
    ],
    highlights: [
      "5-Layer AI System Architecture",
      "23 Core Terms with Code Snippets",
      "4 Decision Matrices",
      "6-Week Progress Tracker"
    ]
  },
  {
    id: "system-design",
    name: "System Design",
    shortLabel: "System Design",
    tagline: "Foundations, Scaling, Distributed Systems & Python",
    description:
      "A 4-phase practical curriculum taking you from Networking, APIs & SQL fundamentals to Python LLD, HLD scaling blocks, distributed reliability, and TinyLink Capstone.",
    href: "/system-design",
    status: "Complete",
    badgeColor: "indigo",
    subpages: [
      { label: "Overview", href: "/system-design" },
      { label: "Fundamentals", href: "/system-design/fundamentals" },
      { label: "LLD (Python)", href: "/system-design/lld" },
      { label: "HLD & Theory", href: "/system-design/hld" },
      { label: "30-Day Tracker", href: "/system-design/tracker" },
      { label: "Capstone", href: "/system-design/capstone" }
    ],
    highlights: [
      "Phase 1 Networking, APIs, Auth & DBMS",
      "Working Python & SQL Code Examples",
      "Distributed Theory + 5-Step Framework",
      "30-Day Tracker + TinyLink Capstone"
    ]
  },
  {
    id: "data",
    name: "Data Engineering",
    shortLabel: "Data",
    tagline: "SQL, Pipelines, Warehouses & Streaming",
    description:
      "Core patterns for reliable ingestion, dimensional modeling, batch vs. streaming pipelines, lakehouse tables, and retrieval indexing.",
    href: "/data",
    status: "Starter Track",
    badgeColor: "terracotta",
    subpages: [{ label: "Core Pillars", href: "/data" }],
    highlights: [
      "OLTP vs. OLAP Modeling",
      "Idempotent ETL & CDC",
      "Parquet, Iceberg & Partitioning",
      "Streaming & Backpressure"
    ]
  },
  {
    id: "frontend",
    name: "Frontend Engineering",
    shortLabel: "Frontend",
    tagline: "React, Next.js, State & Performance",
    description:
      "Modern browser architecture: server vs. client rendering, component composition, accessible UI design systems, and Core Web Vitals.",
    href: "/frontend",
    status: "Starter Track",
    badgeColor: "ochre",
    subpages: [{ label: "Core Pillars", href: "/frontend" }],
    highlights: [
      "CSR, SSR & Static Rendering",
      "Component & State Boundaries",
      "Design Tokens & Accessibility",
      "Bundle Size & Web Vitals"
    ]
  },
  {
    id: "backend",
    name: "Backend Engineering",
    shortLabel: "Backend",
    tagline: "APIs, Postgres, Auth, Queues & Telemetry",
    description:
      "Foundational server architecture covering REST/RPC contracts, relational indexing, background workers, caching, and distributed tracing.",
    href: "/backend",
    status: "Starter Track",
    badgeColor: "slate",
    subpages: [{ label: "Core Pillars", href: "/backend" }],
    highlights: [
      "API Contracts & Idempotency",
      "Postgres Indexing & Transactions",
      "Queues, Retries & Workers",
      "OpenTelemetry & SLOs"
    ]
  }
];

export const TRACK_STARTER_TOPICS: Record<"data" | "frontend" | "backend", StarterTopic[]> = {
  data: [
    {
      title: "OLTP vs. OLAP Workloads",
      tag: "Storage",
      summary:
        "Transactional databases (Postgres) optimize fast row-level writes and ACID lookups, while analytical warehouses (ClickHouse, BigQuery, DuckDB) optimize columnar scans over billions of rows.",
      analogy: "Row-oriented filing cabinet for live orders vs. columnar spreadsheet for quarterly analytics.",
      keyTakeaways: [
        "Never run heavy full-table analytics directly against your production OLTP primary.",
        "Use Parquet + columnar engines when scanning specific columns across large datasets."
      ]
    },
    {
      title: "Idempotent Batch Pipelines & CDC",
      tag: "Ingestion",
      summary:
        "Design every pipeline run so retrying a failed job produces the exact same output without duplicating rows—using partition overwrites, merge/upsert keys, or Change Data Capture (CDC).",
      analogy: "HTTP PUT semantics for data tables: running twice yields the same state as running once.",
      keyTakeaways: [
        "Partition by event date/hour and make backfills deterministic.",
        "Track watermarks and dead-letter queues for malformed records."
      ]
    },
    {
      title: "Data Quality Contracts & Lineage",
      tag: "Reliability",
      summary:
        "Validate schema types, null rates, uniqueness, and freshness at pipeline boundaries before downstream dashboards or RAG vector indexes consume corrupt data.",
      analogy: "Unit tests and TypeScript interfaces applied to tables and event streams.",
      keyTakeaways: [
        "Fail fast at ingestion rather than silently poisoning embeddings or metrics.",
        "Enforce explicit schema evolution rules for upstream producers."
      ]
    },
    {
      title: "Streaming, Backpressure & Windows",
      tag: "Streaming",
      summary:
        "Event streams (Kafka, Redpanda, Queues) decouple producers from consumers and require bounded buffering, watermarking for late events, and dead-letter handling.",
      analogy: "An async message bus with circuit breakers so traffic spikes don't crash consumers.",
      keyTakeaways: [
        "Always pair at-least-once delivery with idempotent consumers.",
        "Monitor consumer lag alongside throughput."
      ]
    }
  ],
  frontend: [
    {
      title: "Rendering Strategies (SSG, SSR & CSR)",
      tag: "Next.js",
      summary:
        "Pre-render static content at build time (SSG) for speed, render per-request on the server (SSR) for dynamic/private HTML, and keep rich interactivity in Client Components.",
      analogy: "Pre-printed handbooks (SSG) vs. custom-printed reports (SSR) vs. live calculator in your hand (CSR).",
      keyTakeaways: [
        "Keep Server Components as the default; opt into 'use client' only where state or browser APIs are needed.",
        "Colocate shared headers and navigation in Root Layouts."
      ]
    },
    {
      title: "State Colocation & Server State",
      tag: "Architecture",
      summary:
        "Separate UI state (open drawers, active tabs), URL state (search queries, filters), and cached server data instead of dumping everything into one global store.",
      analogy: "Keeping local variables inside functions instead of polluting global scope.",
      keyTakeaways: [
        "Sync filters/tabs to URL params when views should be shareable.",
        "Persist lightweight user preferences in localStorage safely after mount."
      ]
    },
    {
      title: "Design Tokens & Accessible UI",
      tag: "Design Systems",
      summary:
        "Define semantic CSS variables for surfaces, ink contrast, and accents once so light/dark themes, keyboard navigation, and focus rings work consistently across every route.",
      analogy: "Typed interfaces for visual styling—change one token, update every component safely.",
      keyTakeaways: [
        "Verify WCAG contrast ratios, semantic landmarks, and Escape/keyboard shortcuts.",
        "Use progressive disclosure (drawers, accordions) to avoid overwhelming readers."
      ]
    },
    {
      title: "Core Web Vitals & Asset Discipline",
      tag: "Performance",
      summary:
        "Optimize Largest Contentful Paint (LCP), Interaction to Next Paint (INP), and Cumulative Layout Shift (CLS) by keeping client JS lean and reserving space for dynamic elements.",
      analogy: "Trimming startup dependencies and avoiding blocking I/O on the main UI thread.",
      keyTakeaways: [
        "Load fonts with `next/font` to prevent layout shift.",
        "Avoid shipping massive libraries to the browser when server rendering or lightweight helpers suffice."
      ]
    }
  ],
  backend: [
    {
      title: "API Contracts, Validation & Idempotency",
      tag: "APIs",
      summary:
        "Validate every incoming payload at the boundary (Zod / Pydantic), return consistent error envelopes, and require idempotency keys on non-idempotent mutations like payments.",
      analogy: "Strict type-checking at the network perimeter before business logic runs.",
      keyTakeaways: [
        "Never trust client-supplied user IDs, roles, or prices—derive authority from verified sessions.",
        "Version breaking API changes cleanly."
      ]
    },
    {
      title: "Relational Modeling & Query Indexing",
      tag: "Databases",
      summary:
        "Design normalized tables with foreign keys, composite B-Tree indexes matching your WHERE/ORDER BY predicates, and explicit transactions for multi-step state transitions.",
      analogy: "A sorted book index so queries jump directly to matching pages instead of scanning cover-to-cover.",
      keyTakeaways: [
        "Inspect slow queries with EXPLAIN ANALYZE before adding caches.",
        "Use connection pooling in serverless environments."
      ]
    },
    {
      title: "Background Queues, Retries & Workers",
      tag: "Async",
      summary:
        "Offload slow work—emails, document chunking, webhook delivery, LLM batch evals—to durable queues with exponential backoff and dead-letter queues.",
      analogy: "Returning an order ticket immediately at the counter while the kitchen prepares the meal asynchronously.",
      keyTakeaways: [
        "Keep synchronous HTTP handlers fast (<300ms when possible).",
        "Design background jobs to tolerate duplicate delivery safely."
      ]
    },
    {
      title: "Observability, Rate Limits & Security",
      tag: "Operations",
      summary:
        "Emit structured JSON logs, distributed traces, and p95 latency/error metrics while protecting endpoints with rate limits, least-privilege secrets, and auth middleware.",
      analogy: "Flight recorder + perimeter security gates for production services.",
      keyTakeaways: [
        "Propagate trace IDs across frontend, API routes, and background workers.",
        "Redact PII and credentials before logs leave your application."
      ]
    }
  ]
};


export interface CuratedResource {
  track: "ai" | "system-design" | "data" | "frontend" | "backend";
  title: string;
  url: string;
  kind: "Docs" | "Course" | "Guide" | "Repo" | "Book";
  note: string;
}

export const CURATED_RESOURCES: CuratedResource[] = [
  {
    track: "ai",
    title: "Google Gemini API Documentation",
    url: "https://ai.google.dev/gemini-api/docs",
    kind: "Docs",
    note: "Official guides for Interactions API, structured outputs, embeddings, and tool calling."
  },
  {
    track: "ai",
    title: "Anthropic: Building Effective Agents",
    url: "https://www.anthropic.com/engineering/building-effective-agents",
    kind: "Guide",
    note: "Practical patterns for choosing workflows vs. agents and avoiding unnecessary complexity."
  },
  {
    track: "ai",
    title: "Model Context Protocol (MCP) Docs",
    url: "https://modelcontextprotocol.io/introduction",
    kind: "Docs",
    note: "Official specification and SDK tutorials for building MCP servers and clients."
  },
  {
    track: "ai",
    title: "Hamel Husain: Your AI Product Needs Evals",
    url: "https://hamel.dev/blog/posts/evals/",
    kind: "Guide",
    note: "Field-tested guide to building practical LLM eval suites and error analysis workflows."
  },
  {
    track: "data",
    title: "DataTalksClub Data Engineering Zoomcamp",
    url: "https://github.com/DataTalksClub/data-engineering-zoomcamp",
    kind: "Course",
    note: "Free hands-on course covering Docker, Postgres, warehouses, dbt, Spark, and Kafka."
  },
  {
    track: "data",
    title: "PostgreSQL Official Tutorial & Docs",
    url: "https://www.postgresql.org/docs/current/tutorial.html",
    kind: "Docs",
    note: "Authoritative reference for SQL, indexes, transactions, and query planning."
  },
  {
    track: "data",
    title: "dbt Learn (Analytics Engineering)",
    url: "https://courses.getdbt.com/",
    kind: "Course",
    note: "Free courses on dimensional modeling, SQL transformations, and data tests."
  },
  {
    track: "frontend",
    title: "React Official Documentation (react.dev)",
    url: "https://react.dev/learn",
    kind: "Docs",
    note: "Modern mental models for components, state colocation, effects, and rendering."
  },
  {
    track: "frontend",
    title: "Next.js App Router Learn Course",
    url: "https://nextjs.org/learn",
    kind: "Course",
    note: "Official interactive tutorial covering App Router, SSR/SSG, layouts, and API routes."
  },
  {
    track: "frontend",
    title: "MDN Web Docs & web.dev Performance",
    url: "https://web.dev/learn/performance",
    kind: "Guide",
    note: "Deep dives on browser rendering, Core Web Vitals, accessibility, and web standards."
  },
  {
    track: "backend",
    title: "Roadmap.sh Backend Developer Guide",
    url: "https://roadmap.sh/backend",
    kind: "Guide",
    note: "Structured map of APIs, databases, caching, auth, queues, and system design."
  },
  {
    track: "backend",
    title: "Use The Index, Luke! (SQL Indexing)",
    url: "https://use-the-index-luke.com/",
    kind: "Guide",
    note: "Clear visual guide to how B-Tree database indexes and query plans work."
  },
  {
    track: "backend",
    title: "System Design Primer (GitHub)",
    url: "https://github.com/donnemartin/system-design-primer",
    kind: "Repo",
    note: "Open-source reference for caching, load balancing, queues, and distributed systems."
  },
  {
    track: "system-design",
    title: "Designing Data-Intensive Applications (DDIA)",
    url: "https://dataintensive.net/",
    kind: "Book",
    note: "The definitive practical reference for storage engines, replication, consensus, and streams."
  },
  {
    track: "system-design",
    title: "Refactoring.Guru: Design Patterns & SOLID",
    url: "https://refactoring.guru/design-patterns",
    kind: "Guide",
    note: "Clear visual & code-driven guide to Strategy, Factory, State, Observer, and SOLID craft."
  }
];
