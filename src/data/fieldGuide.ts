export type CategoryId = "all" | "core-llm" | "rag-data" | "agents-mcp" | "production-evals";

export interface Category {
  id: CategoryId;
  label: string;
}

export interface ArchitectureLayer {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  categoryId: Exclude<CategoryId, "all">;
  description: string;
  analogy: string;
  termIds: string[];
}

export interface GlossaryTerm {
  id: string;
  name: string;
  category: Exclude<CategoryId, "all">;
  categoryLabel: string;
  layerId: string;
  definition: string;
  analogy: string;
  whenToUse: string;
  whenNotToUse: string;
  codeLanguage: "python" | "json" | "typescript" | "sql";
  codeTitle: string;
  code: string;
}

export interface ComparisonRow {
  dimension: string;
  values: string[];
}

export interface ComparisonMatrix {
  id: string;
  title: string;
  subtitle: string;
  columns: string[];
  rows: ComparisonRow[];
}

export interface StudyModule {
  id: string;
  title: string;
  detail: string;
}

export interface StudyResource {
  label: string;
  url: string;
  type: "Docs" | "Guide" | "Tool" | "Repo";
}

export interface StudyWeek {
  week: number;
  title: string;
  phase: string;
  goal: string;
  modules: StudyModule[];
  resources: StudyResource[];
}

export interface CheatSheetCard {
  title: string;
  kicker: string;
  summary: string;
  bullets: string[];
}

