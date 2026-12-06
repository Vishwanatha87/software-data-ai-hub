import type {
  CurriculumNode,
  DomainDefinition,
  DomainId,
  PracticalProject
} from "@/types/learning";

export const DOMAINS: DomainDefinition[] = [
  {
    id: "foundations",
    number: "01",
    name: "Foundations",
    shortLabel: "Foundations",
    tagline: "Programming, Python, JS/TS, SQL, OS, Networking & Math",
    description:
      "The shared computer science and programming prerequisites required across backend, data, system design, and AI engineering tracks.",
    href: "/foundations",
    badgeColor: "slate",
    prerequisiteDomainIds: [],
    recommendedOutcome:
      "Write clean Python & TypeScript, query relational data confidently, and reason about processes, memory, and network packets.",
    relatedProjectIds: ["proj-tinylink", "proj-rag-assistant"],
    legacySubpages: [{ label: "Frontend Starter", href: "/frontend" }],
    stages: [
      {
        id: "foundations-programming",
        number: "Stage 1",
        title: "Programming & Software Craft",
        subtitle: "Languages, OOP & Data Structures",
        description:
          "Core programming mental models, Python & TypeScript fluency, object-oriented design, and algorithmic complexity.",
        modules: [
          {
            id: "mod-prog-core",
            title: "Core Languages & Paradigms",
            description: "Control flow, types, Pythonic patterns, JS/TS runtime, and OOP.",
            lessonIds: [
              "programming-fundamentals",
              "python-fundamentals",
              "javascript-typescript-fundamentals",
              "object-oriented-programming",
              "data-structures-algorithms"
            ]
          }
        ]
      },
      {
        id: "foundations-systems",
        number: "Stage 2",
        title: "Systems, Data & Engineering Tooling",
        subtitle: "SQL, OS, Networking, Linux, Git & Math",
        description:
          "Understand how code interacts with operating systems, storage engines, networks, version control, and probability.",
        modules: [
          {
            id: "mod-sys-basics",
            title: "Data, OS & Networking Essentials",
            description: "Relational SQL, processes/threads, TCP/IP/DNS, CLI, Git, and stats.",
            lessonIds: [
              "sql-fundamentals",
              "operating-systems-processes",
              "computer-networking",
              "linux-command-line",
              "git-version-control",
              "math-statistics-basics"
            ]
          }
        ]
      }
    ]
  },
  {
    id: "core-engineering",
    number: "02",
    name: "Core Engineering",
    shortLabel: "Core Eng",
    tagline: "APIs, Databases, Data Pipelines, Cloud, Containers & DevOps",
    description:
      "Production software and data engineering fundamentals—from REST/gRPC APIs and database storage to ETL/streaming pipelines, Docker, Kubernetes, and IaC.",
    href: "/core-engineering",
    badgeColor: "terracotta",
    prerequisiteDomainIds: ["foundations"],
    recommendedOutcome:
      "Design production APIs, model OLTP/OLAP data pipelines, containerize services, and automate deployments.",
    relatedProjectIds: ["proj-tinylink", "proj-data-lakehouse"],
    legacySubpages: [
      { label: "Backend Track", href: "/backend" },
      { label: "Data Track", href: "/data" },
      { label: "Frontend Track", href: "/frontend" }
    ],
    stages: [
      {
        id: "core-backend-api",
        number: "Stage 1",
        title: "Backend & API Engineering",
        subtitle: "Services, Contracts & Auth",
        description:
          "Build resilient backend services with strict API contracts (REST, GraphQL, gRPC), idempotency, and OAuth2/JWT security.",
        modules: [
          {
            id: "mod-backend-apis",
            title: "Backend Services & API Protocols",
            description: "Server request pipelines, API design trade-offs, and auth.",
            lessonIds: [
              "backend-architecture",
              "api-development",
              "auth-oauth-jwt",
              "frontend-architecture"
            ]
          }
        ]
      },
      {
        id: "core-data-db",
        number: "Stage 2",
        title: "Database & Data Engineering",
        subtitle: "SQL/NoSQL, Warehouses & Streaming",
        description:
          "Choose between SQL and NoSQL engines, build idempotent ETL/ELT pipelines, model analytical warehouses, and process event streams.",
        modules: [
          {
            id: "mod-data-eng",
            title: "Storage, Pipelines & Streaming",
            description: "Transactional vs analytical storage, CDC, and stream backpressure.",
            lessonIds: [
              "sql-nosql-databases",
              "database-engineering-core",
              "data-warehousing",
              "etl-elt-pipelines",
              "batch-stream-processing"
            ]
          }
        ]
      },
      {
        id: "core-cloud-devops",
        number: "Stage 3",
        title: "Cloud, Containers & DevOps",
        subtitle: "AWS/Azure/GCP, Docker, K8s, CI/CD & IaC",
        description:
          "Package, deploy, and operate reliable workloads across cloud providers using containers, declarative pipelines, and Terraform.",
        modules: [
          {
            id: "mod-cloud-ops",
            title: "Infrastructure & Delivery",
            description: "Container orchestration, CI/CD automation, and Infrastructure as Code.",
            lessonIds: [
              "cloud-computing-basics",
              "docker-kubernetes",
              "cicd-devops",
              "infrastructure-as-code"
            ]
          }
        ]
      }
    ]
  },
  {
    id: "system-design",
    number: "03",
    name: "System Design",
    shortLabel: "System Design",
    tagline: "6-Stage Progression: CS → Databases → LLD → HLD → Distributed → Cases",
    description:
      "Master scalable architecture end-to-end: single-server networking and DB internals, Python LLD, HLD scaling blocks, distributed consensus, and real-world case studies.",
    href: "/system-design",
    badgeColor: "indigo",
    prerequisiteDomainIds: ["foundations", "core-engineering"],
    recommendedOutcome:
      "Lead architecture reviews and system design interviews with clear capacity math, trade-off analysis, and fault-tolerant topologies.",
    relatedProjectIds: ["proj-tinylink"],
    legacySubpages: [
      { label: "Fundamentals", href: "/system-design/fundamentals" },
      { label: "LLD (Python)", href: "/system-design/lld" },
      { label: "HLD & Theory", href: "/system-design/hld" },
      { label: "30-Day Tracker", href: "/system-design/tracker" },
      { label: "Capstone", href: "/system-design/capstone" }
    ],
    stages: [
      {
        id: "sd-stage-1",
        number: "Stage 1",
        title: "Computer Science Foundations",
        subtitle: "Networking, Lifecycle, Concurrency & Hardware",
        description:
          "Trace requests from DNS and TCP/TLS to processes, threads, and CPU/memory constraints.",
        modules: [
          {
            id: "mod-sd-cs",
            title: "Protocols, Transport & Execution",
            description: "Browser-to-server lifecycle, realtime sockets, and concurrency.",
            lessonIds: [
              "http-dns-tcp-lifecycle",
              "realtime-protocols-sse-ws",
              "concurrency-parallelism",
              "memory-cpu-fundamentals"
            ]
          }
        ]
      },
      {
        id: "sd-stage-2",
        number: "Stage 2",
        title: "Database Engineering",
        subtitle: "ACID, MVCC, Indexing, Replication & Sharding",
        description:
          "Understand B+ Tree internals, isolation levels, replication lag, consistent hashing, and horizontal sharding.",
        modules: [
          {
            id: "mod-sd-db",
            title: "Storage Internals & Scaling",
            description: "Transactions, query plans, replication, and partitioning.",
            lessonIds: [
              "acid-mvcc-isolation",
              "indexing-query-optimization",
              "database-replication",
              "partitioning-sharding"
            ]
          }
        ]
      },
      {
        id: "sd-stage-3",
        number: "Stage 3",
        title: "Low-Level Design (LLD)",
        subtitle: "SOLID, Design Patterns, UML & Concurrency",
        description:
          "Translate ambiguous product specs into clean, testable, thread-safe Python classes and interfaces.",
        modules: [
          {
            id: "mod-sd-lld",
            title: "Object-Oriented & Machine Coding",
            description: "SOLID principles, Strategy/Factory/State patterns, UML, and LRU/Lockers.",
            lessonIds: [
              "solid-principles-ood",
              "design-patterns-python",
              "uml-class-diagrams",
              "concurrency-thread-safety-lld"
            ]
          }
        ]
      },
      {
        id: "sd-stage-4",
        number: "Stage 4",
        title: "High-Level Design (HLD)",
        subtitle: "Load Balancing, Caching, Gateways & Queues",
        description:
          "Assemble core building blocks—CDNs, reverse proxies, Redis caches, rate limiters, and async queues—with capacity math.",
        modules: [
          {
            id: "mod-sd-hld",
            title: "Core Scaling Building Blocks",
            description: "5-step estimation, load balancing, caching, gateways, and queues.",
            lessonIds: [
              "requirements-capacity-estimation",
              "monolith-vs-microservices",
              "load-balancing",
              "caching-and-cdns",
              "api-gateways-rate-limiting",
              "message-queues-event-driven",
              "storage-systems-scaling",
              "horizontal-vertical-scaling"
            ]
          }
        ]
      },
      {
        id: "sd-stage-5",
        number: "Stage 5",
        title: "Distributed Systems",
        subtitle: "CAP, Consensus, Streaming & Fault Tolerance",
        description:
          "Reason about network partitions, Raft/Paxos consensus, Saga/Outbox transactions, Kafka streams, and circuit breakers.",
        modules: [
          {
            id: "mod-sd-dist",
            title: "Consistency, Consensus & Resilience",
            description: "CAP/PACELC, leader election, distributed sagas, and resilience.",
            lessonIds: [
              "cap-pacelc-consistency",
              "consensus-leader-election",
              "distributed-transactions-saga",
              "kafka-event-streaming",
              "fault-tolerance-circuit-breakers",
              "reliability-observability-ha"
            ]
          }
        ]
      },
      {
        id: "sd-stage-6",
        number: "Stage 6",
        title: "Real-World System Design",
        subtitle: "Production Architecture Case Studies",
        description:
          "Apply all 5 earlier stages to concrete systems: URL Shortener, WhatsApp, YouTube/Netflix, Instagram, Uber, and more.",
        modules: [
          {
            id: "mod-sd-cases",
            title: "End-to-End Case Studies",
            description: "Capacity math, data models, topology flows, and 10x bottleneck fixes.",
            lessonIds: [
              "case-url-shortener",
              "case-whatsapp-chat",
              "case-youtube-netflix",
              "case-instagram-feed",
              "case-uber-dispatch",
              "case-notification-system",
              "case-distributed-file-storage",
              "case-ecommerce-platform",
              "case-realtime-data-platform"
            ]
          }
        ]
      }
    ]
  },
  {
    id: "ai-engineering",
    number: "04",
    name: "AI Engineering",
    shortLabel: "AI Eng",
    tagline: "6-Stage Progression: ML → Transformers → LLMs → RAG → Agents → Production",
    description:
      "Go from ML foundations and Transformer attention to production LLM apps, Hybrid/Graph RAG, MCP tool-calling agents, evals, and guardrails.",
    href: "/ai",
    badgeColor: "teal",
    prerequisiteDomainIds: ["foundations", "core-engineering"],
    recommendedOutcome:
      "Architect reliable, evaluated, cost-controlled AI applications using modern LLM APIs, RAG pipelines, and bounded agents.",
    relatedProjectIds: ["proj-rag-assistant"],
    legacySubpages: [
      { label: "5-Layer Stack", href: "/ai" },
      { label: "Glossary", href: "/ai/glossary" },
      { label: "Compare", href: "/ai/compare" },
      { label: "6-Week Roadmap", href: "/ai/roadmap" },
      { label: "Cheat Sheet", href: "/ai/cheatsheet" },
      { label: "Study Tutor", href: "/ai/tutor" }
    ],
    stages: [
      {
        id: "ai-stage-1",
        number: "Stage 1",
        title: "AI & Machine Learning Foundations",
        subtitle: "ML Paradigms, Neural Nets & Evaluation",
        description:
          "Build clear intuition for AI vs ML vs Deep Learning, supervised learning, neural network layers, and training vs inference.",
        modules: [
          {
            id: "mod-ai-ml",
            title: "Core ML Concepts",
            description: "Learning paradigms, loss/optimization, neural nets, and metrics.",
            lessonIds: [
              "ai-ml-dl-foundations",
              "supervised-unsupervised-learning",
              "regression-classification",
              "neural-networks-basics",
              "training-vs-inference",
              "ml-model-evaluation"
            ]
          }
        ]
      },
      {
        id: "ai-stage-2",
        number: "Stage 2",
        title: "Deep Learning and Transformers",
        subtitle: "Tokens, Embeddings, Attention & Generation",
        description:
          "Look inside the Transformer: how text turns into tokens and embeddings, how self-attention works, and how LLMs decode responses.",
        modules: [
          {
            id: "mod-ai-trans",
            title: "Transformer Mechanics",
            description: "Tokenizers, semantic embeddings, self-attention, and autoregressive decoding.",
            lessonIds: [
              "tokenization-and-tokens",
              "embeddings-vector-space",
              "attention-transformer-architecture",
              "how-llms-generate"
            ]
          }
        ]
      },
      {
        id: "ai-stage-3",
        number: "Stage 3",
        title: "LLM Engineering",
        subtitle: "Prompting, Context, Tools & Structured Outputs",
        description:
          "Engineer reliable LLM boundaries using system prompts, context budgets, function calling, Pydantic schemas, and streaming.",
        modules: [
          {
            id: "mod-ai-llm",
            title: "Application-Layer LLM Patterns",
            description: "Model selection, prompting, context engineering, tool schemas, and JSON.",
            lessonIds: [
              "llm-models-landscape",
              "prompt-engineering-system-prompts",
              "context-windows-engineering",
              "function-calling-tools",
              "structured-outputs-streaming"
            ]
          }
        ]
      },
      {
        id: "ai-stage-4",
        number: "Stage 4",
        title: "RAG and Knowledge Systems",
        subtitle: "Ingestion, Vector DBs, Hybrid Search & Reranking",
        description:
          "Ground LLMs on private live knowledge with structure-aware chunking, HNSW vector search, BM25 fusion, reranking, and Graph/Agentic RAG.",
        modules: [
          {
            id: "mod-ai-rag",
            title: "Retrieval & Grounding Stack",
            description: "Parsing, chunking, pgvector/Qdrant, RRF hybrid search, rerankers, and evals.",
            lessonIds: [
              "document-ingestion-chunking",
              "vector-databases-hnsw",
              "rag-architecture-pipeline",
              "hybrid-search-reranking",
              "advanced-agentic-rag",
              "graph-rag",
              "retrieval-evaluation"
            ]
          }
        ]
      },
      {
        id: "ai-stage-5",
        number: "Stage 5",
        title: "AI Agents and Orchestration",
        subtitle: "Workflows, Memory, Multi-Agent, MCP & HITL",
        description:
          "Decide between deterministic workflows and autonomous agents, connect tools via MCP, isolate multi-agent contexts, and gate risky mutations.",
        modules: [
          {
            id: "mod-ai-agents",
            title: "Agentic Systems & Protocols",
            description: "Workflow vs agent loops, memory/planning, MCP, HITL, and orchestration.",
            lessonIds: [
              "agent-architecture-workflows",
              "agent-memory-planning",
              "multi-agent-systems",
              "mcp-model-context-protocol",
              "human-in-the-loop-orchestration",
              "agent-frameworks-comparison"
            ]
          }
        ]
      },
      {
        id: "ai-stage-6",
        number: "Stage 6",
        title: "Production AI and MLOps",
        subtitle: "Fine-Tuning, Evals, Guardrails, Tracing & Cost",
        description:
          "Ship AI systems safely using LoRA fine-tuning, CI regression evals, PII/injection guardrails, OpenTelemetry tracing, and latency/cost tuning.",
        modules: [
          {
            id: "mod-ai-prod",
            title: "Reliability, Security & Ops",
            description: "Model tuning, eval suites, guardrails, observability, and cost/latency.",
            lessonIds: [
              "fine-tuning-lora",
              "model-serving-latency",
              "ai-evals-hallucination",
              "guardrails-ai-security",
              "ai-tracing-observability",
              "token-cost-optimization"
            ]
          }
        ]
      }
    ]
  },
  {
    id: "practical-engineering",
    number: "05",
    name: "Practical Engineering",
    shortLabel: "Practical",
    tagline: "Projects, Case Studies, Challenges, Interview Prep & Revision",
    description:
      "Turn theory into durable engineering skill through end-to-end builds, architecture drills, interview preparation, assessments, and personal revision.",
    href: "/practical",
    badgeColor: "ochre",
    prerequisiteDomainIds: ["system-design", "ai-engineering"],
    recommendedOutcome:
      "Demonstrate real engineering fluency via portfolio capstones, timed design drills, and verified quiz mastery.",
    relatedProjectIds: ["proj-tinylink", "proj-rag-assistant", "proj-data-lakehouse"],
    legacySubpages: [
      { label: "30-Day SD Tracker", href: "/system-design/tracker" },
      { label: "TinyLink Capstone", href: "/system-design/capstone" },
      { label: "AI 6-Week Plan", href: "/ai/roadmap" }
    ],
    stages: [
      {
        id: "prac-stage-1",
        number: "Stage 1",
        title: "Hands-On Projects & Capstones",
        subtitle: "Build Real Systems End-to-End",
        description:
          "Guided multi-milestone builds connecting Python, SQL, Redis, Docker, RAG, and evaluation pipelines.",
        modules: [
          {
            id: "mod-prac-projects",
            title: "Portfolio Capstone Blueprints",
            description: "Step-by-step architecture, code, and verification checklists.",
            lessonIds: [
              "project-tinylink-shortener",
              "project-production-rag-assistant",
              "project-event-driven-pipeline"
            ]
          }
        ]
      },
      {
        id: "prac-stage-2",
        number: "Stage 2",
        title: "Challenges, Interviews & Assessments",
        subtitle: "Drills, Interview Playbooks & Revision",
        description:
          "Structured system design & AI engineering interview frameworks, daily practice trackers, and spaced revision.",
        modules: [
          {
            id: "mod-prac-prep",
            title: "Drills & Interview Readiness",
            description: "5-step interview scripts, cross-track review, and knowledge checks.",
            lessonIds: ["challenge-system-design-drills", "interview-prep-playbook"]
          }
        ]
      }
    ]
  }
];

