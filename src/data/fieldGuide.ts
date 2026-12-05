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
  tldr: string;
  definition: string;
  analogy: string;
  howItWorks: string[];
  realWorldExample: string;
  commonMistakes: string[];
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
    tldr: "A stateless next-token prediction engine that turns natural-language prompts into text, code, or structured decisions.",
    definition:
      "An LLM is a transformer-based neural network trained on vast amounts of text, documentation, and source code to predict the most likely next token given all preceding tokens. Crucially for software engineers, an LLM API has no built-in memory between calls: every request is completely stateless, meaning your application must send the system rules, relevant history, and facts on every single call.",
    analogy:
      "Think of an LLM as a stateless probabilistic CPU: instead of executing deterministic x86 instructions, it executes natural-language instructions and returns the most probable completion.",
    howItWorks: [
      "Your app sends a prompt string (system instructions + conversation history + user message) over HTTPS.",
      "A tokenizer converts that text into integer token IDs.",
      "Transformer attention layers compute probabilities for what token should come next.",
      "The model emits one token at a time (streaming) until it hits a stop token or max output limit, then forgets everything."
    ],
    realWorldExample:
      "In a customer support tool, the model doesn't magically remember message #1 when the user sends message #2—your backend loads `[message_1, assistant_reply_1, message_2]` from Postgres/Redis and passes the whole array to the LLM.",
    commonMistakes: [
      "Assuming the model 'remembers' previous API calls automatically without re-sending conversation state.",
      "Asking an LLM to perform exact multi-digit math or live database lookups without giving it a code/calculator tool.",
      "Treating LLM outputs like deterministic SQL results instead of validating format and edge cases."
    ],
    whenToUse:
      "Use for summarizing unstructured text, classifying intent, translating formats, drafting code, and reasoning over ambiguous inputs.",
    whenNotToUse:
      "Do not use for exact arithmetic, deterministic CRUD queries, strict business accounting, or tasks solvable in 5 lines of standard code.",
    codeLanguage: "python",
    codeTitle: "Stateless multi-turn call (sending history explicitly)",
    code: `from google import genai
from google.genai import types

client = genai.Client()

# Because LLMs are stateless, your app manages and sends the conversation history.
conversation = [
    types.Content(role="user", parts=[types.Part.from_text(text="We use PostgreSQL 16.")]),
    types.Content(role="model", parts=[types.Part.from_text(text="Got it—PostgreSQL 16 noted.")]),
    types.Content(role="user", parts=[types.Part.from_text(text="How do I add a vector column?")]),
]

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents=conversation,
    config=types.GenerateContentConfig(
        system_instruction="Be concise and provide runnable SQL examples.",
        temperature=0.2,
    ),
)
print(response.text)`
  },
  {
    id: "tokens",
    name: "Tokens",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-memory",
    tldr: "The sub-word units LLMs actually read, count, and bill against—roughly 3–4 English characters per token.",
    definition:
      "Before an LLM processes text, a tokenizer (such as Byte-Pair Encoding / BPE) splits words, punctuation, whitespace, and code into integer IDs called tokens. Common words like 'function' are 1 token, while rare words, JSON keys, UUIDs, and non-English scripts break into multiple tokens—and both API latency and billing scale directly with total input + output tokens.",
    analogy:
      "Tokens are like serialized protobuf frames or byte blocks: your code writes human-readable strings, but the model's parser reads and meters token chunks.",
    howItWorks: [
      "Text enters the model's tokenizer before touching the neural network.",
      "Frequent sequences (' the', 'return', 'ing') map to single integer IDs in a vocabulary of ~50k–250k tokens.",
      "Output tokens are generated sequentially one by one, making output tokens ~3–5x slower and more expensive than input tokens."
    ],
    realWorldExample:
      "Sending a 2,000-line JSON payload with deeply nested keys and UUIDs can consume 3x more tokens than a compact Markdown table containing the exact same facts—tripling your API bill and slowing time-to-first-token.",
    commonMistakes: [
      "Assuming 1 word = 1 token (in practice, 100 words is roughly 130–150 tokens, and verbose JSON is much higher).",
      "Ignoring output token costs when letting models write long essays for simple yes/no decisions.",
      "Forgetting that system prompts and tool JSON schemas are billed on every single turn."
    ],
    whenToUse:
      "Always count tokens before chunking documents, truncating chat history, or projecting unit economics per user.",
    whenNotToUse:
      "Never estimate context limits by character count alone when dealing with code, JSON, or multilingual text.",
    codeLanguage: "python",
    codeTitle: "Pre-flight token counting & cost guard",
    code: `from google import genai

client = genai.Client()

system_prompt = "Summarize git diffs in 3 bullet points."
diff_payload = "+ const ttlSeconds = 300; // cache API responses\\n" * 40

token_info = client.models.count_tokens(
    model="gemini-2.5-flash",
    contents=[system_prompt, diff_payload],
)

MAX_INPUT_TOKENS = 4000
if token_info.total_tokens > MAX_INPUT_TOKENS:
    raise ValueError(f"Prompt too large: {token_info.total_tokens} tokens")

print(f"Safe to send: {token_info.total_tokens} input tokens")`
  },
  {
    id: "context-window",
    name: "Context Window",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-memory",
    tldr: "The total token budget (input + output) a model can attend to in one request—like process RAM.",
    definition:
      "The context window is the maximum combined number of input tokens and generated output tokens an LLM can hold in working attention during a single API call. Although modern models offer 128k to 1M+ token windows, filling them indiscriminately increases latency, raises cost, and can degrade accuracy when key facts are buried in noisy middle passages.",
    analogy:
      "Context Window = Process RAM. It is fast and directly accessible during execution, yet strictly bounded, expensive to waste, and wiped clean after the call returns.",
    howItWorks: [
      "Your prompt shares the window across 5 buckets: system instructions, tool schemas, retrieved knowledge, chat history, and reserved output space.",
      "Every token in the input attends to prior tokens via self-attention.",
      "If input + output exceeds the window, older messages must be summarized, evicted, or retrieved selectively via RAG."
    ],
    realWorldExample:
      "In a coding assistant, instead of dumping all 400 repository files into a 200k window on every keystroke, you allocate 3k tokens for rules/tools, 12k for the 4 relevant files, and 4k for recent chat turns.",
    commonMistakes: [
      "Thinking a 1M-token context window means you no longer need retrieval or filtering.",
      "Letting unbounded chat history silently push important system instructions or tool rules out of effective focus.",
      "Forgetting to reserve enough `max_output_tokens` for long JSON or code responses."
    ],
    whenToUse:
      "Use large context when you genuinely need holistic cross-document reasoning (e.g., comparing an entire 80-page contract or refactoring a module).",
    whenNotToUse:
      "Avoid stuffing megabytes of unindexed logs or stale chat turns on every user query.",
    codeLanguage: "json",
    codeTitle: "Explicit context budget allocation",
    code: `{
  "model_context_limit": 128000,
  "target_working_budget": 24000,
  "allocations": {
    "system_instructions": 1200,
    "tool_json_schemas": 2800,
    "retrieved_rag_chunks": 8000,
    "rolling_chat_history": 8000,
    "reserved_model_output": 4000
  },
  "eviction_policy": "summarize_oldest_turns_above_8000"
}`
  },
  {
    id: "temperature",
    name: "Temperature",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-compute",
    tldr: "A decoding knob (0.0 to 2.0) that trades off deterministic repeatability vs. creative variety.",
    definition:
      "At each generation step, an LLM produces a probability distribution over all possible next tokens, and temperature scales those raw scores (logits) before sampling. A temperature of 0.0 almost always picks the single highest-probability token (near-deterministic), whereas values like 0.8–1.0 flatten the curve so less common words get sampled.",
    analogy:
      "A determinism dial for your API: 0.0 behaves like a strict lookup/parser, while 0.9 behaves like a brainstorming teammate.",
    howItWorks: [
      "The model computes raw logit scores for every token in its vocabulary.",
      "Logits are divided by the temperature value before applying softmax.",
      "Low temperature (<0.2) exaggerates the #1 choice; high temperature (>0.8) gives #2, #3, and #4 meaningful odds."
    ],
    realWorldExample:
      "A support ticket router classifying tickets into `billing | outage | how_to` uses `temperature=0.0` so identical tickets always route the same way, while a marketing headline generator uses `temperature=0.8` for varied options.",
    commonMistakes: [
      "Leaving temperature at a high default (0.7–1.0) on JSON extraction or SQL generation pipelines.",
      "Expecting `temperature=0.0` to guarantee 100% bitwise identical outputs across distributed GPU hardware (it is near-deterministic, not mathematically strict).",
      "Tuning temperature to fix factual hallucinations (lower temperature does not add missing knowledge—use RAG for facts)."
    ],
    whenToUse:
      "Set 0.0–0.2 for extraction, classification, SQL/code fixes, and evals; set 0.7–1.0 for creative writing and synthetic test-case diversity.",
    whenNotToUse:
      "Do not raise temperature to make an AI 'smarter'—high temperature only adds randomness, not deeper reasoning.",
    codeLanguage: "python",
    codeTitle: "Choosing temperature by task type",
    code: `from google import genai
from google.genai import types

client = genai.Client()

# Deterministic task: classifying & extracting fields
triage = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Classify urgency: Production checkout returning 502 for all EU users.",
    config=types.GenerateContentConfig(
        temperature=0.0,       # Consistent, repeatable classification
        max_output_tokens=60,
    ),
)

# Creative task: generating diverse onboarding copy ideas
ideas = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Give 3 distinct tagline ideas for a developer docs search tool.",
    config=types.GenerateContentConfig(
        temperature=0.85,      # Higher variety across alternatives
        max_output_tokens=180,
    ),
)`
  },
  {
    id: "prompt-engineering",
    name: "Prompt Engineering",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-memory",
    tldr: "Structuring instructions, boundaries, and few-shot examples like versioned code to steer model behavior.",
    definition:
      "Prompt engineering is the practice of writing unambiguous instructions, structural delimiters (like XML tags or Markdown sections), edge-case rules, and 2–5 input/output examples ('few-shot prompting') so a model behaves reliably on real inputs. For software engineers, prompts belong in version-controlled templates tested by evals—not ad-hoc strings scattered in code.",
    analogy:
      "Writing a clear API specification plus unit-test fixtures that compile into natural-language execution.",
    howItWorks: [
      "Define the role, goal, and strict constraints (including what to do when data is missing).",
      "Separate instructions from untrusted user input using clear delimiters like `<user_input>...</user_input>`.",
      "Provide 2–5 representative few-shot examples covering tricky edge cases.",
      "Iterate based on failing eval test cases rather than guessing."
    ],
    realWorldExample:
      "Instead of writing 'Extract info from this email', you specify exact fields, add a rule 'If no date is mentioned, output null—never guess', and show 2 tricky examples where dates are ambiguous.",
    commonMistakes: [
      "Writing vague one-line prompts and blaming the model when edge cases fail.",
      "Stuffing hundreds of conflicting 'NEVER do X' rules into a huge prompt instead of showing 3 clean examples.",
      "Concatenating untrusted user text directly into instructions without delimiters (inviting prompt injection)."
    ],
    whenToUse:
      "Always start here on day one—clear structure and 3 few-shot examples solve most formatting and tone issues in minutes.",
    whenNotToUse:
      "Do not try to replace a database or RAG pipeline by pasting 50 pages of changing documentation into a static system prompt.",
    codeLanguage: "python",
    codeTitle: "Few-shot delimited prompt template",
    code: `PROMPT_TEMPLATE = """
You are an incident triage classifier.
Return JSON with keys: service (string|null), severity ("sev1"|"sev2"|"sev3").
If a field is unknown, return null. Do NOT guess.

<examples>
Input: "Redis memory at 99% on prod-eu-1, requests timing out"
Output: {"service": "redis", "severity": "sev1"}

Input: "Typo on footer copyright year"
Output: {"service": "web", "severity": "sev3"}
</examples>

<ticket>
{user_ticket}
</ticket>
"""`
  },
  {
    id: "context-engineering",
    name: "Context Engineering",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-memory",
    tldr: "The systems discipline of dynamically assembling the right instructions, memory, tools, and facts at runtime.",
    definition:
      "While prompt engineering focuses on wording static instructions, context engineering is the runtime architecture that decides everything placed inside the context window for a specific request. That includes summarizing older chat turns, fetching fresh RAG chunks, loading user permissions, and hiding irrelevant tool definitions so the model stays fast and focused.",
    analogy:
      "Dependency injection + memory management for an LLM request lifecycle—passing only the exact state needed for this turn.",
    howItWorks: [
      "Classify the user's current intent or active workflow step.",
      "Fetch only relevant knowledge snippets (RAG) and compact user/session memory.",
      "Select only the subset of tools needed for this domain (avoiding 50 noisy schemas).",
      "Enforce token budgets per section before invoking the model."
    ],
    realWorldExample:
      "An AI coding IDE doesn't send all 80 MCP tools and 200 chat turns on every prompt: it injects the active file, the last error stack trace, a 500-token summary of earlier turns, and only Git/Test tools.",
    commonMistakes: [
      "Dumping every tool schema in the company into every request, confusing tool selection and burning thousands of tokens.",
      "Appending raw tool outputs (like 20KB JSON API blobs) into chat history without trimming or summarizing.",
      "Treating 'context' as just a static system prompt string."
    ],
    whenToUse:
      "Essential for multi-turn agents, copilots, customer support workflows, and any app combining history + retrieval + tools.",
    whenNotToUse:
      "Unnecessary for simple single-turn stateless tasks (e.g., translating a paragraph or classifying a single headline).",
    codeLanguage: "typescript",
    codeTitle: "Runtime context builder with token budgets",
    code: `interface TurnContext {
  system: string;
  historySummary: string;
  retrievedDocs: string[];
  activeTools: ToolSchema[];
}

async function assembleContext(query: string, session: Session): Promise<TurnContext> {
  // 1. Keep recent turns verbatim, summarize older ones
  const historySummary = await compactHistory(session.messages, { maxTokens: 1500 });

  // 2. Fetch only top-5 relevant chunks filtered by user permissions
  const retrievedDocs = await hybridSearch(query, { acl: session.userRole, limit: 5 });

  // 3. Load only tools relevant to the user's current workspace tab
  const activeTools = selectToolsForDomain(session.activeDomain);

  return { system: CORE_POLICY, historySummary, retrievedDocs, activeTools };
}`
  },
  {
    id: "fine-tuning",
    name: "Fine-Tuning",
    category: "core-llm",
    categoryLabel: "Core LLM",
    layerId: "layer-compute",
    tldr: "Retraining model weights on curated examples to teach specialized style, syntax, or speed—not live facts.",
    definition:
      "Fine-tuning updates a pre-trained model's parameters (commonly using Supervised Fine-Tuning / LoRA) on hundreds to tens of thousands of curated input-output examples. It excels at teaching a smaller, cheaper model to follow a strict domain syntax, tone, or classification pattern without lengthy prompts—but it is a poor mechanism for memorizing changing facts.",
    analogy:
      "Compiling a specialized binary or mentoring a junior engineer on 5,000 internal PR reviews so they internalize your house style.",
    howItWorks: [
      "Collect 500–10,000+ high-quality `(input, ideal_output)` pairs verified by humans or stronger models.",
      "Run a training job (often parameter-efficient LoRA) on a base model like Gemini Flash or an open-weights model.",
      "Evaluate the tuned model against your baseline prompt on a held-out test set for quality, latency, and cost."
    ],
    realWorldExample:
      "Your internal query language (`KQL`) isn't well-known publicly. After collecting 2,000 verified `(English question -> KQL query)` pairs from engineers, fine-tuning a fast small model cuts prompt size by 80% and boosts syntax accuracy from 74% to 95%.",
    commonMistakes: [
      "Fine-tuning on week one before trying prompt engineering, few-shot examples, and RAG.",
      "Trying to fine-tune company docs or pricing tables into model weights (the model will still hallucinate outdated numbers).",
      "Training on noisy, uncurated production logs ('garbage in, garbage out')."
    ],
    whenToUse:
      "Use as Step 3 (after prompting & RAG) to distill a smaller/faster model, lock down strict style, or teach niche proprietary syntax.",
    whenNotToUse:
      "Never use fine-tuning to inject frequently updated documentation, inventory, or user-specific data.",
    codeLanguage: "json",
    codeTitle: "Curated Supervised Fine-Tuning (SFT) JSONL sample",
    code: `{
  "messages": [
    {
      "role": "system",
      "content": "Translate natural language observability questions into valid internal LogQL."
    },
    {
      "role": "user",
      "content": "Show 502 errors in payments service over the last 15 minutes"
    },
    {
      "role": "assistant",
      "content": "service=\\"payments\\" status=502 | window(15m) | count()"
    }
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
    tldr: "Numeric vectors representing the semantic meaning of text so similar concepts sit close together in math space.",
    definition:
      "An embedding model converts a sentence, paragraph, or code snippet into a fixed-length array of floating-point numbers (for example, 768 or 1,536 dimensions). Because the encoder places texts with similar meanings near each other geometrically, you can measure semantic similarity between a question and millions of paragraphs using cosine similarity—even when they share zero exact words.",
    analogy:
      "A semantic hash function: unlike SHA-256 (where tiny changes scatter randomly), similar meanings hash to nearby coordinates.",
    howItWorks: [
      "Pass a chunk of text into an embedding endpoint (e.g., `text-embedding-004`).",
      "Receive back a vector like `[0.014, -0.082, 0.041, ...]`.",
      "At query time, embed the user's question with the exact same model and find the stored vectors with the smallest angle (highest cosine similarity)."
    ],
    realWorldExample:
      "A user searches 'app won't let me sign in after resetting password', and embeddings match a doc titled 'Troubleshooting OAuth session token invalidation' even though neither shares the words 'sign in' or 'OAuth'.",
    commonMistakes: [
      "Mixing embeddings from two different models (or dimensions) in the same index—the vector spaces are incompatible.",
      "Relying only on dense embeddings when users search exact error codes like `ERR_504_GATEWAY` or SKU IDs.",
      "Embedding giant 20-page PDFs into a single vector, which averages away specific facts."
    ],
    whenToUse:
      "Use for semantic search, RAG retrieval, clustering support tickets, duplicate detection, and recommendations.",
    whenNotToUse:
      "Do not rely purely on dense embeddings for exact IDs, stack-trace symbols, or boolean SQL filtering.",
    codeLanguage: "python",
    codeTitle: "Embedding text and computing cosine similarity",
    code: `import math
from google import genai

client = genai.Client()

texts = [
    "How do I rotate PostgreSQL credentials?",
    "Steps to update database user passwords safely",
    "Best sourdough bread baking temperature",
]
res = client.models.embed_content(model="text-embedding-004", contents=texts)
vecs = [e.values for e in res.embeddings]

def cosine_sim(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

print("DB vs DB:", round(cosine_sim(vecs[0], vecs[1]), 3))      # High (~0.8+)
print("DB vs Bread:", round(cosine_sim(vecs[0], vecs[2]), 3))   # Low (~0.1-0.2)`
  },
  {
    id: "vector-db",
    name: "Vector Database",
    category: "rag-data",
    categoryLabel: "RAG & Data",
    layerId: "layer-knowledge",
    tldr: "A database engine with specialized indexes (like HNSW) for millisecond nearest-neighbor vector search + metadata filters.",
    definition:
      "Scanning millions of 1,536-dimensional vectors by brute force is too slow, so vector databases (like pgvector, Qdrant, Pinecone, or Weaviate) build Approximate Nearest Neighbor (ANN) graph indexes such as HNSW. Production vector stores combine fast semantic similarity search with strict metadata filtering (`tenant_id`, access permissions, timestamps) so users only retrieve documents they are authorized to see.",
    analogy:
      "PostgreSQL B-Tree indexes, reimagined for multi-dimensional 'find the 10 closest meanings' queries.",
    howItWorks: [
      "Each record stores `(id, raw_text, metadata_json, embedding_vector)`.",
      "An HNSW or IVF index organizes vectors into navigable neighborhoods.",
      "At query time, pre/post filters restrict rows by ACL/tenant before returning the top-K nearest matches in <50ms."
    ],
    realWorldExample:
      "A multi-tenant SaaS docs assistant stores all customers' handbook chunks in Postgres + `pgvector`, filtering every similarity search with `WHERE org_id = $2 AND visibility = 'public'` so Tenant A never leaks into Tenant B's answers.",
    commonMistakes: [
      "Spinning up a separate standalone vector DB when you only have 2,000 docs and already run Postgres (`pgvector` works great).",
      "Forgetting tenant/permission (`acl`) metadata filters, causing cross-customer data leaks in RAG.",
      "Storing only vectors without saving the original chunk text and source URL."
    ],
    whenToUse:
      "Use when indexing thousands to billions of text/image chunks needing fast similarity search and metadata ACLs.",
    whenNotToUse:
      "Skip a dedicated vector cluster for tiny static datasets (<1,000 short snippets) that can be searched in-memory or fit in prompt context.",
    codeLanguage: "sql",
    codeTitle: "PostgreSQL pgvector query with tenant ACL filter",
    code: `-- HNSW index speeds up cosine distance (<=>) queries
CREATE INDEX ON docs_chunks USING hnsw (embedding vector_cosine_ops);

-- Query top 8 matching chunks scoped strictly to one tenant
SELECT id,
       source_url,
       content,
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
    tldr: "Splitting long documents into coherent, self-contained pieces with metadata before embedding them.",
    definition:
      "LLMs and embedding models perform poorly when fed entire 100-page PDFs as one blob, so chunking breaks documents into smaller searchable units (~300–600 tokens). Good chunking respects natural document boundaries—Markdown headings, paragraphs, tables, and code blocks—and stamps each chunk with breadcrumb metadata (document title, section path, URL) so a standalone snippet still makes sense when retrieved.",
    analogy:
      "Database normalization + pagination: sizing each block so a query pulls crisp signal without dragging 40 unrelated pages.",
    howItWorks: [
      "Parse the raw file (PDF, Markdown, HTML, source code) into structural sections instead of blind character slices.",
      "Split long sections into ~300–600 token chunks with 10–15% overlap so facts on boundaries aren't cut in half.",
      "Prepend contextual headers (e.g., `Doc: Auth Guide > Token Refresh`) and attach ACL metadata before embedding."
    ],
    realWorldExample:
      "If a chunk just says 'Set this to 300 seconds', retrieval won't know what 'this' refers to. Prepending `[Billing API > Rate Limits]` makes the chunk self-explanatory to both the embedding model and the LLM.",
    commonMistakes: [
      "Using a naive `text[i:i+500]` splitter that slices right through the middle of a JSON block or Markdown table.",
      "Making chunks too tiny (50 tokens -> loses surrounding context) or too huge (3,000 tokens -> dilutes embedding specificity).",
      "Dropping document titles, dates, and URLs during ingestion."
    ],
    whenToUse:
      "Always design chunking carefully for PDFs, knowledge bases, support articles, and code repositories.",
    whenNotToUse:
      "Do not chunk short, structured database records (like a 3-line FAQ or product row) that are already atomic.",
    codeLanguage: "python",
    codeTitle: "Structure-aware Markdown chunker with breadcrumbs",
    code: `def chunk_markdown_by_heading(doc_title: str, source_url: str, markdown: str) -> list[dict]:
    sections = markdown.split("\\n## ")
    chunks = []
    for idx, raw in enumerate(sections):
        lines = raw.strip().splitlines()
        heading = lines[0].lstrip("# ").strip() if lines else "Overview"
        body = "\\n".join(lines[1:]).strip()
        if not body:
            continue
        chunks.append({
            "id": f"{source_url}#sec-{idx}",
            # Prepending context header boosts both retrieval & LLM comprehension
            "text": f"[{doc_title} > {heading}]\\n{body}",
            "metadata": {"source_url": source_url, "section": heading},
        })
    return chunks`
  },
  {
    id: "rag",
    name: "RAG (Retrieval-Augmented Generation)",
    category: "rag-data",
    categoryLabel: "RAG & Data",
    layerId: "layer-knowledge",
    tldr: "Querying your live docs/DB at runtime and injecting verified passages into the prompt so the LLM answers with citations.",
    definition:
      "Retrieval-Augmented Generation (RAG) bridges stateless LLMs with private, fast-changing knowledge. Instead of hoping the model memorized your internal docs during pre-training, your backend searches an external index when a user asks a question, injects the top relevant passages into the prompt, and instructs the model to answer strictly from those sources with inline citations.",
    analogy:
      "Giving a sharp engineer an open-book search over your company's Notion, Jira, and GitHub before answering a question.",
    howItWorks: [
      "Offline Ingestion: Parse docs -> chunk -> embed -> store in Vector + Keyword index.",
      "Query Time Retrieval: Search index for the user's question (respecting user permissions).",
      "Grounded Generation: Stuff the top-K retrieved chunks into the prompt with 'Cite [source_id]; if missing, say I don't know.'",
      "Verification: Render clickable citations back to the original source."
    ],
    realWorldExample:
      "An internal engineering bot answers 'How do we configure staging webhooks?' by pulling the 4 matching chunks from Confluence runbooks updated yesterday and citing `[runbook-webhooks-12]`.",
    commonMistakes: [
      "Blaming the LLM for 'hallucinations' when the retriever actually failed to fetch the right paragraph (always inspect retrieved chunks first!).",
      "Not giving the LLM an explicit escape hatch ('If the context doesn't answer this, say you don't know').",
      "Ignoring access control lists (ACLs) during retrieval."
    ],
    whenToUse:
      "Use whenever answers depend on private company data, fresh live docs, auditability, or clickable citations.",
    whenNotToUse:
      "Avoid building a complex vector pipeline if your entire rulebook is a static 5-page spec that fits in a prompt.",
    codeLanguage: "python",
    codeTitle: "Grounded RAG pipeline with citation enforcement",
    code: `def answer_with_rag(user_query: str, user_role: str) -> str:
    # 1. Retrieve only chunks this user is permitted to read
    chunks = search_index(query=user_query, acl_filter=user_role, top_k=5)
    if not chunks:
        return "I couldn't find any matching internal documentation for that."

    # 2. Format retrieved evidence with explicit citation IDs
    context = "\\n\\n".join(f"[{c['id']}] ({c['url']})\\n{c['text']}" for c in chunks)

    # 3. Constrain the LLM to cite sources and refuse unsupported guesses
    prompt = f"""Answer the question using ONLY the sources below.
Cite facts inline like [source_id]. If the answer isn't in the sources, say "I don't know."

<sources>
{context}
</sources>

Question: {user_query}"""
    return llm.generate(prompt, temperature=0.1)`
  },
  {
    id: "hybrid-search",
    name: "Hybrid Search (BM25 + Dense)",
    category: "rag-data",
    categoryLabel: "RAG & Data",
    layerId: "layer-knowledge",
    tldr: "Running keyword search (BM25) and semantic vector search together, then merging both ranked lists.",
    definition:
      "Dense vector embeddings excel at paraphrased intent ('how to reset login') but often miss exact strings like error codes (`ERR_429_BURST`), product SKUs, or function names. Hybrid search runs classic lexical keyword search (BM25) in parallel with dense vector search and merges both result lists using Reciprocal Rank Fusion (RRF), giving you the best of exact matching and semantic understanding.",
    analogy:
      "Running `ripgrep` (exact keywords) and semantic search side-by-side, then ranking results higher when both agree.",
    howItWorks: [
      "Send the user query to both a BM25 full-text index (top 25) and a vector index (top 25).",
      "Score each document via Reciprocal Rank Fusion: `score += 1 / (k + rank + 1)`.",
      "Pass the fused top candidates forward to reranking or the LLM."
    ],
    realWorldExample:
      "When a developer asks 'Why does `pg_stat_statements` fail with error 42P01?', BM25 nails `pg_stat_statements` and `42P01` while dense search understands 'table does not exist troubleshooting'.",
    commonMistakes: [
      "Shipping dense-only vector search for technical docs or codebases and wondering why exact symbol searches fail.",
      "Trying to add raw cosine similarity (0..1) directly to unbounded BM25 scores (0..40+) instead of using rank-based fusion like RRF."
    ],
    whenToUse:
      "Make hybrid search your default retrieval baseline for docs, code search, support tickets, and e-commerce.",
    whenNotToUse:
      "Skip BM25 only for non-text modalities like pure image/audio similarity search.",
    codeLanguage: "python",
    codeTitle: "Reciprocal Rank Fusion (RRF) implementation",
    code: `def reciprocal_rank_fusion(
    bm25_ranked_ids: list[str],
    vector_ranked_ids: list[str],
    k: int = 60,
) -> list[str]:
    # RRF safely combines incompatible score scales (BM25 vs cosine) using rank only.
    scores: dict[str, float] = {}

    for rank, doc_id in enumerate(bm25_ranked_ids):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank + 1)

    for rank, doc_id in enumerate(vector_ranked_ids):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank + 1)

    return sorted(scores, key=lambda doc_id: scores[doc_id], reverse=True)`
  },
  {
    id: "reranking",
    name: "Reranking",
    category: "rag-data",
    categoryLabel: "RAG & Data",
    layerId: "layer-knowledge",
    tldr: "A high-precision second-stage cross-encoder sort that narrows the top 30–50 candidates down to the best 3–5.",
    definition:
      "First-stage retrievers (BM25 and bi-encoder embeddings) score queries and documents separately, which makes them fast over millions of rows but imperfect at subtle relevance nuances. A reranker uses a cross-encoder model that reads the query and each candidate chunk together word-by-word, re-scoring the top 30–50 candidates so only the truly relevant top 3–8 chunks enter your LLM prompt.",
    analogy:
      "Database query planner: fast index scan to pull 50 candidate rows, followed by an expensive exact comparator sort on those 50 rows.",
    howItWorks: [
      "Stage 1 (Recall): Hybrid search pulls the top 40 candidate chunks in ~20ms.",
      "Stage 2 (Precision): A cross-encoder reranker scores all 40 `(query, chunk)` pairs jointly in ~100–200ms.",
      "Keep only the top 5 chunks (or chunks above a relevance threshold) for generation."
    ],
    realWorldExample:
      "Hybrid search returns 30 chunks mentioning 'rate limit' across Billing, Auth, and Webhooks. The reranker spots that the user asked about webhook retries and promotes the exact 3 Webhook chunks to positions #1–#3.",
    commonMistakes: [
      "Passing 20 noisy chunks directly into the LLM instead of reranking down to 5 clean ones.",
      "Trying to run a cross-encoder over all 100,000 chunks in your DB (way too slow—only rerank the top 25–100)."
    ],
    whenToUse:
      "Add reranking whenever your RAG system retrieves plausible-sounding distractors that confuse the final LLM answer.",
    whenNotToUse:
      "Skip for ultra-tight <50ms autocomplete SLAs where single-pass retrieval already meets accuracy.",
    codeLanguage: "python",
    codeTitle: "Two-stage retrieve & rerank pattern",
    code: `def retrieve_high_precision(query: str) -> list[dict]:
    # Stage 1: Cast a wide net quickly (high recall)
    candidates = hybrid_search(query, limit=40)

    # Stage 2: Score (query, doc) pairs jointly for final precision
    scored = reranker.score(
        query=query,
        documents=[c["text"] for c in candidates],
        top_n=5,
    )

    # Optional quality floor: drop weak matches so we don't feed noise to the LLM
    return [candidates[item.index] for item in scored if item.relevance_score >= 0.35]`
  },

  // ==================== AGENTS & MCP (5) ====================
  {
    id: "function-calling",
    name: "Function Calling / Tool Use",
    category: "agents-mcp",
    categoryLabel: "Agents & MCP",
    layerId: "layer-action",
    tldr: "Letting the LLM emit a typed JSON request to call your code/APIs instead of guessing live data.",
    definition:
      "Function calling (tool use) allows you to pass JSON Schema descriptions of functions—such as `get_order_status(order_id)` or `search_tickets(status)`—alongside your prompt. Instead of making up an answer, the model emits a structured tool-call payload; your backend validates the arguments, executes the actual function securely, and feeds the result back so the model can write the final reply.",
    analogy:
      "An RPC dispatcher where the LLM acts as a smart router emitting a typed JSON request and your server runs the controller.",
    howItWorks: [
      "Send the user prompt + JSON Schema definitions of allowed tools.",
      "Model either replies directly with text OR returns `{ name: 'get_order_status', args: { order_id: 'ORD-42' } }`.",
      "Your application validates permissions, executes the real function, and sends the return value back to the model.",
      "Model reads the tool output and generates the grounded user response."
    ],
    realWorldExample:
      "User asks 'Where is my package ORD-90412?' -> LLM calls `get_order_status('ORD-90412')` -> your backend queries the shipping API -> LLM replies 'Your order shipped yesterday and arrives Thursday.'",
    commonMistakes: [
      "Thinking the LLM executes code itself—YOUR backend executes the function and owns all security checks.",
      "Exposing destructive tools like `run_raw_sql(query)` without strict validation or human confirmation.",
      "Writing vague tool/parameter descriptions (the LLM relies on docstrings and schema descriptions to pick args correctly)."
    ],
    whenToUse:
      "Use whenever the model needs live data, deterministic math, database lookups, or external side effects.",
    whenNotToUse:
      "Never expose unvalidated shell/SQL execution or mutate production records without authorization checks.",
    codeLanguage: "json",
    codeTitle: "Tool schema + model call + tool result round-trip",
    code: `{
  "1_tool_schema_sent_to_model": {
    "name": "get_order_status",
    "description": "Look up live shipping status for a customer order ID.",
    "parameters": {
      "type": "object",
      "properties": {
        "order_id": { "type": "string", "description": "Order ID like ORD-90412" }
      },
      "required": ["order_id"]
    }
  },
  "2_model_emits_call": {
    "name": "get_order_status",
    "args": { "order_id": "ORD-90412" }
  },
  "3_your_server_returns": {
    "status": "IN_TRANSIT",
    "eta": "2026-12-08"
  }
}`
  },
  {
    id: "workflow-vs-agent",
    name: "AI Workflow vs. AI Agent",
    category: "agents-mcp",
    categoryLabel: "Agents & MCP",
    layerId: "layer-action",
    tldr: "Workflows follow developer-coded paths (predictable); Agents let the LLM loop and choose its own steps.",
    definition:
      "In an AI workflow, your application code controls the execution graph—such as Step 1 classify, Step 2 branch, Step 3 extract JSON—making latency and cost predictable. In an AI agent, you hand the control loop to the LLM: at each iteration it inspects observations, picks which tool to call next, recovers from errors, and decides when the goal is complete.",
    analogy:
      "A deterministic CI/CD DAG pipeline (Workflow) vs. an engineer interactively running commands in a terminal until tests pass (Agent).",
    howItWorks: [
      "Workflow: Code -> LLM call A -> deterministic `if/else` -> parallel LLM calls B/C -> output.",
      "Agent: `while steps < MAX_STEPS`: LLM thinks -> picks tool -> observes result -> repeats until done."
    ],
    realWorldExample:
      "An invoice parser that extracts vendor, total, and line items is a **Workflow** (always 2 fixed steps). A coding assistant fixing a failing test suite across unknown files is an **Agent** (it might read 3 files, edit 1, run tests, see a new error, and iterate).",
    commonMistakes: [
      "Building an autonomous agent loop for a fixed 3-step pipeline where a workflow is 5x faster and 10x more reliable.",
      "Deploying an agent loop without a hard `MAX_STEPS` or token budget cap."
    ],
    whenToUse:
      "Start with Workflows for predictable production tasks; upgrade to Agents only when the number of steps cannot be known upfront.",
    whenNotToUse:
      "Do not use an unbounded autonomous loop for simple classification, extraction, or fixed ETL.",
    codeLanguage: "python",
    codeTitle: "Bounded agent loop with explicit safety cap",
    code: `MAX_STEPS = 8