export const CATEGORIES: Category[] = [
  { id: "all", label: "All" },
  { id: "core-llm", label: "Core LLM" },
  { id: "rag-data", label: "RAG & Data" },
  { id: "agents-mcp", label: "Agents & MCP" },
  { id: "production-evals", label: "Production & Evals" }
];

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    id: "layer-reliability",
    number: "05",
    title: "Reliability Layer",
    subtitle: "Structured Outputs, Guardrails & Evals",
    categoryId: "production-evals",
    description:
      "Enforces JSON schemas, validates safety/PII policies, traces latency & cost, and runs automated regression evals before deployment.",
    analogy: "TypeScript types + CI/CD test suite + Datadog",
    termIds: ["structured-outputs", "guardrails", "hitl", "evals", "observability"]
  },
  {
    id: "layer-action",
    number: "04",
    title: "Action Layer",
    subtitle: "Tool Calling, AI Agents & MCP",
    categoryId: "agents-mcp",
    description:
      "Connects models to external APIs, databases, and workflows via standardized schemas and iterative reasoning loops.",
    analogy: "Service orchestration + USB-C peripheral bus",
    termIds: ["function-calling", "workflow-vs-agent", "agentic-rag", "mcp", "multi-agent"]
  },
  {
    id: "layer-knowledge",
    number: "03",
    title: "Knowledge Layer",
    subtitle: "Embeddings, Vector DBs & RAG",
    categoryId: "rag-data",
    description:
      "Indexes proprietary documents into semantic vectors and lexical indices, retrieving and reranking grounded context at query time.",
    analogy: "Read-only search index + query planner",
    termIds: ["embeddings", "vector-db", "chunking", "rag", "hybrid-search", "reranking"]
  },
  {
    id: "layer-memory",
    number: "02",
    title: "Working Memory",
    subtitle: "Tokens & Context Window",
    categoryId: "core-llm",
    description:
      "Holds system instructions, conversation state, retrieved chunks, and tool schemas inside the model's active attention budget.",
    analogy: "Process RAM & L1/L2 CPU cache",
    termIds: ["tokens", "context-window", "prompt-engineering", "context-engineering"]
  },
  {
    id: "layer-compute",
    number: "01",
    title: "Compute Layer",
    subtitle: "LLMs (Gemini, Claude, GPT)",
    categoryId: "core-llm",
    description:
      "Stateless transformer inference engines predicting tokens conditioned on probabilities, sampling parameters, and weights.",
    analogy: "Stateless CPU / Inference runtime",
    termIds: ["llm", "temperature", "fine-tuning"]
  }
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // ==================== CORE LLM (7) ====================
  {
    id: "llm",
    name: "LLM (Large Language Model)",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-compute",
    definition:
      "A transformer-based neural network trained on massive text and code corpora to predict the next token given a sequence of prior tokens. It operates as a stateless function: every call must supply the complete relevant state in the input prompt.",
    analogy: "A stateless probabilistic CPU that executes natural-language instructions instead of x86 opcodes.",
    whenToUse:
      "Use for open-ended synthesis, classification, code generation, extraction, and reasoning over unstructured text.",
    whenNotToUse:
      "Do not use for exact arithmetic, deterministic CRUD queries, or strict real-time calculations better handled by SQL or standard code.",
    codeLanguage: "python",
    codeTitle: "Stateless LLM call (google-genai SDK)",
    code: `from google import genai

client = genai.Client()

# Stateless call: all context must be passed explicitly
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Explain idempotency keys in REST APIs in 2 sentences."
)
print(response.text)`
  },
  {
    id: "tokens",
    name: "Tokens",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-memory",
    definition:
      "Sub-word chunks (roughly 3–4 English characters each) produced by a tokenizer like BPE before text enters a model. Latency, context limits, and API billing are all metered per input and output token rather than per character or word.",
    analogy: "Serialized protobuf frames or byte blocks that the model's parser actually reads and bills against.",
    whenToUse:
      "Always count tokens before packing prompts, chunking documents, or estimating unit economics per user request.",
    whenNotToUse:
      "Never assume 1 word equals 1 token—JSON keys, UUIDs, and non-English scripts can expand 2–4x in token count.",
    codeLanguage: "python",
    codeTitle: "Counting tokens before inference",
    code: `from google import genai

client = genai.Client()
prompt = "Summarize this diff: + return cache.get(user_id)"

count = client.models.count_tokens(
    model="gemini-2.5-flash",
    contents=prompt
)
print({"total_tokens": count.total_tokens})`
  },
  {
    id: "context-window",
    name: "Context Window",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-memory",
    definition:
      "The maximum number of tokens (combined input prompt plus generated output) an LLM can attend to in a single request. Even with large 1M+ token windows, reasoning accuracy can degrade when critical facts are buried in noisy middle sections.",
    analogy:
      "Process RAM—fast and directly addressable per request, yet bounded, costly to fill blindly, and cleared once the call returns.",
    whenToUse:
      "Fit the full codebase slice, conversation history, or complete spec when high cross-document reasoning is required.",
    whenNotToUse:
      "Avoid stuffing unindexed megabytes of irrelevant logs on every turn; latency, cost, and 'lost-in-the-middle' errors spike.",
    codeLanguage: "json",
    codeTitle: "Context budget allocation manifest",
    code: `{
  "model_max_tokens": 128000,
  "budget": {
    "system_instructions": 1200,
    "tool_definitions": 2400,
    "retrieved_rag_chunks": 8000,
    "conversation_history": 6000,
    "reserved_output": 4096
  },
  "utilization_pct": 16.9
}`
  },
  {
    id: "temperature",
    name: "Temperature",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-compute",
    definition:
      "A decoding hyperparameter (typically 0.0 to 2.0) that scales logits before softmax sampling to control output randomness. Lower values sharpen probability around the top tokens for consistent results, while higher values increase lexical diversity.",
    analogy: "A determinism dial—0.0 acts like a pure lookup function, while 0.9 behaves like a randomized brainstormer.",
    whenToUse:
      "Set 0.0–0.2 for JSON extraction, SQL generation, classification, and unit tests; use 0.7–1.0 for creative copywriting.",
    whenNotToUse:
      "Do not set temperature > 0.5 for structured tool calling or production pipelines expecting reproducible schema compliance.",
    codeLanguage: "python",
    codeTitle: "Deterministic extraction config",
    code: `from google import genai
from google.genai import types

client = genai.Client()
res = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Classify ticket severity: DB connection pool exhausted.",
    config=types.GenerateContentConfig(
        temperature=0.0,
        max_output_tokens=64
    )
)`
  },
  {
    id: "prompt-engineering",
    name: "Prompt Engineering",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-memory",
    definition:
      "The craft of structuring instructions, constraints, roles, and few-shot input/output examples to steer model behavior reliably. Treat prompts like versioned source code with explicit edge-case handling rather than casual chat messages.",
    analogy: "Writing a declarative spec and unit-test fixtures that compile down to natural-language execution.",
    whenToUse:
      "Use as your first optimization lever: add clear delimiters, 2–5 few-shot examples, and explicit failure fallbacks.",
    whenNotToUse:
      "Do not try to cram fast-changing knowledge bases or thousands of domain rules into static system prompts.",
    codeLanguage: "python",
    codeTitle: "Structured prompt with few-shot examples",
    code: `SYSTEM_PROMPT = """
Extract incident metadata as JSON. If unknown, return null.

<example>
Input: "Redis OOM on prod-eu-1 at 02:14 UTC"
Output: {"service": "redis", "region": "prod-eu-1", "severity": "high"}
</example>
"""`
  },
  {
    id: "context-engineering",
    name: "Context Engineering",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-memory",
    definition:
      "The systems discipline of dynamically assembling everything the model sees at inference time—system prompts, memory state, retrieved facts, and active tool schemas—within strict token and latency budgets. It shifts focus from phrasing a single string to architecting the full runtime context pipeline.",
    analogy: "Memory management + dependency injection for an LLM request lifecycle.",
    whenToUse:
      "Use when building multi-turn agents, coding assistants, or enterprise copilots where stale or bloated context breaks reasoning.",
    whenNotToUse:
      "Overkill for single-turn, stateless text transformations where a static prompt template suffices.",
    codeLanguage: "typescript",
    codeTitle: "Dynamic context assembler",
    code: `function buildAgentContext(userQuery: string, state: SessionState) {
  return {
    system: CORE_POLICY,
    memory: summarizeTurns(state.history, { maxTokens: 1500 }),
    knowledge: await retrieveTopChunks(userQuery, { k: 5 }),
    tools: selectRelevantTools(state.activeDomain) // avoid schema bloat
  };
}`
  },
  {
    id: "fine-tuning",
    name: "Fine-Tuning",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-compute",
    definition:
      "Updating a pre-trained model's weights (often via LoRA or SFT) on curated input-output pairs to internalize a specific tone, format, or domain task. It teaches the model *how* to behave consistently rather than acting as a reliable database of *facts*.",
    analogy: "Compiling a hot-path specialization or training an apprentice on 10,000 internal code reviews.",
    whenToUse:
      "Use after exhausting prompt engineering and RAG when you need lower latency on smaller models, strict style, or niche domain syntax.",
    whenNotToUse:
      "Never fine-tune to inject frequently changing facts, pricing tables, or docs—use RAG for dynamic knowledge.",
    codeLanguage: "json",
    codeTitle: "SFT training example (JSONL record)",
    code: `{
  "messages": [
    {"role": "system", "content": "Convert natural language into internal KQL queries."},
    {"role": "user", "content": "500 errors in checkout over last 15m"},
    {"role": "assistant", "content": "service:checkout status:>=500 | last 15m"}
  ]
}`
  },

  // ==================== RAG & DATA (6) ====================
  {
    id: "embeddings",
    name: "Embeddings",
    category: "rag-data",
    categoryLabel: "RAG & Data",
    layerId: "layer-knowledge",
    definition:
      "Dense floating-point vectors (e.g., 768 to 3,072 dimensions) generated by an encoder model to represent semantic meaning in continuous space. Texts with similar intent sit close together under cosine similarity even when they share zero exact keywords.",
    analogy: "A semantic hash function where similar meanings collide into nearby coordinates instead of random buckets.",
    whenToUse: "Use for semantic search, clustering support tickets, deduplication, and building RAG retrieval pipelines.",
    whenNotToUse:
      "Do not rely solely on dense embeddings for exact part numbers, error codes (e.g. ERR_504_TIMEOUT), or UUID lookups.",
    codeLanguage: "python",
    codeTitle: "Generating text embeddings",
    code: `from google import genai

client = genai.Client()
res = client.models.embed_content(
    model="text-embedding-004",
    contents="How do I rotate database credentials?"
)
vector = res.embeddings[0].values
print(f"Dimensions: {len(vector)}, sample: {vector[:3]}")`
  },
  {
    id: "vector-db",
    name: "Vector Database",
    category: "rag-data",
    categoryLabel: "RAG & Data",
    layerId: "layer-knowledge",
    definition:
      "A specialized storage engine optimized for indexing high-dimensional embedding vectors using approximate nearest-neighbor (ANN) algorithms like HNSW or IVF. Modern vector stores pair similarity search with metadata filtering (e.g., tenant_id, permissions, timestamps).",
    analogy: "PostgreSQL B-Tree indexes, reimagined for multi-dimensional semantic distance queries.",
    whenToUse:
      "Use when searching tens of thousands to billions of chunks with sub-50ms similarity queries and tenant ACL filtering.",
    whenNotToUse:
      "Do not spin up a dedicated vector cluster if you have <5,000 rows or already run Postgres with pgvector.",
    codeLanguage: "sql",
    codeTitle: "Vector similarity + metadata filter (pgvector)",
    code: `SELECT id, title, content,
       1 - (embedding <=> $1::vector) AS similarity
FROM docs_chunks
WHERE tenant_id = $2
  AND is_archived = false
ORDER BY embedding <=> $1::vector
LIMIT 8;`
  },
  {
    id: "chunking",
    name: "Chunking",
    category: "rag-data",
    categoryLabel: "RAG & Data",
    layerId: "layer-knowledge",
    definition:
      "Splitting source documents into smaller, self-contained segments before embedding and indexing. Good chunking preserves structural boundaries (headings, code blocks, paragraphs) and attaches parent metadata so retrieved snippets remain intelligible.",
    analogy: "Pagination and database normalization—sizing blocks so each read pulls signal without dragging unrelated pages.",
    whenToUse:
      "Always chunk long PDFs, markdown wikis, and transcripts; use header-aware or AST splitters for docs and code.",
    whenNotToUse:
      "Do not slice blindly at fixed character counts mid-sentence or mid-function without overlap or parent headers.",
    codeLanguage: "python",
    codeTitle: "Structure-aware chunk with metadata",
    code: `chunk = {
    "chunk_id": "auth_guide_04",
    "text": "## Token Refresh\\nRefresh tokens expire after 30 days...",
    "metadata": {
        "source": "docs/auth.md",
        "section": "Token Refresh",
        "acl": ["eng", "support"]
    }
}`
  },
  {
    id: "rag",
    name: "RAG (Retrieval-Augmented Generation)",
    category: "rag-data",
    categoryLabel: "RAG & Data",
    layerId: "layer-knowledge",
    definition:
      "An architecture pattern that queries an external knowledge store at runtime and injects the top relevant passages into the LLM prompt before generation. It grounds answers in fresh, private, verifiable sources with citations without retraining model weights.",
    analogy: "Giving a brilliant engineer an open-book search over your internal Notion and GitHub before answering.",
    whenToUse:
      "Use whenever answers depend on private company data, live documentation, strict citations, or rapidly changing facts.",
    whenNotToUse:
      "Do not force RAG onto small static rulebooks (<20 pages) that fit cleanly inside a cached system prompt.",
    codeLanguage: "python",
    codeTitle: "Minimal grounded RAG pipeline",
    code: `chunks = vector_db.search(query_vec, top_k=5, filter={"acl": user.role})
context = "\\n\\n".join(f"[{c.id}] {c.text}" for c in chunks)

answer = llm.generate(
    f"Answer using ONLY the sources below. Cite [id].\\n{context}\\nQ: {query}"
)`
  },
  {
    id: "hybrid-search",
    name: "Hybrid Search (BM25 + Dense)",
    category: "rag-data",
    categoryLabel: "RAG & Data",
    layerId: "layer-knowledge",
    definition:
      "Combining sparse lexical keyword search (BM25/TF-IDF) with dense vector semantic search, then fusing ranked lists using algorithms like Reciprocal Rank Fusion (RRF). It captures both conceptual intent and exact tokens like SKUs, acronyms, or stack traces.",
    analogy: "Running `ripgrep` and semantic search in parallel, then merging both top-K results by consensus rank.",
    whenToUse:
      "Default to hybrid search in production technical docs, codebases, e-commerce catalogs, and legal/medical search.",
    whenNotToUse:
      "Skip lexical indexing only when querying purely abstract prose or non-textual media embeddings.",
    codeLanguage: "python",
    codeTitle: "Reciprocal Rank Fusion (RRF)",
    code: `def rrf_fuse(bm25_ids, vector_ids, k=60):
    scores = {}
    for rank, doc_id in enumerate(bm25_ids):
        scores[doc_id] = scores.get(doc_id, 0) + 1 / (k + rank + 1)
    for rank, doc_id in enumerate(vector_ids):
        scores[doc_id] = scores.get(doc_id, 0) + 1 / (k + rank + 1)
    return sorted(scores, key=scores.get, reverse=True)`
  },
  {
    id: "reranking",
    name: "Reranking",
    category: "rag-data",
    categoryLabel: "RAG & Data",
    layerId: "layer-knowledge",
    definition:
      "A second-stage scoring step where a cross-encoder model inspects each (query, candidate_chunk) pair jointly to reorder the top 25–100 initial matches down to the best 3–8. Cross-encoders are too slow to scan millions of docs directly, yet vastly more accurate at final precision.",
    analogy: "Fast index scan (retrieval) followed by a thorough in-memory comparator sort on the top 50 rows.",
    whenToUse:
      "Use when initial vector/hybrid retrieval pulls noisy candidates and you need high top-5 precision for the LLM.",
    whenNotToUse:
      "Skip reranking on ultra-low-latency autocomplete (<50ms SLA) where a single bi-encoder lookup already meets recall.",
    codeLanguage: "python",
    codeTitle: "Two-stage retrieve & rerank",
    code: `# Stage 1: Fast recall (top 50)
candidates = hybrid_search(query, limit=50)

# Stage 2: High-precision cross-encoder rerank (top 5)
top_chunks = reranker.score(query=query, documents=candidates, top_n=5)`
  },

  // ==================== AGENTS & MCP (5) ====================
  {
    id: "function-calling",
    name: "Function Calling / Tool Use",
    category: "agents-mcp",
    categoryLabel: "Agents & MCP",
    layerId: "layer-action",
    definition:
      "A model capability where you supply JSON Schema definitions of functions and the LLM emits a structured tool-call payload instead of plain prose when external action is needed. Your application executes the actual code safely and feeds the result back to the model.",
    analogy: "An RPC dispatcher where the LLM emits a typed JSON request and your runtime executes the controller.",
    whenToUse: "Use to fetch live database rows, trigger webhooks, query APIs, or perform deterministic math/validations.",
    whenNotToUse:
      "Never let the LLM execute raw SQL or shell strings unchecked; validate arguments and enforce auth on your server.",
    codeLanguage: "json",
    codeTitle: "Tool declaration + model call payload",
    code: `{
  "tool_declaration": {
    "name": "get_order_status",
    "parameters": {
      "type": "object",
      "properties": { "order_id": { "type": "string" } },
      "required": ["order_id"]
    }
  },
  "model_tool_call": {
    "name": "get_order_status",
    "args": { "order_id": "ORD-90412" }
  }
}`
  },
  {
    id: "workflow-vs-agent",
    name: "AI Workflow vs. AI Agent",
    category: "agents-mcp",
    categoryLabel: "Agents & MCP",
    layerId: "layer-action",
    definition:
      "An AI workflow orchestrates LLMs and tools along developer-defined, deterministic code paths (chains, routers, parallel fan-outs). An AI agent grants the LLM dynamic control over a loop—deciding which tools to call next, inspecting observations, and choosing when the task is complete.",
    analogy:
      "A static CI/CD DAG pipeline (Workflow) versus an autonomous debugger running commands in a REPL until tests pass (Agent).",
    whenToUse:
      "Default to Workflows for predictable cost, latency, and compliance; use Agents when step counts and branches are unknowable upfront.",
    whenNotToUse:
      "Do not deploy an unbounded autonomous loop for a fixed 3-step ETL or invoice-parsing pipeline.",
    codeLanguage: "python",
    codeTitle: "Bounded agent loop with max_steps guard",
    code: `for step in range(MAX_STEPS):
    reply = llm.generate(history, tools=TOOLS)
    if not reply.tool_calls:
        return reply.text  # Goal reached
    for call in reply.tool_calls:
        result = execute_tool(call.name, call.args)
        history.append({"role": "tool", "content": result})
raise RuntimeError("Agent exceeded max step budget")`
  },
  {
    id: "agentic-rag",
    name: "Agentic RAG",
    category: "agents-mcp",
    categoryLabel: "Agents & MCP",
    layerId: "layer-action",
    definition:
      "An evolution of RAG where an agent actively plans retrieval—rewriting ambiguous queries, choosing between SQL, web, or vector tools, evaluating whether retrieved chunks are sufficient, and re-querying if evidence is missing. Instead of a single blind top-K fetch, retrieval becomes an iterative research loop.",
    analogy: "A senior engineer investigating an incident across logs, dashboards, and docs rather than running one Ctrl+F.",
    whenToUse:
      "Use for multi-hop questions, comparative analysis across disparate sources, or debugging tasks requiring follow-up queries.",
    whenNotToUse:
      "Avoid for straightforward FAQ bots where single-pass hybrid search + reranking already scores >90% accuracy.",
    codeLanguage: "python",
    codeTitle: "Self-correcting retrieval step",
    code: `docs = vector_search(rewrite_query(question))
if grade_relevance(question, docs) == "INSUFFICIENT":
    # Agent pivots strategy to keyword/SQL search
    docs += sql_lookup(extract_entities(question))
return synthesize_with_citations(question, docs)`
  },
  {
    id: "mcp",
    name: "MCP (Model Context Protocol)",
    category: "agents-mcp",
    categoryLabel: "Agents & MCP",
    layerId: "layer-action",
    definition:
      "An open standard protocol (JSON-RPC over stdio or Streamable HTTP) that standardizes how AI hosts/clients discover and invoke external tools, data resources, and prompt templates exposed by MCP servers. It decouples tool integrations from specific LLM vendors or agent frameworks.",
    analogy: "USB-C for AI tools—build a GitHub or Postgres MCP server once, plug it into any compliant IDE or agent.",
    whenToUse:
      "Use when exposing internal tools, databases, or SaaS integrations across multiple AI clients (IDEs, internal agents, CLIs).",
    whenNotToUse:
      "Unnecessary overhead for a single internal helper function used inside one isolated microservice.",
    codeLanguage: "json",
    codeTitle: "MCP tools/call JSON-RPC exchange",
    code: `{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "query_readonly_postgres",
    "arguments": {
      "sql": "SELECT count(*) FROM deployments WHERE status = 'failed';"
    }
  }
}`
  },
  {
    id: "multi-agent",
    name: "Multi-Agent Orchestration",
    category: "agents-mcp",
    categoryLabel: "Agents & MCP",
    layerId: "layer-action",
    definition:
      "Splitting complex goals across specialized agents—such as a planner, researcher, coder, and verifier—coordinated by a supervisor or shared state graph. Isolating each sub-agent's context window and toolset prevents prompt pollution and role confusion.",
    analogy:
      "A microservices architecture where bounded contexts communicate via typed messages rather than sharing global state.",
    whenToUse:
      "Use when one prompt gets overloaded with >15 tools or conflicting roles (e.g., author vs. strict security reviewer).",
    whenNotToUse:
      "Do not split a simple workflow into 4 chatting agents just for novelty—every handoff adds latency, tokens, and failure modes.",
    codeLanguage: "typescript",
    codeTitle: "Coordinator-worker handoff pattern",
    code: `const research = await runAgent("researcher", {
  tools: ["searchDocs", "readFile"],
  task: "Locate rate limiter config and limits"
});
const patch = await runAgent("implementer", {
  tools: ["editFile", "runTests"],
  context: research.summary
});`
  },

  // ==================== PRODUCTION & EVALS (5) ====================
  {
    id: "structured-outputs",
    name: "Structured Outputs (Pydantic / JSON)",
    category: "production-evals",
    categoryLabel: "Production & Evals",
    layerId: "layer-reliability",
    definition:
      "Constraining model decoding via a JSON Schema or Pydantic model so every response is guaranteed to match exact field names, enums, and types. It eliminates fragile regex parsing and turns stochastic prose into type-safe application payloads.",
    analogy: "Protobuf / Zod schema validation enforced directly inside the model's token sampler.",
    whenToUse:
      "Use for every AI-to-code boundary: UI rendering, DB inserts, classification labels, and extraction pipelines.",
    whenNotToUse:
      "Avoid forcing rigid schemas onto open-ended essays or streaming markdown chat where freeform prose is expected.",
    codeLanguage: "python",
    codeTitle: "Schema-enforced Pydantic output",
    code: `from pydantic import BaseModel
from google import genai

class BugTriage(BaseModel):
    component: str
    severity: str
    needs_escalation: bool

res = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Checkout 502s impacting 40% of EU traffic.",
    config={"response_mime_type": "application/json", "response_schema": BugTriage}
)`
  },
  {
    id: "guardrails",
    name: "Guardrails",
    category: "production-evals",
    categoryLabel: "Production & Evals",
    layerId: "layer-reliability",
    definition:
      "Deterministic and model-based safety checks wrapping LLM inputs and outputs to block prompt injections, redact PII, verify groundedness, and enforce policy compliance. Think of them as runtime firewalls and output assertions layered around probabilistic inference.",
    analogy: "WAF (Web Application Firewall) + API input validation middleware + output sanitizer.",
    whenToUse:
      "Always deploy in customer-facing apps, RAG systems over untrusted web content, and agents with write access.",
    whenNotToUse:
      "Do not rely solely on polite system-prompt rules ('please never reveal secrets') as a security boundary.",
    codeLanguage: "python",
    codeTitle: "Input/output guardrail pipeline",
    code: `clean_input = redact_pii(user_prompt)
if injection_detector.is_malicious(clean_input):
    return PolicyBlockedResponse()

draft = llm.generate(clean_input)
assert citation_verifier.is_grounded(draft, retrieved_sources)
return draft`
  },
  {
    id: "hitl",
    name: "Human-in-the-Loop (HITL)",
    category: "production-evals",
    categoryLabel: "Production & Evals",
    layerId: "layer-reliability",
    definition:
      "An execution pattern where an AI system pauses before high-impact or low-confidence actions—such as sending emails, issuing refunds, or merging code—to request explicit human approval or edits. Approvals also generate high-signal preference data for future evals.",
    analogy: "A pull request review gate or `terraform apply` confirmation prompt before mutating production.",
    whenToUse:
      "Mandatory for irreversible mutations, financial transactions, external communications, and regulated domains.",
    whenNotToUse: "Do not gate low-risk read-only queries or trivial UI suggestions that destroy workflow speed.",
    codeLanguage: "typescript",
    codeTitle: "Interruptible action gate",
    code: `if (toolCall.riskLevel === "HIGH") {
  await approvalQueue.pauseAndNotify({
    action: toolCall.name,
    diffPreview: toolCall.args,
    resumeWebhook: "/api/agent/resume"
  });
  return { status: "AWAITING_HUMAN_APPROVAL" };
}`
  },
  {
    id: "evals",
    name: "Evals (Evaluations)",
    category: "production-evals",
    categoryLabel: "Production & Evals",
    layerId: "layer-reliability",
    definition:
      "Automated test suites that score LLM and RAG outputs against curated golden datasets using deterministic assertions, retrieval metrics (Recall@K), and calibrated LLM-as-a-judge rubrics. Evals replace 'vibes-based' prompt tweaking with measurable regression gates in CI/CD.",
    analogy: "Unit + integration test suites for non-deterministic software, run on every prompt or model upgrade.",
    whenToUse:
      "Build a starter 30–50 example eval dataset on week one before iterating on prompts, chunking, or model swaps.",
    whenNotToUse: "Never judge production quality by testing 3 happy-path examples manually in a playground.",
    codeLanguage: "python",
    codeTitle: "CI regression eval assertion",
    code: `def eval_rag_case(case):
    output = run_rag(case["question"])
    assert case["expected_fact"] in output.answer
    assert output.latency_ms < 2500
    faithfulness = judge_faithfulness(output.answer, output.sources)
    assert faithfulness >= 0.9`
  },
  {
    id: "observability",
    name: "Observability & Tracing",
    category: "production-evals",
    categoryLabel: "Production & Evals",
    layerId: "layer-reliability",
    definition:
      "Capturing structured hierarchical spans for every AI request—recording raw prompts, retrieved chunks, tool latencies, token counts, cost, and user feedback. Because agent failures compound across steps, distributed traces are essential to pinpoint whether retrieval, reasoning, or tool code broke.",
    analogy: "OpenTelemetry / Jaeger distributed tracing extended with prompt snapshots and token cost telemetry.",
    whenToUse:
      "Instrument from day one in staging and production to debug silent retrieval misses and runaway agent token loops.",
    whenNotToUse: "Never log unredacted secrets, API keys, or sensitive user PII into third-party trace stores.",
    codeLanguage: "python",
    codeTitle: "OpenTelemetry-style trace span",
    code: `with tracer.start_span("rag_answer") as span:
    span.set_attribute("model", "gemini-2.5-flash")
    docs = retrieve(query)
    span.set_attribute("retrieval.doc_count", len(docs))
    res = generate(query, docs)
    span.set_attribute("usage.input_tokens", res.usage.input_tokens)
    span.set_attribute("usage.cost_usd", calc_cost(res.usage))`
  }
];