export const PRACTICAL_PROJECTS: PracticalProject[] = [
  {
    id: "proj-tinylink",
    title: "TinyLink URL Shortener + Click Telemetry",
    domainId: "system-design",
    difficulty: "Intermediate",
    estimatedHours: "8–12 hrs",
    summary:
      "Build a high-read URL shortener uniting HTTP 302 redirects, Base62 Python LLD, Postgres monthly partitions, Redis Singleflight cache, and async click batching.",
    skills: ["Python", "PostgreSQL", "Redis Singleflight", "Token Bucket", "Async Queues"],
    architectureFlow: ["Client", "API Gateway", "FastAPI Service", "Redis Cache", "Postgres + Queue"],
    href: "/system-design/capstone",
    status: "implemented"
  },
  {
    id: "proj-rag-assistant",
    title: "Production Grounded RAG + Eval Assistant",
    domainId: "ai-engineering",
    difficulty: "Intermediate",
    estimatedHours: "6–10 hrs",
    summary:
      "Build an internal docs assistant with Markdown chunking, pgvector + BM25 Hybrid Search, cross-encoder reranking, inline citations, and a 40-case eval suite.",
    skills: ["Gemini API", "pgvector", "Hybrid RRF", "Reranking", "CI Evals"],
    architectureFlow: ["Docs", "Chunker", "pgvector + BM25", "Reranker", "Grounded LLM + Evals"],
    href: "/learn/project-production-rag-assistant",
    status: "implemented"
  },
  {
    id: "proj-data-lakehouse",
    title: "Idempotent CDC + Event Streaming Pipeline",
    domainId: "core-engineering",
    difficulty: "Advanced",
    estimatedHours: "10–14 hrs",
    summary:
      "Stream transactional Postgres changes via Outbox/CDC into partitioned Parquet tables with dead-letter queues and data quality checks.",
    skills: ["CDC / Outbox", "Kafka", "Parquet", "Idempotent ETL", "Data Contracts"],
    architectureFlow: ["Postgres WAL", "Debezium CDC", "Kafka Topic", "Stream Worker", "Warehouse"],
    href: "/learn/project-event-driven-pipeline",
    status: "planned"
  }
];