def run_bounded_agent(goal: str, tools: dict) -> str:
    history = [{"role": "user", "content": goal}]

    for step in range(MAX_STEPS):
        reply = llm.generate(history, tools=list(tools.keys()))
        if not reply.tool_calls:
            return reply.text  # Model decided task is complete

        for call in reply.tool_calls:
            fn = tools.get(call.name)
            result = fn(**call.args) if fn else f"Error: unknown tool {call.name}"
            history.append({"role": "tool", "name": call.name, "content": str(result)})

    raise TimeoutError(f"Agent hit MAX_STEPS ({MAX_STEPS}) without finishing")`
  },
  {
    id: "agentic-rag",
    name: "Agentic RAG",
    category: "agents-mcp",
    categoryLabel: "Agents & MCP",
    layerId: "layer-action",
    tldr: "RAG upgraded with a reasoning loop that rewrites queries, picks search tools, and verifies evidence before answering.",
    definition:
      "Standard ('naive') RAG runs one blind search and hopes the top-K chunks contain the answer. Agentic RAG puts an agent in charge of retrieval: it can decompose a multi-part question into sub-queries, choose between Vector DB, SQL, or web search, grade whether the retrieved chunks actually answer the question, and re-query with better keywords if evidence is missing.",
    analogy:
      "A senior engineer investigating a production bug across logs, metrics, and docs—not just hitting Ctrl+F once.",
    howItWorks: [
      "Decompose a complex question into targeted sub-queries.",
      "Select the right search backend (SQL for numbers, Hybrid Search for docs, API for live status).",
      "Inspect retrieved passages; if insufficient, rewrite the query and search again (up to a step cap).",
      "Synthesize the verified findings with citations."
    ],
    realWorldExample:
      "User asks: 'Did our Q3 latency spike happen before or after we upgraded Redis?' The agent queries the incident log vector index for the spike date, queries the deployment changelog for the Redis PR date, and compares them.",
    commonMistakes: [
      "Jumping to Agentic RAG before fixing basic chunking, hybrid search, and reranking.",
      "Letting retrieval loops run indefinitely when a topic simply doesn't exist in the knowledge base."
    ],
    whenToUse:
      "Use for multi-hop research questions, cross-system investigations (Docs + SQL + APIs), or ambiguous queries.",
    whenNotToUse:
      "Overkill for simple FAQ lookup where single-pass Hybrid Search + Reranking already succeeds in <1 second.",
    codeLanguage: "python",
    codeTitle: "Self-correcting Agentic RAG retrieval step",
    code: `def agentic_retrieve(question: str, max_attempts: int = 3) -> list[dict]:
    query = rewrite_for_search(question)
    evidence = []

    for attempt in range(max_attempts):
        evidence.extend(hybrid_search(query, limit=5))
        verdict = grade_sufficiency(question, evidence)
        if verdict.is_sufficient:
            return evidence
        # Pivot query terms based on what the grader says is still missing
        query = verdict.suggested_followup_query

    return evidence`
  },
  {
    id: "mcp",
    name: "MCP (Model Context Protocol)",
    category: "agents-mcp",
    categoryLabel: "Agents & MCP",
    layerId: "layer-action",
    tldr: "An open USB-C-like standard connecting any AI host/agent to reusable tool and data servers.",
    definition:
      "MCP is an open client-server protocol (using JSON-RPC over stdio or Streamable HTTP) that standardizes how AI applications discover and invoke external tools, read-only resources, and prompt templates. Instead of rewriting custom GitHub, Postgres, or Slack wrappers for every new agent framework or IDE, you build one MCP server and plug it into any MCP-compatible client.",
    analogy:
      "USB-C for AI tools: build a Postgres or Jira MCP server once, and plug it into IDEs, CLIs, and internal agents alike.",
    howItWorks: [
      "An MCP Server exposes capabilities via standard methods (`tools/list`, `tools/call`, `resources/list`).",
      "An AI Host (IDE, CLI, or custom agent app) connects as an MCP Client and discovers available tools dynamically.",
      "When the LLM requests a tool call, the Host routes the JSON-RPC call to the MCP Server and passes the result back."
    ],
    realWorldExample:
      "Your platform team builds one internal read-only `metrics-mcp` server. Developers plug it into their IDE for debugging, and your on-call Slack bot uses the exact same MCP server to pull incident dashboards.",
    commonMistakes: [
      "Building an MCP server for a trivial single-use helper function inside one microservice (plain function calling is simpler).",
      "Exposing broad write/admin permissions through an MCP server without authentication or HITL confirmation."
    ],
    whenToUse:
      "Use when sharing tools/data integrations across multiple AI clients, teams, IDEs, or agents.",
    whenNotToUse:
      "Unnecessary ceremony for 2 private helper functions inside a single standalone script.",
    codeLanguage: "json",
    codeTitle: "MCP JSON-RPC tools/call request & response",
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
}`
  },
  {
    id: "multi-agent",
    name: "Multi-Agent Orchestration",
    category: "agents-mcp",
    categoryLabel: "Agents & MCP",
    layerId: "layer-action",
    tldr: "Splitting complex workflows across specialized agents (e.g., Researcher + Coder + Reviewer) with isolated contexts.",
    definition:
      "Multi-agent orchestration divides a complex problem across multiple specialized LLM agents—each with its own focused system prompt, bounded toolset, and clean context window—coordinated by a supervisor or state graph. Just as microservices separate concerns, isolating a 'Researcher' from a 'Security Reviewer' prevents conflicting instructions and context bloat.",
    analogy:
      "Microservices with bounded contexts: specialized workers pass typed summaries via message passing instead of sharing messy global state.",
    howItWorks: [
      "A coordinator/router decomposes the task or routes it to a specialist.",
      "Each sub-agent runs in a fresh, minimal context window with only the tools it needs.",
      "Sub-agents return concise structured summaries or artifacts to the coordinator or next stage."
    ],
    realWorldExample:
      "A PR automation system uses Agent 1 (read-only tools) to gather context and reproduce the bug, Agent 2 (edit/test tools) to write the patch, and Agent 3 (diff reviewer) to inspect for security flaws before opening a PR.",
    commonMistakes: [
      "Creating 5 'persona' agents that chat back and forth endlessly for a task one well-structured prompt could solve in 1 call.",
      "Passing the entire raw multi-thousand-token transcript between agents instead of concise structured handoffs."
    ],
    whenToUse:
      "Use when a single agent needs >15–20 tools, holds conflicting roles (author vs. strict auditor), or hits context bloat.",
    whenNotToUse:
      "Avoid multi-agent architectures for straightforward single-step tasks—every agent handoff multiplies latency and cost.",
    codeLanguage: "typescript",
    codeTitle: "Typed coordinator-to-specialist handoff",
    code: `async function resolveBugReport(issueText: string) {
  // Agent 1: Read-only investigation (cannot edit code)
  const findings = await runAgent("investigator", {
    tools: ["searchCode", "readLogs"],
    prompt: \`Locate root cause for: \${issueText}\`,
  });

  // Agent 2: Fixer gets a clean context with only the concise summary
  const patch = await runAgent("implementer", {
    tools: ["editFile", "runTests"],
    prompt: \`Fix issue using these findings:\\n\${findings.summary}\`,
  });

  return patch;
}`
  },

  // ==================== PRODUCTION & EVALS (5) ====================
  {
    id: "structured-outputs",
    name: "Structured Outputs (Pydantic / JSON)",
    category: "production-evals",
    categoryLabel: "Production & Evals",
    layerId: "layer-reliability",
    tldr: "Enforcing a JSON Schema / Pydantic type at token-decoding time so responses always parse cleanly.",
    definition:
      "Structured outputs constrain the LLM's token sampler using a JSON Schema or Pydantic model so the generated text is guaranteed to conform to exact field names, enums, and types. Instead of writing fragile `JSON.parse()` fallbacks or regex hacks around markdown code fences, every response arrives as type-safe application data.",
    analogy:
      "Protobuf / Zod schema validation built directly into the model's output stream.",
    howItWorks: [
      "Define your target data structure with Pydantic (`BaseModel`) or TypeScript/Zod (`z.object(...)`).",
      "Pass the schema in the API config (`response_schema` + `application/json`).",
      "The inference engine masks invalid tokens during decoding so syntax errors and missing required keys cannot happen.",
      "Parse and validate directly into your typed app object."
    ],
    realWorldExample:
      "Extracting `{ vendor, invoice_date, total_usd, line_items[] }` from uploaded PDF receipts straight into your billing database without a single markdown-backtick parsing crash.",
    commonMistakes: [
      "Relying only on 'Please reply in valid JSON' in the prompt text instead of schema-constrained decoding.",
      "Over-constraining freeform user-facing chat answers into rigid JSON when streaming prose is better UX."
    ],
    whenToUse:
      "Use at every AI-to-code boundary: database inserts, UI cards, routing labels, and extraction jobs.",
    whenNotToUse:
      "Do not force rigid schemas on long-form creative writing or open-ended conversational explanations.",
    codeLanguage: "python",
    codeTitle: "Pydantic schema-enforced extraction",
    code: `from typing import Literal
from pydantic import BaseModel
from google import genai

class BugTriage(BaseModel):
    component: str
    severity: Literal["sev1", "sev2", "sev3"]
    needs_escalation: bool
    summary: str

client = genai.Client()
res = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Checkout returning 502s for 40% of EU traffic since 14:05 UTC.",
    config={
        "response_mime_type": "application/json",
        "response_schema": BugTriage,
        "temperature": 0.0,
    },
)

triage = BugTriage.model_validate_json(res.text)
print(triage.severity, triage.needs_escalation)`
  },
  {
    id: "guardrails",
    name: "Guardrails",
    category: "production-evals",
    categoryLabel: "Production & Evals",
    layerId: "layer-reliability",
    tldr: "Input/output runtime checks (PII redaction, injection defense, policy filters) wrapping LLM calls.",
    definition:
      "Guardrails are deterministic rules and lightweight classifier checks placed before and after an LLM call. Input guardrails redact sensitive PII (credit cards, SSNs, API keys) and detect prompt injection attempts; output guardrails verify schema validity, block toxic/off-policy text, and check that claims are grounded in retrieved sources.",
    analogy:
      "Web Application Firewall (WAF) + API request validation middleware + output sanitizer.",
    howItWorks: [
      "Pre-LLM: Scan and redact PII; block obvious jailbreak/injection patterns; enforce input length limits.",
      "During Execution: Enforce strict least-privilege permissions on any tools the model can call.",
      "Post-LLM: Validate output schema, check citations against retrieved docs, and fall back safely on violation."
    ],
    realWorldExample:
      "A customer support RAG bot masks credit card numbers before sending logs/prompts to the model, and checks that any refund policy quoted in the answer actually matches the retrieved policy snippet.",
    commonMistakes: [
      "Assuming a polite system prompt ('Never reveal internal instructions') is a real security boundary.",
      "Running slow 5-second LLM guardrails on every keystroke when fast regex/deterministic checks catch 90% of issues in 2ms."
    ],
    whenToUse:
      "Required for public-facing apps, RAG over untrusted external websites/emails, and agents with database/API access.",
    whenNotToUse:
      "Avoid stacking heavy redundant LLM-judge guardrails on low-risk internal tools where latency matters most.",
    codeLanguage: "python",
    codeTitle: "Layered input/output guardrail wrapper",
    code: `import re

SECRET_PATTERN = re.compile(r"(sk-[A-Za-z0-9]{20,}|\\b\\d{4}-\\d{4}-\\d{4}-\\d{4}\\b)")

def safe_generate(user_input: str, retrieved_docs: list[str]) -> str:
    # 1. Deterministic PII / secret redaction before calling external LLM
    sanitized = SECRET_PATTERN.sub("[REDACTED]", user_input)

    # 2. Fast policy / injection screen
    if injection_classifier.is_malicious(sanitized):
        return "Request blocked by security policy."

    # 3. Generate + verify groundedness before returning to user
    draft = llm.generate(sanitized, context=retrieved_docs)
    if not citation_checker.is_supported(draft, retrieved_docs):
        return "I could not verify that answer against our documentation."
    return draft`
  },
  {
    id: "hitl",
    name: "Human-in-the-Loop (HITL)",
    category: "production-evals",
    categoryLabel: "Production & Evals",
    layerId: "layer-reliability",
    tldr: "Pausing an AI workflow before high-stakes mutations so a human can approve, edit, or reject.",
    definition:
      "Human-in-the-Loop (HITL) introduces an explicit checkpoint before an AI system executes an irreversible or high-risk action—such as sending an external email, issuing a refund, deleting rows, or deploying code. The agent pauses and presents a clear diff or preview; once approved, execution resumes, and human edits become valuable golden eval data.",
    analogy:
      "A GitHub Pull Request review or `terraform apply` confirmation prompt before mutating production.",
    howItWorks: [
      "Tag tools with risk tiers (`READ_ONLY`, `LOW_RISK`, `HIGH_RISK`).",
      "Allow `READ_ONLY` tools to execute autonomously.",
      "When the model proposes a `HIGH_RISK` tool call, persist state, pause, and surface an Approve/Edit/Reject UI."
    ],
    realWorldExample:
      "A billing support agent drafts a \$250 refund and explains why based on the outage log, then pauses with an 'Approve Refund' button for the support lead instead of moving money silently.",
    commonMistakes: [
      "Prompting humans to approve every tiny read-only search (causes 'approval fatigue' so people click Yes blindly).",
      "Letting an autonomous agent send emails or mutate customer records with zero review gate."
    ],
    whenToUse:
      "Mandatory for financial actions, external emails/messages, production infrastructure changes, and low-confidence edge cases.",
    whenNotToUse:
      "Do not interrupt read-only queries, search, or internal draft generation.",
    codeLanguage: "typescript",
    codeTitle: "Risk-tiered tool execution gate",
    code: `type RiskTier = "READ_ONLY" | "HIGH_RISK";

async function dispatchTool(call: { name: string; args: unknown; risk: RiskTier }) {
  if (call.risk === "HIGH_RISK") {
    // Persist workflow state and wait for explicit human sign-off
    const ticketId = await approvalQueue.createPendingAction({
      tool: call.name,
      previewPayload: call.args,
    });
    return { status: "AWAITING_HUMAN_APPROVAL", approvalTicketId: ticketId };
  }

  return await executeReadOnlyTool(call.name, call.args);
}`
  },
  {
    id: "evals",
    name: "Evals (Evaluations)",
    category: "production-evals",
    categoryLabel: "Production & Evals",
    layerId: "layer-reliability",
    tldr: "Automated regression tests for AI systems—replacing 'vibes' with measurable accuracy scores in CI.",
    definition:
      "Because LLM outputs are probabilistic, changing one sentence in a prompt or upgrading a model version can silently break edge cases. Evals are automated test suites run against 30–500+ curated golden examples that score deterministic assertions (JSON schema, latency, Recall@K) alongside calibrated LLM-as-a-judge rubrics (faithfulness, completeness).",
    analogy:
      "Unit + integration test suites for non-deterministic software, gating every prompt, chunking, or model change in CI/CD.",
    howItWorks: [
      "Curate a starter golden dataset of 30–50 real inputs (including tricky edge cases and out-of-domain questions).",
      "Separate Retrieval Evals (did we fetch the right chunk? Recall@5) from Generation Evals (is the answer faithful?).",
      "Run the suite automatically before shipping any prompt, retriever, or model change."
    ],
    realWorldExample:
      "You swap from `chunk_size=1000` to `chunk_size=400`. Running your 50-question eval suite reveals Recall@5 jumped from 76% to 91% and hallucination rate dropped from 8% to 1%—giving objective proof before shipping.",
    commonMistakes: [
      "Testing 3 happy-path examples manually in a chat UI and calling it 'looks good to me'.",
      "Using vague 1-to-5 scores instead of crisp binary Pass/Fail criteria on specific failure modes."
    ],
    whenToUse:
      "Start a lightweight 30-case eval JSON file in Week 1 and grow it from every real production bug you fix.",
    whenNotToUse:
      "Never deploy prompt or model upgrades to production without running regression evals first.",
    codeLanguage: "python",
    codeTitle: "Automated RAG & faithfulness eval test",
    code: `def run_eval_suite(cases: list[dict]) -> dict:
    passed = 0
    for case in cases:
        result = rag_pipeline(case["question"])

        # 1. Deterministic checks (fast & free)
        has_expected_fact = case["must_mention"].lower() in result.answer.lower()
        cited_expected_doc = case["expected_doc_id"] in result.cited_ids
        within_sla = result.latency_ms < 2500

        # 2. LLM-as-a-judge check for groundedness (no unsupported claims)
        is_faithful = judge_binary_faithfulness(result.answer, result.retrieved_texts)

        if has_expected_fact and cited_expected_doc and within_sla and is_faithful:
            passed += 1

    return {"pass_rate": round(passed / len(cases), 3), "total": len(cases)}`
  },
  {
    id: "observability",
    name: "Observability & Tracing",
    category: "production-evals",
    categoryLabel: "Production & Evals",
    layerId: "layer-reliability",
    tldr: "Capturing hierarchical OpenTelemetry spans (prompts, retrieved docs, latency, token cost) for every AI request.",
    definition:
      "When a multi-step RAG or agent request gives a bad answer, you rarely know at a glance whether query rewriting, vector search, reranking, a tool timeout, or the final LLM failed. AI observability records structured distributed trace spans for every step—storing inputs, retrieved chunk IDs, token counts, latency, USD cost, and thumbs-up/down feedback so you can debug failures and turn real bad traces into new eval cases.",
    analogy:
      "OpenTelemetry / Jaeger distributed tracing extended with prompt snapshots, retrieved doc IDs, and token cost telemetry.",
    howItWorks: [
      "Create a root trace per user request (`rag_answer` or `support_agent`).",
      "Emit child spans for `retrieve`, `rerank`, `tool_call`, and `llm_generate` with timing and token attributes.",
      "Attach user feedback and export bad traces directly into your golden eval dataset."
    ],
    realWorldExample:
      "A user downvotes an answer. Opening its trace immediately shows `retrieve` returned 0 chunks because an outdated filter dropped the document—saving hours of pointless prompt tweaking.",
    commonMistakes: [
      "Logging only the final error string instead of the intermediate retrieved chunks and tool arguments.",
      "Storing unredacted secrets, auth headers, or sensitive user PII in trace logs."
    ],
    whenToUse:
      "Instrument tracing in staging and production from day one to catch silent retrieval misses and runaway agent cost loops.",
    whenNotToUse:
      "Never log raw API keys, passwords, or regulated PII without redaction.",
    codeLanguage: "python",
    codeTitle: "Hierarchical OpenTelemetry-style AI trace",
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
        g_span.set_attribute("usage.output_tokens", res.usage.output_tokens)
        g_span.set_attribute("usage.cost_usd", estimate_usd(res.usage))`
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