export const COMPARISONS: ComparisonMatrix[] = [
  {
    id: "prompt-rag-finetune",
    title: "Prompt Engineering vs. RAG vs. Fine-Tuning",
    subtitle: "How to choose the right customization lever for knowledge, behavior, and cost.",
    columns: ["Prompt Engineering", "RAG", "Fine-Tuning"],
    rows: [
      {
        dimension: "Primary Superpower",
        values: [
          "Shapes instructions, output format, tone, and step-by-step reasoning.",
          "Injects fresh, private, verifiable external knowledge at query time.",
          "Teaches specialized syntax, style, or latency-optimized behavior in weights."
        ]
      },
      {
        dimension: "Data Freshness",
        values: [
          "Static until you redeploy the prompt template.",
          "Real-time: updates immediately as your index or DB updates.",
          "Stale snapshot frozen at training dataset cutoff."
        ]
      },
      {
        dimension: "Engineering Analogy",
        values: [
          "Config & spec flags passed at runtime.",
          "Read-only database lookup joined into the request.",
          "Compiling a custom specialized binary / model weights."
        ]
      },
      {
        dimension: "Setup Cost & Effort",
        values: [
          "Minutes to hours; zero infrastructure.",
          "Days; requires chunking, embeddings, hybrid search & evals.",
          "Weeks; requires curated dataset, training runs & drift evals."
        ]
      },
      {
        dimension: "Hallucination & Citations",
        values: [
          "Relies solely on parametric memory; cannot cite private docs.",
          "Strong grounding with explicit source [chunk_id] citations.",
          "Still hallucinates facts; best paired with RAG if facts matter."
        ]
      },
      {
        dimension: "Order of Operations",
        values: [
          "Step 1: Start here for every project.",
          "Step 2: Add when proprietary/live facts are needed.",
          "Step 3: Do last for speed, cost, or strict formatting wins."
        ]
      }
    ]
  },
  {
    id: "workflow-vs-agent",
    title: "Deterministic Workflow vs. Autonomous AI Agent",
    subtitle: "Control flow ownership: developer-authored DAG vs. model-driven loop.",
    columns: ["Deterministic Workflow", "Autonomous AI Agent"],
    rows: [
      {
        dimension: "Who Controls Next Step",
        values: [
          "Application code (explicit if/else, queues, state machines).",
          "The LLM decides which tool to invoke or whether to stop."
        ]
      },
      {
        dimension: "Predictability & Latency",
        values: [
          "High predictability; bounded execution time and token cost.",
          "Variable latency and cost; requires max-step and budget caps."
        ]
      },
      {
        dimension: "Failure Mode",
        values: [
          "Explicit exceptions at known pipeline stages.",
          "Infinite loops, wrong tool choices, or compounding context drift."
        ]
      },
      {
        dimension: "Ideal Use Cases",
        values: [
          "Document extraction, ticket routing, PR summary pipelines, ETL.",
          "Open-ended code debugging, deep research, multi-step support triage."
        ]
      },
      {
        dimension: "Testing Strategy",
        values: [
          "Stage-by-stage unit tests + golden output evals.",
          "Trajectory evals (tool choices, step count, end-state assertions)."
        ]
      }
    ]
  },
  {
    id: "function-calling-vs-mcp",
    title: "Standard Function Calling vs. MCP (Model Context Protocol)",
    subtitle: "Inline app-specific tool schemas vs. standardized client-server tool interoperability.",
    columns: ["Standard Function Calling", "MCP (Model Context Protocol)"],
    rows: [
      {
        dimension: "Scope",
        values: [
          "Model-level API feature inside a single application codebase.",
          "Open client-server protocol connecting any AI host to external tools/data."
        ]
      },
      {
        dimension: "Portability",
        values: [
          "Tool glue code is tightly coupled to your app and SDK wrappers.",
          "Write an MCP server once; reuse across IDEs, CLIs, and agents."
        ]
      },
      {
        dimension: "Discovery",
        values: [
          "Tools are hardcoded/passed statically in each API call.",
          "Dynamic discovery via `tools/list`, `resources/list`, and `prompts/list`."
        ]
      },
      {
        dimension: "Capabilities",
        values: [
          "Functions / JSON tool invocations only.",
          "Tools + read-only Resources + Prompt templates + Sampling hooks."
        ]
      },
      {
        dimension: "When to Pick",
        values: [
          "Fastest path for 2–5 internal app-specific functions.",
          "Best when sharing integrations across teams, IDEs, or multiple agents."
        ]
      }
    ]
  },
  {
    id: "naive-rag-vs-agentic-rag",
    title: "Naive RAG vs. Agentic RAG",
    subtitle: "Single-shot embed-and-stuff vs. iterative query planning and self-correction.",
    columns: ["Naive RAG", "Agentic RAG"],
    rows: [
      {
        dimension: "Retrieval Pattern",
        values: [
          "Single query -> embed -> top-K chunks -> single LLM answer.",
          "Query rewrite -> multi-tool search -> relevance grading -> iterate."
        ]
      },
      {
        dimension: "Multi-Hop Reasoning",
        values: [
          "Weak: struggles when answers span 3+ unrelated documents.",
          "Strong: decomposes sub-questions and gathers missing evidence."
        ]
      },
      {
        dimension: "Data Sources",
        values: [
          "Typically one vector index.",
          "Routes dynamically across Vector DB, BM25, SQL, and REST APIs."
        ]
      },
      {
        dimension: "Latency & Cost",
        values: [
          "Low (~500ms–1.5s); predictable single generation call.",
          "Higher (2–10s+); multiple reasoning and search round-trips."
        ]
      },
      {
        dimension: "Production Rule of Thumb",
        values: [
          "Upgrade to Hybrid + Rerank first—solves 80% of naive RAG issues.",
          "Adopt when complex research or cross-system joins are mandatory."
        ]
      }
    ]
  }
];

