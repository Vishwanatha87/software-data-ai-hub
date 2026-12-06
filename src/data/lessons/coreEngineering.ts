import type { LessonContent } from "@/types/learning";

export const CORE_ENGINEERING_LESSONS: Record<string, LessonContent> = {
  "sql-nosql-databases": {
    id: "sql-nosql-databases",
    overview:
      "Relational (SQL) databases enforce schemas, foreign keys, and ACID joins across normalized tables, whereas NoSQL databases (Document, Key-Value, Wide-Column, Graph) optimize horizontal partitioning and specific access patterns.",
    whyItMatters:
      "Choosing a database before modeling your read/write ratios and consistency needs leads to painful rewrites or broken invariants.",
    realWorldAnalogy:
      "SQL is a structured double-entry accounting ledger where every reference balances; NoSQL is a high-speed warehouse locker grid organized by exact lookup key.",
    diagrams: [
      {
        id: "diag-sql-nosql-decision",
        kind: "mermaid",
        title: "Database Engine Selection Decision Flow",
        caption: "Start with PostgreSQL unless access patterns demand specialized horizontal partitioning or graph traversal.",
        code: `flowchart TD
  Start["Data Access Pattern"] --> Rel{"Need ACID joins & ad-hoc queries?"}
  Rel -- "Yes" --> PG["PostgreSQL / Relational SQL"]
  Rel -- "No" --> KV{"Simple key -> value / low-latency cache?"}
  KV -- "Yes" --> Redis["Redis / DynamoDB"]
  KV -- "No" --> Vec{"Semantic vector similarity?"}
  Vec -- "Yes" --> PgVec["pgvector / Qdrant"]
  Vec -- "No" --> Wide["Cassandra / ClickHouse (Time/Analytics)"]`,
        fallbackSteps: [
          { label: "Relational & ACID Joins", detail: "Default to PostgreSQL for transactional integrity and flexible querying." },
          { label: "Key-Value / Sub-ms Cache", detail: "Use Redis or DynamoDB when lookups are strictly by primary key." },
          { label: "Vector / Analytical", detail: "Use pgvector/Qdrant for embeddings or ClickHouse for columnar analytics." }
        ]
      }
    ],
    internalWorking: [
      "SQL engines store normalized rows in B+ Tree pages with strict ACID transaction logs (WAL).",
      "Document stores (MongoDB) co-locate nested JSON documents for single-roundtrip reads when entities rarely join across collections.",
      "Wide-column stores (Cassandra/DynamoDB) partition data by shard key for predictable single-partition latency at massive write scale."
    ],
    codeExamples: [
      {
        title: "Normalized SQL order schema vs denormalized Document shape",
        language: "sql",
        code: `-- PostgreSQL: Normalized relational integrity
CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id),
  total_cents INT NOT NULL CHECK (total_cents >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_orders_user_created ON orders (user_id, created_at DESC);`
      }
    ],
    practicalExample: {
      scenario: "An e-commerce checkout stores payments/orders in PostgreSQL (ACID) while caching session carts in Redis (Key-Value TTL).",
      walkthrough: [
        "Keep financial ledger and inventory deductions in PostgreSQL transactions.",
        "Store ephemeral shopping carts and rate-limit counters in Redis.",
        "Emit order events asynchronously to an analytical warehouse for BI."
      ]
    },
    comparisons: {
      title: "SQL vs. Document vs. Key-Value / Wide-Column",
      columns: ["Relational (Postgres)", "Document (MongoDB)", "Key-Value / Wide-Col (Redis/DynamoDB)"],
      rows: [
        { dimension: "Schema", values: ["Strict enforced schema", "Flexible per-document JSON", "Key-based / partition+sort key"] },
        { dimension: "Joins & Transactions", values: ["Full multi-table ACID & JOINs", "Limited cross-doc joins", "Single-key / partition scoped"] },
        { dimension: "Scaling Pattern", values: ["Vertical + read replicas + sharding", "Horizontal replica-set sharding", "Native consistent-hash sharding"] }
      ]
    },
    commonMistakes: [
      "Choosing NoSQL for highly relational SaaS billing/permissions data just because 'NoSQL scales', then re-implementing joins in application loops.",
      "Running multi-million-row analytics directly on your primary OLTP transactional database."
    ],
    interviewQuestions: [
      {
        question: "When would you choose DynamoDB or Cassandra over PostgreSQL?",
        difficulty: "Mid-Level",
        answer:
          "When write throughput or storage exceeds a single primary database, queries are known upfront by partition/sort key (e.g., IoT telemetry, chat message history, session state), and cross-entity joins are unnecessary."
      }
    ],
    quiz: [
      {
        id: "q-sqlnosql-1",
        question: "Which workload is the strongest fit for PostgreSQL over a pure key-value store?",
        options: [
          "Ephemeral 5-minute session tokens",
          "Multi-table financial transactions requiring foreign keys and ad-hoc reporting joins",
          "Raw video blob storage"
        ],
        correctIndex: 1,
        explanation:
          "Relational databases excel at multi-table ACID invariants, foreign keys, and flexible query patterns."
      }
    ],
    resources: [
      { label: "Designing Data-Intensive Applications", url: "https://dataintensive.net/", kind: "Book" }
    ],
    tutorPrompt: "Compare PostgreSQL vs DynamoDB for an order management system vs a clickstream log."
  },

  "docker-kubernetes": {
    id: "docker-kubernetes",
    overview:
      "Docker packages an application and its exact OS runtime dependencies into immutable layered container images using Linux namespaces and cgroups; Kubernetes orchestrates scheduling, service discovery, health probes, and autoscaling across fleets of containers.",
    whyItMatters:
      "Eliminates 'works on my machine' drift and enables zero-downtime rolling updates for APIs, workers, and AI inference services.",
    realWorldAnalogy:
      "Docker is the standardized shipping container so every port handles cargo identically; Kubernetes is the automated port crane and fleet dispatcher replacing broken containers and scaling berths with demand.",
    diagrams: [
      {
        id: "diag-k8s-arch",
        kind: "react-flow",
        title: "Interactive Kubernetes Request & Scheduling Topology",
        caption: "Click any component to inspect how Ingress, Services, Pods, and Probes coordinate traffic.",
        nodes: [
          {
            id: "ingress",
            label: "Ingress / LB",
            sublabel: "TLS & Routing",
            category: "gateway",
            x: 20,
            y: 90,
            responsibility: "Terminates HTTPS and routes host/path traffic into cluster Services.",
            metrics: "p99 proxy overhead < 3ms",
            failureMode: "Misconfigured TLS secret or idle timeout drops SSE streams."
          },
          {
            id: "service",
            label: "K8s Service",
            sublabel: "ClusterIP / DNS",
            category: "gateway",
            x: 230,
            y: 90,
            responsibility: "Provides a stable virtual IP and DNS name load-balancing across healthy Pod endpoints.",
            metrics: "Updates endpoints on ReadinessProbe pass/fail",
            failureMode: "Missing readinessProbe routes traffic into booting containers."
          },
          {
            id: "pod1",
            label: "API Pod 1",
            sublabel: "Container + Probe",
            category: "service",
            x: 450,
            y: 25,
            responsibility: "Runs immutable app container isolated by namespaces and CPU/memory cgroup limits.",
            metrics: "SIGTERM graceful drain (30s)",
            failureMode: "OOMKilled if memory request/limit is undersized."
          },
          {
            id: "pod2",
            label: "API Pod 2",
            sublabel: "HPA Replica",
            category: "service",
            x: 450,
            y: 155,
            responsibility: "Horizontal Pod Autoscaler adds replicas when CPU or queue depth exceeds threshold.",
            metrics: "Zero-downtime rolling replacement",
            failureMode: "Slow cold image pull delays scale-out during traffic spikes."
          }
        ],
        edges: [
          { id: "e1", source: "ingress", target: "service", label: "HTTP", animated: true },
          { id: "e2", source: "service", target: "pod1", label: "Ready", animated: true },
          { id: "e3", source: "service", target: "pod2", label: "Ready", animated: true }
        ]
      }
    ],
    internalWorking: [
      "Containers share the host Linux kernel; namespaces isolate PID/network/filesystem views while cgroups cap CPU and RAM.",
      "Multi-stage Docker builds compile assets in a build stage and copy only runtime artifacts into a minimal distroless/slim image.",
      "Kubernetes Readiness Probes remove warming/overloaded Pods from Service endpoints; Liveness Probes restart deadlocked containers.",
      "Graceful shutdown handles `SIGTERM` by draining in-flight requests before closing database pools."
    ],
    codeExamples: [
      {
        title: "Production multi-stage Python Dockerfile (non-root user)",
        language: "bash",
        code: `FROM python:3.12-slim AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM python:3.12-slim
RUN useradd --create-home appuser
WORKDIR /app
COPY --from=builder /install /usr/local
COPY src/ ./src/
USER appuser
EXPOSE 8000
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]`
      }
    ],
    practicalExample: {
      scenario: "Rolling out a new AI gateway release without dropping active streaming responses.",
      walkthrough: [
        "Set `maxUnavailable: 0, maxSurge: 1` so new Pods pass `/ready` before old Pods terminate.",
        "Configure `terminationGracePeriodSeconds: 60` so streaming responses finish cleanly on `SIGTERM`.",
        "Pin CPU/memory requests & limits to avoid noisy-neighbor throttling."
      ]
    },
    commonMistakes: [
      "Running containers as `root` with bloated 1.5GB build images containing compilers and secrets.",
      "Using `:latest` image tags in production manifests, breaking deterministic rollbacks.",
      "Omitting `readinessProbe`, causing 502 errors during rolling deploys while the app is still booting."
    ],
    interviewQuestions: [
      {
        question: "What is the difference between a Kubernetes `readinessProbe` and `livenessProbe`?",
        difficulty: "Mid-Level",
        answer:
          "`readinessProbe` controls whether a Pod receives Service traffic (e.g., while warming caches or temporarily overloaded). `livenessProbe` restarts the container if the process is permanently deadlocked."
      }
    ],
    quiz: [
      {
        id: "q-k8s-1",
        question: "Why use multi-stage Docker builds?",
        options: [
          "To run two separate OS kernels inside one container",
          "To exclude compilers/build caches from the final runtime image, shrinking size and attack surface",
          "To bypass Kubernetes health checks"
        ],
        correctIndex: 1,
        explanation:
          "Multi-stage builds keep build-time tools out of the production image, cutting image size and vulnerabilities."
      }
    ],
    resources: [
      { label: "Kubernetes Basics Documentation", url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/", kind: "Docs" }
    ],
    tutorPrompt: "Explain Docker namespaces vs cgroups and Kubernetes readiness vs liveness probes."
  }
};
