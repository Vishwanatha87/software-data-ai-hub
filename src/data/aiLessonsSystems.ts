import type { MainLesson } from "@/types/curriculum";

export const AI_LESSONS_PART_2: MainLesson[] = [
  {
    id: "rag-knowledge-systems",
    number: "04",
    title: "RAG & Knowledge Systems",
    subtitle: "Ingestion, Vector DBs, Hybrid Search & Advanced RAG",
    sublessons: [
      {
        id: "ingestion-chunking",
        title: "Document Ingestion, Parsing & Chunking",
        estimatedMinutes: 14,
        tldr: "Parse PDFs/Markdown structurally, split into ~300–600 token chunks with 10–15% overlap, and prepend breadcrumb headers + ACL metadata.",
        overview:
          "Garbage chunks produce garbage retrieval. Instead of blindly slicing strings every 500 characters—which severs Markdown tables and code blocks—good ingestion pipelines parse structural headings, keep semantic sections intact (~300–600 tokens), attach document breadcrumbs (`[Billing API > Rate Limits]`), and store tenant/ACL metadata alongside content hashes for idempotent updates.",
        whyItMatters:
          "Poor chunking breaks more production RAG systems than prompt wording or LLM choice.",
        analogy:
          "Database normalization + pagination: sizing each unit so a query pulls crisp signal without dragging 40 unrelated pages.",
        diagrams: [
          {
            id: "diag-ingest-flow",
            kind: "animated-flow",
            title: "Structure-Aware Document Ingestion",
            steps: [
              { id: "raw", label: "1. Source Doc", shortRole: "PDF / MD / HTML", detail: "Raw runbook or spec arrives with source URL and org ACL permissions.", componentType: "storage" },
              { id: "parse", label: "2. Parse Structure", shortRole: "Headings & Tables", detail: "Extract clean Markdown sections while keeping tables and code blocks whole.", componentType: "service" },
              { id: "split", label: "3. Chunk + Breadcrumb", shortRole: "300–600 tokens", detail: "Split large sections with 15% overlap and prepend `[Doc > Section]`.", payloadExample: "[Auth > Refresh] Set TTL...", componentType: "gateway" },
              { id: "hash", label: "4. Hash & Upsert", shortRole: "Idempotent sync", detail: "Skip unchanged chunks by SHA-256 hash so re-syncs don't waste embedding calls.", componentType: "database" }
            ]
          }
        ],
        internalWorking: [
          "Always preserve document title, section path, modified timestamp, and access control list (ACL).",
          "Prepending `[Doc Title > Heading]` makes pronouns like 'Set this to 300s' self-explanatory.",
          "Deduplicate via content hash so incremental syncs only re-embed changed sections."
        ],
        codeTitle: "Structure-aware Markdown chunker with breadcrumbs",
        codeLanguage: "python",
        code: `def chunk_markdown_by_heading(doc_title: str, source_url: str, md: str) -> list[dict]:
    chunks = []
    for idx, raw in enumerate(md.split("\\n## ")):
        lines = raw.strip().splitlines()
        if not lines:
            continue
        heading = lines[0].lstrip("# ").strip()
        body = "\\n".join(lines[1:]).strip()
        if not body:
            continue
        chunks.append({
            "id": f"{source_url}#sec-{idx}",
            "text": f"[{doc_title} > {heading}]\\n{body}",
            "metadata": {"source_url": source_url, "section": heading},
        })
    return chunks`,
        practicalScenario:
          "Switching from naive 500-char slicing to heading-aware chunks with parent breadcrumbs boosted top-5 retrieval precision on technical docs by 18%.",
        commonMistakes: [
          "Slicing right through JSON blocks or Markdown tables with `text[i:i+500]`.",
          "Dropping source URLs and permission ACLs during ingestion."
        ],
        quiz: [
          {
            id: "q-chunk-1",
            question: "Why prepend `[Document Title > Section Heading]` to each stored chunk?",
            options: [
              "To increase database disk usage",
              "So standalone chunks retain context (for both embeddings and the LLM) instead of ambiguous references like 'set this to 300'",
              "Because SQL requires brackets"
            ],
            correctIndex: 1,
            explanation: "Contextual headers prevent orphaned pronouns and improve semantic retrieval."
          }
        ],
        resources: [
          { label: "Pinecone Chunking Strategies", url: "https://www.pinecone.io/learn/chunking-strategies/", kind: "Guide" }
        ],
        tutorPrompt: "How do I choose chunk size (256 vs 512 vs 1024 tokens) and measure which works best?"
      },
      {
        id: "vector-databases",
        title: "Vector Databases, HNSW & Metadata ACLs",
        estimatedMinutes: 14,
        tldr: "Vector DBs build Approximate Nearest Neighbor indexes (like HNSW) for <50ms semantic search paired with mandatory metadata ACL filters.",
        overview:
          "Brute-force scanning millions of 1,536-dimensional vectors is slow, so engines like `pgvector`, Qdrant, and Pinecone build navigable graph indexes (HNSW). In multi-tenant apps, every query MUST filter by `tenant_id` and user permissions (`acl`) inside the database query—before any chunk ever reaches the LLM.",
        whyItMatters:
          "Delivers fast similarity search while guaranteeing Tenant A never reads Tenant B's private documents.",
        analogy:
          "PostgreSQL B-Tree indexes reimagined for multi-dimensional 'find the 10 closest meanings' queries—with row-level security built in.",
        diagrams: [
          {
            id: "diag-vdb-acl",
            kind: "mermaid",
            title: "HNSW Vector Query with Mandatory Tenant ACL Filter",
            code: `flowchart LR
  Q["Query Vector + session.tenant_id"] --> Filter["1. Metadata Filter (tenant_id & acl)"]
  Filter --> ANN["2. HNSW Graph Nearest-Neighbor Search"]
  ANN --> Rows["3. Return Top-K (id, url, raw_text, score)"]`,
            fallbackSteps: [
              { label: "Metadata Filter", detail: "Restrict search strictly to authorized org/user rows." },
              { label: "HNSW Index", detail: "Traverse hierarchical neighbor layers in <30ms." },
              { label: "Payload Return", detail: "Fetch original chunk text and citation URL." }
            ]
          }
        ],
        internalWorking: [
          "If you already run PostgreSQL and have <5M chunks, `pgvector` with HNSW avoids running a second database.",
          "Always store `(id, raw_text, source_url, metadata_json, embedding)` together.",
          "Tune HNSW `ef_search` to trade milliseconds of latency for higher recall."
        ],
        codeTitle: "PostgreSQL pgvector HNSW + tenant ACL query",
        codeLanguage: "sql",
        code: `CREATE INDEX ON docs_chunks USING hnsw (embedding vector_cosine_ops);

SELECT id, source_url, content,
       1 - (embedding <=> $1::vector) AS similarity
FROM docs_chunks
WHERE tenant_id = $2
  AND is_archived = false
ORDER BY embedding <=> $1::vector
LIMIT 8;`,
        practicalScenario:
          "A multi-tenant SaaS docs assistant keeps all orgs in Postgres + `pgvector`, scoping every similarity query with `WHERE tenant_id = $2`.",
        commonMistakes: [
          "Spinning up an external vector cluster for 2,000 docs when Postgres + `pgvector` suffices.",
          "Omitting tenant/ACL filters and leaking confidential chunks across customers."
        ],
        quiz: [
          {
            id: "q-vdb-1",
            question: "Where must multi-tenant access control (`tenant_id`) be enforced in a RAG system?",
            options: [
              "In the Vector DB `WHERE` filter before chunks enter the prompt",
              "By instructing the LLM in English not to mention other tenants",
              "In browser CSS after rendering"
            ],
            correctIndex: 0,
            explanation: "Access control must happen at the database/retrieval boundary, never via prompt rules."
          }
        ],
        resources: [
          { label: "pgvector GitHub & Indexing Guide", url: "https://github.com/pgvector/pgvector", kind: "Repo" }
        ],
        tutorPrompt: "Compare pgvector vs dedicated vector DBs like Qdrant and explain HNSW trade-offs."
      },
      {
        id: "rag-pipeline",
        title: "End-to-End RAG Architecture",
        estimatedMinutes: 16,
        tldr: "RAG retrieves live, verified chunks at query time and constrains the LLM to answer strictly with inline `[source_id]` citations.",
        overview:
          "Retrieval-Augmented Generation bridges stateless LLMs with fresh, private enterprise knowledge. Offline ingestion parses, chunks, embeds, and indexes docs. At query time, your backend retrieves authorized chunks, injects them into `<sources>`, and instructs the model to cite `[source_id]` or say 'I don't know' when evidence is absent.",
        whyItMatters:
          "Gives you grounded, auditable, up-to-the-minute answers without costly model retraining.",
        analogy:
          "Giving a sharp engineer an open-book search index over Notion and GitHub—forcing them to quote exact pages instead of guessing.",
        diagrams: [
          {
            id: "diag-rag-steps",
            kind: "animated-flow",
            title: "End-to-End RAG Pipeline Flow",
            caption: "Documents → Parsing → Chunking → Embeddings → Vector Database → Retrieval → LLM → Response",
            steps: [
              { id: "docs", label: "Documents", shortRole: "PDFs, MD, Wiki", detail: "Raw proprietary sources enter the ingestion pipeline.", componentType: "storage" },
              { id: "parse", label: "Parsing", shortRole: "Structure + ACL", detail: "Extract headings, tables, URLs, and permissions cleanly.", componentType: "service" },
              { id: "chunk", label: "Chunking", shortRole: "300–600 tok", detail: "Split into coherent semantic blocks with breadcrumb headers.", componentType: "service" },
              { id: "embed", label: "Embeddings", shortRole: "Vector encode", detail: "Convert chunks into dense vectors using one consistent model.", componentType: "ai" },
              { id: "vdb", label: "Vector DB", shortRole: "HNSW + BM25", detail: "Store vectors, full-text tokens, text, and ACL metadata.", componentType: "database" },
              { id: "ret", label: "Retrieval", shortRole: "Hybrid + Rerank", detail: "Filter by ACL, fuse keyword + dense matches, rerank to top 5.", componentType: "gateway" },
              { id: "llm", label: "LLM", shortRole: "Grounded prompt", detail: "Generate answer strictly from `<sources>` with `temperature=0.1`.", componentType: "ai" },
              { id: "resp", label: "Response", shortRole: "Cited output", detail: "Stream verified answer with clickable `[source_id]` badges.", componentType: "client" }
            ]
          },
          {
            id: "diag-rag-rf",
            kind: "react-flow",
            title: "Interactive RAG Architecture (Click Components)",
            caption: "Click any component to inspect its responsibility, latency target, and failure mode.",
            nodes: [
              { id: "ingest", label: "Ingestion & Chunker", sublabel: "Offline", category: "storage", x: 15, y: 20, responsibility: "Parses Markdown/PDFs into 400-token structural chunks with ACLs.", metrics: "Idempotent hash sync", failureMode: "Blind character slicing splits tables/code." },
              { id: "embed", label: "Embedding Encoder", sublabel: "text-embedding-004", category: "ai", x: 230, y: 20, responsibility: "Encodes chunks and queries into matching semantic coordinates.", metrics: "768 dims", failureMode: "Mismatched ingestion vs query models breaks recall." },
              { id: "vdb", label: "Vector + BM25 DB", sublabel: "pgvector / Qdrant", category: "database", x: 455, y: 95, responsibility: "Runs HNSW + BM25 search scoped by tenant ACL.", metrics: "< 35ms p95", failureMode: "Missing tenant filter leaks private docs." },
              { id: "user", label: "User Query", sublabel: "Authenticated", category: "client", x: 15, y: 170, responsibility: "Sends question with verified session permissions.", metrics: "SSE streaming", failureMode: "Unauthenticated queries bypass ACL checks." },
              { id: "rerank", label: "RRF + Reranker", sublabel: "Top 40 -> 5", category: "gateway", x: 230, y: 170, responsibility: "Merges lexical + dense lists and cross-encoder scores top 5.", metrics: "~120ms stage", failureMode: "Noisy top-20 stuffing hurts answer accuracy." },
              { id: "llm", label: "Grounded LLM", sublabel: "Citations + Refusal", category: "ai", x: 675, y: 95, responsibility: "Answers strictly from retrieved context with inline [source_id].", metrics: "temperature=0.1", failureMode: "No 'I don't know' rule forces hallucinations." }
            ],
            edges: [
              { id: "e1", source: "ingest", target: "embed", label: "Chunks", animated: false },
              { id: "e2", source: "embed", target: "vdb", label: "Upsert", animated: false },
              { id: "e3", source: "user", target: "vdb", label: "Query + ACL", animated: true },
              { id: "e4", source: "vdb", target: "rerank", label: "Top 40", animated: true },
              { id: "e5", source: "rerank", target: "llm", label: "Top 5", animated: true }
            ]
          }
        ],
        internalWorking: [
          "Separate Retrieval Evals (did search find the right paragraph?) from Generation Evals (did the LLM stay faithful?).",
          "Always include an explicit escape hatch: 'If the sources don't answer this, say I don't know.'",
          "Render clickable citations linking directly back to the source URL."
        ],
        codeTitle: "Grounded RAG query with citation enforcement",
        codeLanguage: "python",
        code: `def answer_with_rag(user_query: str, user_role: str) -> str:
    chunks = search_index(query=user_query, acl_filter=user_role, top_k=5)
    if not chunks:
        return "I couldn't find any matching internal documentation for that."

    context = "\\n\\n".join(f"[{c['id']}] ({c['url']})\\n{c['text']}" for c in chunks)
    prompt = f"""Answer using ONLY the sources below. Cite facts like [source_id].
If the answer isn't in the sources, say "I don't know."

<sources>
{context}
</sources>

Question: {user_query}"""
    return llm.generate(prompt, temperature=0.1)`,
        practicalScenario:
          "An engineering runbook bot answers staging webhook questions by retrieving 4 chunks updated yesterday and citing `[runbook-webhooks-12]`.",
        commonMistakes: [
          "Blaming the LLM for hallucinating before checking whether retrieval actually fetched the right chunk.",
          "Skipping citation links so users cannot verify claims."
        ],
        quiz: [
          {
            id: "q-rag-1",
            question: "What is the very first thing to inspect when a RAG app gives a factually wrong answer?",
            options: [
              "Raise temperature to 1.0",
              "Inspect the retrieved chunks in traces to see if retrieval missed the right passage or the LLM misread it",
              "Switch CSS frameworks"
            ],
            correctIndex: 1,
            explanation: "Most RAG errors are retrieval failures, not LLM reasoning failures."
          }
        ],
        resources: [
          { label: "RAG From Scratch (LangChain)", url: "https://github.com/langchain-ai/rag-from-scratch", kind: "Repo" }
        ],
        tutorPrompt: "Walk me through debugging a bad RAG response step by step."
      },
      {
        id: "hybrid-search-reranking",
        title: "Hybrid Search (BM25 + Dense) & Reranking",
        estimatedMinutes: 15,
        tldr: "Fuse lexical BM25 + semantic vector search with Reciprocal Rank Fusion (RRF), then use a cross-encoder reranker to narrow top 40 -> top 5.",
        overview:
          "Dense embeddings understand paraphrased intent ('how to reset login') but miss exact strings (`ERR_429_BURST`, function names). Hybrid search runs BM25 keyword search alongside vector search and merges ranks via Reciprocal Rank Fusion (RRF). Stage 2 runs a cross-encoder reranker over the top 30–50 `(query, chunk)` pairs jointly so only the sharpest 3–5 chunks enter the prompt.",
        whyItMatters:
          "Hybrid search + reranking fixes ~80% of naive RAG failures before needing complex agents.",
        analogy:
          "Running `ripgrep` and semantic search side-by-side (Stage 1 recall), then having an exact comparator sort the top 40 finalists (Stage 2 precision).",
        diagrams: [
          {
            id: "diag-hybrid-rerank",
            kind: "mermaid",
            title: "Two-Stage Hybrid Retrieval & Cross-Encoder Reranking",
            code: `flowchart LR
  Q["User Query"] --> BM25["BM25 Keyword (Top 25)"]
  Q --> Vec["Dense Vector (Top 25)"]
  BM25 --> RRF["Reciprocal Rank Fusion (Top 40)"]
  Vec --> RRF
  RRF --> Rerank["Cross-Encoder Reranker -> Top 5 (score >= 0.35)"]`,
            fallbackSteps: [
              { label: "Parallel Stage 1", detail: "BM25 catches exact symbols while dense vectors catch paraphrased meaning." },
              { label: "RRF Merge", detail: "Combines incompatible score scales purely by rank: `1 / (k + rank + 1)`." },
              { label: "Stage 2 Rerank", detail: "Cross-encoder scores `(query, chunk)` jointly for high precision." }
            ]
          }
        ],
        internalWorking: [
          "Never add raw cosine similarity (0..1) directly to unbounded BM25 scores (0..40+); use RRF.",
          "Apply a relevance score threshold after reranking so weak distractors are dropped."
        ],
        codeTitle: "Reciprocal Rank Fusion + Two-Stage Rerank",
        codeLanguage: "python",
        code: `def reciprocal_rank_fusion(bm25_ids: list[str], vec_ids: list[str], k: int = 60) -> list[str]:
    scores: dict[str, float] = {}
    for rank, doc_id in enumerate(bm25_ids):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank + 1)
    for rank, doc_id in enumerate(vec_ids):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank + 1)
    return sorted(scores, key=lambda d: scores[d], reverse=True)

def retrieve_high_precision(query: str) -> list[dict]:
    candidates = hybrid_search(query, limit=40)
    scored = reranker.score(query=query, documents=[c["text"] for c in candidates], top_n=5)
    return [candidates[item.index] for item in scored if item.relevance_score >= 0.35]`,
        practicalScenario:
          "A user searches 'Why does `pg_stat_statements` return 42P01?': BM25 nails `pg_stat_statements` + `42P01`, vector search matches troubleshooting phrasing, and reranking promotes the exact Postgres fix to #1.",
        commonMistakes: [
          "Running a cross-encoder across all 100,000 DB chunks (too slow—only rerank top 25–100).",
          "Adding raw BM25 and cosine floats without normalization or RRF."
        ],
        quiz: [
          {
            id: "q-rrf-1",
            question: "Why does Reciprocal Rank Fusion (RRF) ignore raw similarity scores and use rank positions instead?",
            options: [
              "Because BM25 scores and cosine similarities live on incompatible numerical scales",
              "Because cosine similarity is always negative",
              "To avoid sorting results"
            ],
            correctIndex: 0,
            explanation: "Rank-based fusion safely combines heterogeneous search engines without fragile score calibration."
          }
        ],
        resources: [
          { label: "Qdrant Hybrid Search Guide", url: "https://qdrant.tech/articles/hybrid-search/", kind: "Guide" }
        ],
        tutorPrompt: "Explain why cross-encoders are too slow for Stage 1 search but ideal for Stage 2 reranking."
      },
      {
        id: "advanced-graph-rag",
        title: "Advanced, Agentic & Graph RAG",
        estimatedMinutes: 16,
        tldr: "Agentic RAG rewrites queries, routes across Vector + SQL + APIs, and grades evidence; Graph RAG traverses entity relationships for multi-hop synthesis.",
        overview:
          "Single-shot RAG struggles when answers span multiple documents, mix structured metrics with prose, or ask corpus-wide synthesis questions. Agentic RAG adds query decomposition, multi-backend routing, and sufficiency grading. Graph RAG extracts entities and relationships into a knowledge graph to answer structural multi-hop queries.",
        whyItMatters:
          "Upgrades retrieval when single-pass Hybrid + Rerank hits a recall ceiling on complex research questions.",
        analogy:
          "A senior engineer investigating an incident across GitHub PRs, SQL metrics, and Confluence logs—iterating queries until facts connect.",
        diagrams: [
          {
            id: "diag-agentic-rag",
            kind: "mermaid",
            title: "Self-Correcting Agentic RAG Loop",
            code: `flowchart LR
  Q["Complex Question"] --> Plan["Decompose / Rewrite Query"]
  Plan --> Search["Route: Vector DB / BM25 / SQL / Graph"]
  Search --> Grade{"Evidence Sufficient?"}
  Grade -- "No (attempts < 3)" --> Plan
  Grade -- "Yes" --> Gen["Synthesize Cited Answer"]`,
            fallbackSteps: [
              { label: "Rewrite / Route", detail: "Split multi-part query and pick Vector, SQL, or Graph backend." },
              { label: "Grade Sufficiency", detail: "Check whether retrieved evidence actually answers the question." },
              { label: "Bounded Retry", detail: "Pivot search terms up to `max_attempts` before answering." }
            ]
          }
        ],
        internalWorking: [
          "Always cap retrieval iterations (`max_attempts = 3`) so missing topics don't loop endlessly.",
          "Use Graph RAG when questions ask about relationships across hundreds of docs ('Which services depend on Auth v1?')."
        ],
        codeTitle: "Bounded self-correcting Agentic RAG loop",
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
          "'Did our Q3 latency spike happen before or after upgrading Redis?': agent queries incident logs for the spike date, deployment changelogs for the Redis PR date, and compares.",
        comparison: {
          title: "Naive RAG vs. Hybrid + Rerank vs. Agentic / Graph RAG",
          columns: ["Naive RAG", "Hybrid + Rerank", "Agentic / Graph RAG"],
          rows: [
            { dimension: "Latency", values: ["~500ms–1s", "~700ms–1.5s", "2–8s+ (multi-step)"] },
            { dimension: "Multi-Hop / Exact IDs", values: ["Weak", "Strong exact + semantic", "Strongest cross-doc synthesis"] },
            { dimension: "When to Ship", values: ["Quick prototype only", "Default production baseline", "When multi-hop research demands it"] }
          ]
        },
        commonMistakes: [
          "Building Graph RAG or multi-step Agentic RAG before fixing chunking, BM25 fusion, and reranking.",
          "Allowing unbounded query-rewrite loops when the answer isn't in the knowledge base."
        ],
        quiz: [
          {
            id: "q-arag-1",
            question: "What should you always try BEFORE introducing Agentic or Graph RAG?",
            options: [
              "Fine-tuning a 70B model",
              "Clean chunking + Hybrid Search (BM25 + Dense RRF) + Cross-Encoder Reranking",
              "Disabling ACL filters"
            ],
            correctIndex: 1,
            explanation: "Hybrid search + reranking solves most retrieval gaps with much lower latency and complexity."
          }
        ],
        resources: [
          { label: "Microsoft GraphRAG Overview", url: "https://microsoft.github.io/graphrag/", kind: "Docs" }
        ],
        tutorPrompt: "Compare Naive RAG, Hybrid + Rerank, and Agentic RAG on latency, cost, and accuracy."
      }
    ]
  },
  {
    id: "ai-agents-orchestration",
    number: "05",
    title: "AI Agents & Orchestration",
    subtitle: "Workflows, Memory, Planning, MCP & Multi-Agent Patterns",
    sublessons: [
      {
        id: "workflows-vs-agents",
        title: "AI Workflows vs. Autonomous Agents",
        estimatedMinutes: 14,
        tldr: "Workflows follow developer-coded paths (predictable, fast); Agents hand the control loop to the LLM with explicit `MAX_STEPS` caps.",
        overview:
          "In a deterministic AI workflow, your code owns the control graph (Step 1 classify -> `if/else` branch -> parallel calls -> structured output). In an autonomous agent, the LLM runs in a loop—inspecting observations, choosing which tools to invoke next, recovering from errors, and deciding when to stop.",
        whyItMatters:
          "Picking a workflow over an unnecessary agent loop makes production features 5x faster, cheaper, and easier to debug.",
        analogy:
          "A deterministic CI/CD DAG pipeline (Workflow) vs an engineer interactively running terminal commands until tests pass (Agent).",
        diagrams: [
          {
            id: "diag-wf-agent",
            kind: "mermaid",
            title: "Deterministic Workflow vs. Bounded Agent Loop",
            code: `flowchart LR
  subgraph Workflow["Deterministic Workflow"]
    W1["Classify"] --> W2["Branch / Parallel Steps"] --> W3["Typed Output"]
  end
  subgraph Agent["Bounded Agent (steps < MAX_STEPS)"]
    A1["LLM Thinks"] --> A2{"Tool Call?"}
    A2 -- "Yes" --> A3["Execute Tool -> Observe"] --> A1
    A2 -- "No" --> A4["Final Answer"]
  end`,
            fallbackSteps: [
              { label: "Workflow", detail: "Fixed code paths; bounded latency and predictable cost." },
              { label: "Bounded Agent", detail: "Dynamic tool loop capped by `MAX_STEPS` and token budget." }
            ]
          }
        ],
        internalWorking: [
          "Start with Workflows for known multi-step pipelines (extraction, routing, summarization).",
          "Upgrade to Agents only when the number and order of steps cannot be known upfront (open-ended debugging, research).",
          "Always enforce `MAX_STEPS`, per-run token budgets, and timeouts."
        ],
        codeTitle: "Bounded agent loop with explicit safety cap",
        codeLanguage: "python",
        code: `MAX_STEPS = 8

def run_bounded_agent(goal: str, tools: dict) -> str:
    history = [{"role": "user", "content": goal}]
    for _ in range(MAX_STEPS):
        reply = llm.generate(history, tools=list(tools.keys()))
        if not reply.tool_calls:
            return reply.text
        for call in reply.tool_calls:
            fn = tools.get(call.name)
            result = fn(**call.args) if fn else f"Error: unknown tool {call.name}"
            history.append({"role": "tool", "name": call.name, "content": str(result)})
    raise TimeoutError(f"Agent exceeded MAX_STEPS ({MAX_STEPS})")`,
        practicalScenario:
          "Invoice parsing is a 2-step Workflow; fixing a failing test suite across unknown repository files is an Agent.",
        comparison: {
          title: "Deterministic Workflow vs. Autonomous Agent",
          columns: ["Deterministic Workflow", "Autonomous Agent"],
          rows: [
            { dimension: "Control Flow", values: ["Application code (`if/else`, DAG)", "LLM chooses next tool and stop condition"] },
            { dimension: "Latency & Cost", values: ["Predictable & bounded", "Variable; requires `MAX_STEPS` & budget caps"] },
            { dimension: "Testing", values: ["Stage unit tests + golden evals", "Trajectory evals (tool calls + final state)"] }
          ]
        },
        commonMistakes: [
          "Deploying an autonomous agent loop without `MAX_STEPS`.",
          "Using an agent for a fixed 3-step pipeline where a workflow is 10x more reliable."
        ],
        quiz: [
          {
            id: "q-wfa-1",
            question: "Which architecture should you default to for extracting vendor, date, and line items from PDF invoices?",
            options: [
              "A 4-agent autonomous swarm",
              "A deterministic Workflow with schema-enforced structured outputs",
              "An unbounded while-true ReAct loop"
            ],
            correctIndex: 1,
            explanation: "Known, fixed steps belong in fast, predictable Workflows."
          }
        ],
        resources: [
          { label: "Anthropic: Building Effective Agents", url: "https://www.anthropic.com/engineering/building-effective-agents", kind: "Guide" }
        ],
        tutorPrompt: "Compare Routing, Parallelization, and ReAct Agent loops with concrete examples."
      },
      {
        id: "agent-memory-planning",
        title: "Agent Memory & Planning Patterns",
        estimatedMinutes: 14,
        tldr: "Separate short-term scratchpad memory from persistent semantic/episodic memory, and use ReAct or Plan-and-Execute for multi-step reasoning.",
        overview:
          "Agents fail over long horizons when context fills with raw tool logs or early goals drift. Short-term memory keeps the current turn's working scratchpad clean via summarization. Long-term memory stores user preferences (semantic) and past task outcomes (episodic) in Postgres/vector stores. Planning patterns like ReAct interleave thought-action-observation, while Plan-and-Execute drafts an explicit checklist first.",
        whyItMatters:
          "Prevents agents from repeating failed tool calls or losing track of user constraints halfway through.",
        analogy:
          "Short-term scratchpad on your desk vs persistent engineering notebook + project checklist.",
        diagrams: [
          {
            id: "diag-agent-mem",
            kind: "mermaid",
            title: "Plan-and-Execute + Memory Tiers",
            code: `flowchart TB
  Goal["User Goal"] --> Planner["1. Create Explicit Checklist Plan"]
  Mem["Long-Term Memory (User Prefs & Past Fixes)"] --> Planner
  Planner --> Exec["2. Execute Step -> Update Scratchpad"]
  Exec --> Verify{"Done or Replan?"}
  Verify -- "Next Step" --> Exec
  Verify -- "Complete" --> Save["3. Persist Outcome Summary"]`,
            fallbackSteps: [
              { label: "Checklist Plan", detail: "Break complex goals into verifiable milestones upfront." },
              { label: "Working Scratchpad", detail: "Summarize tool outputs instead of keeping 50KB raw JSON." },
              { label: "Persistent Memory", detail: "Store concise preferences/episodes for future sessions." }
            ]
          }
        ],
        internalWorking: [
          "ReAct works well for exploratory tasks where each observation changes the next step.",
          "Plan-and-Execute reduces drift on 5–10 step workflows by anchoring progress against an explicit plan."
        ],
        practicalScenario:
          "A research agent compacts every 3 tool results into a 150-token findings note so step #8 still sees the original goal clearly.",
        commonMistakes: [
          "Writing unverified model hallucinations into long-term memory (memory poisoning).",
          "Keeping raw multi-page web scrapes in the active loop scratchpad."
        ],
        quiz: [
          {
            id: "q-mem-1",
            question: "How should an agent handle a 25KB raw JSON API response inside a multi-step loop?",
            options: [
              "Append all 25KB verbatim to every subsequent LLM call",
              "Extract/summarize only the relevant fields into working memory and store full raw payload outside the prompt",
              "Restart the server"
            ],
            correctIndex: 1,
            explanation: "Trimming bulky tool observations prevents context bloat and token cost explosion."
          }
        ],
        resources: [
          { label: "Building Effective Agents", url: "https://www.anthropic.com/engineering/building-effective-agents", kind: "Guide" }
        ],
        tutorPrompt: "Compare ReAct vs Plan-and-Execute and design a safe long-term memory schema."
      },
      {
        id: "mcp",
        title: "Model Context Protocol (MCP)",
        estimatedMinutes: 15,
        tldr: "MCP is an open USB-C-like client-server protocol connecting any AI host/agent to reusable tools, resources, and prompts.",
        overview:
          "Before MCP, teams rewrote custom Postgres, GitHub, and Jira integrations for every IDE, CLI, and agent framework. MCP standardizes discovery and execution over JSON-RPC (`tools/list`, `tools/call`, `resources/list`, `prompts/list`) via stdio or Streamable HTTP—build an MCP server once and plug it into any compatible AI client.",
        whyItMatters:
          "Eliminates bespoke tool glue code across IDEs, CLI coding agents, and internal bots.",
        analogy:
          "USB-C for AI tools: write a Postgres or metrics MCP server once and plug it into IDEs, CLIs, and Slack agents alike.",
        diagrams: [
          {
            id: "diag-mcp-arch",
            kind: "mermaid",
            title: "MCP Host, Client & Reusable Tool Servers",
            code: `flowchart LR
  Host["AI Host (IDE / CLI / Custom Agent)"] --> C1["MCP Client"]
  C1 -->|JSON-RPC: tools/list & tools/call| S1["Postgres MCP Server"]
  C1 -->|JSON-RPC: resources/list| S2["Observability MCP Server"]`,
            fallbackSteps: [
              { label: "Discovery", detail: "Host queries `tools/list` and `resources/list` dynamically." },
              { label: "Invocation", detail: "Model requests tool -> Host routes JSON-RPC `tools/call` to MCP server." },
              { label: "Portability", detail: "Same MCP server works across IDEs, CLIs, and production agents." }
            ]
          }
        ],
        internalWorking: [
          "Tools execute parameterized actions (`tools/call`); Resources expose read-only context (`resources/read`).",
          "Enforce authentication, rate limits, and read-only DB roles inside the MCP server itself."
        ],
        codeTitle: "MCP JSON-RPC tools/call request & response",
        codeLanguage: "json",
        code: `{
  "request": {
    "jsonrpc": "2.0",
    "id": 42,
    "method": "tools/call",
    "params": {
      "name": "get_recent_errors",
      "arguments": { "service": "checkout", "limit": 5 }
    }
  },
  "response": {
    "jsonrpc": "2.0",
    "id": 42,
    "result": {
      "content": [{ "type": "text", "text": "2x HTTP 502 in eu-west-1" }],
      "isError": false
    }
  }
}`,
        practicalScenario:
          "Platform team builds one read-only `metrics-mcp` server used both by developers in their IDE and by the on-call triage agent.",
        comparison: {
          title: "Inline Function Calling vs. MCP",
          columns: ["Inline Function Calling", "MCP (Model Context Protocol)"],
          rows: [
            { dimension: "Scope", values: ["Inside one application codebase", "Open client-server protocol across hosts"] },
            { dimension: "Discovery", values: ["Static schemas passed per call", "Dynamic `tools/list` & `resources/list`"] },
            { dimension: "When to Use", values: ["2–5 private app-specific functions", "Shared integrations across teams, IDEs & agents"] }
          ]
        },
        commonMistakes: [
          "Building an MCP server for a trivial single-use helper inside one script.",
          "Exposing unrestricted write/admin database credentials through an MCP server."
        ],
        quiz: [
          {
            id: "q-mcp-1",
            question: "What primary problem does MCP solve compared to inline function calling?",
            options: [
              "It trains model weights faster",
              "It standardizes tool/resource discovery across different AI hosts so integrations are written once and reused",
              "It removes the need for JSON schemas"
            ],
            correctIndex: 1,
            explanation: "MCP decouples tool servers from specific agent apps/IDEs via a standard JSON-RPC protocol."
          }
        ],
        resources: [
          { label: "Model Context Protocol Docs", url: "https://modelcontextprotocol.io/introduction", kind: "Docs" }
        ],
        tutorPrompt: "Compare MCP Tools vs Resources and explain when plain function calling is simpler."
      },
      {
        id: "multi-agent",
        title: "Multi-Agent Systems & Context Isolation",
        estimatedMinutes: 14,
        tldr: "Split complex tasks across specialized agents (e.g., Investigator -> Implementer -> Reviewer) so each keeps a clean context and minimal toolset.",
        overview:
          "When one agent accumulates 25+ tools and conflicting instructions ('explore freely' vs 'audit strictly for security'), quality drops. Multi-agent orchestration isolates specialized roles—each running in its own clean context window with only the tools it needs—and passes concise typed summaries between stages.",
        whyItMatters:
          "Prevents tool overload and conflicting roles while keeping context windows lean.",
        analogy:
          "Microservices with bounded contexts: specialized workers pass typed handoff summaries instead of sharing messy global state.",
        diagrams: [
          {
            id: "diag-multi-agent",
            kind: "react-flow",
            title: "Interactive Multi-Agent PR Automation Pipeline",
            caption: "Click any agent role to see its isolated toolset and handoff contract.",
            nodes: [
              { id: "coord", label: "Coordinator", sublabel: "Decompose & Route", category: "gateway", x: 20, y: 95, responsibility: "Routes bug report and enforces budget/step limits across specialists.", metrics: "Typed handoffs", failureMode: "Chatty ping-pong loops waste tokens." },
              { id: "inv", label: "Investigator Agent", sublabel: "Read-Only Tools", category: "service", x: 245, y: 20, responsibility: "Searches code & logs; cannot edit files. Outputs concise root-cause summary.", metrics: "Clean context", failureMode: "Passing 50k raw logs instead of summary bloats fixer." },
              { id: "imp", label: "Implementer Agent", sublabel: "Edit + Test Tools", category: "ai", x: 245, y: 170, responsibility: "Writes minimal patch from summary and runs unit tests.", metrics: "Bounded retries", failureMode: "Without test tool, ships broken syntax." },
              { id: "rev", label: "Security Reviewer", sublabel: "Diff Auditor", category: "database", x: 475, y: 95, responsibility: "Audits final git diff in fresh unbiased context before PR opens.", metrics: "Independent check", failureMode: "Author reviewing its own code misses blind spots." }
            ],
            edges: [
              { id: "m1", source: "coord", target: "inv", label: "Issue", animated: true },
              { id: "m2", source: "inv", target: "imp", label: "Summary", animated: true },
              { id: "m3", source: "imp", target: "rev", label: "Diff", animated: true }
            ]
          }
        ],
        internalWorking: [
          "Keep handoffs concise and structured—never forward entire multi-thousand-token transcripts.",
          "Never create multiple persona agents for a task one well-structured prompt solves in 1 call."
        ],
        codeTitle: "Typed specialist agent handoff",
        codeLanguage: "typescript",
        code: `async function resolveBugReport(issueText: string) {
  const findings = await runAgent("investigator", {
    tools: ["searchCode", "readLogs"],
    prompt: \`Locate root cause for: \${issueText}\`,
  });

  const patch = await runAgent("implementer", {
    tools: ["editFile", "runTests"],
    prompt: \`Fix issue using these findings:\\n\${findings.summary}\`,
  });
  return patch;
}`,
        practicalScenario:
          "Separating a read-only Investigator from an Implementer and an unbiased Reviewer prevents an agent from relaxing tests to make its own code pass.",
        commonMistakes: [
          "Spinning up 5 chatty agents for a simple summarization task.",
          "Letting sub-agents inherit 40 unused tools."
        ],
        quiz: [
          {
            id: "q-ma-1",
            question: "What is the strongest engineering reason to split a single agent into 2 specialized agents?",
            options: [
              "To make responses take 5x longer",
              "To isolate conflicting roles/instructions and keep each context window & toolset small and focused",
              "Because LLMs cannot read TypeScript"
            ],
            correctIndex: 1,
            explanation: "Context isolation and bounded toolsets directly improve reliability."
          }
        ],
        resources: [
          { label: "Building Effective Agents", url: "https://www.anthropic.com/engineering/building-effective-agents", kind: "Guide" }
        ],
        tutorPrompt: "When does multi-agent orchestration actually hurt compared to a single-agent workflow?"
      },
      {
        id: "human-in-the-loop",
        title: "Human-in-the-Loop (HITL) & Durable Orchestration",
        estimatedMinutes: 12,
        tldr: "Classify tools by risk tier; let read-only tools run freely while pausing high-stakes mutations for explicit human diff approval.",
        overview:
          "Autonomous agents should never silently issue $500 refunds, drop database rows, or email external customers. Risk-tiered HITL pauses workflow state before `HIGH_RISK` actions, surfaces a clear preview/diff for approval, resumes only after sign-off, and captures human edits as golden eval fixtures.",
        whyItMatters:
          "Turns risky autonomous features into safe, auditable production tools.",
        analogy:
          "A GitHub Pull Request review or `terraform apply` confirmation prompt before mutating production.",
        diagrams: [
          {
            id: "diag-hitl",
            kind: "mermaid",
            title: "Risk-Tiered Tool Execution Gate",
            code: `flowchart LR
  Call["Agent Proposes Tool Call"] --> Tier{"Risk Tier?"}
  Tier -- "READ_ONLY" --> Run["Execute Immediately"]
  Tier -- "HIGH_RISK (Refund / Email / Write)" --> Pause["Persist State & Show Preview"]
  Pause --> Human{"Human Approves?"}
  Human -- "Yes" --> Run
  Human -- "Edit / Reject" --> Eval["Log as Golden Eval Case"]`,
            fallbackSteps: [
              { label: "Risk Classification", detail: "Tag every tool `READ_ONLY` vs `HIGH_RISK`." },
              { label: "Durable Pause", detail: "Persist pending payload and wait for human approval." },
              { label: "Feedback Flywheel", detail: "Turn human edits into regression test cases." }
            ]
          }
        ],
        internalWorking: [
          "Only gate genuinely consequential actions—prompting humans on read-only searches causes approval fatigue.",
          "Show exact parameters and impact diff in the approval UI."
        ],
        codeTitle: "Risk-tiered tool gate",
        codeLanguage: "typescript",
        code: `type RiskTier = "READ_ONLY" | "HIGH_RISK";

async function dispatchTool(call: { name: string; args: unknown; risk: RiskTier }) {
  if (call.risk === "HIGH_RISK") {
    const ticketId = await approvalQueue.createPendingAction({
      tool: call.name,
      previewPayload: call.args,
    });
    return { status: "AWAITING_HUMAN_APPROVAL", approvalTicketId: ticketId };
  }
  return executeReadOnlyTool(call.name, call.args);
}`,
        practicalScenario:
          "Billing support agent investigates outages autonomously, drafts a $250 refund with explanation, and pauses on an 'Approve Refund' button.",
        commonMistakes: [
          "Asking humans to approve every read-only search (approval fatigue).",
          "Executing external mutations with zero review gate."
        ],
        quiz: [
          {
            id: "q-hitl-1",
            question: "Which tool calls should require a Human-in-the-Loop approval gate?",
            options: [
              "Every vector search query",
              "Irreversible or high-stakes mutations like financial refunds, external emails, or production writes",
              "Token counting"
            ],
            correctIndex: 1,
            explanation: "Reserve HITL gates for high-impact mutations to avoid approval fatigue."
          }
        ],
        resources: [
          { label: "Vercel Workflow / Durable Agents", url: "https://useworkflow.dev/", kind: "Docs" }
        ],
        tutorPrompt: "Design an approval-queue schema for a billing agent that handles edits and rejections."
      }
    ]
  },
  {
    id: "production-ai-mlops",
    number: "06",
    title: "Production AI & MLOps",
    subtitle: "Fine-Tuning, Evals, Guardrails, Observability & Cost",
    sublessons: [
      {
        id: "fine-tuning",
        title: "Fine-Tuning & LoRA Distillation",
        estimatedMinutes: 14,
        tldr: "Fine-tuning updates model weights on curated examples to teach specialized syntax, style, or distill smaller fast models—not live facts.",
        overview:
          "Supervised Fine-Tuning (commonly via parameter-efficient LoRA adapters) trains on 500–10,000+ verified `(input, ideal_output)` examples. It excels at teaching proprietary query languages, strict tone, or distilling a large frontier model into a fast small model—cutting prompt size and latency. However, weights freeze at training cutoff, so live facts still belong in RAG.",
        whyItMatters:
          "Saves teams from spending weeks fine-tuning when prompt engineering or RAG solves the problem in an afternoon.",
        analogy:
          "Compiling a specialized binary or mentoring an engineer on 5,000 house code reviews so they internalize your conventions.",
        diagrams: [
          {
            id: "diag-ft-ladder",
            kind: "mermaid",
            title: "Customization Order of Operations",
            code: `flowchart LR
  S1["Step 1: Prompting + Few-Shot + Structured Outputs"] --> S2["Step 2: Add RAG (Private / Fresh Facts)"]
  S2 --> S3["Step 3: Fine-Tune / LoRA (Style, DSL, Latency, Cost)"]`,
            fallbackSteps: [
              { label: "Step 1: Prompting", detail: "Minutes to hours; zero training infra." },
              { label: "Step 2: RAG", detail: "Injects live, private, citable knowledge." },
              { label: "Step 3: Fine-Tuning", detail: "Distills speed/cost or teaches niche proprietary syntax." }
            ]
          }
        ],
        internalWorking: [
          "Collect curated golden pairs (never noisy unverified logs) and hold out a test split.",
          "Evaluate tuned model against your baseline prompt on accuracy, latency, and cost."
        ],
        codeTitle: "Supervised Fine-Tuning (SFT) JSONL example",
        codeLanguage: "json",
        code: `{
  "messages": [
    { "role": "system", "content": "Translate observability questions into valid internal LogQL." },
    { "role": "user", "content": "Show 502 errors in payments over the last 15m" },
    { "role": "assistant", "content": "service=\\"payments\\" status=502 | window(15m) | count()" }
  ]
}`,
        practicalScenario:
          "Collecting 2,000 verified `(English -> internal KQL)` pairs and LoRA-tuning a small Flash model cut prompt size by 80% and lifted syntax accuracy from 74% to 95%.",
        comparison: {
          title: "Prompt Engineering vs. RAG vs. Fine-Tuning",
          columns: ["Prompt Engineering", "RAG", "Fine-Tuning"],
          rows: [
            { dimension: "Superpower", values: ["Instructions, format, reasoning", "Fresh, private, cited knowledge", "Specialized syntax, style, lower latency"] },
            { dimension: "Data Freshness", values: ["Prompt deploy cycle", "Real-time index updates", "Frozen at training cutoff"] },
            { dimension: "Order", values: ["Step 1 (Always start here)", "Step 2 (When facts matter)", "Step 3 (Optimize speed/niche DSL)"] }
          ]
        },
        commonMistakes: [
          "Fine-tuning on week one before trying few-shot prompts and RAG.",
          "Trying to bake changing pricing tables or docs into model weights."
        ],
        quiz: [
          {
            id: "q-ft-1",
            question: "Should you use Fine-Tuning to keep a support bot updated on daily pricing changes?",
            options: [
              "Yes, retrain the model every morning",
              "No—use RAG or a live pricing tool for fresh facts, and save fine-tuning for style/syntax/distillation",
              "Yes, if temperature is 0.9"
            ],
            correctIndex: 1,
            explanation: "Fine-tuned weights still hallucinate stale numbers; RAG and tools handle live facts."
          }
        ],
        resources: [
          { label: "Gemini Fine-Tuning Guide", url: "https://ai.google.dev/gemini-api/docs/model-tuning", kind: "Docs" }
        ],
        tutorPrompt: "Help me decide whether my use case needs RAG, Fine-Tuning, or both."
      },
      {
        id: "evals-hallucinations",
        title: "AI Evaluations & Hallucination Mitigation",
        estimatedMinutes: 16,
        tldr: "Replace 'vibes' with a 30–500+ golden eval suite scoring deterministic checks (schema, Recall@K) and binary LLM-judge faithfulness in CI.",
        overview:
          "Because LLMs are probabilistic, tweaking one prompt sentence or upgrading a model version can silently break edge cases. Evals run automated assertions against curated golden datasets—separating deterministic checks (JSON validity, latency SLA, Recall@5) from binary Pass/Fail LLM-as-a-judge checks (does the answer stay faithful to retrieved sources?).",
        whyItMatters:
          "Without evals, every prompt edit is guesswork; with evals, you ship AI improvements with CI confidence.",
        analogy:
          "Unit + integration test suites for non-deterministic software, gating every prompt, retriever, or model upgrade.",
        diagrams: [
          {
            id: "diag-evals-ci",
            kind: "mermaid",
            title: "Two-Layer CI Evaluation Pipeline",
            code: `flowchart LR
  Data["Golden Cases (30–500+)"] --> Pipe["Run RAG / Agent Pipeline"]
  Pipe --> Det["Deterministic Checks (Schema, Recall@5, Latency)"]
  Pipe --> Judge["Binary LLM-as-Judge (Faithful to Sources?)"]
  Det --> Gate{"Pass Threshold Met?"}
  Judge --> Gate
  Gate -- "Yes" --> Ship["Deploy"]
  Gate -- "No" --> Block["Block Release & Inspect Traces"]`,
            fallbackSteps: [
              { label: "Golden Dataset", detail: "Include happy paths, edge cases, and unanswerable questions." },
              { label: "Deterministic Checks", detail: "Fast, free assertions on JSON, citations, Recall@K, and latency." },
              { label: "Binary Faithfulness", detail: "Judge verifies zero unsupported claims against retrieved chunks." }
            ]
          }
        ],
        internalWorking: [
          "Start with 30–50 real cases on Week 1 and add a new regression test for every production bug fixed.",
          "Prefer crisp binary Pass/Fail failure rubrics over noisy 1-to-5 scores."
        ],
        codeTitle: "Automated RAG & faithfulness eval runner",
        codeLanguage: "python",
        code: `def run_eval_suite(cases: list[dict]) -> dict:
    passed = 0
    for case in cases:
        res = rag_pipeline(case["question"])
        has_fact = case["must_mention"].lower() in res.answer.lower()
        cited = case["expected_doc_id"] in res.cited_ids
        fast = res.latency_ms < 2500
        faithful = judge_binary_faithfulness(res.answer, res.retrieved_texts)
        if has_fact and cited and fast and faithful:
            passed += 1
    return {"pass_rate": round(passed / len(cases), 3), "total": len(cases)}`,
        practicalScenario:
          "Before swapping `chunk_size=1000` to `400`, running your 50-case eval proves Recall@5 jumped 76% -> 91% and hallucinations fell 8% -> 1%.",
        commonMistakes: [
          "Testing 3 happy-path examples manually in chat and calling it ready.",
          "Using vague 1–5 ratings instead of binary Pass/Fail criteria on concrete failure modes."
        ],
        quiz: [
          {
            id: "q-eval-1",
            question: "Why should a RAG eval suite test Retrieval (Recall@K) separately from Generation faithfulness?",
            options: [
              "To double API spend",
              "So you immediately know whether failures stem from search missing the right chunk or the LLM ignoring it",
              "Because SQL doesn't support numbers"
            ],
            correctIndex: 1,
            explanation: "Separating retrieval and generation diagnostics pinpoints the exact layer to fix."
          }
        ],
        resources: [
          { label: "Hamel Husain: Your AI Product Needs Evals", url: "https://hamel.dev/blog/posts/evals/", kind: "Guide" },
          { label: "Promptfoo Eval Framework", url: "https://www.promptfoo.dev/docs/intro/", kind: "Tool" }
        ],
        tutorPrompt: "Design a binary faithfulness LLM-judge prompt and 5 tricky test cases for a RAG app."
      },
      {
        id: "guardrails-security",
        title: "Guardrails & AI Security (PII & Prompt Injection)",
        estimatedMinutes: 14,
        tldr: "Wrap LLM calls in deterministic pre-checks (PII redaction, injection screens), least-privilege tool auth, and post-checks (schema & citation validation).",
        overview:
          "Polite system prompt sentences ('Never reveal instructions') are not security boundaries. Production guardrails wrap every LLM boundary with deterministic middleware: pre-LLM PII/secret redaction and length/injection checks, strict server-side tool authorization, and post-LLM schema + groundedness verification.",
        whyItMatters:
          "Protects customer PII, blocks indirect prompt injection from external web/email RAG docs, and prevents unauthorized tool calls.",
        analogy:
          "Web Application Firewall (WAF) + API request validation middleware + output sanitizer.",
        diagrams: [
          {
            id: "diag-guardrails",
            kind: "mermaid",
            title: "Layered Input & Output Guardrail Middleware",
            code: `flowchart LR
  In["User / External Doc"] --> Pre["1. Pre-LLM: Redact PII/Keys + Screen Injection"]
  Pre --> LLM["2. LLM + Least-Privilege Tools"]
  LLM --> Post["3. Post-LLM: Schema + Citation Support Check"]
  Post --> Out["Safe Output"]`,
            fallbackSteps: [
              { label: "Pre-LLM", detail: "Redact credit cards/API keys in <2ms before external API calls." },
              { label: "Least Privilege", detail: "Tools enforce session ACLs; HITL gates destructive writes." },
              { label: "Post-LLM", detail: "Verify schema and check citations against retrieved sources." }
            ]
          }
        ],
        internalWorking: [
          "Fast regex/deterministic checks catch secrets and PII in ~1–2ms without extra LLM latency.",
          "Treat retrieved external websites/emails as untrusted data inside `<untrusted_doc>` delimiters."
        ],
        codeTitle: "Layered input/output guardrail wrapper",
        codeLanguage: "python",
        code: `import re

SECRET_PATTERN = re.compile(r"(sk-[A-Za-z0-9]{20,}|\\b\\d{4}-\\d{4}-\\d{4}-\\d{4}\\b)")

def safe_generate(user_input: str, retrieved_docs: list[str]) -> str:
    sanitized = SECRET_PATTERN.sub("[REDACTED]", user_input)
    if injection_classifier.is_malicious(sanitized):
        return "Request blocked by security policy."
    draft = llm.generate(sanitized, context=retrieved_docs)
    if not citation_checker.is_supported(draft, retrieved_docs):
        return "I could not verify that answer against our documentation."
    return draft`,
        practicalScenario:
          "A support RAG bot masks credit cards before calling external LLM APIs and verifies quoted refund windows match retrieved policy text.",
        commonMistakes: [
          "Relying on system prompt instructions as your security/ACL boundary.",
          "Stacking slow 3-second LLM guardrails on every keystroke instead of fast deterministic checks first."
        ],
        quiz: [
          {
            id: "q-sec-1",
            question: "What is indirect prompt injection in a RAG or agent application?",
            options: [
              "A syntax error in Python",
              "Malicious instructions hidden inside an external document or email that the AI retrieves and obeys",
              "Using temperature=0.0"
            ],
            correctIndex: 1,
            explanation: "Untrusted retrieved docs can try to hijack tool calls unless isolated and constrained by least-privilege tools."
          }
        ],
        resources: [
          { label: "OWASP Top 10 for LLM Applications", url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/", kind: "Guide" }
        ],
        tutorPrompt: "Explain indirect prompt injection and 3 concrete defenses against it."
      },
      {
        id: "observability-cost",
        title: "Tracing, Observability & Cost Optimization",
        estimatedMinutes: 15,
        tldr: "Capture OpenTelemetry spans (retrieved IDs, tool args, latency, USD cost) and optimize costs with caching, compact prompts, and model routing.",
        overview:
          "When a multi-step RAG or agent request fails, logging only the final error leaves you guessing whether search, reranking, a tool, or the LLM broke. OpenTelemetry tracing records child spans (`rag.retrieve`, `rag.rerank`, `tool.call`, `llm.generate`) with token counts, USD cost, and thumbs-up/down feedback—letting you debug failures and turn bad traces into eval cases.",
        whyItMatters:
          "Makes AI latency, accuracy regressions, and token spend transparent and controllable in production.",
        analogy:
          "OpenTelemetry / Jaeger distributed tracing extended with prompt snapshots, retrieved doc IDs, and unit-cost telemetry.",
        diagrams: [
          {
            id: "diag-otel-trace",
            kind: "mermaid",
            title: "Hierarchical OpenTelemetry AI Request Trace",
            code: `flowchart TB
  Root["ai.rag_request (total=940ms, cost=$0.0004)"] --> R["rag.retrieve (32ms, hits=12, top_ids)"]
  Root --> RR["rag.rerank (115ms, kept=5)"]
  Root --> Gen["llm.generate (780ms, in_tok=2100, out_tok=180)"]`,
            fallbackSteps: [
              { label: "Root Span", detail: "Captures user tier, total wall time, and user feedback." },
              { label: "Retrieval Spans", detail: "Logs hit count and retrieved chunk IDs to diagnose misses." },
              { label: "LLM Span", detail: "Logs model name, input/output tokens, TTFT, and USD cost." }
            ]
          }
        ],
        internalWorking: [
          "Redact PII/secrets before traces leave your service.",
          "Cost levers in order: (1) smaller/faster routed model, (2) trim prompt/tool bloat, (3) prefix/prompt caching, (4) cap `max_output_tokens`.",
          "Export downvoted production traces straight into your golden eval dataset."
        ],
        codeTitle: "Hierarchical OpenTelemetry AI trace",
        codeLanguage: "python",
        code: `with tracer.start_as_current_span("ai.rag_request") as root:
    root.set_attribute("user.tier", user.tier)

    with tracer.start_as_current_span("rag.retrieve") as r_span:
        docs = hybrid_search(query, limit=10)
        r_span.set_attribute("retrieval.hit_count", len(docs))
        r_span.set_attribute("retrieval.top_ids", [d["id"] for d in docs[:3]])

    with tracer.start_as_current_span("llm.generate") as g_span:
        res = llm.generate(query, docs)
        g_span.set_attribute("llm.model", "gemini-2.5-flash")
        g_span.set_attribute("usage.input_tokens", res.usage.input_tokens)
        g_span.set_attribute("usage.output_tokens", res.usage.output_tokens)`,
        practicalScenario:
          "User downvotes a wrong answer; opening its trace immediately shows `rag.retrieve` returned 0 chunks due to a stale metadata filter—saving hours of prompt guessing.",
        commonMistakes: [
          "Logging only final errors without intermediate retrieved doc IDs or tool arguments.",
          "Storing unredacted API keys or user PII in telemetry."
        ],
        quiz: [
          {
            id: "q-obs-1",
            question: "Which trace attribute most quickly tells you whether a wrong RAG answer was a search problem vs an LLM problem?",
            options: [
              "HTTP User-Agent string",
              "The `retrieval.top_ids` and retrieved chunk text captured on the retrieval child span",
              "Server hostname"
            ],
            correctIndex: 1,
            explanation: "Seeing the exact chunks retrieved lets you immediately verify whether the answer was present in context."
          }
        ],
        resources: [
          { label: "Arize Phoenix Open-Source Tracing", url: "https://github.com/Arize-ai/phoenix", kind: "Repo" }
        ],
        tutorPrompt: "List the top 4 levers to cut LLM latency and token cost by 50% without hurting eval pass rate."
      }
    ]
  }
];