export const STUDY_PLAN: StudyWeek[] = [
  {
    week: 1,
    title: "LLM Fundamentals, Prompting & Structured Outputs",
    phase: "Phase 1 · Core LLM",
    goal: "Build a mental model of stateless inference, token economics, context engineering, and type-safe JSON responses.",
    modules: [
      {
        id: "w1-m1",
        title: "Understand tokenization, context limits, temperature & sampling",
        detail: "Measure token inflation across JSON vs. prose and test temperature 0.0 vs. 0.8 on classification."
      },
      {
        id: "w1-m2",
        title: "Master few-shot prompting, delimiters & structured JSON/Pydantic outputs",
        detail: "Build a strict bug-triage extractor using schema enforcement with zero regex parsing."
      },
      {
        id: "w1-m3",
        title: "Build a CLI log analyzer with streaming & token cost logging",
        detail: "Track input/output tokens and latency per request in a local SQLite or JSON log."
      }
    ],
    resources: [
      { label: "Google Gemini API Docs", url: "https://ai.google.dev/gemini-api/docs", type: "Docs" },
      {
        label: "Anthropic Prompt Engineering Guide",
        url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview",
        type: "Guide"
      },
      { label: "OpenAI Tokenizer Sandbox", url: "https://platform.openai.com/tokenizer", type: "Tool" }
    ]
  },
  {
    week: 2,
    title: "Embeddings, Chunking & Vector Databases",
    phase: "Phase 2 · RAG & Data",
    goal: "Design clean ingestion pipelines that preserve document structure, metadata ACLs, and semantic recall.",
    modules: [
      {
        id: "w2-m1",
        title: "Implement structure-aware chunking for Markdown & code",
        detail: "Split docs by headings/AST blocks while attaching parent breadcrumb metadata to every chunk."
      },
      {
        id: "w2-m2",
        title: "Generate embeddings & store them in pgvector or Qdrant",
        detail: "Index 500+ engineering doc chunks with tenant/permission filters and HNSW indexing."
      },
      {
        id: "w2-m3",
        title: "Benchmark chunk sizes (256 vs. 512 vs. 1024 tokens) on recall",
        detail: "Measure whether the true target paragraph appears in the top-5 retrieved chunks."
      }
    ],
    resources: [
      { label: "pgvector GitHub Repo", url: "https://github.com/pgvector/pgvector", type: "Repo" },
      { label: "Pinecone Chunking Strategies", url: "https://www.pinecone.io/learn/chunking-strategies/", type: "Guide" },
      { label: "Gemini Embeddings Guide", url: "https://ai.google.dev/gemini-api/docs/embeddings", type: "Docs" }
    ]
  },
  {
    week: 3,
    title: "Production RAG: Hybrid Search, Reranking & Citations",
    phase: "Phase 2 · RAG & Data",
    goal: "Move past naive vector lookup by combining BM25 lexical search, Reciprocal Rank Fusion, and cross-encoder reranking.",
    modules: [
      {
        id: "w3-m1",
        title: "Combine BM25 keyword search + dense vectors with RRF",
        detail: "Verify exact error codes and acronyms now surface reliably alongside semantic matches."
      },
      {
        id: "w3-m2",
        title: "Add a cross-encoder reranking stage (top 40 -> top 5)",
        detail: "Compare answer faithfulness before and after reranking on tricky multi-concept queries."
      },
      {
        id: "w3-m3",
        title: "Enforce inline [source_id] citations & 'I don't know' fallbacks",
        detail: "Test with out-of-domain questions to confirm the system refuses to hallucinate."
      }
    ],
    resources: [
      { label: "Qdrant Hybrid Search Docs", url: "https://qdrant.tech/articles/hybrid-search/", type: "Guide" },
      { label: "Cohere Rerank Overview", url: "https://docs.cohere.com/docs/rerank-2", type: "Docs" },
      { label: "RAG From Scratch (LangChain)", url: "https://github.com/langchain-ai/rag-from-scratch", type: "Repo" }
    ]
  },
  {
    week: 4,
    title: "Function Calling, Workflows & Agent Architectures",
    phase: "Phase 3 · Agents & MCP",
    goal: "Connect LLMs to live APIs safely and understand when to ship deterministic workflows vs. bounded agent loops.",
    modules: [
      {
        id: "w4-m1",
        title: "Implement typed function calling with server-side validation",
        detail: "Expose read-only SQL, ticket lookup, and calculator tools with strict JSON Schema validation."
      },
      {
        id: "w4-m2",
        title: "Build a deterministic router + parallel workflow pipeline",
        detail: "Classify intent first, then fan out parallel summarizers before merging into a final report."
      },
      {
        id: "w4-m3",
        title: "Build a bounded ReAct / tool-use agent with max-step & cost caps",
        detail: "Add Agentic RAG query rewriting when initial retrieval returns insufficient evidence."
      }
    ],
    resources: [
      {
        label: "Building Effective Agents (Anthropic)",
        url: "https://www.anthropic.com/engineering/building-effective-agents",
        type: "Guide"
      },
      { label: "Gemini Function Calling Docs", url: "https://ai.google.dev/gemini-api/docs/function-calling", type: "Docs" },
      { label: "PydanticAI Framework", url: "https://ai.pydantic.dev/", type: "Repo" }
    ]
  },
  {
    week: 5,
    title: "MCP (Model Context Protocol) & Multi-Agent Patterns",
    phase: "Phase 3 · Agents & MCP",
    goal: "Standardize external tool integrations using MCP servers and isolate specialized roles cleanly.",
    modules: [
      {
        id: "w5-m1",
        title: "Author a local MCP server exposing 2 tools and 1 resource",
        detail: "Use the official TypeScript or Python MCP SDK over stdio and inspect with MCP Inspector."
      },
      {
        id: "w5-m2",
        title: "Connect your MCP server to an AI coding client or custom agent",
        detail: "Verify dynamic tool discovery and enforce read-only / least-privilege permissions."
      },
      {
        id: "w5-m3",
        title: "Design a 2-agent Researcher + Reviewer pattern with HITL gate",
        detail: "Require human confirmation before executing any mutating tool call."
      }
    ],
    resources: [
      { label: "Model Context Protocol Spec", url: "https://modelcontextprotocol.io/introduction", type: "Docs" },
      { label: "Official MCP Servers Repo", url: "https://github.com/modelcontextprotocol/servers", type: "Repo" },
      { label: "MCP Inspector Tool", url: "https://github.com/modelcontextprotocol/inspector", type: "Tool" }
    ]
  },
  {
    week: 6,
    title: "Evals, Guardrails, Observability & Capstone Ship",
    phase: "Phase 4 · Production & Evals",
    goal: "Harden your AI application with golden eval suites, PII/injection guardrails, OpenTelemetry tracing, and ship a portfolio project.",
    modules: [
      {
        id: "w6-m1",
        title: "Create a 40-case golden eval dataset & CI regression runner",
        detail: "Score Retrieval Recall@5, JSON validity, latency p95, and LLM-as-a-judge faithfulness."
      },
      {
        id: "w6-m2",
        title: "Add PII redaction, prompt-injection checks & trace spans",
        detail: "Instrument token usage, per-request USD cost, and retrieval spans in OpenTelemetry / Phoenix."
      },
      {
        id: "w6-m3",
        title: "Ship Capstone: End-to-end Production AI Engineering Assistant",
        detail: "Deploy a grounded RAG + MCP tool agent with eval badges, streaming UI, and documented architecture."
      }
    ],
    resources: [
      { label: "Promptfoo Eval Framework", url: "https://www.promptfoo.dev/docs/intro/", type: "Tool" },
      { label: "Arize Phoenix Tracing (OSS)", url: "https://github.com/Arize-ai/phoenix", type: "Repo" },
      { label: "Hamel Husain: Your AI Product Needs Evals", url: "https://hamel.dev/blog/posts/evals/", type: "Guide" }
    ]
  }
];