export const CURRICULUM_NODES: CurriculumNode[] = [
  // ================= 01. FOUNDATIONS =================
  {
    id: "programming-fundamentals",
    title: "Programming Fundamentals",
    primaryDomainId: "foundations",
    stageId: "foundations-programming",
    moduleId: "mod-prog-core",
    status: "implemented",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    summary:
      "Variables, control flow, functions, immutability, error handling, and clean abstraction boundaries.",
    whyImportant:
      "Every backend service, data pipeline, and AI workflow relies on predictable state transitions and modular functions.",
    prerequisites: [],
    nextLessons: ["python-fundamentals", "javascript-typescript-fundamentals", "object-oriented-programming"],
    tags: ["programming", "functions", "control-flow", "foundations"]
  },
  {
    id: "python-fundamentals",
    title: "Python for Engineering & AI",
    primaryDomainId: "foundations",
    stageId: "foundations-programming",
    moduleId: "mod-prog-core",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Type hints, dataclasses, context managers, virtual environments, async/await, and idiomatic Python for backend and AI pipelines.",
    whyImportant:
      "Python is the shared lingua franca for Data Engineering, AI SDKs, RAG pipelines, and System Design LLD examples across CDA Hub.",
    prerequisites: ["programming-fundamentals"],
    nextLessons: ["object-oriented-programming", "ai-ml-dl-foundations", "solid-principles-ood"],
    alsoReferencedIn: [
      {
        domainId: "ai-engineering",
        stageId: "ai-stage-1",
        contextNote: "Primary prerequisite for ML & LLM SDK code."
      }
    ],
    tags: ["python", "typing", "async", "dataclasses"]
  },
  {
    id: "javascript-typescript-fundamentals",
    title: "JavaScript & TypeScript Fundamentals",
    primaryDomainId: "foundations",
    stageId: "foundations-programming",
    moduleId: "mod-prog-core",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Event loop, Promises/async-await, structural typing, discriminated unions, and runtime validation with Zod.",
    whyImportant:
      "Powers modern full-stack web apps, Next.js servers, MCP SDK servers, and type-safe AI UI streaming.",
    prerequisites: ["programming-fundamentals"],
    nextLessons: ["frontend-architecture", "api-development"],
    legacyHref: "/frontend",
    tags: ["javascript", "typescript", "event-loop", "async"]
  },
  {
    id: "object-oriented-programming",
    title: "Object-Oriented Programming (OOP)",
    primaryDomainId: "foundations",
    stageId: "foundations-programming",
    moduleId: "mod-prog-core",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Encapsulation, composition over inheritance, interfaces/Protocols, polymorphism, and clear state ownership.",
    whyImportant:
      "Directly unlocks SOLID principles, design patterns, and maintainable Low-Level Design (LLD).",
    prerequisites: ["programming-fundamentals", "python-fundamentals"],
    nextLessons: ["solid-principles-ood", "design-patterns-python"],
    alsoReferencedIn: [
      {
        domainId: "system-design",
        stageId: "sd-stage-3",
        contextNote: "Foundation for SOLID & Python LLD."
      }
    ],
    tags: ["oop", "classes", "composition", "protocols"]
  },
  {
    id: "data-structures-algorithms",
    title: "Data Structures & Algorithms",
    primaryDomainId: "foundations",
    stageId: "foundations-programming",
    moduleId: "mod-prog-core",
    status: "planned",
    estimatedMinutes: 40,
    difficulty: "Intermediate",
    summary:
      "Arrays, hash maps, trees, heaps, graphs, Big-O complexity, and why B-Trees, LRU caches, and HNSW graphs work.",
    whyImportant:
      "Database indexes, caches, consistent hashing rings, and vector ANN indexes are all applied data structures.",
    prerequisites: ["python-fundamentals", "object-oriented-programming"],
    nextLessons: ["indexing-query-optimization", "concurrency-thread-safety-lld"],
    tags: ["dsa", "big-o", "trees", "graphs"]
  },
  {
    id: "sql-fundamentals",
    title: "SQL Fundamentals & Relational Thinking",
    primaryDomainId: "foundations",
    stageId: "foundations-systems",
    moduleId: "mod-sys-basics",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Tables, primary/foreign keys, JOINs, GROUP BY aggregations, window functions, CTEs, and query execution order.",
    whyImportant:
      "SQL underpins transactional databases, analytical warehouses, and metadata-filtered RAG queries (pgvector).",
    prerequisites: ["programming-fundamentals"],
    nextLessons: ["sql-nosql-databases", "acid-mvcc-isolation", "indexing-query-optimization"],
    alsoReferencedIn: [
      {
        domainId: "core-engineering",
        stageId: "core-data-db",
        contextNote: "Prerequisite for DB & Data Engineering."
      }
    ],
    tags: ["sql", "postgres", "joins", "cte"]
  },
  {
    id: "operating-systems-processes",
    title: "Operating Systems: Processes, Threads & Memory",
    primaryDomainId: "foundations",
    stageId: "foundations-systems",
    moduleId: "mod-sys-basics",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Process isolation vs shared-memory threads, context switching, virtual memory, file descriptors, and blocking vs non-blocking I/O.",
    whyImportant:
      "Explains why web servers use connection pools, why async I/O scales concurrency, and how containers isolate workloads.",
    prerequisites: ["programming-fundamentals"],
    nextLessons: ["docker-kubernetes", "concurrency-parallelism", "memory-cpu-fundamentals"],
    alsoReferencedIn: [
      {
        domainId: "system-design",
        stageId: "sd-stage-1",
        contextNote: "Maps directly to System Design Stage 1 execution model."
      }
    ],
    tags: ["os", "processes", "threads", "memory", "io"]
  },
  {
    id: "computer-networking",
    title: "Computer Networking Fundamentals",
    primaryDomainId: "foundations",
    stageId: "foundations-systems",
    moduleId: "mod-sys-basics",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "IP addressing, DNS resolution, TCP 3-way handshake vs UDP, TLS encryption, ports, and latency budgets.",
    whyImportant:
      "Every API call, database connection, load balancer, and distributed consensus round-trip travels over TCP/IP.",
    prerequisites: ["operating-systems-processes"],
    nextLessons: ["http-dns-tcp-lifecycle", "api-development", "load-balancing"],
    alsoReferencedIn: [
      {
        domainId: "system-design",
        stageId: "sd-stage-1",
        contextNote: "First step in Networking -> HTTP -> APIs -> Distributed Systems."
      }
    ],
    legacyHref: "/system-design/fundamentals?topic=tcp-vs-udp",
    tags: ["networking", "tcp", "udp", "dns", "tls"]
  },
  {
    id: "linux-command-line",
    title: "Linux & Command Line Essentials",
    primaryDomainId: "foundations",
    stageId: "foundations-systems",
    moduleId: "mod-sys-basics",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Shell navigation, pipes, stdin/stdout, permissions, systemd services, curl/dig/ss networking diagnostics, and process inspection.",
    whyImportant:
      "Production servers, Docker containers, CI runners, and cloud VMs all run Linux.",
    prerequisites: ["operating-systems-processes"],
    nextLessons: ["docker-kubernetes", "cicd-devops"],
    tags: ["linux", "cli", "bash", "debugging"]
  },
  {
    id: "git-version-control",
    title: "Git & Version Control Workflows",
    primaryDomainId: "foundations",
    stageId: "foundations-systems",
    moduleId: "mod-sys-basics",
    status: "planned",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    summary:
      "Commits as content-addressed snapshots, branching, rebasing vs merging, pull requests, and CI hooks.",
    whyImportant:
      "Enables team collaboration, reproducible rollbacks, prompt/eval versioning, and GitOps.",
    prerequisites: ["programming-fundamentals"],
    nextLessons: ["cicd-devops"],
    tags: ["git", "version-control", "collaboration"]
  },
  {
    id: "math-statistics-basics",
    title: "Basic Mathematics & Statistics for AI & Systems",
    primaryDomainId: "foundations",
    stageId: "foundations-systems",
    moduleId: "mod-sys-basics",
    status: "planned",
    estimatedMinutes: 30,
    difficulty: "Beginner",
    summary:
      "Vectors and dot products/cosine similarity, probability distributions, percentiles (p50/p95/p99), and basic linear algebra.",
    whyImportant:
      "Powers embedding similarity search, LLM temperature/sampling, ML loss functions, and SLA latency percentiles.",
    prerequisites: ["python-fundamentals"],
    nextLessons: ["ai-ml-dl-foundations", "embeddings-vector-space", "requirements-capacity-estimation"],
    alsoReferencedIn: [
      {
        domainId: "ai-engineering",
        stageId: "ai-stage-1",
        contextNote: "Math intuition behind vectors, probabilities & eval metrics."
      }
    ],
    tags: ["math", "statistics", "vectors", "percentiles"]
  },

  // ================= 02. CORE ENGINEERING =================
  {
    id: "backend-architecture",
    title: "Backend Engineering Architecture",
    primaryDomainId: "core-engineering",
    stageId: "core-backend-api",
    moduleId: "mod-backend-apis",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Layered service structure, request validation, idempotency keys, background workers, and structured observability.",
    whyImportant:
      "Turns isolated scripts into reliable multi-user services that survive retries, spikes, and partial failures.",
    prerequisites: ["python-fundamentals", "sql-fundamentals", "computer-networking"],
    nextLessons: ["api-development", "auth-oauth-jwt", "load-balancing"],
    legacyHref: "/backend",
    tags: ["backend", "idempotency", "workers", "slos"]
  },
  {
    id: "api-development",
    title: "API Development (REST, GraphQL & gRPC)",
    primaryDomainId: "core-engineering",
    stageId: "core-backend-api",
    moduleId: "mod-backend-apis",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Designing resource-oriented REST APIs, flexible GraphQL schemas, and high-throughput Protobuf gRPC contracts.",
    whyImportant:
      "APIs are the contract boundary between frontends, microservices, mobile apps, and AI tool calls.",
    prerequisites: ["http-dns-tcp-lifecycle", "backend-architecture"],
    nextLessons: ["auth-oauth-jwt", "api-gateways-rate-limiting", "monolith-vs-microservices"],
    alsoReferencedIn: [
      {
        domainId: "system-design",
        stageId: "sd-stage-1",
        contextNote: "Bridge between HTTP transport and HLD API Gateways."
      }
    ],
    legacyHref: "/system-design/fundamentals?topic=rest-graphql-grpc",
    tags: ["rest", "graphql", "grpc", "api"]
  },
  {
    id: "auth-oauth-jwt",
    title: "Authentication & Authorization (OAuth2, OIDC & JWT)",
    primaryDomainId: "core-engineering",
    stageId: "core-backend-api",
    moduleId: "mod-backend-apis",
    status: "implemented",
    estimatedMinutes: 20,
    difficulty: "Intermediate",
    summary:
      "Stateless JWT verification vs opaque sessions, OAuth2 Authorization Code + PKCE, RBAC/ACL enforcement, and rotation.",
    whyImportant:
      "Secures API gateways, multi-tenant databases, and RAG vector ACL filters against unauthorized data leaks.",
    prerequisites: ["api-development"],
    nextLessons: ["api-gateways-rate-limiting", "vector-databases-hnsw"],
    legacyHref: "/system-design/fundamentals?topic=auth-oauth-jwt",
    tags: ["auth", "oauth2", "jwt", "security"]
  },
  {
    id: "frontend-architecture",
    title: "Frontend Architecture (React, Next.js & Performance)",
    primaryDomainId: "core-engineering",
    stageId: "core-backend-api",
    moduleId: "mod-backend-apis",
    status: "implemented",
    estimatedMinutes: 20,
    difficulty: "Intermediate",
    summary:
      "SSR/SSG/CSR rendering boundaries, state colocation, design tokens, accessibility, and Core Web Vitals.",
    whyImportant:
      "Equips engineers to build responsive dashboards, streaming AI interfaces, and fast client applications.",
    prerequisites: ["javascript-typescript-fundamentals", "api-development"],
    nextLessons: ["structured-outputs-streaming"],
    legacyHref: "/frontend",
    tags: ["frontend", "react", "nextjs", "web-vitals"]
  },
  {
    id: "sql-nosql-databases",
    title: "SQL vs. NoSQL Databases",
    primaryDomainId: "core-engineering",
    stageId: "core-data-db",
    moduleId: "mod-data-eng",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Compare relational engines (PostgreSQL) against Document, Key-Value, Wide-Column, and Graph stores by access pattern and consistency.",
    whyImportant:
      "Choosing the wrong storage engine creates painful migrations and consistency bugs as traffic grows.",
    prerequisites: ["sql-fundamentals"],
    nextLessons: ["acid-mvcc-isolation", "indexing-query-optimization", "partitioning-sharding"],
    alsoReferencedIn: [
      {
        domainId: "system-design",
        stageId: "sd-stage-2",
        contextNote: "Entry point for System Design Stage 2: Database Engineering."
      }
    ],
    tags: ["sql", "nosql", "postgres", "dynamodb"]
  },
  {
    id: "database-engineering-core",
    title: "Database Engineering & OLTP vs. OLAP",
    primaryDomainId: "core-engineering",
    stageId: "core-data-db",
    moduleId: "mod-data-eng",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Row-oriented transactional OLTP vs columnar analytical OLAP workloads, connection pooling, and schema evolution.",
    whyImportant:
      "Prevents analytical queries from taking down production transactional databases.",
    prerequisites: ["sql-nosql-databases"],
    nextLessons: ["data-warehousing", "indexing-query-optimization"],
    legacyHref: "/data",
    tags: ["oltp", "olap", "database", "pooling"]
  },
  {
    id: "data-warehousing",
    title: "Data Warehousing & Dimensional Modeling",
    primaryDomainId: "core-engineering",
    stageId: "core-data-db",
    moduleId: "mod-data-eng",
    status: "planned",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "Star & snowflake schemas, fact vs dimension tables, Parquet/Iceberg lakehouse tables, and partition pruning.",
    whyImportant:
      "Makes petabyte-scale business reporting and ML feature generation fast and affordable.",
    prerequisites: ["database-engineering-core"],
    nextLessons: ["etl-elt-pipelines"],
    tags: ["warehouse", "dimensional-modeling", "parquet", "iceberg"]
  },
  {
    id: "etl-elt-pipelines",
    title: "ETL / ELT & Idempotent Data Pipelines",
    primaryDomainId: "core-engineering",
    stageId: "core-data-db",
    moduleId: "mod-data-eng",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Designing deterministic batch pipelines, partition overwrites, merge/upsert keys, Change Data Capture (CDC), and data quality contracts.",
    whyImportant:
      "Ensures retries and backfills never duplicate financial metrics or corrupt RAG knowledge indexes.",
    prerequisites: ["database-engineering-core"],
    nextLessons: ["batch-stream-processing", "document-ingestion-chunking"],
    legacyHref: "/data",
    tags: ["etl", "elt", "cdc", "idempotency"]
  },
  {
    id: "batch-stream-processing",
    title: "Batch vs. Stream Processing & Backpressure",
    primaryDomainId: "core-engineering",
    stageId: "core-data-db",
    moduleId: "mod-data-eng",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Bounded batch jobs vs continuous event streams, tumbling/sliding windows, watermarking for late events, and consumer lag.",
    whyImportant:
      "Powers real-time fraud scoring, live telemetry aggregation, and fresh streaming RAG indexing.",
    prerequisites: ["etl-elt-pipelines"],
    nextLessons: ["message-queues-event-driven", "kafka-event-streaming"],
    legacyHref: "/data",
    tags: ["streaming", "batch", "backpressure", "windows"]
  },
  {
    id: "cloud-computing-basics",
    title: "Cloud Computing (AWS, Azure & GCP)",
    primaryDomainId: "core-engineering",
    stageId: "core-cloud-devops",
    moduleId: "mod-cloud-ops",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Regions, Availability Zones, IAM least privilege, VPC networking, object storage (S3/GCS), and managed compute trade-offs.",
    whyImportant:
      "Provides the physical isolation and managed primitives behind multi-AZ high availability.",
    prerequisites: ["computer-networking"],
    nextLessons: ["docker-kubernetes", "infrastructure-as-code"],
    tags: ["cloud", "aws", "gcp", "azure", "vpc"]
  },
  {
    id: "docker-kubernetes",
    title: "Docker & Kubernetes Fundamentals",
    primaryDomainId: "core-engineering",
    stageId: "core-cloud-devops",
    moduleId: "mod-cloud-ops",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "Linux namespaces/cgroups, multi-stage Dockerfiles, Pods, Deployments, Services, health probes, and horizontal pod autoscaling.",
    whyImportant:
      "Standardizes packaging and zero-downtime scaling for microservices and GPU model-serving workers.",
    prerequisites: ["operating-systems-processes", "computer-networking"],
    nextLessons: ["cicd-devops", "horizontal-vertical-scaling", "model-serving-latency"],
    tags: ["docker", "kubernetes", "containers", "autoscaling"]
  },
  {
    id: "cicd-devops",
    title: "CI/CD Pipelines & DevOps Practices",
    primaryDomainId: "core-engineering",
    stageId: "core-cloud-devops",
    moduleId: "mod-cloud-ops",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Automated test/lint gates, canary & blue-green rollouts, artifact signing, and automated rollbacks.",
    whyImportant:
      "Reduces deployment risk for both backend APIs and AI prompt/eval regression gates.",
    prerequisites: ["docker-kubernetes", "git-version-control"],
    nextLessons: ["infrastructure-as-code", "ai-evals-hallucination"],
    tags: ["cicd", "devops", "canary", "blue-green"]
  },
  {
    id: "infrastructure-as-code",
    title: "Infrastructure as Code (Terraform / Pulumi)",
    primaryDomainId: "core-engineering",
    stageId: "core-cloud-devops",
    moduleId: "mod-cloud-ops",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Declarative cloud state, state locking, drift detection, modular environments, and reproducible provisioning.",
    whyImportant:
      "Eliminates brittle manual console clicks across staging and production clusters.",
    prerequisites: ["cloud-computing-basics", "cicd-devops"],
    nextLessons: ["reliability-observability-ha"],
    tags: ["iac", "terraform", "cloud"]
  },

  // ================= 03. SYSTEM DESIGN =================
  {
    id: "http-dns-tcp-lifecycle",
    title: "HTTP, HTTPS, DNS & Request Lifecycle",
    primaryDomainId: "system-design",
    stageId: "sd-stage-1",
    moduleId: "mod-sd-cs",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "End-to-end trace of what happens when you type a URL: DNS hierarchy, TCP 3-way handshake, TLS 1.3, reverse proxy, cache, and DB.",
    whyImportant:
      "Gives you a concrete latency and failure-point checklist for every distributed request.",
    prerequisites: ["computer-networking"],
    nextLessons: ["api-development", "realtime-protocols-sse-ws", "load-balancing"],
    legacyHref: "/system-design/fundamentals?topic=url-to-browser-milestone",
    tags: ["http", "https", "dns", "tcp", "tls"]
  },
  {
    id: "realtime-protocols-sse-ws",
    title: "Client-Server & Realtime Transport (Polling, SSE, WebSockets)",
    primaryDomainId: "system-design",
    stageId: "sd-stage-1",
    moduleId: "mod-sd-cs",
    status: "implemented",
    estimatedMinutes: 20,
    difficulty: "Intermediate",
    summary:
      "Compare short/long polling, Server-Sent Events (SSE) for AI token streaming, and bidirectional WebSockets for live chat.",
    whyImportant:
      "Choosing SSE vs WebSockets directly impacts load balancer timeouts, memory, and horizontal scaling.",
    prerequisites: ["http-dns-tcp-lifecycle"],
    nextLessons: ["case-whatsapp-chat", "structured-outputs-streaming"],
    legacyHref: "/system-design/fundamentals?topic=realtime-transport",
    tags: ["sse", "websockets", "polling", "realtime"]
  },
  {
    id: "concurrency-parallelism",
    title: "Concurrency, Parallelism & Async I/O",
    primaryDomainId: "system-design",
    stageId: "sd-stage-1",
    moduleId: "mod-sd-cs",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Event loops vs thread pools vs multiprocessing, GIL trade-offs, backpressure, and lock contention.",
    whyImportant:
      "Determines how many concurrent connections a single API server or LLM gateway can sustain.",
    prerequisites: ["operating-systems-processes"],
    nextLessons: ["concurrency-thread-safety-lld"],
    tags: ["concurrency", "parallelism", "asyncio", "threads"]
  },
  {
    id: "memory-cpu-fundamentals",
    title: "Memory, CPU Cache & Hardware Numbers",
    primaryDomainId: "system-design",
    stageId: "sd-stage-1",
    moduleId: "mod-sd-cs",
    status: "planned",
    estimatedMinutes: 20,
    difficulty: "Intermediate",
    summary:
      "L1/L2 cache vs RAM vs NVMe SSD vs cross-AZ network latencies—the numbers every engineer should know.",
    whyImportant:
      "Anchors back-of-the-envelope capacity and latency calculations in physical reality.",
    prerequisites: ["operating-systems-processes"],
    nextLessons: ["requirements-capacity-estimation", "caching-and-cdns"],
    tags: ["cpu", "ram", "ssd", "latency"]
  },
  {
    id: "acid-mvcc-isolation",
    title: "ACID Transactions, Isolation Levels & MVCC",
    primaryDomainId: "system-design",
    stageId: "sd-stage-2",
    moduleId: "mod-sd-db",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "How databases enforce Atomicity and Isolation without blocking readers using Multi-Version Concurrency Control (MVCC) and Write-Ahead Logging.",
    whyImportant:
      "Prevents double-spends, phantom reads, and lost updates under concurrent writes.",
    prerequisites: ["sql-nosql-databases"],
    nextLessons: ["indexing-query-optimization", "distributed-transactions-saga"],
    legacyHref: "/system-design/fundamentals?topic=acid-normalization",
    tags: ["acid", "mvcc", "wal", "isolation"]
  },
  {
    id: "indexing-query-optimization",
    title: "Indexing (B+ Tree, Hash, LSM) & Query Optimization",
    primaryDomainId: "system-design",
    stageId: "sd-stage-2",
    moduleId: "mod-sd-db",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Compare B+ Trees, Hash indexes, and LSM-trees; composite index column ordering; and reading EXPLAIN ANALYZE plans.",
    whyImportant:
      "A single missing composite index is the #1 cause of production database CPU spikes.",
    prerequisites: ["sql-fundamentals", "sql-nosql-databases"],
    nextLessons: ["partitioning-sharding", "vector-databases-hnsw"],
    legacyHref: "/system-design/fundamentals?topic=btree-hash-indexing",
    tags: ["btree", "indexing", "lsm", "explain"]
  },
  {
    id: "database-replication",
    title: "Database Replication Topologies",
    primaryDomainId: "system-design",
    stageId: "sd-stage-2",
    moduleId: "mod-sd-db",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Single-leader vs multi-leader vs leaderless replication, sync vs async WAL streaming, replication lag, and read-your-writes consistency.",
    whyImportant:
      "Replication scales read throughput and protects against single-node hardware failure.",
    prerequisites: ["acid-mvcc-isolation"],
    nextLessons: ["partitioning-sharding", "cap-pacelc-consistency"],
    tags: ["replication", "read-replicas", "lag"]
  },
  {
    id: "partitioning-sharding",
    title: "Partitioning, Sharding & Consistent Hashing",
    primaryDomainId: "system-design",
    stageId: "sd-stage-2",
    moduleId: "mod-sd-db",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Advanced",
    summary:
      "Range vs hash partitioning, consistent hashing rings with virtual nodes, hot-key mitigation, and avoiding cross-shard joins.",
    whyImportant:
      "Essential when write throughput or dataset size outgrows a single primary database instance.",
    prerequisites: ["indexing-query-optimization"],
    nextLessons: ["cap-pacelc-consistency", "case-url-shortener"],
    legacyHref: "/system-design/hld?study=data-scaling-sharding",
    tags: ["sharding", "partitioning", "consistent-hashing"]
  },
  {
    id: "solid-principles-ood",
    title: "Object-Oriented Design & SOLID Principles",
    primaryDomainId: "system-design",
    stageId: "sd-stage-3",
    moduleId: "mod-sd-lld",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Apply Single Responsibility, Open/Closed, Liskov, Interface Segregation, and Dependency Inversion in Python using Protocols.",
    whyImportant:
      "Keeps business logic decoupled from concrete Redis, Postgres, or LLM vendor SDKs.",
    prerequisites: ["object-oriented-programming"],
    nextLessons: ["design-patterns-python", "concurrency-thread-safety-lld"],
    legacyHref: "/system-design/lld?module=solid-dependency-inversion",
    tags: ["solid", "dependency-injection", "protocols", "lld"]
  },
  {
    id: "design-patterns-python",
    title: "Core Design Patterns (Strategy, Factory, State & Observer)",
    primaryDomainId: "system-design",
    stageId: "sd-stage-3",
    moduleId: "mod-sd-lld",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "Replace brittle if/elif chains and invalid state transitions using Strategy, Factory, State Machine, and Observer patterns in Python.",
    whyImportant:
      "Frequently tested in machine-coding interviews and essential for extensible workflow engines.",
    prerequisites: ["solid-principles-ood"],
    nextLessons: ["concurrency-thread-safety-lld"],
    legacyHref: "/system-design/lld?module=strategy-factory",
    tags: ["design-patterns", "strategy", "factory", "state-machine"]
  },
  {
    id: "uml-class-diagrams",
    title: "UML & Class Diagrams for LLD",
    primaryDomainId: "system-design",
    stageId: "sd-stage-3",
    moduleId: "mod-sd-lld",
    status: "planned",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    summary:
      "Notation for associations, composition vs aggregation, inheritance vs interface implementation, and sequence diagrams.",
    whyImportant:
      "Lets you communicate class boundaries visually before writing a single line of code.",
    prerequisites: ["solid-principles-ood"],
    nextLessons: ["design-patterns-python"],
    tags: ["uml", "class-diagram", "lld"]
  },
  {
    id: "concurrency-thread-safety-lld",
    title: "Thread-Safe LLD: O(1) LRU Cache & Resource Allocator",
    primaryDomainId: "system-design",
    stageId: "sd-stage-3",
    moduleId: "mod-sd-lld",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Advanced",
    summary:
      "Build thread-safe data structures using threading.RLock, doubly linked lists + hash maps, TTL expiry, and allocation invariants.",
    whyImportant:
      "Tests both data structure fluency and race-condition prevention under concurrent threads.",
    prerequisites: ["design-patterns-python", "operating-systems-processes"],
    nextLessons: ["caching-and-cdns"],
    legacyHref: "/system-design/lld?module=lru-cache-ttl",
    tags: ["lru-cache", "locks", "thread-safety", "lld"]
  },
  {
    id: "requirements-capacity-estimation",
    title: "Requirements, SLAs & Capacity Estimation",
    primaryDomainId: "system-design",
    stageId: "sd-stage-4",
    moduleId: "mod-sd-hld",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "The 5-step system design framework: functional/non-functional requirements, QPS/storage math, availability nines, and bottleneck analysis.",
    whyImportant:
      "Prevents jumping blindly into boxes-and-arrows before clarifying scale and latency SLAs.",
    prerequisites: ["http-dns-tcp-lifecycle"],
    nextLessons: ["load-balancing", "caching-and-cdns", "case-url-shortener"],
    legacyHref: "/system-design/hld?study=five-step-design-framework",
    tags: ["capacity-estimation", "sla", "qps", "framework"]
  },
  {
    id: "monolith-vs-microservices",
    title: "Monolithic vs. Microservices Architecture",
    primaryDomainId: "system-design",
    stageId: "sd-stage-4",
    moduleId: "mod-sd-hld",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Modular monoliths vs distributed microservices, bounded contexts, network hops, operational overhead, and when to split.",
    whyImportant:
      "Premature microservices trade simple function calls for distributed network failures.",
    prerequisites: ["backend-architecture", "api-development"],
    nextLessons: ["api-gateways-rate-limiting", "message-queues-event-driven"],
    tags: ["microservices", "monolith", "architecture"]
  },
  {
    id: "load-balancing",
    title: "Load Balancing & L4/L7 Traffic Routing",
    primaryDomainId: "system-design",
    stageId: "sd-stage-4",
    moduleId: "mod-sd-hld",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "L4 vs L7 load balancers, Round Robin, Least Connections, consistent hashing, active health checks, and TLS termination.",
    whyImportant:
      "Distributes traffic safely across stateless servers and enables zero-downtime deploys.",
    prerequisites: ["http-dns-tcp-lifecycle", "requirements-capacity-estimation"],
    nextLessons: ["caching-and-cdns", "api-gateways-rate-limiting"],
    legacyHref: "/system-design/hld?study=scaling-load-balancing",
    tags: ["load-balancer", "l4", "l7", "health-checks"]
  },
  {
    id: "caching-and-cdns",
    title: "Caching, CDNs & Cache Stampede Prevention",
    primaryDomainId: "system-design",
    stageId: "sd-stage-4",
    moduleId: "mod-sd-hld",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "Edge CDNs, cache-aside vs write-through, eviction policies, hot-key mitigation, and Singleflight request coalescing.",
    whyImportant:
      "Absorbs 90%+ of read traffic before it ever touches your primary database.",
    prerequisites: ["load-balancing", "concurrency-thread-safety-lld"],
    nextLessons: ["api-gateways-rate-limiting", "case-url-shortener"],
    legacyHref: "/system-design/hld?study=caching-cdns-stampede",
    tags: ["redis", "cdn", "cache-aside", "singleflight"]
  },
  {
    id: "api-gateways-rate-limiting",
    title: "API Gateways & Distributed Rate Limiting",
    primaryDomainId: "system-design",
    stageId: "sd-stage-4",
    moduleId: "mod-sd-hld",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Centralized auth, routing, TLS termination, Token Bucket vs Sliding Window algorithms, and atomic Redis Lua limiters.",
    whyImportant:
      "Protects downstream services and expensive LLM endpoints from traffic bursts and abuse.",
    prerequisites: ["api-development", "load-balancing"],
    nextLessons: ["message-queues-event-driven", "fault-tolerance-circuit-breakers"],
    legacyHref: "/system-design/hld?study=rate-limiting-gateways",
    tags: ["api-gateway", "rate-limiter", "token-bucket", "redis"]
  },
  {
    id: "message-queues-event-driven",
    title: "Message Queues & Event-Driven Architecture",
    primaryDomainId: "system-design",
    stageId: "sd-stage-4",
    moduleId: "mod-sd-hld",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Decoupling producers and consumers, at-least-once delivery, idempotent consumers, exponential backoff, DLQs, and backpressure.",
    whyImportant:
      "Turns spiky, slow workloads into smooth asynchronous pipelines without blocking user requests.",
    prerequisites: ["backend-architecture", "batch-stream-processing"],
    nextLessons: ["kafka-event-streaming", "distributed-transactions-saga"],
    legacyHref: "/system-design/hld?study=queues-dlq-backpressure",
    tags: ["queues", "dlq", "event-driven", "async"]
  },
  {
    id: "storage-systems-scaling",
    title: "Storage Systems (Object, Block, File & Time-Series)",
    primaryDomainId: "system-design",
    stageId: "sd-stage-4",
    moduleId: "mod-sd-hld",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Choosing between S3/GCS object stores, EBS block storage, EFS/NFS, and specialized time-series or search indexes.",
    whyImportant:
      "Prevents storing videos or gigabyte blobs inside relational database rows.",
    prerequisites: ["sql-nosql-databases"],
    nextLessons: ["case-youtube-netflix", "case-distributed-file-storage"],
    tags: ["s3", "object-storage", "block-storage"]
  },
  {
    id: "horizontal-vertical-scaling",
    title: "Horizontal vs. Vertical Scaling & Stateless Services",
    primaryDomainId: "system-design",
    stageId: "sd-stage-4",
    moduleId: "mod-sd-hld",
    status: "planned",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    summary:
      "Scale-up hardware limits vs scale-out stateless fleets, externalizing session state, and autoscaling signals.",
    whyImportant:
      "Explains why stateless compute tiers scale easily while stateful databases require careful sharding.",
    prerequisites: ["load-balancing", "docker-kubernetes"],
    nextLessons: ["partitioning-sharding"],
    tags: ["scaling", "stateless", "autoscaling"]
  },
  {
    id: "cap-pacelc-consistency",
    title: "CAP Theorem, PACELC & Consistency Models",
    primaryDomainId: "system-design",
    stageId: "sd-stage-5",
    moduleId: "mod-sd-dist",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Advanced",
    summary:
      "CP vs AP during network partitions, latency-vs-consistency trade-offs (PACELC), quorum math (R+W>N), and eventual vs linearizable consistency.",
    whyImportant:
      "Frames every multi-node database and cross-region replication decision.",
    prerequisites: ["partitioning-sharding"],
    nextLessons: ["consensus-leader-election", "distributed-transactions-saga"],
    legacyHref: "/system-design/hld?study=cap-pacelc-consistency",
    tags: ["cap", "pacelc", "consistency", "quorum"]
  },
  {
    id: "consensus-leader-election",
    title: "Consensus Algorithms, Leader Election & Distributed IDs",
    primaryDomainId: "system-design",
    stageId: "sd-stage-5",
    moduleId: "mod-sd-dist",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Advanced",
    summary:
      "Raft leader election & log replication, split-brain prevention with fencing tokens, and Snowflake 64-bit K-sorted ID generation.",
    whyImportant:
      "Explains how etcd, ZooKeeper, and distributed databases agree on one truth despite node crashes.",
    prerequisites: ["cap-pacelc-consistency"],
    nextLessons: ["distributed-transactions-saga", "fault-tolerance-circuit-breakers"],
    legacyHref: "/system-design/hld?study=consensus-locks-snowflake",
    tags: ["raft", "consensus", "leader-election", "snowflake"]
  },
  {
    id: "distributed-transactions-saga",
    title: "Distributed Transactions, Saga Pattern & Outbox/CDC",
    primaryDomainId: "system-design",
    stageId: "sd-stage-5",
    moduleId: "mod-sd-dist",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Advanced",
    summary:
      "Why 2PC stalls at scale, compensating actions with Sagas, and atomic DB + event publishing via the Transactional Outbox pattern.",
    whyImportant:
      "Solves dual-write corruption across payment, inventory, and notification microservices.",
    prerequisites: ["acid-mvcc-isolation", "message-queues-event-driven", "cap-pacelc-consistency"],
    nextLessons: ["case-ecommerce-platform", "fault-tolerance-circuit-breakers"],
    legacyHref: "/system-design/hld?study=saga-outbox-cdc-multiregion",
    tags: ["saga", "outbox", "cdc", "distributed-transactions"]
  },
  {
    id: "kafka-event-streaming",
    title: "Kafka & Distributed Event Streaming",
    primaryDomainId: "system-design",
    stageId: "sd-stage-5",
    moduleId: "mod-sd-dist",
    status: "planned",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "Append-only partitioned commit logs, consumer groups, offset commits, ISR replication, and stream replay.",
    whyImportant:
      "Backbone of high-throughput event pipelines, click telemetry, and CDC replication.",
    prerequisites: ["message-queues-event-driven", "batch-stream-processing"],
    nextLessons: ["case-realtime-data-platform"],
    tags: ["kafka", "streaming", "partitions", "consumer-groups"]
  },
  {
    id: "fault-tolerance-circuit-breakers",
    title: "Fault Tolerance, Circuit Breakers, Retries & Bulkheads",
    primaryDomainId: "system-design",
    stageId: "sd-stage-5",
    moduleId: "mod-sd-dist",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Preventing cascading failures using bounded timeouts, exponential backoff + full jitter, circuit breaker state machines, and bulkheads.",
    whyImportant:
      "Keeps one slow dependency or LLM provider outage from taking down your entire platform.",
    prerequisites: ["api-gateways-rate-limiting"],
    nextLessons: ["reliability-observability-ha", "ai-tracing-observability"],
    legacyHref: "/system-design/hld?study=fault-tolerance-resilience",
    tags: ["circuit-breaker", "retries", "jitter", "bulkhead"]
  },
  {
    id: "reliability-observability-ha",
    title: "Observability, High Availability & Disaster Recovery",
    primaryDomainId: "system-design",
    stageId: "sd-stage-5",
    moduleId: "mod-sd-dist",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Three pillars (Logs, Metrics, Traces), OpenTelemetry context propagation, RTO vs RPO targets, and active-active multi-region failover.",
    whyImportant:
      "Makes production incidents diagnosable in minutes and defines measurable recovery guarantees.",
    prerequisites: ["fault-tolerance-circuit-breakers"],
    nextLessons: ["ai-tracing-observability"],
    tags: ["observability", "opentelemetry", "ha", "dr"]
  },
  {
    id: "case-url-shortener",
    title: "Case Study: URL Shortener (TinyLink)",
    primaryDomainId: "system-design",
    stageId: "sd-stage-6",
    moduleId: "mod-sd-cases",
    status: "implemented",
    estimatedMinutes: 35,
    difficulty: "Intermediate",
    summary:
      "Design a 100:1 read-heavy URL shortener with Base62 encoding, Postgres range/hash partitioning, Redis Singleflight, 302 redirects, and click telemetry.",
    whyImportant:
      "The canonical system design synthesis covering caching, partitioning, rate limiting, and async analytics.",
    prerequisites: ["caching-and-cdns", "partitioning-sharding", "api-gateways-rate-limiting"],
    nextLessons: ["project-tinylink-shortener", "case-instagram-feed"],
    legacyHref: "/system-design/capstone",
    tags: ["url-shortener", "tinylink", "base62", "case-study"]
  },
  {
    id: "case-whatsapp-chat",
    title: "Case Study: WhatsApp / Real-Time Chat",
    primaryDomainId: "system-design",
    stageId: "sd-stage-6",
    moduleId: "mod-sd-cases",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Advanced",
    summary:
      "Stateful WebSocket gateway routing, presence heartbeats, per-conversation sequence IDs, offline push fan-out, and group messaging.",
    whyImportant:
      "Demonstrates stateful connection routing and strict message ordering across unstable mobile networks.",
    prerequisites: ["realtime-protocols-sse-ws", "partitioning-sharding"],
    nextLessons: ["case-notification-system"],
    legacyHref: "/system-design/hld?study=case-realtime-chat",
    tags: ["whatsapp", "chat", "websockets", "presence"]
  },
  {
    id: "case-youtube-netflix",
    title: "Case Study: YouTube / Netflix Video Streaming",
    primaryDomainId: "system-design",
    stageId: "sd-stage-6",
    moduleId: "mod-sd-cases",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Advanced",
    summary:
      "Chunked uploads, distributed DAG transcoding pipelines (H.264/AV1), HLS/DASH adaptive bitrates, and global edge CDN pre-warming.",
    whyImportant:
      "Separates heavy async media processing from ultra-low-latency global CDN playback.",
    prerequisites: ["caching-and-cdns", "message-queues-event-driven"],
    nextLessons: ["case-instagram-feed"],
    legacyHref: "/system-design/hld?study=case-video-streaming",
    tags: ["youtube", "netflix", "hls", "cdn", "transcoding"]
  },
  {
    id: "case-instagram-feed",
    title: "Case Study: Instagram / Social News Feed",
    primaryDomainId: "system-design",
    stageId: "sd-stage-6",
    moduleId: "mod-sd-cases",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "Hybrid fan-out on write (for normal users) vs fan-out on read (for celebrities), Redis sorted-set timelines, and cursor pagination.",
    whyImportant:
      "Solves the classic celebrity hot-partition problem in social graphs.",
    prerequisites: ["caching-and-cdns", "message-queues-event-driven"],
    nextLessons: ["case-uber-dispatch"],
    legacyHref: "/system-design/hld?study=case-news-feed",
    tags: ["instagram", "news-feed", "fan-out", "cursor-pagination"]
  },
  {
    id: "case-uber-dispatch",
    title: "Case Study: Uber Ride Dispatch & Geospatial Index",
    primaryDomainId: "system-design",
    stageId: "sd-stage-6",
    moduleId: "mod-sd-cases",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Advanced",
    summary:
      "High-frequency driver GPS ingestion, Geohash/H3 spatial cells, ETA matching, distributed trip state machines, and surge pricing windows.",
    whyImportant:
      "Covers spatial indexing and high-churn ephemeral location state.",
    prerequisites: ["partitioning-sharding", "realtime-protocols-sse-ws"],
    nextLessons: ["case-notification-system"],
    legacyHref: "/system-design/hld?study=case-ride-dispatch",
    tags: ["uber", "geohash", "h3", "dispatch"]
  },
  {
    id: "case-notification-system",
    title: "Case Study: Multi-Channel Notification System",
    primaryDomainId: "system-design",
    stageId: "sd-stage-6",
    moduleId: "mod-sd-cases",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Priority queues (OTP vs marketing), user preferences, idempotent deduplication keys, vendor circuit breakers, and DLQs.",
    whyImportant:
      "Classic reliability design preventing duplicate alerts and vendor outages.",
    prerequisites: ["message-queues-event-driven", "fault-tolerance-circuit-breakers"],
    nextLessons: ["case-url-shortener"],
    legacyHref: "/system-design/hld?study=case-notification-system",
    tags: ["notifications", "queues", "deduplication"]
  },
  {
    id: "case-distributed-file-storage",
    title: "Case Study: Distributed File Storage (Dropbox / S3)",
    primaryDomainId: "system-design",
    stageId: "sd-stage-6",
    moduleId: "mod-sd-cases",
    status: "planned",
    estimatedMinutes: 30,
    difficulty: "Advanced",
    summary:
      "Content-addressed 4MB block chunking, deduplication, metadata sync service, delta uploads, and conflict resolution.",
    whyImportant:
      "Separates metadata synchronization from immutable blob storage.",
    prerequisites: ["storage-systems-scaling", "partitioning-sharding"],
    nextLessons: ["case-ecommerce-platform"],
    tags: ["file-storage", "dropbox", "s3", "deduplication"]
  },
  {
    id: "case-ecommerce-platform",
    title: "Case Study: E-Commerce Platform & Flash-Sale Checkout",
    primaryDomainId: "system-design",
    stageId: "sd-stage-6",
    moduleId: "mod-sd-cases",
    status: "planned",
    estimatedMinutes: 35,
    difficulty: "Advanced",
    summary:
      "Catalog search, inventory reservation locks, idempotent payment orchestration, Saga + Outbox, and flash-sale queuing.",
    whyImportant:
      "Combines high-consistency financial/inventory workflows with high-read catalog browsing.",
    prerequisites: ["distributed-transactions-saga", "caching-and-cdns"],
    nextLessons: ["case-realtime-data-platform"],
    tags: ["ecommerce", "inventory", "saga", "payments"]
  },
  {
    id: "case-realtime-data-platform",
    title: "Case Study: Real-Time Data Processing Platform",
    primaryDomainId: "system-design",
    stageId: "sd-stage-6",
    moduleId: "mod-sd-cases",
    status: "planned",
    estimatedMinutes: 35,
    difficulty: "Advanced",
    summary:
      "Clickstream ingestion, Kafka partitioning, Flink windowed aggregations, ClickHouse OLAP serving, and late-event reconciliation.",
    whyImportant:
      "Connects Data Engineering streaming concepts to large-scale distributed architecture.",
    prerequisites: ["kafka-event-streaming", "batch-stream-processing"],
    nextLessons: ["project-event-driven-pipeline"],
    tags: ["realtime-data", "kafka", "olap", "streaming"]
  },

  // ================= 04. AI ENGINEERING =================
  {
    id: "ai-ml-dl-foundations",
    title: "AI vs. Machine Learning vs. Deep Learning",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-1",
    moduleId: "mod-ai-ml",
    status: "implemented",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    summary:
      "Clear boundaries between rule-based AI, classical statistical ML, deep neural networks, and generative foundation models.",
    whyImportant:
      "Helps you pick simple, cheap classifiers or deterministic code instead of forcing an expensive LLM onto every task.",
    prerequisites: ["python-fundamentals"],
    nextLessons: ["neural-networks-basics", "tokenization-and-tokens"],
    tags: ["ai", "ml", "deep-learning", "foundations"]
  },
  {
    id: "supervised-unsupervised-learning",
    title: "Supervised & Unsupervised Learning",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-1",
    moduleId: "mod-ai-ml",
    status: "planned",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    summary:
      "Labeled training pairs vs clustering/dimensionality reduction, train/val/test splits, and preventing data leakage.",
    whyImportant:
      "Explains why held-out evaluation splits are mandatory before trusting any model or fine-tune.",
    prerequisites: ["ai-ml-dl-foundations", "math-statistics-basics"],
    nextLessons: ["regression-classification"],
    tags: ["supervised", "unsupervised", "splits"]
  },
  {
    id: "regression-classification",
    title: "Regression & Classification Models",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-1",
    moduleId: "mod-ai-ml",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Predicting continuous numbers vs discrete classes, logistic decision boundaries, gradient boosted trees, and precision/recall.",
    whyImportant:
      "Often beats LLMs on tabular predictions, fraud scoring, and fast routing guardrails.",
    prerequisites: ["supervised-unsupervised-learning"],
    nextLessons: ["neural-networks-basics"],
    tags: ["regression", "classification", "tabular-ml"]
  },
  {
    id: "neural-networks-basics",
    title: "Neural Networks & Backpropagation Intuition",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-1",
    moduleId: "mod-ai-ml",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Layers, weights, biases, non-linear activations (ReLU/GELU), cross-entropy loss, and gradient descent updates.",
    whyImportant:
      "Demystifies how Transformers learn representations and why fine-tuning updates weight matrices.",
    prerequisites: ["ai-ml-dl-foundations"],
    nextLessons: ["tokenization-and-tokens", "embeddings-vector-space", "attention-transformer-architecture"],
    tags: ["neural-networks", "backpropagation", "gradient-descent"]
  },
  {
    id: "training-vs-inference",
    title: "Training vs. Inference Workloads",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-1",
    moduleId: "mod-ai-ml",
    status: "planned",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    summary:
      "Compute/VRAM profiles of pre-training & fine-tuning vs latency-sensitive KV-cached autoregressive inference.",
    whyImportant:
      "Explains why output tokens cost 3–5x more than input tokens and why batching matters.",
    prerequisites: ["neural-networks-basics"],
    nextLessons: ["how-llms-generate", "model-serving-latency"],
    tags: ["training", "inference", "gpu", "kv-cache"]
  },
  {
    id: "ml-model-evaluation",
    title: "Model Evaluation Metrics (Accuracy, Precision, Recall, F1)",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-1",
    moduleId: "mod-ai-ml",
    status: "planned",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    summary:
      "Confusion matrices, why accuracy misleads on imbalanced classes, Recall@K for retrieval, and ROC-AUC.",
    whyImportant:
      "Same precision/recall trade-offs govern RAG retrieval and LLM guardrail classifiers.",
    prerequisites: ["supervised-unsupervised-learning"],
    nextLessons: ["retrieval-evaluation", "ai-evals-hallucination"],
    tags: ["evaluation", "precision", "recall", "f1"]
  },
  {
    id: "tokenization-and-tokens",
    title: "Tokenization, BPE & Token Economics",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-2",
    moduleId: "mod-ai-trans",
    status: "implemented",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    summary:
      "How Byte-Pair Encoding turns strings and code into integer token IDs, why JSON inflates tokens, and pre-flight counting.",
    whyImportant:
      "Latency, context capacity, and API unit economics all scale directly with token counts.",
    prerequisites: ["neural-networks-basics"],
    nextLessons: ["embeddings-vector-space", "attention-transformer-architecture"],
    legacyHref: "/ai/glossary?term=tokens",
    tags: ["tokens", "bpe", "tokenizer", "cost"]
  },
  {
    id: "embeddings-vector-space",
    title: "Embeddings & Semantic Vector Space",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-2",
    moduleId: "mod-ai-trans",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Dense semantic vectors, cosine similarity, model compatibility constraints, and when dense embeddings miss exact IDs.",
    whyImportant:
      "Core representation layer powering semantic search, RAG retrieval, clustering, and duplicate detection.",
    prerequisites: ["tokenization-and-tokens"],
    nextLessons: ["attention-transformer-architecture", "vector-databases-hnsw", "rag-architecture-pipeline"],
    legacyHref: "/ai/glossary?term=embeddings",
    tags: ["embeddings", "cosine-similarity", "vectors"]
  },
  {
    id: "attention-transformer-architecture",
    title: "Attention, Self-Attention & Transformer Architecture",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-2",
    moduleId: "mod-ai-trans",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "Query/Key/Value projections, scaled dot-product self-attention, multi-head attention, positional encodings, and decoder blocks.",
    whyImportant:
      "Explains quadratic context attention cost, KV caching, and why middle-of-context facts can blur.",
    prerequisites: ["tokenization-and-tokens", "embeddings-vector-space"],
    nextLessons: ["how-llms-generate", "context-windows-engineering"],
    tags: ["transformers", "attention", "self-attention", "qkv"]
  },
  {
    id: "how-llms-generate",
    title: "How LLMs Generate Responses (Autoregression & Sampling)",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-2",
    moduleId: "mod-ai-trans",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Stateless next-token probability distributions, logits, temperature scaling, top-k/top-p sampling, and KV cache decoding.",
    whyImportant:
      "Clarifies why LLM APIs have no built-in memory and why temperature=0.0 matters for JSON/classification.",
    prerequisites: ["attention-transformer-architecture"],
    nextLessons: ["prompt-engineering-system-prompts", "context-windows-engineering"],
    legacyHref: "/ai/glossary?term=llm",
    tags: ["llm", "sampling", "temperature", "stateless"]
  },
  {
    id: "llm-models-landscape",
    title: "LLM Model Landscape (Gemini, Claude, OpenAI & Open-Weights)",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-3",
    moduleId: "mod-ai-llm",
    status: "planned",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    summary:
      "Routing between frontier reasoning models, fast Flash/mini models, and self-hosted open-weights models (Llama, Qwen, Mistral).",
    whyImportant:
      "Model routing cuts latency and cost by 5–10x without hurting task accuracy.",
    prerequisites: ["how-llms-generate"],
    nextLessons: ["prompt-engineering-system-prompts"],
    tags: ["models", "gemini", "claude", "openai", "open-source"]
  },
  {
    id: "prompt-engineering-system-prompts",
    title: "Prompt Engineering & System Prompts",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-3",
    moduleId: "mod-ai-llm",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    summary:
      "Versioned prompt templates, instruction hierarchy, XML/Markdown delimiters against injection, and few-shot edge-case examples.",
    whyImportant:
      "Step 1 of every AI feature—solves 70% of reliability issues before touching RAG or fine-tuning.",
    prerequisites: ["how-llms-generate"],
    nextLessons: ["context-windows-engineering", "structured-outputs-streaming"],
    legacyHref: "/ai/glossary?term=prompt-engineering",
    tags: ["prompts", "few-shot", "system-prompt", "delimiters"]
  },
  {
    id: "context-windows-engineering",
    title: "Context Windows & Runtime Context Engineering",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-3",
    moduleId: "mod-ai-llm",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Allocating token budgets across instructions, tool schemas, retrieved chunks, and rolling history summaries.",
    whyImportant:
      "Prevents noisy context bloat, tool confusion, and silent truncation in long sessions.",
    prerequisites: ["prompt-engineering-system-prompts"],
    nextLessons: ["function-calling-tools", "rag-architecture-pipeline"],
    legacyHref: "/ai/glossary?term=context-engineering",
    tags: ["context-window", "context-engineering", "memory-budget"]
  },
  {
    id: "function-calling-tools",
    title: "Function Calling & Typed Tool Execution",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-3",
    moduleId: "mod-ai-llm",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Passing JSON Schema tool definitions, handling model tool-call payloads, executing validated backend logic, and returning results.",
    whyImportant:
      "Connects stateless LLMs safely to live databases, calculators, and external APIs.",
    prerequisites: ["context-windows-engineering", "api-development"],
    nextLessons: ["structured-outputs-streaming", "agent-architecture-workflows", "mcp-model-context-protocol"],
    legacyHref: "/ai/glossary?term=function-calling",
    tags: ["function-calling", "tools", "json-schema"]
  },
  {
    id: "structured-outputs-streaming",
    title: "Structured Outputs (Pydantic/Zod) & Streaming Responses",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-3",
    moduleId: "mod-ai-llm",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Schema-constrained token decoding for guaranteed JSON types alongside SSE token streaming for snappy UX.",
    whyImportant:
      "Eliminates brittle regex JSON parsing at AI-to-code boundaries while keeping UI latency responsive.",
    prerequisites: ["prompt-engineering-system-prompts", "realtime-protocols-sse-ws"],
    nextLessons: ["rag-architecture-pipeline", "ai-evals-hallucination"],
    legacyHref: "/ai/glossary?term=structured-outputs",
    tags: ["structured-outputs", "pydantic", "zod", "streaming"]
  },
  {
    id: "document-ingestion-chunking",
    title: "Document Ingestion, Parsing & Chunking Strategies",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-4",
    moduleId: "mod-ai-rag",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Parsing PDFs/Markdown/tables cleanly, structure-aware ~300–600 token chunking, overlap, and contextual breadcrumb headers.",
    whyImportant:
      "Poor parsing and blind character slicing break more RAG systems than the LLM itself.",
    prerequisites: ["embeddings-vector-space", "etl-elt-pipelines"],
    nextLessons: ["vector-databases-hnsw", "rag-architecture-pipeline"],
    legacyHref: "/ai/glossary?term=chunking",
    tags: ["chunking", "parsing", "ingestion", "metadata"]
  },
  {
    id: "vector-databases-hnsw",
    title: "Vector Databases, HNSW Indexes & Metadata ACLs",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-4",
    moduleId: "mod-ai-rag",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Approximate Nearest Neighbor (HNSW/IVF) indexes, pgvector vs Qdrant/Pinecone, and strict tenant/ACL filtering.",
    whyImportant:
      "Delivers sub-50ms semantic search while preventing cross-tenant private document leaks.",
    prerequisites: ["embeddings-vector-space", "indexing-query-optimization", "auth-oauth-jwt"],
    nextLessons: ["rag-architecture-pipeline", "hybrid-search-reranking"],
    legacyHref: "/ai/glossary?term=vector-db",
    tags: ["vector-db", "pgvector", "hnsw", "acl"]
  },
  {
    id: "rag-architecture-pipeline",
    title: "RAG Architecture: End-to-End Grounded Generation",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-4",
    moduleId: "mod-ai-rag",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "The complete RAG pipeline: Documents → Parsing → Chunking → Embeddings → Vector DB → Retrieval → LLM → Cited Response.",
    whyImportant:
      "Bridges stateless LLMs with fresh, private, auditable enterprise knowledge without retraining weights.",
    prerequisites: ["document-ingestion-chunking", "vector-databases-hnsw", "context-windows-engineering"],
    nextLessons: ["hybrid-search-reranking", "advanced-agentic-rag", "project-production-rag-assistant"],
    legacyHref: "/ai/glossary?term=rag",
    tags: ["rag", "citations", "grounding", "pipeline"]
  },
  {
    id: "hybrid-search-reranking",
    title: "Hybrid Search (BM25 + Dense RRF) & Cross-Encoder Reranking",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-4",
    moduleId: "mod-ai-rag",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Combining exact lexical search (BM25) with dense vectors via Reciprocal Rank Fusion, then reranking top-40 candidates down to top-5.",
    whyImportant:
      "Fixes exact error-code/SKU misses and removes noisy distractors before prompt assembly.",
    prerequisites: ["rag-architecture-pipeline"],
    nextLessons: ["advanced-agentic-rag", "ai-evals-hallucination"],
    legacyHref: "/ai/glossary?term=hybrid-search",
    tags: ["hybrid-search", "bm25", "rrf", "reranking"]
  },
  {
    id: "advanced-agentic-rag",
    title: "Advanced & Agentic RAG",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-4",
    moduleId: "mod-ai-rag",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Advanced",
    summary:
      "Query decomposition, multi-backend routing (Vector + SQL + API), sufficiency grading, and bounded self-correcting retrieval.",
    whyImportant:
      "Solves multi-hop questions spanning multiple documents and structured databases.",
    prerequisites: ["hybrid-search-reranking", "function-calling-tools"],
    nextLessons: ["agent-architecture-workflows"],
    legacyHref: "/ai/glossary?term=agentic-rag",
    tags: ["agentic-rag", "query-rewrite", "multi-hop"]
  },
  {
    id: "graph-rag",
    title: "Graph RAG (Knowledge Graphs + Vector Retrieval)",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-4",
    moduleId: "mod-ai-rag",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Advanced",
    summary:
      "Entity/relationship extraction into knowledge graphs for global sensemaking and relational traversal alongside vector chunks.",
    whyImportant:
      "Answers corpus-wide synthesis questions that flat top-k chunk retrieval misses.",
    prerequisites: ["advanced-agentic-rag"],
    nextLessons: ["retrieval-evaluation"],
    tags: ["graph-rag", "knowledge-graph", "entities"]
  },
  {
    id: "retrieval-evaluation",
    title: "Retrieval Evaluation (Recall@K, MRR, NDCG)",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-4",
    moduleId: "mod-ai-rag",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Isolating retriever precision/recall from generator faithfulness using Recall@K, Mean Reciprocal Rank, and golden query sets.",
    whyImportant:
      "Proves whether a bad RAG answer failed in search or in generation.",
    prerequisites: ["hybrid-search-reranking", "ml-model-evaluation"],
    nextLessons: ["ai-evals-hallucination"],
    tags: ["recall@k", "mrr", "ndcg", "rag-evals"]
  },
  {
    id: "agent-architecture-workflows",
    title: "AI Workflows vs. Autonomous Agent Architectures",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-5",
    moduleId: "mod-ai-agents",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Choosing deterministic developer-coded DAGs vs bounded LLM tool loops (`MAX_STEPS`), routing, and parallel fan-out.",
    whyImportant:
      "Prevents shipping slow, unpredictable autonomous loops when a 3-step workflow works better.",
    prerequisites: ["function-calling-tools", "rag-architecture-pipeline"],
    nextLessons: ["mcp-model-context-protocol", "multi-agent-systems", "human-in-the-loop-orchestration"],
    legacyHref: "/ai/glossary?term=workflow-vs-agent",
    tags: ["agents", "workflows", "react", "bounded-loop"]
  },
  {
    id: "agent-memory-planning",
    title: "Agent Memory & Planning Patterns (ReAct, Plan-and-Execute)",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-5",
    moduleId: "mod-ai-agents",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Advanced",
    summary:
      "Short-term scratchpads, episodic/semantic long-term memory, ReAct interleaving, and explicit plan-verify-execute loops.",
    whyImportant:
      "Prevents long-running agents from forgetting earlier discoveries or drifting off-goal.",
    prerequisites: ["agent-architecture-workflows"],
    nextLessons: ["multi-agent-systems"],
    tags: ["agent-memory", "react", "planning"]
  },
  {
    id: "multi-agent-systems",
    title: "Multi-Agent Orchestration & Context Isolation",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-5",
    moduleId: "mod-ai-agents",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Advanced",
    summary:
      "Splitting Researcher, Implementer, and Auditor roles with isolated context windows, bounded toolsets, and typed handoffs.",
    whyImportant:
      "Avoids tool overload (>20 schemas) and conflicting system instructions inside one agent.",
    prerequisites: ["agent-architecture-workflows"],
    nextLessons: ["mcp-model-context-protocol", "human-in-the-loop-orchestration"],
    legacyHref: "/ai/glossary?term=multi-agent",
    tags: ["multi-agent", "orchestration", "handoffs"]
  },
  {
    id: "mcp-model-context-protocol",
    title: "MCP (Model Context Protocol)",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-5",
    moduleId: "mod-ai-agents",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Open JSON-RPC client-server standard (`tools/list`, `resources/list`, `prompts/list`) connecting AI hosts to reusable tool servers.",
    whyImportant:
      "Write a Postgres, Jira, or GitHub integration once and reuse it across IDEs, CLIs, and agents.",
    prerequisites: ["function-calling-tools", "api-development"],
    nextLessons: ["human-in-the-loop-orchestration", "guardrails-ai-security"],
    legacyHref: "/ai/glossary?term=mcp",
    tags: ["mcp", "json-rpc", "tools", "protocol"]
  },
  {
    id: "human-in-the-loop-orchestration",
    title: "Human-in-the-Loop (HITL) & Durable Workflow Orchestration",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-5",
    moduleId: "mod-ai-agents",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Risk-tiering tools (`READ_ONLY` vs `HIGH_RISK`), pausing workflows for diff approval, and turning human edits into eval fixtures.",
    whyImportant:
      "Mandatory safety gate before agents send external emails, issue refunds, or mutate production state.",
    prerequisites: ["agent-architecture-workflows"],
    nextLessons: ["guardrails-ai-security", "ai-evals-hallucination"],
    legacyHref: "/ai/glossary?term=hitl",
    tags: ["hitl", "approvals", "orchestration"]
  },
  {
    id: "agent-frameworks-comparison",
    title: "Agent Frameworks & Durable Runtimes",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-5",
    moduleId: "mod-ai-agents",
    status: "planned",
    estimatedMinutes: 20,
    difficulty: "Intermediate",
    summary:
      "When to use raw SDK loops vs typed frameworks (PydanticAI, AI SDK, LangGraph, durable Workflows).",
    whyImportant:
      "Prevents heavy framework lock-in when a 40-line loop suffices, and identifies when durable replay is needed.",
    prerequisites: ["multi-agent-systems"],
    nextLessons: ["ai-tracing-observability"],
    tags: ["frameworks", "langgraph", "pydantic-ai"]
  },
  {
    id: "fine-tuning-lora",
    title: "Fine-Tuning & LoRA Distillation",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-6",
    moduleId: "mod-ai-prod",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Advanced",
    summary:
      "Supervised Fine-Tuning (SFT) & parameter-efficient LoRA to teach strict syntax, tone, or distill smaller fast models.",
    whyImportant:
      "Step 3 after prompting & RAG—cuts prompt size and boosts accuracy on proprietary DSLs, not live facts.",
    prerequisites: ["prompt-engineering-system-prompts", "rag-architecture-pipeline"],
    nextLessons: ["ai-evals-hallucination"],
    legacyHref: "/ai/glossary?term=fine-tuning",
    tags: ["fine-tuning", "lora", "sft", "distillation"]
  },
  {
    id: "model-serving-latency",
    title: "Model Serving & Latency Optimization",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-6",
    moduleId: "mod-ai-prod",
    status: "planned",
    estimatedMinutes: 25,
    difficulty: "Advanced",
    summary:
      "vLLM continuous batching, PagedAttention, TTFT vs TPOT metrics, prompt caching, quantization, and speculative decoding.",
    whyImportant:
      "Controls real-time perceived speed and GPU saturation in production deployments.",
    prerequisites: ["training-vs-inference", "docker-kubernetes"],
    nextLessons: ["token-cost-optimization"],
    tags: ["serving", "vllm", "latency", "ttft"]
  },
  {
    id: "ai-evals-hallucination",
    title: "AI Evaluations & Hallucination Mitigation",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-6",
    moduleId: "mod-ai-prod",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "Golden datasets, deterministic assertions + binary LLM-as-a-judge faithfulness checks, and CI regression gates.",
    whyImportant:
      "Replaces 'looks good to me' vibes with measurable accuracy before prompt or model upgrades ship.",
    prerequisites: ["rag-architecture-pipeline", "structured-outputs-streaming"],
    nextLessons: ["guardrails-ai-security", "ai-tracing-observability"],
    legacyHref: "/ai/glossary?term=evals",
    tags: ["evals", "hallucination", "ci", "faithfulness"]
  },
  {
    id: "guardrails-ai-security",
    title: "Guardrails & AI Security (PII, Prompt Injection)",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-6",
    moduleId: "mod-ai-prod",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Pre-LLM PII/secret redaction, prompt injection defense, least-privilege tool boundaries, and post-LLM citation verification.",
    whyImportant:
      "Polite system prompts are not security boundaries; layered deterministic checks protect user data and tools.",
    prerequisites: ["human-in-the-loop-orchestration", "auth-oauth-jwt"],
    nextLessons: ["ai-tracing-observability"],
    legacyHref: "/ai/glossary?term=guardrails",
    tags: ["guardrails", "security", "pii", "prompt-injection"]
  },
  {
    id: "ai-tracing-observability",
    title: "AI Tracing, Observability & Production Monitoring",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-6",
    moduleId: "mod-ai-prod",
    status: "implemented",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    summary:
      "Hierarchical OpenTelemetry spans across retrieve, rerank, tool_call, and llm_generate with token cost and user feedback loops.",
    whyImportant:
      "Shows immediately whether a bad answer came from retrieval failure, tool timeout, or LLM drift.",
    prerequisites: ["ai-evals-hallucination", "fault-tolerance-circuit-breakers"],
    nextLessons: ["project-production-rag-assistant"],
    legacyHref: "/ai/glossary?term=observability",
    tags: ["observability", "opentelemetry", "tracing", "monitoring"]
  },
  {
    id: "token-cost-optimization",
    title: "Token & Infrastructure Cost Optimization",
    primaryDomainId: "ai-engineering",
    stageId: "ai-stage-6",
    moduleId: "mod-ai-prod",
    status: "planned",
    estimatedMinutes: 20,
    difficulty: "Intermediate",
    summary:
      "Model tier routing, prefix/context caching, semantic response caching, compact prompt serialization, and per-tenant budgets.",
    whyImportant:
      "Keeps AI unit economics sustainable as user adoption grows 10x.",
    prerequisites: ["ai-tracing-observability", "caching-and-cdns"],
    nextLessons: ["project-production-rag-assistant"],
    tags: ["cost", "caching", "routing", "unit-economics"]
  },

  // ================= 05. PRACTICAL ENGINEERING =================
  {
    id: "project-tinylink-shortener",
    title: "Capstone Project: TinyLink URL Shortener + Click Telemetry",
    primaryDomainId: "practical-engineering",
    stageId: "prac-stage-1",
    moduleId: "mod-prac-projects",
    status: "implemented",
    estimatedMinutes: 45,
    difficulty: "Intermediate",
    summary:
      "5-milestone end-to-end build combining HTTP 302 redirects, Base62 Python LLD, Postgres partitioning, Redis Singleflight, and async click batching.",
    whyImportant:
      "Synthesizes Foundations, Core Engineering, and System Design into one portfolio-ready architecture.",
    prerequisites: ["case-url-shortener"],
    nextLessons: ["challenge-system-design-drills"],
    legacyHref: "/system-design/capstone",
    tags: ["capstone", "project", "tinylink", "python", "postgres"]
  },
  {
    id: "project-production-rag-assistant",
    title: "Capstone Project: Grounded RAG + MCP Engineering Assistant",
    primaryDomainId: "practical-engineering",
    stageId: "prac-stage-1",
    moduleId: "mod-prac-projects",
    status: "implemented",
    estimatedMinutes: 45,
    difficulty: "Intermediate",
    summary:
      "Build an end-to-end engineering assistant with Markdown chunking, pgvector + BM25 Hybrid Search, MCP read-only tools, OpenTelemetry traces, and a 40-case CI eval suite.",
    whyImportant:
      "Turns every AI Engineering stage into working, evaluated production code.",
    prerequisites: ["rag-architecture-pipeline", "mcp-model-context-protocol", "ai-evals-hallucination"],
    nextLessons: ["interview-prep-playbook"],
    tags: ["project", "rag", "mcp", "evals", "ai"]
  },
  {
    id: "project-event-driven-pipeline",
    title: "Project: Idempotent CDC & Real-Time Event Pipeline",
    primaryDomainId: "practical-engineering",
    stageId: "prac-stage-1",
    moduleId: "mod-prac-projects",
    status: "planned",
    estimatedMinutes: 45,
    difficulty: "Advanced",
    summary:
      "Implement Transactional Outbox + CDC ingestion into partitioned analytical storage with dead-letter recovery.",
    whyImportant:
      "Connects Core Data Engineering and Distributed Systems reliability patterns.",
    prerequisites: ["etl-elt-pipelines", "distributed-transactions-saga"],
    nextLessons: ["interview-prep-playbook"],
    tags: ["project", "cdc", "streaming", "data-engineering"]
  },
  {
    id: "challenge-system-design-drills",
    title: "System Design & Coding Drills (30-Day & 6-Week Practice)",
    primaryDomainId: "practical-engineering",
    stageId: "prac-stage-2",
    moduleId: "mod-prac-prep",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "Timed 5-step HLD architecture drills, Python LLD machine-coding prompts, and daily habit tracking across System Design & AI.",
    whyImportant:
      "Builds speed, structure, and recall under real interview and design-review time pressure.",
    prerequisites: ["requirements-capacity-estimation"],
    nextLessons: ["interview-prep-playbook"],
    legacyHref: "/system-design/tracker",
    tags: ["drills", "practice", "tracker", "coding"]
  },
  {
    id: "interview-prep-playbook",
    title: "Engineering Interview & Architecture Review Playbook",
    primaryDomainId: "practical-engineering",
    stageId: "prac-stage-2",
    moduleId: "mod-prac-prep",
    status: "implemented",
    estimatedMinutes: 30,
    difficulty: "Intermediate",
    summary:
      "Structured scripts for System Design, AI Engineering, Backend/Data interviews—including trade-off articulation and red-flag avoidance.",
    whyImportant:
      "Helps you communicate clarity, trade-offs, and production maturity rather than reciting buzzwords.",
    prerequisites: ["challenge-system-design-drills", "ai-evals-hallucination"],
    nextLessons: [],
    tags: ["interview", "playbook", "architecture-review"]
  }
];

export const DOMAIN_MAP: Record<DomainId, DomainDefinition> = DOMAINS.reduce(
  (acc, domain) => {
    acc[domain.id] = domain;
    return acc;
  },
  {} as Record<DomainId, DomainDefinition>
);

export const CURRICULUM_NODE_MAP: Record<string, CurriculumNode> = CURRICULUM_NODES.reduce(
  (acc, node) => {
    acc[node.id] = node;
    return acc;
  },
  {} as Record<string, CurriculumNode>
);
