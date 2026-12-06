import type { MainLesson } from "@/types/curriculum";

export const APPS_AND_RAG_MODULES: MainLesson[] = [
  {
    id: "building-ai-apps",
    number: "03",
    title: "Building AI-Powered Applications",
    subtitle: "Chatbots · Search · Extraction · Async Jobs",
    sublessons: [
      {
        id: "ai-app-architecture",
        title: "AI Application Architecture",
        estimatedMinutes: 14,
        tldr: "An AI feature is a normal full-stack app with an AI Orchestration Layer between your API gateway, database, and LLM provider.",
        overview:
          "Software engineers shouldn't reinvent full-stack architecture for AI. Keep auth, rate limiting, and Postgres persistence where they belong, and insert a clean AI Orchestration Layer that assembles context, calls providers with timeouts/retries, enforces output schemas, and records telemetry.",
        whyItMatters:
          "Keeps AI logic decoupled from UI routes and database models so you can swap models, prompts, or queues cleanly.",
        analogy:
          "Treating the LLM like an external payment or search microservice behind a clean service interface.",
        diagrams: [
          {
            id: "diag-ai-app-rf",
            kind: "react-flow",
            title: "Full-Stack AI Application Architecture (Click Components)",
            caption: "Click any component to inspect its role in a production AI web app.",
            nodes: [
              { id: "ui", label: "Frontend UI", sublabel: "React / Next.js", category: "client", x: 15, y: 90, responsibility: "Renders streaming markdown, citations, and optimistic user turns.", metrics: "TTFT < 500ms", failureMode: "Calling LLM SDK directly leaks API keys." },
              { id: "api", label: "API Gateway / Auth", sublabel: "Session + Quota", category: "gateway", x: 225, y: 90, responsibility: "Verifies user session, enforces per-user rate limits and token quotas.", metrics: "Token Bucket", failureMode: "Unthrottled endpoints let bots drain API credits." },
              { id: "orch", label: "AI Orchestrator", sublabel: "Context + Schemas", category: "service", x: 445, y: 20, responsibility: "Loads history, runs RAG search, validates schemas, handles retries.", metrics: "Timeout + Retry", failureMode: "Giant uncompacted history degrades accuracy." },
              { id: "db", label: "Postgres + pgvector", sublabel: "State & Index", category: "database", x: 445, y: 165, responsibility: "Stores users, chat threads, structured records, and vector embeddings.", metrics: "ACID + ACLs", failureMode: "Missing tenant_id filters leak private data." },
              { id: "llm", label: "LLM Provider", sublabel: "Gemini / OpenAI / Claude", category: "ai", x: 675, y: 90, responsibility: "Stateless token generation and embeddings over HTTPS.", metrics: "Usage metered", failureMode: "Upstream 429/5xx without fallback crashes UX." }
            ],
            edges: [
              { id: "a1", source: "ui", target: "api", label: "HTTPS / SSE", animated: true },
              { id: "a2", source: "api", target: "orch", label: "Authed", animated: true },
              { id: "a3", source: "orch", target: "db", label: "History + RAG", animated: false },
              { id: "a4", source: "orch", target: "llm", label: "Prompt + Tools", animated: true }
            ]
          }
        ],
        internalWorking: [
          "Keep synchronous API routes focused on interactive requests (<5s).",
          "Offload slow document parsing, bulk extraction, and batch evals to background queues."
        ],
        practicalScenario:
          "A SaaS dashboard adds AI ticket summarization as one clean backend service module consuming Postgres tickets and emitting structured JSON summaries.",
        commonMistakes: [
          "Spreading raw prompt strings and provider SDK calls directly inside UI or database helpers.",
          "Skipping per-user quota checks."
        ],
        quiz: [
          {
            id: "q-app-1",
            question: "Where should prompt assembly, RAG retrieval, and schema validation live?",
            options: [
              "Inside browser React components",
              "Inside a dedicated backend AI Orchestrator service layer",
              "Inside CSS stylesheets"
            ],
            correctIndex: 1,
            explanation: "Centralizing AI orchestration on the server protects keys, enforces ACLs, and enables testing."
          }
        ],
        resources: [
          { label: "Vercel AI SDK Architecture", url: "https://ai-sdk.dev/docs/introduction", kind: "Docs" }
        ],
        tutorPrompt: "Draw a clean folder structure for an AI-powered Next.js + Postgres app."
      },
      {
        id: "chat-apps-memory",
        title: "Building AI Chatbots & Conversational Memory",
        estimatedMinutes: 14,
        tldr: "Persist chat threads in Postgres/Redis, send rolling recent turns verbatim, and summarize older turns so conversations stay sharp.",
        overview:
          "A production chat app stores `threads` and `messages` tables in Postgres (or Redis for ephemeral sessions). On each user turn, load recent messages, trim/summarize older turns once history exceeds a token budget, stream the reply back over SSE/NDJSON, and persist the completed assistant message.",
        whyItMatters:
          "Unlimited chat history silently blows through token budgets and degrades reply quality.",
        analogy:
          "Keeping today's meeting notes verbatim on your desk while archiving last month's notes into a 1-paragraph summary.",
        diagrams: [
          {
            id: "diag-chat-mem",
            kind: "mermaid",
            title: "Conversational Memory Window + Summary",
            code: `flowchart LR
  DB["Postgres Thread History (Turns 1..40)"] --> Comp{"Tokens > 6k?"}
  Comp -- "Yes" --> Sum["Summarize Turns 1..32 (~400 tok)"]
  Sum --> Prompt["Prompt = System + Summary + Recent 8 Turns + New Query"]
  Comp -- "No" --> Prompt`,
            fallbackSteps: [
              { label: "Persist Every Turn", detail: "Save user and assistant messages in DB immediately." },
              { label: "Rolling Window", detail: "Keep last N turns verbatim for exact follow-up nuance." },
              { label: "Background Summary", detail: "Compact older turns into a running summary note." }
            ]
          }
        ],
        internalWorking: [
          "Save the user's message BEFORE calling the LLM, and save the assistant message once the stream completes.",
          "Use sliding window + summary or provider session IDs (`previous_interaction_id`) to bound token growth."
        ],
        codeTitle: "Rolling window + summary memory builder",
        codeLanguage: "typescript",
        code: `async function loadChatMemory(threadId: string) {
  const recent = await db.messages.findRecent(threadId, { limit: 8 });
  const summary = await db.threads.getRollingSummary(threadId);
  return { summary, recent };
}`,
        practicalScenario:
          "A 50-turn coding chat stays at ~5k input tokens per turn instead of ballooning to 80k tokens and timing out.",
        commonMistakes: [
          "Storing chat history only in browser `useState` so refreshing the tab wipes the conversation.",
          "Slicing history mid-tool-call (leaving an orphan tool result without its preceding call)."
        ],
        quiz: [
          {
            id: "q-chat-1",
            question: "What happens if a rolling history slicer drops a model's tool-call message while keeping the following tool-result message?",
            options: [
              "Provider APIs often reject the malformed turn sequence or confuse the model",
              "Latency improves 50%",
              "It auto-summarizes"
            ],
            correctIndex: 0,
            explanation: "Always slice conversation history at complete user/assistant turn boundaries."
          }
        ],
        resources: [
          { label: "Gemini Interactions & Multi-Turn", url: "https://ai.google.dev/gemini-api/docs", kind: "Docs" }
        ],
        tutorPrompt: "Show a Postgres schema for `chat_threads` and `chat_messages` supporting rolling summaries."
      },
      {
        id: "backend-db-integration",
        title: "Integrating AI with Backend APIs & Databases",
        estimatedMinutes: 14,
        tldr: "Never let an LLM generate raw SQL against production tables directly—use typed parameterized tools, read-only replicas, and strict Zod/Pydantic validation.",
        overview:
          "Connecting AI to your backend database unlocks natural-language analytics and account support, but giving an LLM raw `DROP TABLE` or cross-tenant `SELECT` power is dangerous. Expose curated, parameterized query tools (`get_monthly_spend(org_id, month)`) backed by strict validation and row-level org scoping.",
        whyItMatters:
          "Gives users database-backed AI answers without SQL injection or cross-customer data leaks.",
        analogy:
          "Giving a teller predefined bank inquiry forms rather than handing them the master database admin console.",
        diagrams: [
          {
            id: "diag-ai-db",
            kind: "mermaid",
            title: "Safe AI-to-Database Integration Pattern",
            code: `flowchart LR
  LLM["LLM Emits Tool Args"] --> Val["1. Zod/Pydantic Arg Check"]
  Val --> Auth["2. Inject Verified session.orgId"]
  Auth --> Param["3. Parameterized Query on Read Replica"]
  Param --> LLM2["4. Summarize Safe Rows"]`,
            fallbackSteps: [
              { label: "Validate Args", detail: "Reject unexpected types, ranges, or limits." },
              { label: "Enforce Scope", detail: "Overwrite/inject `org_id` from verified auth token." },
              { label: "Read-Only Role", detail: "Execute parameterized queries with row limits and statement timeout." }
            ]
          }
        ],
        internalWorking: [
          "Even if you build text-to-SQL for internal BI, run it against a read-only database user with `statement_timeout = '3s'` and table allowlists.",
          "Always cap returned rows (`LIMIT 50`) so a broad query doesn't dump 10MB into the prompt."
        ],
        codeTitle: "Safe parameterized tool backing Postgres",
        codeLanguage: "typescript",
        code: `async function getRecentInvoices(session: AuthSession, limit = 10) {
  const safeLimit = Math.min(Math.max(limit, 1), 25);
  return db.query(
    \`SELECT id, status, total_cents, created_at
     FROM invoices WHERE org_id = $1 ORDER BY created_at DESC LIMIT $2\`,
    [session.orgId, safeLimit]
  );
}`,
        practicalScenario:
          "A finance copilot answers 'What were our top 5 AWS bills last quarter?' by calling a typed `query_expenses(quarter)` endpoint rather than writing arbitrary SQL.",
        commonMistakes: [
          "Running LLM-generated SQL with superuser write credentials.",
          "Returning unbounded SELECT * results straight into the LLM context."
        ],
        quiz: [
          {
            id: "q-dbint-1",
            question: "Which safeguard is mandatory if an internal analytics bot generates SQL queries?",
            options: [
              "Run as database superuser for speed",
              "Use a read-only DB role, statement timeout, schema allowlist, and automatic tenant `WHERE` isolation",
              "Disable query logging"
            ],
            correctIndex: 1,
            explanation: "Defense-in-depth at the DB role level prevents destructive mutations and runaway scans."
          }
        ],
        resources: [
          { label: "PostgreSQL Row Security & Roles", url: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html", kind: "Docs" }
        ],
        tutorPrompt: "Design a safe read-only text-to-SQL guardrail checklist for an internal BI tool."
      },
      {
        id: "file-doc-processing",
        title: "File & Document Processing Pipelines",
        estimatedMinutes: 12,
        tldr: "Extract clean text, tables, and metadata from PDFs/DOCX/CSV asynchronously—never block web requests parsing 50MB files.",
        overview:
          "Real-world applications process PDFs, spreadsheets, Markdown, and images. Upload files directly to object storage (S3/Blob), enqueue a background worker to extract clean structural text (or pass PDFs/images directly to a multimodal LLM), validate extracted fields with a schema, and store results in Postgres.",
        whyItMatters:
          "Large PDFs and OCR jobs take 5–40 seconds and fail intermittently—clean async pipelines protect web server stability.",
        analogy:
          "Dropping luggage at check-in (signed S3 upload) while baggage handlers inspect and sort it asynchronously.",
        diagrams: [
          {
            id: "diag-file-pipe",
            kind: "animated-flow",
            title: "Async Document Upload & Extraction",
            steps: [
              { id: "up", label: "1. Direct Upload", shortRole: "Signed URL -> S3", detail: "Client uploads file directly to object storage; backend creates DB row `status='pending'`.", componentType: "storage" },
              { id: "q", label: "2. Enqueue Job", shortRole: "Queue + File ID", detail: "API pushes lightweight `{ fileId }` job and returns 202 Accepted immediately.", componentType: "queue" },
              { id: "ext", label: "3. Parse & Extract", shortRole: "Multimodal / Parser", detail: "Worker parses pages, calls LLM with `responseSchema`, and saves validated JSON.", componentType: "ai" },
              { id: "ui", label: "4. Notify UI", shortRole: "status='ready'", detail: "Frontend polls or subscribes via SSE/WebSocket to display extracted records.", componentType: "client" }
            ]
          }
        ],
        internalWorking: [
          "Enforce max file size, MIME-type checks, and page limits before processing.",
          "Compute file SHA-256 hash to skip re-processing duplicate uploads."
        ],
        practicalScenario:
          "An onboarding portal parses uploaded 30-page vendor contracts via background jobs and populates reviewable form fields in ~8 seconds.",
        commonMistakes: [
          "Uploading 40MB PDFs through serverless Next.js API routes hitting 4.5MB body limits.",
          "Parsing and calling LLMs synchronously before returning an HTTP response."
        ],
        quiz: [
          {
            id: "q-file-1",
            question: "Why upload large user PDFs via signed object-storage URLs + background jobs?",
            options: [
              "To avoid serverless body-size limits, HTTP timeouts, and duplicate retries",
              "Because S3 runs LLMs internally",
              "To skip file validation"
            ],
            correctIndex: 0,
            explanation: "Direct-to-storage uploads + async workers keep HTTP endpoints fast and reliable."
          }
        ],
        resources: [
          { label: "Gemini Document Processing", url: "https://ai.google.dev/gemini-api/docs/document-processing", kind: "Docs" }
        ],
        tutorPrompt: "Outline a resilient PDF ingestion pipeline with deduplication and retry status tracking."
      },
      {
        id: "ai-search-extraction",
        title: "AI-Powered Search & Data Extraction",
        estimatedMinutes: 13,
        tldr: "Use LLMs to translate messy human queries into structured search filters and extract typed records from unstructured emails, logs, and forms.",
        overview:
          "Two of the highest-ROI AI features for software engineers require zero chat UI: (1) **AI-assisted data extraction** converts messy emails, support tickets, or resumes into clean typed JSON for your database; (2) **AI-powered search** combines query expansion/filter extraction with hybrid keyword + semantic ranking.",
        whyItMatters:
          "Often delivers more immediate business value than chatbots with a fraction of the UI complexity.",
        analogy:
          "An intelligent parser turning messy freeform prose into clean SQL `WHERE` filters and database rows.",
        diagrams: [
          {
            id: "diag-extract-search",
            kind: "mermaid",
            title: "Natural-Language Query -> Structured Search Filters",
            code: `flowchart LR
  User["'cheap waterproof running shoes size 10'"] --> LLM["LLM Filter Extractor (responseSchema)"]
  LLM --> Filters["{ category: 'running', waterproof: true, size: 10, max_price: 90 }"]
  Filters --> Search["Hybrid Search + SQL Filter -> Ranked Results"]`,
            fallbackSteps: [
              { label: "Parse Intent", detail: "Extract structured attributes and price/size constraints." },
              { label: "Hybrid Query", detail: "Apply hard SQL/metadata filters alongside semantic + keyword ranking." }
            ]
          }
        ],
        internalWorking: [
          "Always enforce schema validation and safe fallback defaults if a filter field is `null`.",
          "Keep human review or confidence thresholds on high-stakes automated data entry."
        ],
        codeTitle: "Query-to-filter extraction schema (TypeScript)",
        codeLanguage: "typescript",
        code: `interface ProductSearchFilters {
  keywords: string;
  size: number | null;
  maxPriceUsd: number | null;
  inStockOnly: boolean;
}`,
        practicalScenario:
          "A recruiter CRM turns messy pasted candidate emails into `{ name, yearsExp, primaryStack[], location }` JSON in 400ms.",
        commonMistakes: [
          "Letting the LLM invent filter values (`category: 'sneakers'`) that don't match your database enum (`'running_shoes'`).",
          "Dropping keyword search completely when adding semantic search."
        ],
        quiz: [
          {
            id: "q-ex-1",
            question: "How do you guarantee extracted search categories match your database's valid taxonomy?",
            options: [
              "Define an explicit enum array of allowed categories in `responseSchema`",
              "Ask nicely in prose",
              "Lower max_tokens to 5"
            ],
            correctIndex: 0,
            explanation: "Schema enums restrict decoded values strictly to your valid database options."
          }
        ],
        resources: [
          { label: "Gemini Structured Output Guide", url: "https://ai.google.dev/gemini-api/docs/structured-output", kind: "Docs" }
        ],
        tutorPrompt: "Design a natural-language-to-SQL-filters extractor for a job board search page."
      },
      {
        id: "streaming-ui-ux",
        title: "Streaming UI & Real-Time Responses",
        estimatedMinutes: 12,
        tldr: "Great AI UX shows immediate optimistic messages, handles partial Markdown/code blocks cleanly, supports Stop/Retry, and renders citations.",
        overview:
          "Streaming text into React requires care: users expect instant optimistic message bubbles, smooth auto-scroll without hijacking manual scrollback, partial Markdown rendering that doesn't flicker when a ``` code fence is still mid-stream, and explicit Stop / Regenerate controls.",
        whyItMatters:
          "Polished streaming UX separates trustworthy products from jittery prototype demos.",
        analogy:
          "Live collaborative editors—smooth incremental rendering with clean cancel and error states.",
        diagrams: [
          {
            id: "diag-ux-states",
            kind: "mermaid",
            title: "Streaming Chat UI State Machine",
            code: `stateDiagram-v2
  [*] --> Idle
  Idle --> Thinking: User submits (optimistic bubble)
  Thinking --> Streaming: First token delta arrives
  Streaming --> Complete: [done] event
  Streaming --> Cancelled: User clicks Stop (AbortController)
  Thinking --> Error: Timeout / 429 (Show Retry)
  Complete --> Idle
  Cancelled --> Idle
  Error --> Idle`,
            fallbackSteps: [
              { label: "Thinking", detail: "Render user message immediately with subtle loading indicator." },
              { label: "Streaming", detail: "Append token deltas smoothly and support AbortController cancel." },
              { label: "Complete / Error", detail: "Show source citations or clean Retry button on failure." }
            ]
          }
        ],
        internalWorking: [
          "Close open un-terminated ``` code fences gracefully during streaming.",
          "Always reset `isStreaming = false` inside `finally {}` so the input never freezes on error."
        ],
        practicalScenario:
          "Removing empty assistant placeholder bubbles when an error occurs keeps the thread clean and offers a 1-click Retry.",
        commonMistakes: [
          "Re-rendering heavy syntax highlighters on the entire conversation on every single character delta.",
          "Forgetting `AbortController` cleanup on component unmount."
        ],
        quiz: [
          {
            id: "q-ux-1",
            question: "What happens if an API stream throws an error and you don't reset `isStreaming` inside a `finally` block?",
            options: [
              "The UI input box stays permanently disabled until page refresh",
              "Tokens stream faster",
              "The browser auto-retries forever"
            ],
            correctIndex: 0,
            explanation: "`finally` guarantees loading/streaming state resets cleanly on both success and failure."
          }
        ],
        resources: [
          { label: "AI SDK UI Streaming Patterns", url: "https://ai-sdk.dev/docs/ai-sdk-ui/chatbot", kind: "Docs" }
        ],
        tutorPrompt: "Show best practices for rendering partial Markdown code blocks cleanly during streaming."
      },
      {
        id: "errors-retries-ratelimits",
        title: "Error Handling, Retries & Rate Limits",
        estimatedMinutes: 12,
        tldr: "Wrap LLM calls with bounded timeouts, exponential backoff + jitter on 429/503, circuit breakers, and fallback model tiers.",
        overview:
          "LLM APIs experience rate limits (`429 Too Many Requests`), transient `503` overloads, and occasional slow tails. Production apps classify errors (retry 429/5xx, NEVER retry 400 bad schema), apply exponential backoff with random jitter, cap retries at 2–3 attempts, and optionally fall back to a secondary model/region.",
        whyItMatters:
          "Without backoff and timeouts, one upstream spike cascades into exhausted worker pools and retry storms.",
        analogy:
          "Circuit breakers and staggered checkout lines preventing stampedes during peak traffic.",
        diagrams: [
          {
            id: "diag-retry",
            kind: "mermaid",
            title: "Retry & Model Fallback Flow",
            code: `flowchart LR
  Call["Call Primary Model (timeout=15s)"] --> Res{"Status?"}
  Res -- "200 OK" --> Done["Return Result"]
  Res -- "400 Bad Request" --> Fail["Fail Fast (Do Not Retry)"]
  Res -- "429 / 503" --> Wait["Exponential Backoff + Jitter (<= 3 tries)"]
  Wait -->|Still Failing| Fallback["Route to Fallback Model / Cached Reply"]`,
            fallbackSteps: [
              { label: "Strict Timeout", detail: "Prevent hung sockets from blocking app threads." },
              { label: "Jittered Backoff", detail: "Retry only transient 429/502/503 with randomized delay." },
              { label: "Graceful Fallback", detail: "Switch to secondary model or friendly degraded state." }
            ]
          }
        ],
        internalWorking: [
          "Respect `Retry-After` headers when providers return 429.",
          "Enforce per-user rate limits (e.g., Token Bucket in Redis) before hitting provider limits."
        ],
        codeTitle: "Exponential backoff with full jitter (TypeScript)",
        codeLanguage: "typescript",
        code: `async function callWithRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      const retryable = status === 429 || status === 502 || status === 503;
      if (!retryable || attempt === maxAttempts) throw err;
      const delayMs = Math.random() * (400 * 2 ** attempt);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw new Error("Unreachable");
}`,
        practicalScenario:
          "Adding jittered backoff + fallback from `pro` to `flash` during regional spikes kept checkout assistant uptime at 99.95%.",
        commonMistakes: [
          "Retrying `400 Invalid Argument` errors 5 times (wastes time and quota).",
          "Using fixed `sleep(1000)` without jitter so all failed workers retry simultaneously."
        ],
        quiz: [
          {
            id: "q-ret-1",
            question: "Why add random 'jitter' to exponential backoff delays?",
            options: [
              "To increase total latency",
              "To spread out retries so hundreds of failed requests don't slam the API again at the exact same millisecond",
              "To bypass API keys"
            ],
            correctIndex: 1,
            explanation: "Jitter prevents synchronized thundering-herd retry storms."
          }
        ],
        resources: [
          { label: "AWS Timeouts, Retries & Backoff with Jitter", url: "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/", kind: "Guide" }
        ],
        tutorPrompt: "Explain when to fail fast vs retry vs fall back to a secondary model."
      },
      {
        id: "async-background-ai",
        title: "Background Jobs & Asynchronous AI Processing",
        estimatedMinutes: 12,
        tldr: "Move slow or bulk AI tasks—indexing docs, nightly summaries, batch evals—onto durable queues with idempotency keys.",
        overview:
          "Interactive HTTP handlers should stay fast; heavy workflows like chunking 500 PDFs, generating 10,000 product descriptions, or running CI evals belong in background queues (BullMQ, Inngest, Celery, Vercel Queues/Workflows). Make jobs idempotent by content hash and route repeated failures to a Dead-Letter Queue (DLQ).",
        whyItMatters:
          "Eliminates HTTP 504 gateway timeouts and lets you batch-process work cheaply within provider rate limits.",
        analogy:
          "Handing a customer an order ticket at the counter while kitchen workers process prep asynchronously.",
        diagrams: [
          {
            id: "diag-async-q",
            kind: "mermaid",
            title: "Async AI Worker Queue & DLQ",
            code: `flowchart LR
  API["POST /ingest -> 202 Accepted"] --> Q["Durable Queue (Rate-Limited Concurrency)"]
  Q --> Worker["Worker: Parse -> Embed -> Upsert (Idempotent)"]
  Worker -- "Max Retries Exceeded" --> DLQ["Dead-Letter Queue (Alert & Inspect)"]`,
            fallbackSteps: [
              { label: "202 Accepted", detail: "API enqueues job ID and returns immediately." },
              { label: "Bounded Workers", detail: "Worker pool respects provider RPM/TPM caps." },
              { label: "DLQ", detail: "Poison-pill files move to DLQ without blocking healthy jobs." }
            ]
          }
        ],
        internalWorking: [
          "Use batch embedding endpoints (`batchEmbedContents`) in background jobs for huge speedups.",
          "Track job status (`pending | processing | ready | failed`) in Postgres so the UI can show progress."
        ],
        practicalScenario:
          "Re-indexing 4,000 updated Notion docs runs as a nightly queue job capped at 10 concurrent workers to stay safely under embedding TPM limits.",
        commonMistakes: [
          "Running `await Promise.all(files.map(embed))` across 1,000 files at once and triggering instant 429 errors.",
          "Having no Dead-Letter Queue so one corrupt PDF retries infinitely."
        ],
        quiz: [
          {
            id: "q-aq-1",
            question: "What is the purpose of a Dead-Letter Queue (DLQ) in an AI ingestion pipeline?",
            options: [
              "To delete user accounts",
              "To isolate repeatedly failing/corrupt jobs after max retries so they don't block the main queue",
              "To speed up CSS animations"
            ],
            correctIndex: 1,
            explanation: "DLQs preserve failing payloads for debugging while keeping healthy ingestion moving."
          }
        ],
        resources: [
          { label: "Gemini Batch API Guide", url: "https://ai.google.dev/gemini-api/docs/batch-api", kind: "Docs" }
        ],
        tutorPrompt: "Design a rate-limited queue worker for embedding 10,000 help-center articles."
      }
    ]
  },
  {
    id: "rag-knowledge-apps",
    number: "04",
    title: "RAG & Knowledge-Based Applications",
    subtitle: "Ingestion · Chunking · Vector DB · Hybrid & Eval",
    sublessons: [
      {
        id: "what-is-rag",
        title: "What Is RAG & Why It Matters",
        estimatedMinutes: 14,
        tldr: "RAG retrieves live, verified passages from your private docs/DB at query time and instructs the LLM to answer strictly with citations.",
        overview:
          "Retrieval-Augmented Generation bridges stateless pre-trained LLMs with private, fast-changing knowledge. Instead of hoping the model memorized internal runbooks—or spending weeks fine-tuning—your backend retrieves top relevant snippets at query time, injects them inside `<sources>`, and enforces inline `[source_id]` citations and 'I don't know' fallbacks.",
        whyItMatters:
          "Gives software teams grounded, auditable, permission-scoped AI answers over live data.",
        analogy:
          "Giving a sharp engineer open-book search over Confluence and GitHub before answering, requiring page citations.",
        diagrams: [
          {
            id: "diag-rag-loop",
            kind: "animated-flow",
            title: "End-to-End RAG Pipeline",
            caption: "Documents → Parsing → Chunking → Embeddings → Vector DB → Retrieval → LLM → Response",
            steps: [
              { id: "d1", label: "Documents", shortRole: "Private sources", detail: "Internal docs, tickets, and specs enter ingestion.", componentType: "storage" },
              { id: "d2", label: "Parse & Chunk", shortRole: "Clean blocks", detail: "Split by headings into ~400-token chunks with ACLs.", componentType: "service" },
              { id: "d3", label: "Embed & Store", shortRole: "Vector + BM25", detail: "Index dense vectors and keywords in pgvector / Qdrant.", componentType: "database" },
              { id: "d4", label: "Retrieve", shortRole: "ACL + Rerank", detail: "Filter by user permissions and pick top 5 chunks.", componentType: "gateway" },
              { id: "d5", label: "Grounded LLM", shortRole: "Cite or refuse", detail: "Answer strictly from `<sources>` with `[source_id]`.", componentType: "ai" },
              { id: "d6", label: "Response", shortRole: "Auditable UI", detail: "Stream reply with clickable source links.", componentType: "client" }
            ]
          }
        ],
        internalWorking: [
          "Two separate pipelines: Offline Ingestion (index fresh docs) and Online Query (retrieve + generate).",
          "Always include an explicit refusal rule if retrieved chunks don't answer the question."
        ],
        codeTitle: "Grounded RAG function (Python)",
        codeLanguage: "python",
        code: `def answer_with_rag(query: str, user_role: str) -> str:
    chunks = hybrid_search(query=query, acl_filter=user_role, top_k=5)
    if not chunks:
        return "I couldn't find matching documentation for that."

    context = "\\n\\n".join(f"[{c['id']}] ({c['url']})\\n{c['text']}" for c in chunks)
    prompt = f"""Answer using ONLY <sources>. Cite facts like [id]. If missing, say "I don't know."
<sources>{context}</sources>
Question: {query}"""
    return llm.generate(prompt, temperature=0.1)`,
        practicalScenario:
          "An internal developer portal answers staging deployment questions citing yesterday's updated Confluence runbooks.",
        commonMistakes: [
          "Blaming the LLM for hallucinating when retrieval actually failed to fetch the right paragraph.",
          "Skipping user access control filters."
        ],
        quiz: [
          {
            id: "q-rag1",
            question: "Why does RAG beat fine-tuning for company documentation Q&A?",
            options: [
              "RAG updates immediately as docs change, enforces per-user ACLs, and provides source citations",
              "RAG requires training 70B parameters daily",
              "Fine-tuning has zero latency"
            ],
            correctIndex: 0,
            explanation: "Live retrieval handles fresh, private, permissioned facts without retraining weights."
          }
        ],
        resources: [
          { label: "RAG From Scratch", url: "https://github.com/langchain-ai/rag-from-scratch", kind: "Repo" }
        ],
        tutorPrompt: "Explain when a 5-page static doc fits in prompt context vs when full RAG is worth building."
      },
      {
        id: "doc-ingestion-parsing",
        title: "Document Ingestion & Parsing",
        estimatedMinutes: 12,
        tldr: "Extract clean text, tables, and section titles from PDFs, HTML, and Markdown while keeping source URLs and timestamps intact.",
        overview:
          "RAG retrieval fails silently when PDF parsers scramble two-column layouts, strip code indentation, or drop table headers. Invest in clean parsers (PyMuPDF, Unstructured, Docling, or multimodal LLM parsing for complex charts/tables) and store canonical source metadata alongside each extracted document.",
        whyItMatters:
          "Clean input text is the single biggest lever on downstream RAG quality.",
        analogy:
          "ETL data cleaning before loading a warehouse—corrupt parsing poisons every query downstream.",
        diagrams: [
          {
            id: "diag-parse",
            kind: "mermaid",
            title: "Document Parsing Pipeline",
            code: `flowchart LR
  Raw["PDF / HTML / Notion / Code"] --> Clean["Extract Headings, Lists, Tables & Code Blocks"]
  Clean --> Meta["Attach url, doc_id, updated_at, acl_roles"]
  Meta --> Chunker["Ready for Chunking"]`,
            fallbackSteps: [
              { label: "Preserve Structure", detail: "Keep headings, tables, and code fences intact." },
              { label: "Attach Metadata", detail: "Stamp source URL, modified date, and ACL permissions." }
            ]
          }
        ],
        internalWorking: [
          "Convert tables to clean Markdown tables rather than flattened spaces.",
          "Strip noisy navigation bars, cookie banners, and page footers during HTML/PDF extraction."
        ],
        practicalScenario:
          "Removing repeating Confluence sidebar HTML before chunking cut false-positive search matches in half.",
        commonMistakes: [
          "Indexing raw HTML navigation menus and page footers into every chunk.",
          "Dropping `updated_at` timestamps so outdated 2021 docs outrank 2026 specs."
        ],
        quiz: [
          {
            id: "q-parse-1",
            question: "What should be stripped during HTML/web doc ingestion?",
            options: [
              "Section headings",
              "Repeating site navbars, footers, and cookie banners that add noise to embeddings",
              "Source URLs"
            ],
            correctIndex: 1,
            explanation: "Boilerplate navigation text dilutes semantic embeddings across every page."
          }
        ],
        resources: [
          { label: "Docling Document Parser", url: "https://github.com/DS4SD/docling", kind: "Repo" }
        ],
        tutorPrompt: "Compare rule-based PDF parsing vs multimodal LLM parsing for complex financial PDFs."
      },
      {
        id: "chunking-strategies",
        title: "Chunking Strategies",
        estimatedMinutes: 13,
        tldr: "Split documents along headings/AST boundaries (~300–600 tokens, 10–15% overlap) and prepend parent section breadcrumbs.",
        overview:
          "Chunking balances precision vs context: tiny 50-token chunks lose surrounding facts, while huge 3,000-token chunks blur embeddings and waste prompt budget. Structure-aware chunkers split on Markdown headings, paragraphs, or code ASTs—adding contextual headers like `[Auth Guide > Refresh Tokens]` so each chunk stands on its own.",
        whyItMatters:
          "A chunk reading 'Set this to 300s' is useless unless its heading breadcrumb explains what 'this' is.",
        analogy:
          "Indexing a reference book by coherent sub-sections rather than cutting every 400 characters mid-sentence.",
        diagrams: [
          {
            id: "diag-chunk-strat",
            kind: "mermaid",
            title: "Structure-Aware Chunking with Contextual Breadcrumb",
            code: `flowchart TB
  Doc["Markdown Doc"] --> S1["## Rate Limits -> '[Billing API > Rate Limits]\\nSet burst to 300...'"]
  Doc --> S2["## Retries -> '[Billing API > Retries]\\nUse exponential backoff...'"]`,
            fallbackSteps: [
              { label: "Split on Boundaries", detail: "Use headings, paragraphs, or AST functions." },
              { label: "Prepend Breadcrumb", detail: "Embed `[Doc Title > Heading]` into the chunk text." }
            ]
          }
        ],
        internalWorking: [
          "Target ~300–600 tokens per chunk with 10–15% overlap only where paragraphs split.",
          "Never slice inside a Markdown table or fenced code block."
        ],
        codeTitle: "Structure-aware Markdown chunker (Python)",
        codeLanguage: "python",
        code: `def chunk_markdown(doc_title: str, url: str, md: str) -> list[dict]:
    chunks = []
    for idx, raw in enumerate(md.split("\\n## ")):
        lines = raw.strip().splitlines()
        if not lines:
            continue
        heading = lines[0].lstrip("# ").strip()
        body = "\\n".join(lines[1:]).strip()
        if body:
            chunks.append({
                "id": f"{url}#sec-{idx}",
                "text": f"[{doc_title} > {heading}]\\n{body}",
                "metadata": {"url": url, "section": heading},
            })
    return chunks`,
        practicalScenario:
          "Benchmarking 256 vs 512 vs 1024 token chunks against a 40-question test set revealed 450-token heading chunks maximized Recall@5.",
        commonMistakes: [
          "Hardcoding `chunk_size=1000` blindly without testing retrieval recall.",
          "Slicing code files arbitrarily mid-function instead of using AST/function boundaries."
        ],
        quiz: [
          {
            id: "q-chk-1",
            question: "Why is fixed character slicing (`text[i:i+500]`) risky for engineering docs?",
            options: [
              "It slices tables, URLs, and code blocks in half and drops section context",
              "Python forbids string slicing",
              "It makes vectors 4096 dimensions"
            ],
            correctIndex: 0,
            explanation: "Structure-aware splitting preserves semantic integrity."
          }
        ],
        resources: [
          { label: "Pinecone Chunking Guide", url: "https://www.pinecone.io/learn/chunking-strategies/", kind: "Guide" }
        ],
        tutorPrompt: "Explain Contextual Retrieval (prepending LLM-generated chunk summaries) and when it pays off."
      },
      {
        id: "vector-dbs-similarity",
        title: "Vector Databases & Similarity Search",
        estimatedMinutes: 13,
        tldr: "Vector DBs build HNSW/IVF Approximate Nearest Neighbor indexes for <50ms similarity search over millions of embeddings.",
        overview:
          "Exact brute-force cosine search over millions of 1,536-D vectors is slow. Vector engines (`pgvector`, Qdrant, Pinecone, Weaviate) build HNSW graph indexes that jump across neighborhoods in milliseconds. Always store raw chunk text, source URL, and metadata alongside each vector.",
        whyItMatters:
          "If you already run PostgreSQL, `pgvector` lets you ship semantic search without managing a separate database cluster.",
        analogy:
          "PostgreSQL B-Tree indexes, reimagined for multi-dimensional 'find the 10 closest meanings' queries.",
        diagrams: [
          {
            id: "diag-vdb-rf",
            kind: "react-flow",
            title: "Vector Search Inside Your Backend Stack (Click Nodes)",
            nodes: [
              { id: "app", label: "API Server", sublabel: "Query Encoder", category: "service", x: 20, y: 80, responsibility: "Embeds user query and builds parameterized SQL/Qdrant request.", metrics: "~40ms embed", failureMode: "Wrong embedding model version breaks search." },
              { id: "idx", label: "HNSW Vector Index", sublabel: "pgvector / Qdrant", category: "database", x: 250, y: 80, responsibility: "Traverses hierarchical nearest-neighbor layers for top-K IDs.", metrics: "< 25ms query", failureMode: "High selectivity filters can hurt naive post-filtering." },
              { id: "rows", label: "Chunk Rows + URLs", sublabel: "Raw Text + Meta", category: "storage", x: 485, y: 80, responsibility: "Returns verified chunk prose and source URLs for prompt injection.", metrics: "Top 5–20 rows", failureMode: "Storing vectors without raw text forces extra round-trips." }
            ],
            edges: [
              { id: "v1", source: "app", target: "idx", label: "Vector + ACL", animated: true },
              { id: "v2", source: "idx", target: "rows", label: "Top-K", animated: true }
            ]
          }
        ],
        internalWorking: [
          "Use HNSW (`vector_cosine_ops`) in `pgvector` for fast recall.",
          "Keep `pgvector` until scale or throughput justifies a dedicated vector cluster."
        ],
        codeTitle: "PostgreSQL pgvector HNSW index & query",
        codeLanguage: "sql",
        code: `CREATE INDEX ON docs_chunks USING hnsw (embedding vector_cosine_ops);

SELECT id, source_url, content, 1 - (embedding <=> $1::vector) AS similarity
FROM docs_chunks
ORDER BY embedding <=> $1::vector
LIMIT 10;`,
        practicalScenario:
          "Adding `pgvector` to an existing Postgres database enabled semantic doc search in 1 afternoon with zero new infra.",
        commonMistakes: [
          "Spinning up a separate external vector SaaS for 1,500 docs when Postgres handles it trivially.",
          "Storing only vectors without saving original text and metadata."
        ],
        quiz: [
          {
            id: "q-vdb-1",
            question: "What problem does an HNSW index solve?",
            options: [
              "Tokenizing strings into BPE IDs",
              "Millisecond Approximate Nearest Neighbor search without brute-force scanning every vector",
              "Generating JSON schemas"
            ],
            correctIndex: 1,
            explanation: "HNSW graph layers navigate directly toward nearest vector neighborhoods."
          }
        ],
        resources: [
          { label: "pgvector Documentation", url: "https://github.com/pgvector/pgvector", kind: "Repo" }
        ],
        tutorPrompt: "Compare pgvector vs Qdrant vs Pinecone for a startup scaling from 10k to 20M chunks."
      },
      {
        id: "metadata-filtering-acl",
        title: "Metadata Filtering & Access Control (ACLs)",
        estimatedMinutes: 12,
        tldr: "Filter vector search by `tenant_id`, user roles, and freshness timestamps in the database query BEFORE chunks reach the LLM.",
        overview:
          "Enterprise RAG systems mix public docs, HR policies, customer-specific data, and archived specs. Every vector query must enforce metadata predicates (`tenant_id`, `acl_roles`, `is_archived = false`) at database query time—never trusting the LLM to hide unauthorized retrieved snippets.",
        whyItMatters:
          "Prevents severe cross-tenant data leaks and stale answers from deprecated docs.",
        analogy:
          "Applying SQL `WHERE org_id = $1` row-level security before returning search hits.",
        diagrams: [
          {
            id: "diag-acl",
            kind: "mermaid",
            title: "Pre-Retrieval Permission Enforcement",
            code: `flowchart LR
  User["User (org_42, role='eng')"] --> Query["Vector + Keyword Query"]
  Query --> Guard["Mandatory WHERE tenant_id='org_42' AND 'eng' = ANY(acl_roles)"]
  Guard --> Safe["Only Authorized Chunks Sent to LLM"]`,
            fallbackSteps: [
              { label: "Auth Context", detail: "Read tenant and roles from verified session token." },
              { label: "DB Filter", detail: "Restrict index scan to authorized rows." }
            ]
          }
        ],
        internalWorking: [
          "Beware naive post-filtering: if you fetch global top-10 first and then filter to `org_42`, you might get 0 results! Use iterative/pre-filtered search (`pgvector` iterative scans or Qdrant payload indexes).",
          "Index `tenant_id` and `updated_at` alongside your vector index."
        ],
        codeTitle: "Multi-tenant pgvector query with ACL & freshness",
        codeLanguage: "sql",
        code: `SELECT id, source_url, content
FROM docs_chunks
WHERE tenant_id = $2
  AND acl_role = ANY($3::text[])
  AND is_archived = false
ORDER BY embedding <=> $1::vector
LIMIT 8;`,
        practicalScenario:
          "An HR + Engineering bot ensures interns cannot retrieve confidential executive compensation docs even if they phrase tricky prompts.",
        commonMistakes: [
          "Retrieving global chunks across all tenants and asking the LLM 'only share public facts'.",
          "Syncing doc content without syncing permission updates when someone leaves a team."
        ],
        quiz: [
          {
            id: "q-acl-1",
            question: "What happens with naive post-filtering if top-10 global nearest neighbors belong to Tenant B while Tenant A is querying?",
            options: [
              "Tenant A gets 0 results even though Tenant A has matching documents at rank #11",
              "Latency becomes 0ms",
              "Tenant A sees Tenant B's chunks safely"
            ],
            correctIndex: 0,
            explanation: "Post-filtering after a small top-K cutoff drops valid matches when the requested tenant is a minority slice."
          }
        ],
        resources: [
          { label: "Qdrant Filtering & Iterative Search", url: "https://qdrant.tech/documentation/concepts/filtering/", kind: "Docs" }
        ],
        tutorPrompt: "Explain pre-filtering vs post-filtering vs pgvector iterative index scans."
      },
      {
        id: "hybrid-search-reranking",
        title: "Hybrid Search & Reranking",
        estimatedMinutes: 14,
        tldr: "Combine BM25 keyword search + dense vectors via Reciprocal Rank Fusion (RRF), then rerank top 40 candidates down to the best 5.",
        overview:
          "Dense vectors capture paraphrased intent but miss exact strings (`ERR_504`, UUIDs, function names). Hybrid search runs lexical BM25 alongside dense vector search and merges both ranked lists via Reciprocal Rank Fusion (`1 / (k + rank + 1)`). A cross-encoder reranker then scores `(query, chunk)` pairs jointly to promote only truly relevant passages.",
        whyItMatters:
          "Hybrid search + reranking is the highest-leverage upgrade in production RAG.",
        analogy:
          "`ripgrep` + semantic search casting a wide net (Stage 1), followed by a careful expert judge picking the top 5 finalists (Stage 2).",
        diagrams: [
          {
            id: "diag-hybrid",
            kind: "mermaid",
            title: "Hybrid Retrieval + Cross-Encoder Rerank",
            code: `flowchart LR
  Q["Query"] --> BM25["BM25 Keyword (Top 25)"]
  Q --> Vec["Dense Vector (Top 25)"]
  BM25 --> RRF["Reciprocal Rank Fusion (Top 40)"]
  Vec --> RRF
  RRF --> Rerank["Cross-Encoder Reranker -> Top 5"]`,
            fallbackSteps: [
              { label: "BM25 + Dense", detail: "Catch both exact symbols and paraphrased concepts." },
              { label: "RRF Merge", detail: "Fuse ranked lists without incompatible score math." },
              { label: "Rerank", detail: "Narrow noisy 40 candidates down to 5 high-signal chunks." }
            ]
          }
        ],
        internalWorking: [
          "Never add raw cosine similarity (0..1) directly to BM25 scores (0..40+); use RRF.",
          "Drop weak candidates below a reranker threshold so noise never enters the prompt."
        ],
        codeTitle: "Reciprocal Rank Fusion (Python)",
        codeLanguage: "python",
        code: `def reciprocal_rank_fusion(bm25_ids: list[str], vec_ids: list[str], k: int = 60) -> list[str]:
    scores: dict[str, float] = {}
    for rank, doc_id in enumerate(bm25_ids):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank + 1)
    for rank, doc_id in enumerate(vec_ids):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank + 1)
    return sorted(scores, key=lambda d: scores[d], reverse=True)`,
        practicalScenario:
          "Upgrading dense-only docs search to Postgres `tsvector` + `pgvector` RRF + reranking lifted Recall@5 from 72% to 92%.",
        commonMistakes: [
          "Shipping dense-only vector search for developer docs or SKU catalogs.",
          "Passing 25 un-reranked chunks into the LLM prompt."
        ],
        quiz: [
          {
            id: "q-hyb-1",
            question: "Why use Reciprocal Rank Fusion (RRF) instead of simply summing BM25 + cosine scores?",
            options: [
              "BM25 and cosine similarity have completely different numeric scales, whereas RRF depends only on rank",
              "RRF removes the need for databases",
              "Cosine similarity is always 0"
            ],
            correctIndex: 0,
            explanation: "Rank fusion avoids brittle score-normalization heuristics."
          }
        ],
        resources: [
          { label: "Qdrant Hybrid Search", url: "https://qdrant.tech/articles/hybrid-search/", kind: "Guide" }
        ],
        tutorPrompt: "Show how to write a hybrid pgvector + PostgreSQL full-text tsvector RRF query in SQL."
      },
      {
        id: "advanced-rag",
        title: "Advanced & Agentic RAG",
        estimatedMinutes: 14,
        tldr: "Upgrade RAG with query rewriting, multi-source routing (Vector + SQL + Web), and bounded self-correcting sufficiency checks when single-pass search plateaus.",
        overview:
          "Naive single-shot RAG struggles when questions have multiple parts ('Compare Q3 vs Q4 outage causes') or span both prose docs and structured metrics. Advanced RAG rewrites conversational follow-ups into standalone search queries, routes sub-questions across Vector DB / SQL / APIs, and grades whether retrieved evidence is sufficient before answering.",
        whyItMatters:
          "Solves complex multi-hop research questions without breaking simple fast queries.",
        analogy:
          "A senior engineer checking logs, metrics, and docs iteratively rather than hitting Ctrl+F once.",
        diagrams: [
          {
            id: "diag-adv-rag",
            kind: "mermaid",
            title: "Query Rewrite + Sufficiency Grading Loop",
            code: `flowchart LR
  Turn["Conversational Follow-up"] --> Rewrite["Rewrite Standalone Query"]
  Rewrite --> Route["Route: Hybrid Docs / SQL / API"]
  Route --> Grade{"Evidence Sufficient?"}
  Grade -- "No (tries < 3)" --> Rewrite
  Grade -- "Yes" --> Gen["Cited Synthesis"]`,
            fallbackSteps: [
              { label: "Query Rewrite", detail: "Resolve 'How do I fix *that*?' using chat history." },
              { label: "Route & Search", detail: "Pick the right backend (docs vs structured metrics)." },
              { label: "Grade & Retry", detail: "Cap retries at 2–3 attempts so missing info fails gracefully." }
            ]
          }
        ],
        internalWorking: [
          "Always rewrite pronouns ('how much does *it* cost?') before embedding search!",
          "Keep a fast single-pass path for straightforward queries; invoke multi-hop loops only when needed."
        ],
        codeTitle: "Bounded self-correcting retrieval",
        codeLanguage: "python",
        code: `def agentic_retrieve(question: str, max_attempts: int = 3) -> list[dict]:
    query = rewrite_for_search(question)
    evidence = []
    for _ in range(max_attempts):
        evidence.extend(hybrid_search(query, limit=5))
        verdict = grade_sufficiency(question, evidence)
        if verdict.is_sufficient:
            return evidence
        query = verdict.suggested_followup_query
    return evidence`,
        practicalScenario:
          "Rewriting 'What about in EU?' into 'GDPR data retention limits in EU region' fixed 90% of multi-turn RAG search misses.",
        commonMistakes: [
          "Embedding raw follow-up questions like 'Why?' without resolving conversation context.",
          "Jumping to complex Agentic RAG before fixing basic chunking and hybrid search."
        ],
        quiz: [
          {
            id: "q-ar-1",
            question: "Why does multi-turn RAG need a query-rewriting step before searching the vector DB?",
            options: [
              "Follow-ups like 'How do I enable it?' lack keywords unless rewritten with prior chat context",
              "Vector DBs reject strings shorter than 50 chars",
              "To increase latency"
            ],
            correctIndex: 0,
            explanation: "Standalone query rewriting preserves topic keywords across conversational turns."
          }
        ],
        resources: [
          { label: "RAG From Scratch (Query Translation)", url: "https://github.com/langchain-ai/rag-from-scratch", kind: "Repo" }
        ],
        tutorPrompt: "Explain HyDE (Hypothetical Document Embeddings) and standalone query rewriting."
      },
      {
        id: "rag-evaluation-qa",
        title: "RAG Evaluation & Document Q&A Blueprint",
        estimatedMinutes: 14,
        tldr: "Measure Retrieval (Recall@K / MRR) separately from Generation (faithfulness & citation accuracy) on a 40-case golden Q&A dataset.",
        overview:
          "You cannot improve RAG blindly. Build a 40-question golden test set mapping `(question, expected_doc_id, required_fact)`—including unanswerable questions. Measure **Retrieval Recall@5** (did search return the target chunk?) independently from **Answer Faithfulness** (did the LLM stick strictly to retrieved facts without hallucinating?).",
        whyItMatters:
          "Pinpoints whether a bad answer needs better chunking/search OR tighter prompt grounding.",
        analogy:
          "Testing your search engine and your technical writer separately before grading the final report.",
        diagrams: [
          {
            id: "diag-rag-eval",
            kind: "mermaid",
            title: "RAG Evaluation Triad",
            code: `flowchart LR
  Q["Golden Question"] --> Ret["1. Context Recall@5 (Did search find target doc?)"]
  Ret --> Faith["2. Faithfulness (No unsupported claims?)"]
  Faith --> Rel["3. Relevance & Refusal (Answers question or says 'I don't know'?)"]`,
            fallbackSteps: [
              { label: "Retrieval Recall@K", detail: "Checks if the true source chunk appeared in top-K." },
              { label: "Faithfulness", detail: "Checks every claim in the answer is supported by retrieved text." },
              { label: "Refusal Accuracy", detail: "Verifies unanswerable queries don't trigger fabricated answers." }
            ]
          }
        ],
        internalWorking: [
          "Include ~20% out-of-domain unanswerable questions in every RAG eval suite.",
          "Re-run the suite whenever changing chunk size, embedding model, reranker, or prompt."
        ],
        codeTitle: "RAG Retrieval + Faithfulness Eval",
        codeLanguage: "python",
        code: `def evaluate_rag(cases: list[dict]) -> dict:
    recall_hits, faithful_hits = 0, 0
    for c in cases:
        res = rag_answer(c["question"])
        if c["expected_doc_id"] in res.retrieved_ids:
            recall_hits += 1
        if judge_binary_faithfulness(res.answer, res.retrieved_texts):
            faithful_hits += 1
    n = len(cases)
    return {"recall_at_5": round(recall_hits / n, 3), "faithfulness": round(faithful_hits / n, 3)}`,
        practicalScenario:
          "A team stopped tweaking prompts once evals showed Recall@5 was only 64%—fixing Markdown chunking immediately jumped end-to-end accuracy to 91%.",
        commonMistakes: [
          "Never testing unanswerable questions (missing refusal checks).",
          "Mixing retrieval and generation scores into one opaque metric."
        ],
        quiz: [
          {
            id: "q-reval-1",
            question: "If Recall@5 is 95% but Faithfulness is 70%, where is the bug?",
            options: [
              "Chunking failed",
              "The LLM is ignoring or extrapolating beyond the retrieved chunks—tighten grounding prompt & lower temperature",
              "Embeddings have wrong dimensions"
            ],
            correctIndex: 1,
            explanation: "High Recall@5 proves search succeeded; low faithfulness points to generation grounding."
          }
        ],
        resources: [
          { label: "Your AI Product Needs Evals", url: "https://hamel.dev/blog/posts/evals/", kind: "Guide" }
        ],
        tutorPrompt: "Help me write 5 golden test cases (including 1 unanswerable) for a Document Q&A app."
      }
    ]
  }
];