export const CHEATSHEET_CARDS: CheatSheetCard[] = [
  {
    title: "Token & Context Math",
    kicker: "Sizing & Latency",
    summary: "Quick mental rules for budgeting prompt windows and unit costs.",
    bullets: [
      "1 token ~ 3.5–4 English characters (~0.75 words); JSON keys and UUIDs inflate token counts 1.5–3x.",
      "Output tokens cost 3–5x more than input tokens and dominate total wall-clock latency.",
      "Keep RAG chunks to ~300–600 tokens with 10–15% overlap and parent section headers."
    ]
  },
  {
    title: "Temperature & Decoding Presets",
    kicker: "Inference Config",
    summary: "Pick deterministic decoding for code/data boundaries and higher entropy only for ideation.",
    bullets: [
      "0.0: Classification, SQL generation, structured JSON extraction, CI evals.",
      "0.2–0.4: Code review, RAG synthesis with strict citation adherence.",
      "0.7–1.0: Brainstorming, marketing copy, synthetic test-case generation."
    ]
  },
  {
    title: "RAG Upgrade Ladder",
    kicker: "Retrieval Precision",
    summary: "Fix retrieval quality in order before jumping to complex agentic loops or fine-tuning.",
    bullets: [
      "1. Clean structure-aware chunking + metadata ACL filtering.",
      "2. Hybrid search (BM25 lexical + dense embeddings) fused via RRF.",
      "3. Cross-encoder reranker (top 40 -> top 5) before prompt injection.",
      "4. Agentic query rewriting / multi-hop routing only when single-pass recall plateaus."
    ]
  },
  {
    title: "Production Readiness Checklist",
    kicker: "Reliability Gate",
    summary: "Minimum engineering bars before shipping an AI feature to customers.",
    bullets: [
      "Enforce Pydantic/JSON schemas at every AI-to-code boundary.",
      "Cap agent loops with max_steps, request timeouts, and per-user token budgets.",
      "Log OpenTelemetry traces (prompts, retrieved doc IDs, latency, cost) with PII redaction.",
      "Run a 30–50+ case golden eval suite in CI on every prompt or model version bump."
    ]
  }
];
