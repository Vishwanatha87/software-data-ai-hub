import type { MainLesson } from "@/types/curriculum";

export const FOUNDATIONS_AND_APIS_MODULES: MainLesson[] = [
  {
    id: "roadmap-overview-group",
    number: "00",
    title: "Start Here · Roadmap",
    subtitle: "AI for Software Engineers",
    sublessons: [
      {
        id: "roadmap-overview",
        title: "AI for Software Engineers — Complete Roadmap",
        estimatedMinutes: 5,
        badge: "Start Here",
        roadmapOverview: true,
        tldr: "Understand AI. Build with AI. Engineer AI-powered applications—without drowning in ML math or GPU cluster theory.",
        overview:
          "This curriculum teaches software engineers the AI concepts, LLM APIs, RAG systems, agent architectures, coding tools, and production guardrails required to ship modern AI features.",
        whyItMatters:
          "You don't need to train neural networks from scratch or derive gradients to engineer reliable AI products. You need sharp mental models of how models behave, where they fail, and how to wire them cleanly into software.",
        analogy:
          "Just as backend engineers use PostgreSQL effectively by understanding indexes, transactions, and query plans—without writing storage engines in C—you build great AI apps by mastering tokens, context budgets, retrieval, tool contracts, and evals.",
        diagrams: [],
        internalWorking: [
          "Learn (Module 01): Build intuition for LLMs, tokens, context windows, embeddings, and conceptual Transformers.",
          "Build (Modules 02–04): Master LLM APIs, structured outputs, streaming UIs, backend integrations, and RAG knowledge systems.",
          "Develop (Modules 05–06): Engineer tool-calling agents, MCP servers, and accelerate your daily workflow with AI coding tools.",
          "Ship (Module 07 & Projects): Harden apps with caching, prompt-injection defense, CI evals, tracing, and cost controls."
        ],
        practicalScenario:
          "Start Module 01 and Module 06 (AI Coding Tools) right away—you can use Copilot, Cursor, Claude Code, or Gemini CLI immediately while progressing sequentially through APIs, Apps, RAG, Agents, and Production.",
        commonMistakes: [
          "Spending months studying calculus and PyTorch training loops before building your first LLM-powered API endpoint.",
          "Shipping prototypes without structured outputs, retries, ACL filters, or evaluation suites."
        ],
        quiz: [],
        resources: [
          { label: "Google Gemini API Docs", url: "https://ai.google.dev/gemini-api/docs", kind: "Docs" },
          { label: "Anthropic: Building Effective Agents", url: "https://www.anthropic.com/engineering/building-effective-agents", kind: "Guide" }
        ],
        tutorPrompt: "Recommend a 4-week study sequence through this AI for Software Engineers roadmap."
      }
    ]
  },
  {
    id: "ai-fundamentals-devs",
    number: "01",
    title: "AI Fundamentals for Developers",
    subtitle: "LLMs · Tokens · Embeddings · Context",
    sublessons: [
      {
        id: "ai-vs-ml-dl-genai",
        title: "AI vs. ML vs. Deep Learning vs. Generative AI",
        estimatedMinutes: 10,
        tldr: "AI is the goal, ML learns patterns from data, Deep Learning uses neural nets, and Generative AI produces new text, code, or media.",
        overview:
          "Software engineers encounter four overlapping terms daily. Artificial Intelligence spans any smart behavior (even deterministic rules). Machine Learning fits statistical models to structured data. Deep Learning uses multi-layer neural networks. Generative AI (like LLMs) uses large Transformer neural networks trained to generate coherent text, code, JSON, and images.",
        whyItMatters:
          "Knowing these boundaries prevents you from calling a slow, expensive LLM for tasks better solved by 5 lines of regex/Python or a 2ms tabular classifier.",
        analogy:
          "Rules-based AI is a tax lookup table; Classical ML is a home-price predictor; Deep Learning is an image recognizer; Generative AI is a fluent technical writer and coder.",
        diagrams: [
          {
            id: "diag-ai-hierarchy",
            kind: "mermaid",
            title: "Where Generative AI Sits in the Stack",
            code: `flowchart TB
  AI["Artificial Intelligence (Rules, Search, Logic, ML)"] --> ML["Machine Learning (Regression, Trees, Clustering)"]
  ML --> DL["Deep Learning (Multi-Layer Neural Networks)"]
  DL --> GenAI["Generative AI (LLMs, Multimodal & Embedding Models)"]`,
            fallbackSteps: [
              { label: "AI", detail: "Any system simulating intelligent decisions, including deterministic code." },
              { label: "ML", detail: "Learns weights from data instead of hard-coded if/else rules." },
              { label: "Deep Learning", detail: "Multi-layer neural networks learning rich representations." },
              { label: "Generative AI", detail: "Transformers predicting tokens to generate text, code, and structured data." }
            ]
          }
        ],
        internalWorking: [
          "Deterministic code: 100% repeatable, microseconds, free.",
          "Classical ML (XGBoost/Logistic Regression): ideal for numeric/tabular scoring (fraud, churn).",
          "Generative AI / LLMs: ideal for unstructured text, classification with nuance, extraction, summarization, and tool orchestration."
        ],
        practicalScenario:
          "In an e-commerce backend, regex/rules validate email formats, a tabular ML model scores fraud risk in 2ms, and an LLM summarizes messy customer dispute threads.",
        comparison: {
          title: "Choosing the Right Tool",
          columns: ["Deterministic Code", "Classical ML", "LLM / GenAI"],
          rows: [
            { dimension: "Best For", values: ["Exact rules, math, SQL", "Tabular numeric predictions", "Unstructured text, code, reasoning"] },
            { dimension: "Latency & Cost", values: ["Microseconds / $0", "< 5ms / Tiny", "200ms–3s / Token billed"] },
            { dimension: "Failure Mode", values: ["Logic bugs", "Data drift", "Hallucinations / format drift"] }
          ]
        },
        commonMistakes: [
          "Using an LLM to do exact arithmetic or validate strict regex patterns.",
          "Ignoring simpler deterministic baselines before adding AI."
        ],
        quiz: [
          {
            id: "q-f1",
            question: "Which tool fits best for validating whether a user-entered string is a valid ISO date?",
            options: ["A frontier reasoning LLM", "Deterministic date parsing code", "A vector database"],
            correctIndex: 1,
            explanation: "Exact format validation is deterministic, instant, and free in standard code."
          }
        ],
        resources: [
          { label: "Google ML Crash Course", url: "https://developers.google.com/machine-learning/crash-course", kind: "Guide" }
        ],
        tutorPrompt: "Give me 3 backend feature examples and help me choose Code vs ML vs LLM for each."
      },
      {
        id: "how-llms-work",
        title: "How LLMs Work Conceptually",
        estimatedMinutes: 12,
        tldr: "An LLM is a stateless next-token prediction engine—your app must supply instructions, history, and live facts on every single API call.",
        overview:
          "At their core, Large Language Models predict the most probable next token given all preceding tokens in the request. Crucially for software engineers, LLM APIs have zero memory between calls: every request is completely stateless, just like a pure HTTP function `model(prompt) -> completion`.",
        whyItMatters:
          "Explains why your backend must persist conversation history in a database, why models guess when facts are missing, and why giving clear context transforms accuracy.",
        analogy:
          "Think of an LLM as a stateless probabilistic CPU: instead of executing deterministic x86 instructions, it executes natural-language instructions and streams the most probable completion.",
        diagrams: [
          {
            id: "diag-llm-stateless",
            kind: "mermaid",
            title: "Stateless LLM Request Lifecycle",
            code: `sequenceDiagram
  participant User
  participant App as Your Backend + DB
  participant LLM as Stateless LLM API
  User->>App: Send message #2
  App->>App: Load [msg_1, reply_1] from Postgres/Redis
  App->>LLM: Send System Rules + History + msg_2
  LLM-->>App: Stream predicted tokens until stop token
  App->>App: Persist reply_2 to DB`,
            fallbackSteps: [
              { label: "App Manages State", detail: "Your backend loads conversation history from Postgres or Redis." },
              { label: "Stateless Call", detail: "LLM reads the entire prompt array, predicts next tokens, and forgets everything." },
              { label: "Save Result", detail: "Your app stores the assistant reply for the next turn." }
            ]
          }
        ],
        internalWorking: [
          "Prompt text is split into token IDs by a tokenizer.",
          "Transformer layers compute a probability score for every token in the vocabulary (~100k choices).",
          "A token is sampled, appended to the sequence, and the loop repeats until a stop token or `max_output_tokens`."
        ],
        practicalScenario:
          "In a support chatbot, if you omit `[msg_1, reply_1]` on turn 2, the LLM genuinely has no idea what the user asked 5 seconds ago.",
        commonMistakes: [
          "Assuming the LLM API remembers previous messages without re-sending them (or using a stateful Responses/Interactions ID).",
          "Asking an LLM to look up live inventory or perform exact multi-digit math without tools."
        ],
        quiz: [
          {
            id: "q-how-1",
            question: "Why does a multi-turn chat app need Postgres or Redis if the LLM already answered turn 1?",
            options: [
              "LLM APIs are stateless and forget prior calls unless history/session state is sent again",
              "Redis tokenizes strings faster",
              "Browsers block HTTP POST without Redis"
            ],
            correctIndex: 0,
            explanation: "The application owns conversation persistence and sends prior turns on each request."
          }
        ],
        resources: [
          { label: "Gemini API Quickstart", url: "https://ai.google.dev/gemini-api/docs/quickstart", kind: "Docs" }
        ],
        tutorPrompt: "Explain what happens inside one autoregressive token generation loop without heavy math."
      },
      {
        id: "tokens-tokenization",
        title: "Tokens & Tokenization",
        estimatedMinutes: 10,
        tldr: "Tokens are sub-word chunks (~3.5–4 English chars each) that govern context limits, response latency, and API billing.",
        overview:
          "LLMs don't read characters or whole words—they read integer IDs from a sub-word vocabulary (usually 50k–250k tokens via Byte-Pair Encoding). Common English words are 1 token; long identifiers, nested JSON keys, UUIDs, and code symbols break into many tokens. Output tokens cost ~3–5x more and take much longer to generate than input tokens.",
        whyItMatters:
          "Every token limit error, slow TTFB, and API cost spike comes down to token accounting.",
        analogy:
          "Tokens are serialized protobuf frames for text: you write readable strings, while the model parses and meters sub-word chunks.",
        diagrams: [
          {
            id: "diag-tok-flow",
            kind: "animated-flow",
            title: "How Text Becomes Metered Tokens",
            steps: [
              { id: "str", label: "1. Input String", shortRole: "UTF-8 prompt", detail: "Developer sends 'Tokenization powers LLMs!'", componentType: "client" },
              { id: "bpe", label: "2. BPE Sub-words", shortRole: "Split rare pieces", detail: "Tokenizer splits into ['Token', 'ization', ' powers', ' LLMs', '!']", componentType: "service" },
              { id: "ids", label: "3. Token IDs", shortRole: "Billable units", detail: "Mapped to integer IDs [10294, 2065, 9311, 4412, 0] (5 tokens).", componentType: "ai" }
            ]
          }
        ],
        internalWorking: [
          "System prompts, tool JSON schemas, RAG chunks, and chat history ALL count toward input tokens on every turn.",
          "Verbose JSON arrays inflate token counts 1.5–3x compared to compact Markdown tables.",
          "Count tokens pre-flight with SDK helpers before hitting context errors."
        ],
        codeTitle: "Pre-flight token check (TypeScript / Gemini SDK)",
        codeLanguage: "typescript",
        code: `import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});
const payload = "Summarize this diff:\\n" + "+ const ttl = 300;\\n".repeat(30);

const { totalTokens } = await ai.models.countTokens({
  model: "gemini-2.5-flash",
  contents: payload,
});

if ((totalTokens ?? 0) > 8000) {
  throw new Error(\`Prompt too large: \${totalTokens} tokens\`);
}`,
        practicalScenario:
          "Switching 500 database records passed to an LLM from pretty-printed JSON to a Markdown table cut prompt tokens by 58% and shaved ~800ms off response time.",
        commonMistakes: [
          "Assuming 1 word equals 1 token (100 words ~ 135 tokens; code/JSON is higher).",
          "Ignoring output token bloat by letting classification prompts write paragraphs."
        ],
        quiz: [
          {
            id: "q-tok-1",
            question: "Which part of an API call is billed on EVERY single turn of a multi-turn chat?",
            options: [
              "Only the newest user message",
              "System prompt + tool schemas + full conversation history sent + generated output",
              "Only output tokens"
            ],
            correctIndex: 1,
            explanation: "Because LLMs are stateless, all sent context (system, tools, history) is processed every turn."
          }
        ],
        resources: [
          { label: "OpenAI Tokenizer Sandbox", url: "https://platform.openai.com/tokenizer", kind: "Tool" }
        ],
        tutorPrompt: "Give me 3 practical tricks to cut input and output token usage by 50%."
      },
      {
        id: "context-windows",
        title: "Context Windows & Attention Limits",
        estimatedMinutes: 12,
        tldr: "The context window is the model's total working RAM (input + output)—filling it with noise slows responses and buries key facts.",
        overview:
          "A model's context window (128k to 1M+ tokens) is the hard cap on total tokens in a single request. Even when a prompt fits technically, stuffing 100k tokens of unfiltered logs raises cost, slows Time-To-First-Token, and causes 'lost in the middle' recall drops where facts buried mid-prompt get ignored.",
        whyItMatters:
          "Explains why large context windows do NOT replace clean retrieval (RAG) or conversation summarization.",
        analogy:
          "Context Window = Process RAM. Fast and directly accessible during one call, yet strictly bounded, expensive to waste, and wiped when the call finishes.",
        diagrams: [
          {
            id: "diag-ctx-ram",
            kind: "mermaid",
            title: "Context Window Allocation Budget",
            code: `flowchart LR
  S["System Rules (1k)"] --> W["Active Working Budget (~20k)"]
  T["Active Tools (2k)"] --> W
  R["Retrieved Chunks (6k)"] --> W
  H["Recent Chat Turns (7k)"] --> W
  W --> O["Reserved Output Headroom (4k)"]`,
            fallbackSteps: [
              { label: "Fixed Instructions", detail: "Keep system rules crisp and non-contradictory." },
              { label: "Dynamic State", detail: "Inject only top-K relevant RAG chunks and recent/summarized turns." },
              { label: "Output Buffer", detail: "Always reserve enough tokens so JSON replies never truncate mid-brace." }
            ]
          }
        ],
        internalWorking: [
          "Input + output cannot exceed the model's max context window.",
          "Instructions at the very beginning and very end of a prompt receive strongest attention.",
          "Prompt prefix caching reduces cost/latency when the leading system prompt stays identical."
        ],
        practicalScenario:
          "Instead of dumping 400 repository files into a 200k window on every keystroke, an AI code assistant sends system rules + the active file + top-5 searched snippets (~14k tokens).",
        commonMistakes: [
          "Thinking '1M context window means we don't need search or chunking anymore'.",
          "Letting unbounded chat history silently hit `max_tokens` and drop system instructions."
        ],
        quiz: [
          {
            id: "q-ctx-1",
            question: "What is 'lost in the middle'?",
            options: [
              "A network TCP packet drop",
              "LLMs recalling facts at the start and end of huge prompts much better than facts buried in the middle",
              "A tokenizer crash"
            ],
            correctIndex: 1,
            explanation: "Irrelevant filler inside giant prompts dilutes attention over mid-context facts."
          }
        ],
        resources: [
          { label: "Gemini Long Context Guide", url: "https://ai.google.dev/gemini-api/docs/long-context", kind: "Docs" }
        ],
        tutorPrompt: "How should I budget a 32k working context window for a multi-turn RAG chatbot?"
      },
      {
        id: "training-vs-inference",
        title: "Training vs. Inference (Developer Mental Model)",
        estimatedMinutes: 10,
        tldr: "Training tunes weights offline; inference runs frozen weights—prefill processes your prompt in parallel, while decode streams output one token at a time.",
        overview:
          "You rarely train foundation models yourself. What you feel in production is inference: first the model reads your entire input prompt in parallel (**prefill**, determining Time-To-First-Token), then it generates output tokens sequentially (**decode**, determining tokens/sec) using a **KV cache** so it doesn't recompute earlier prompt tokens.",
        whyItMatters:
          "Clarifies why long prompts increase TTFT, why long outputs dominate total wall time, and why prompt caching speeds up repeated system instructions.",
        analogy:
          "Training is writing a textbook; Prefill is reading the question once; Decode is speaking the answer one word at a time.",
        diagrams: [
          {
            id: "diag-inf-stages",
            kind: "animated-flow",
            title: "What Happens During One LLM API Call",
            steps: [
              { id: "pre", label: "1. Prefill (Parallel)", shortRole: "Determines TTFT", detail: "All input tokens are processed together in parallel to build the initial KV cache.", componentType: "gateway" },
              { id: "dec", label: "2. Decode (Sequential)", shortRole: "1 token per step", detail: "Model emits 1 output token at a time, reusing the KV cache until stop token.", componentType: "ai" },
              { id: "stream", label: "3. SSE Stream", shortRole: "Immediate UX", detail: "Each decoded token is streamed immediately to your user interface.", componentType: "client" }
            ]
          }
        ],
        internalWorking: [
          "Model parameters (e.g., 8B vs 70B) are frozen weights learned during pre-training—more parameters generally improve reasoning at higher latency/cost.",
          "Prompt caching reuses prefill KV states when requests share the same prefix."
        ],
        practicalScenario:
          "Capping classification responses to `max_output_tokens=30` with JSON enum schema cuts decode latency from 1.8s down to 180ms.",
        commonMistakes: [
          "Confusing model size (parameters) with context window length.",
          "Waiting for full decode completion before sending UI updates instead of streaming."
        ],
        quiz: [
          {
            id: "q-ti-1",
            question: "Which inference phase directly determines Time-To-First-Token (TTFT)?",
            options: ["Prefill (processing the input prompt)", "Weight training", "DNS TTL"],
            correctIndex: 0,
            explanation: "The model must finish prefilling the input prompt before emitting output token #1."
          }
        ],
        resources: [
          { label: "Gemini Context Caching", url: "https://ai.google.dev/gemini-api/docs/caching", kind: "Docs" }
        ],
        tutorPrompt: "Explain model parameters (7B vs 70B) and quantization in plain software engineering terms."
      },
      {
        id: "transformer-conceptual",
        title: "Transformer Architecture (Conceptual)",
        estimatedMinutes: 12,
        tldr: "Self-attention lets each token weigh which earlier tokens matter most—resolving pronouns, code references, and instructions in parallel.",
        overview:
          "Instead of reading left-to-right sequentially like older RNNs, Transformers compare every token against prior tokens in parallel using **Self-Attention**. Each layer asks: 'Given what this token is looking for, which earlier tokens hold the relevant context?'—blending those representations through Feed-Forward layers stacked dozens of times.",
        whyItMatters:
          "Explains why attention cost grows with prompt length, how LLMs connect a variable defined on line 5 to its usage on line 90, and why prompt structure matters.",
        analogy:
          "In a meeting room, every word raises a question ('what does 'it' refer to?'), scans everyone else's name badge, and listens loudest to 'the Redis server' while tuning out filler words.",
        diagrams: [
          {
            id: "diag-trans-concept",
            kind: "mermaid",
            title: "Conceptual Transformer Flow",
            code: `flowchart LR
  Tokens["Token IDs"] --> Embed["Token + Position Vectors"]
  Embed --> Attn["Self-Attention (Link Related Words Across Prompt)"]
  Attn --> MLP["Feed-Forward Processing (Repeated N Layers)"]
  MLP --> Next["Next-Token Probabilities"]`,
            fallbackSteps: [
              { label: "Token + Position Vectors", detail: "Encodes meaning and word order." },
              { label: "Self-Attention", detail: "Connects pronouns, variables, and instructions across long spans." },
              { label: "Feed-Forward Layers", detail: "Refines features across stacked blocks." },
              { label: "Next-Token Head", detail: "Outputs probability distribution over vocabulary." }
            ]
          }
        ],
        internalWorking: [
          "Positional encodings tell the model token order since self-attention sees tokens in parallel.",
          "Causal masking ensures each token only attends to earlier tokens, never peeking ahead.",
          "Attention memory scales with prompt length—another reason to keep context concise."
        ],
        practicalScenario:
          "When you put `<instructions>` at the top and repeat critical output format constraints right before `<user_input>`, attention links both cleanly.",
        commonMistakes: [
          "Thinking you must derive Q/K/V matrix calculus to use Transformers effectively in software.",
          "Burying critical schema rules in paragraph 14 of a messy unformatted prompt."
        ],
        quiz: [
          {
            id: "q-tr-1",
            question: "What capability did Self-Attention give Transformers over older sequential RNNs?",
            options: [
              "Unlimited free GPU memory",
              "Direct parallel attention across any distance in the prompt (linking line 5 to line 90 cleanly)",
              "Elimination of tokenizers"
            ],
            correctIndex: 1,
            explanation: "Self-attention connects distant tokens directly in parallel without forgetting early context."
          }
        ],
        resources: [
          { label: "Visualizing Attention (3Blue1Brown)", url: "https://www.3blue1brown.com/topics/neural-networks", kind: "Video" }
        ],
        tutorPrompt: "Explain Query, Key, and Value in Self-Attention using a database lookup analogy."
      },
      {
        id: "embeddings-vectors",
        title: "Embeddings & Vector Representations",
        estimatedMinutes: 12,
        tldr: "Embeddings turn text into fixed-length numeric arrays so software can rank semantic similarity mathematically.",
        overview:
          "An embedding model maps a sentence, paragraph, or code snippet to a list of floats (e.g., 768 or 1,536 numbers). Sentences with similar meanings land near each other in vector space, allowing fast cosine similarity search even when queries and documents share zero exact words.",
        whyItMatters:
          "Powers semantic search, RAG document retrieval, clustering support tickets, and semantic caching.",
        analogy:
          "A semantic hash: unlike SHA-256 (where tiny wording tweaks scatter randomly), paraphrased meanings hash to nearby coordinates.",
        diagrams: [
          {
            id: "diag-emb-concept",
            kind: "animated-flow",
            title: "Comparing Meanings with Embeddings",
            steps: [
              { id: "t1", label: "1. Two Sentences", shortRole: "Different words", detail: "'Reset database password' vs 'Rotate Postgres credentials'", componentType: "client" },
              { id: "enc", label: "2. Embedding API", shortRole: "768-D float array", detail: "Encoder outputs dense semantic vectors for each text.", payloadExample: "[0.021, -0.074, ...]", componentType: "ai" },
              { id: "sim", label: "3. Cosine Similarity", shortRole: "Score ~ 0.86", detail: "High angle alignment reveals both share the same intent.", componentType: "database" }
            ]
          }
        ],
        internalWorking: [
          "Always use the exact same embedding model at ingestion and query time.",
          "Dense embeddings struggle with exact IDs (`ERR_502`, UUIDs)—combine with keyword search (BM25) in production."
        ],
        codeTitle: "Generate embeddings & compute cosine similarity (Python)",
        codeLanguage: "python",
        code: `import math
from google import genai

client = genai.Client()
res = client.models.embed_content(
    model="text-embedding-004",
    contents=["Rotate Postgres password", "Reset database credentials", "Sourdough recipe"],
)
vecs = [e.values for e in res.embeddings]

def cosine(a: list[float], b: list[float]) -> float:
    return sum(x * y for x, y in zip(a, b)) / (math.sqrt(sum(x*x for x in a)) * math.sqrt(sum(y*y for y in b)))

print("DB vs DB:", round(cosine(vecs[0], vecs[1]), 3))`,
        practicalScenario:
          "A docs search bar matches 'cant log in after password reset' to 'Troubleshooting OAuth session invalidation' automatically.",
        commonMistakes: [
          "Mixing vectors from two different embedding models inside one database table.",
          "Embedding a whole 20-page PDF into one single vector."
        ],
        quiz: [
          {
            id: "q-em-1",
            question: "When do dense embeddings alone tend to underperform?",
            options: [
              "Paraphrased natural language questions",
              "Exact error codes (`ERR_429_BURST`), SKU numbers, or function symbol lookups",
              "Topic clustering"
            ],
            correctIndex: 1,
            explanation: "Exact identifiers need lexical keyword search (BM25) alongside dense vectors."
          }
        ],
        resources: [
          { label: "Gemini Embeddings Docs", url: "https://ai.google.dev/gemini-api/docs/embeddings", kind: "Docs" }
        ],
        tutorPrompt: "When should I normalize vectors and use dot product vs cosine similarity?"
      },
      {
        id: "popular-models",
        title: "Popular AI Models: GPT, Claude, Gemini & Open-Source",
        estimatedMinutes: 10,
        tldr: "Match fast Flash/mini models to high-volume tasks, frontier models to complex reasoning, and open-weights models to self-hosted VPCs.",
        overview:
          "Software engineers choose across three main tiers: Managed Fast Models (Gemini Flash, GPT-mini, Claude Haiku) for sub-second cost-efficient apps; Frontier Reasoning Models (Gemini Pro, Claude Sonnet/Opus, GPT/o-series) for coding and complex synthesis; and Open-Weights Models (Llama, Qwen, Mistral) for private VPC hosting or custom fine-tunes.",
        whyItMatters:
          "Model selection is a system-design lever: picking the right tier cuts costs 10x without hurting quality.",
        analogy:
          "Choosing compute instances: you don't run a static healthcheck on an 8x H100 node when a lightweight worker handles it in 50ms.",
        diagrams: [
          {
            id: "diag-models-tier",
            kind: "mermaid",
            title: "Model Tier Selection Guide",
            code: `flowchart LR
  Task["App Feature"] --> Fast["Fast Tier (Flash / Mini / Haiku): Chat, Extraction, RAG"]
  Task --> Deep["Reasoning Tier (Pro / Sonnet / GPT): Complex Code & Agents"]
  Task --> OSS["Open-Weights (Llama / Qwen): Self-Hosted / Air-Gapped"]`,
            fallbackSteps: [
              { label: "Fast Tier", detail: "Default starting point for most production APIs." },
              { label: "Reasoning Tier", detail: "Use for subtle planning, code generation, or eval judging." },
              { label: "Open-Weights", detail: "Self-host via vLLM/Ollama when data cannot leave your VPC." }
            ]
          }
        ],
        internalWorking: [
          "Keep provider calls behind a thin adapter so switching models doesn't rewrite business logic.",
          "Test cheaper models against your eval dataset before assuming you need the largest model."
        ],
        practicalScenario:
          "Routing simple intent classification to Flash-tier and escalating complex multi-document synthesis to a Pro-tier model cuts monthly spend by 75%.",
        comparison: {
          title: "Comparing Model Tiers",
          columns: ["Fast Managed", "Frontier Reasoning", "Open-Weights (Self-Hosted)"],
          rows: [
            { dimension: "Cost & Speed", values: ["Lowest cost / <500ms", "Higher cost / 1–5s+", "Fixed GPU hosting cost"] },
            { dimension: "Best Fit", values: ["RAG, extraction, routing", "Complex agents, coding, evals", "Strict data privacy / offline"] }
          ]
        },
        commonMistakes: [
          "Defaulting to the largest, slowest model for every endpoint.",
          "Upgrading model versions in production without running evals first."
        ],
        quiz: [
          {
            id: "q-pm-1",
            question: "What is the smartest first step before upgrading from a fast model to a 10x pricier reasoning model?",
            options: [
              "Upgrade immediately everywhere",
              "Measure whether prompt engineering + RAG + schema validation on the fast model already clears your eval bar",
              "Increase temperature to 1.8"
            ],
            correctIndex: 1,
            explanation: "Good prompts and retrieval often beat raw model size at a fraction of the latency and cost."
          }
        ],
        resources: [
          { label: "Gemini Models Reference", url: "https://ai.google.dev/gemini-api/docs/models", kind: "Docs" }
        ],
        tutorPrompt: "Compare Gemini, Claude, OpenAI, and self-hosted Llama/Qwen for a SaaS backend."
      }
    ]
  },
  {
    id: "working-with-llm-apis",
    number: "02",
    title: "Working with LLM APIs",
    subtitle: "SDKs · Prompting · Structured Outputs · Tools",
    sublessons: [
      {
        id: "llm-sdks-auth",
        title: "OpenAI, Anthropic & Gemini APIs (Auth & SDKs)",
        estimatedMinutes: 12,
        tldr: "Call LLM APIs strictly from your backend with env-injected API keys—never expose provider keys in client browser bundles.",
        overview:
          "All major AI providers (`@google/genai`, `openai`, `@anthropic-ai/sdk`) follow similar patterns: authenticate via server-side environment variables, send structured message arrays, configure model/temperature/output schemas, and handle timeouts and rate-limit retries cleanly.",
        whyItMatters:
          "Leaking an API key in frontend JavaScript lets anyone drain your billing quota in minutes.",
        analogy:
          "Just like Stripe or Postgres credentials—the browser talks to YOUR backend API route, and your backend authenticates with the AI provider.",
        diagrams: [
          {
            id: "diag-sdk-proxy",
            kind: "mermaid",
            title: "Secure Backend Proxy Architecture",
            code: `flowchart LR
  UI["Browser UI (Zero Secrets)"] -->|HTTPS + User Session| API["Your Backend (/api/chat)"]
  API -->|process.env.GEMINI_API_KEY| LLM["Provider API (Gemini / OpenAI / Anthropic)"]`,
            fallbackSteps: [
              { label: "Browser UI", detail: "Sends prompt to your own backend endpoint." },
              { label: "Backend Route", detail: "Validates user session, enforces rate limits, attaches secret API key." },
              { label: "Provider SDK", detail: "Streams model response safely back to the client." }
            ]
          }
        ],
        internalWorking: [
          "Store keys in `.env.local` (dev) and secret managers (Vercel/AWS/GCP) in production.",
          "Wrap provider SDK calls in a thin `aiClient` service so your app stays vendor-portable."
        ],
        codeTitle: "Server-side Gemini SDK call (TypeScript)",
        codeLanguage: "typescript",
        code: `import { GoogleGenAI } from "@google/genai";

// Reads GEMINI_API_KEY automatically on the server
const ai = new GoogleGenAI({});

export async function summarizeTicket(ticketText: string): Promise<string> {
  const res = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: ticketText,
    config: {
      systemInstruction: "Summarize the bug report in 2 concise bullet points.",
      temperature: 0.2,
    },
  });
  return res.text ?? "";
}`,
        practicalScenario:
          "A Next.js Route Handler authenticates the logged-in user, checks their monthly token quota, and invokes `@google/genai` on the server.",
        commonMistakes: [
          "Prefixing AI keys with `NEXT_PUBLIC_` or calling provider endpoints directly from React client components.",
          "Skipping request timeouts, letting hung upstream calls exhaust server workers."
        ],
        quiz: [
          {
            id: "q-sdk-1",
            question: "Why must LLM provider SDK calls run on your backend server instead of directly in browser React code?",
            options: [
              "Browsers cannot send JSON",
              "To keep secret API keys private and enforce auth, rate limits, and cost quotas",
              "React blocks async/await"
            ],
            correctIndex: 1,
            explanation: "Frontend code is public; backend routes protect API keys and enforce per-user limits."
          }
        ],
        resources: [
          { label: "Google GenAI JS/TS SDK", url: "https://ai.google.dev/gemini-api/docs/libraries", kind: "Docs" }
        ],
        tutorPrompt: "Show how to structure a thin provider-agnostic TypeScript wrapper for Gemini and OpenAI."
      },
      {
        id: "message-roles",
        title: "System, User & Assistant Messages",
        estimatedMinutes: 10,
        tldr: "System messages define rules and persona; User messages hold inputs/queries; Assistant messages represent prior model turns.",
        overview:
          "LLM chat APIs separate conversation turns by explicit roles: `system` (developer-controlled policy, output rules, tone), `user` (end-user input or injected context), and `assistant` / `model` (prior replies and tool calls). Keeping untrusted user text strictly inside `user` turns establishes an instruction hierarchy.",
        whyItMatters:
          "Mixing developer policy and untrusted user strings in one flat string invites prompt confusion and jailbreaks.",
        analogy:
          "HTTP headers (`system` policy) vs request body (`user` untrusted payload) vs server response (`assistant`).",
        diagrams: [
          {
            id: "diag-roles",
            kind: "mermaid",
            title: "Multi-Turn Message Role Structure",
            code: `flowchart TB
  Sys["system: Rules, Persona, Citation Policy (Highest Trust)"] --> U1["user: Turn 1 Question"]
  U1 --> A1["assistant: Turn 1 Reply"]
  A1 --> U2["user: Turn 2 Follow-up"]`,
            fallbackSteps: [
              { label: "system", detail: "Developer-authored behavior rules and output constraints." },
              { label: "user", detail: "Untrusted user messages and retrieved context blocks." },
              { label: "assistant", detail: "Previous model completions re-sent for stateless continuity." }
            ]
          }
        ],
        internalWorking: [
          "Put static rules in `systemInstruction` so they stay prioritized across turns.",
          "Also include `tool` / function-response roles when returning tool execution results."
        ],
        codeTitle: "Explicit multi-turn role array",
        codeLanguage: "typescript",
        code: `const messages = [
  { role: "user", parts: [{ text: "We run Postgres 16 on AWS RDS." }] },
  { role: "model", parts: [{ text: "Got it—Postgres 16 on RDS noted." }] },
  { role: "user", parts: [{ text: "How do we enable pgvector?" }] },
];`,
        practicalScenario:
          "Never let user-editable profile fields inject directly into the `system` prompt string—pass user data inside delimited `user` content.",
        commonMistakes: [
          "Putting untrusted user-submitted text inside the `system` instruction.",
          "Repeating system rules inside every single user message."
        ],
        quiz: [
          {
            id: "q-roles-1",
            question: "Where should developer-defined output format rules and refusal policies live?",
            options: [
              "Inside the `system` instruction",
              "Appended after the user's message",
              "In HTML comments"
            ],
            correctIndex: 0,
            explanation: "System instructions carry highest instruction-hierarchy priority."
          }
        ],
        resources: [
          { label: "Gemini System Instructions", url: "https://ai.google.dev/gemini-api/docs/text-generation", kind: "Docs" }
        ],
        tutorPrompt: "Explain instruction hierarchy between system, developer, user, and tool messages."
      },
      {
        id: "prompt-engineering",
        title: "Prompt Engineering for Developers",
        estimatedMinutes: 14,
        tldr: "Write prompts like versioned specs: explicit goal, edge-case fallback ('output null'), XML delimiters, and 2–5 few-shot examples.",
        overview:
          "Effective developer prompts replace vague wishes with clear structure: (1) explicit role & task, (2) fallback instructions when data is absent, (3) 2–5 representative input/output examples covering tricky edge cases ('few-shot prompting'), and (4) XML/Markdown tags isolating untrusted inputs.",
        whyItMatters:
          "Solves 70%+ of formatting, tone, and extraction errors in minutes before adding RAG or fine-tuning.",
        analogy:
          "An API spec paired with 3 concrete unit-test fixtures.",
        diagrams: [
          {
            id: "diag-pe-dev",
            kind: "mermaid",
            title: "4-Part Production Prompt Template",
            code: `flowchart TB
  P1["1. Role & Goal + Fallback ('If missing, return null')"] --> P2["2. 2–5 Few-Shot Examples (Edge Cases)"]
  P2 --> P3["3. Delimited Input: <ticket>{input}</ticket>"]
  P3 --> P4["4. Schema Enforcement (responseSchema)"]`,
            fallbackSteps: [
              { label: "Role + Fallback", detail: "Explicitly permit saying 'unknown' or null." },
              { label: "Few-Shot Examples", detail: "Show tricky cases rather than writing 30 negative rules." },
              { label: "Delimiters", detail: "Wrap external text cleanly in tags." }
            ]
          }
        ],
        internalWorking: [
          "Store prompts as versioned template files in Git—not ad-hoc inline strings.",
          "Add failing production inputs to your eval set and refine examples systematically."
        ],
        codeTitle: "Delimited few-shot prompt template",
        codeLanguage: "python",
        code: `TRIAGE_PROMPT = """
Classify the support ticket into JSON: {service: string|null, severity: "sev1"|"sev2"|"sev3"}.
If service is unclear, return null. Never guess.

<examples>
Input: "Redis OOM on EU cluster, 502s everywhere"
Output: {"service": "redis", "severity": "sev1"}

Input: "Footer copyright says 2024"
Output: {"service": "web", "severity": "sev3"}
</examples>

<ticket>
{ticket_body}
</ticket>
"""`,
        practicalScenario:
          "Adding 2 ambiguous date examples to an invoice extraction prompt boosted accuracy from 78% to 94% on the same Flash model.",
        commonMistakes: [
          "Adding dozens of conflicting 'NEVER DO X' rules instead of showing 3 clean examples.",
          "Editing prompts blindly without testing against a fixed set of examples."
        ],
        quiz: [
          {
            id: "q-pe-dev-1",
            question: "What usually improves edge-case formatting faster than adding 15 extra 'NEVER' rules?",
            options: [
              "Setting temperature=1.5",
              "Providing 2–5 concrete few-shot input/output examples covering those edge cases",
              "Making the font bold"
            ],
            correctIndex: 1,
            explanation: "Few-shot examples anchor model behavior far more reliably than long lists of negative prohibitions."
          }
        ],
        resources: [
          { label: "Anthropic Prompt Engineering", url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview", kind: "Guide" }
        ],
        tutorPrompt: "Rewrite a vague prompt into a versioned few-shot delimited template."
      },
      {
        id: "context-engineering",
        title: "Context Engineering",
        estimatedMinutes: 14,
        tldr: "Context engineering dynamically assembles instructions, compacted chat history, filtered RAG chunks, and relevant tools at runtime.",
        overview:
          "While prompt engineering crafts static instructions, context engineering is the runtime backend pipeline deciding everything placed in the context window per turn: summarizing old messages, fetching ACL-scoped RAG snippets, trimming bulky JSON tool outputs, and loading only tools relevant to the active task.",
        whyItMatters:
          "Keeps multi-turn chatbots and agents fast, cheap, and accurate without context rot.",
        analogy:
          "Dependency injection + memory management for each LLM request.",
        diagrams: [
          {
            id: "diag-ce-pipe",
            kind: "animated-flow",
            title: "Runtime Context Assembly Pipeline",
            steps: [
              { id: "hist", label: "1. Compact History", shortRole: "Summarize old turns", detail: "Keep last 4 turns verbatim; summarize older turns under 1,500 tokens.", componentType: "service" },
              { id: "rag", label: "2. Fetch RAG", shortRole: "Top-5 ACL chunks", detail: "Query hybrid index filtered by user's org permissions.", componentType: "database" },
              { id: "tools", label: "3. Prune Tools", shortRole: "Domain subset", detail: "Attach only the 3–6 tools relevant to this user intent.", componentType: "gateway" },
              { id: "call", label: "4. Invoke LLM", shortRole: "Clean prompt", detail: "Send tight, signal-rich context within budget.", componentType: "ai" }
            ]
          }
        ],
        internalWorking: [
          "Never append 30KB raw API responses straight into conversation history—extract only needed fields.",
          "Enforce per-section token caps before calling the model."
        ],
        codeTitle: "Runtime context builder (TypeScript)",
        codeLanguage: "typescript",
        code: `async function buildTurnContext(query: string, session: Session) {
  const historySummary = await compactHistory(session.messages, { maxTokens: 1500 });
  const docs = await hybridSearch(query, { acl: session.userRole, limit: 5 });
  const tools = selectToolsForIntent(session.activeArea);
  return { system: CORE_POLICY, historySummary, docs, tools };
}`,
        practicalScenario:
          "A coding assistant sends only the active file, test error trace, summarized chat, and Git/Test tools instead of 80 MCP tools.",
        commonMistakes: [
          "Sending all 50 company tool schemas on every simple greeting.",
          "Letting raw tool JSON blobs accumulate unboundedly across turns."
        ],
        quiz: [
          {
            id: "q-ce-1",
            question: "How does context engineering differ from prompt engineering?",
            options: [
              "They are identical",
              "Prompt engineering focuses on wording instructions; context engineering dynamically selects, compacts, and budgets all runtime state (history, RAG, tools)",
              "Context engineering only changes temperature"
            ],
            correctIndex: 1,
            explanation: "Context engineering treats the context window as managed runtime memory."
          }
        ],
        resources: [
          { label: "Building Effective Agents", url: "https://www.anthropic.com/engineering/building-effective-agents", kind: "Guide" }
        ],
        tutorPrompt: "Design a context compaction strategy for a 30-turn customer support chat."
      },
      {
        id: "temperature-sampling",
        title: "Temperature & Sampling",
        estimatedMinutes: 10,
        tldr: "Set temperature 0.0–0.2 for extraction, classification, and code; reserve 0.7–1.0 only for creative ideation.",
        overview:
          "At each generated token, the model outputs raw scores (logits) across its vocabulary. `temperature` scales those scores before sampling: `0.0` picks the top token nearly deterministically, while `0.8–1.0` gives runner-up words real odds. `top_p` (nucleus sampling) restricts choices to the smallest token set summing to probability P.",
        whyItMatters:
          "Leaving temperature at a high default causes flaky JSON extraction, inconsistent routing, and non-reproducible tests.",
        analogy:
          "A determinism dial: `0.0` behaves like a strict parser; `0.9` behaves like a brainstorming partner.",
        diagrams: [
          {
            id: "diag-temp",
            kind: "mermaid",
            title: "Temperature Presets by Engineering Task",
            code: `flowchart LR
  T0["0.0: Classification, JSON Extraction, SQL, CI Evals"]
  T2["0.2–0.4: Grounded RAG & Code Generation"]
  T8["0.7–1.0: Copywriting, Brainstorming, Synthetic Data"]`,
            fallbackSteps: [
              { label: "0.0", detail: "Maximum repeatability for backend data boundaries." },
              { label: "0.2–0.4", detail: "Balanced clarity for grounded answers and code." },
              { label: "0.7–1.0", detail: "High diversity when multiple creative variants are desired." }
            ]
          }
        ],
        internalWorking: [
          "Even `temperature=0.0` is near-deterministic (not 100% bitwise guaranteed across distributed GPUs).",
          "Adjusting temperature never adds missing factual knowledge."
        ],
        codeTitle: "Task-specific temperature configs",
        codeLanguage: "python",
        code: `triage_cfg = {"temperature": 0.0, "max_output_tokens": 50}    # Deterministic router
rag_cfg = {"temperature": 0.15, "max_output_tokens": 600}     # Grounded synthesis
ideas_cfg = {"temperature": 0.85, "max_output_tokens": 300}   # Creative variations`,
        practicalScenario:
          "Setting `temperature=0.0` stabilized a ticket priority classifier from 84% to 97% agreement across repeated runs.",
        commonMistakes: [
          "Leaving `temperature=0.9` on structured data extraction pipelines.",
          "Assuming `temperature=0.0` prevents factual hallucinations."
        ],
        quiz: [
          {
            id: "q-temp-1",
            question: "Which temperature preset fits a backend JSON extraction pipeline best?",
            options: ["0.0 – 0.1", "0.9", "1.8"],
            correctIndex: 0,
            explanation: "Low temperature maximizes consistency for structured extraction."
          }
        ],
        resources: [
          { label: "Gemini Generation Config", url: "https://ai.google.dev/gemini-api/docs/text-generation", kind: "Docs" }
        ],
        tutorPrompt: "Explain temperature vs top_p vs top_k and why you usually only tune temperature."
      },
      {
        id: "streaming-responses",
        title: "Streaming Responses (SSE / NDJSON)",
        estimatedMinutes: 12,
        tldr: "Stream generated tokens over SSE or NDJSON as they decode so users see responses in <400ms instead of waiting 5 seconds.",
        overview:
          "Because LLMs decode one token at a time, waiting for a complete 400-word reply creates a 3–8 second blank spinner. Streaming flushes token deltas immediately from the provider SDK through your Next.js/FastAPI backend via Server-Sent Events (SSE) or NDJSON (`ReadableStream`) straight to React state.",
        whyItMatters:
          "Streaming is the #1 perceived-latency improvement in AI user interfaces.",
        analogy:
          "Watching live subtitles appear word-by-word instead of waiting for the entire movie transcript to finish downloading.",
        diagrams: [
          {
            id: "diag-stream-sse",
            kind: "animated-flow",
            title: "End-to-End Token Streaming Flow",
            steps: [
              { id: "llm", label: "1. LLM Token Delta", shortRole: "stream: true", detail: "Provider SDK emits each text chunk as soon as decoded.", componentType: "ai" },
              { id: "api", label: "2. Backend Stream", shortRole: "ReadableStream / SSE", detail: "Backend encodes NDJSON/SSE frames with `Cache-Control: no-transform`.", componentType: "gateway" },
              { id: "ui", label: "3. React Reader", shortRole: "Buffer & append", detail: "Browser `getReader()` decodes partial lines and updates message state live.", componentType: "client" }
            ]
          }
        ],
        internalWorking: [
          "Always handle partial UTF-8 / line splits cleanly when reading chunks from `res.body.getReader()`.",
          "Support `AbortController` so users can click 'Stop generating' and cancel backend work."
        ],
        codeTitle: "Streaming NDJSON route handler (Next.js)",
        codeLanguage: "typescript",
        code: `const encoder = new TextEncoder();
const stream = new ReadableStream({
  async start(controller) {
    for await (const chunk of modelStream) {
      if (chunk.text) {
        controller.enqueue(encoder.encode(JSON.stringify({ delta: chunk.text }) + "\\n"));
      }
    }
    controller.close();
  },
});

return new Response(stream, {
  headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-cache, no-transform" },
});`,
        practicalScenario:
          "An AI assistant shows token #1 at 320ms over NDJSON while the full 350-word explanation finishes streaming over the next 2.4s.",
        commonMistakes: [
          "Buffering the whole stream on a reverse proxy/CDN (`X-Accel-Buffering` or missing `no-transform`).",
          "Forgetting to handle mid-stream errors cleanly after HTTP 200 headers were already sent."
        ],
        quiz: [
          {
            id: "q-str-1",
            question: "Why use Server-Sent Events (SSE) or NDJSON streaming instead of plain request/response for chat?",
            options: [
              "It cuts Time-To-First-Token perceived latency dramatically by rendering tokens live",
              "It skips authentication",
              "It reduces output token pricing by 90%"
            ],
            correctIndex: 0,
            explanation: "Users start reading immediately rather than staring at a blank loading state."
          }
        ],
        resources: [
          { label: "Gemini Streaming Docs", url: "https://ai.google.dev/gemini-api/docs/text-generation#streaming", kind: "Docs" }
        ],
        tutorPrompt: "Show how to handle AbortController cancellation and mid-stream error events in React."
      },
      {
        id: "structured-outputs",
        title: "Structured Outputs & JSON Schemas",
        estimatedMinutes: 12,
        tldr: "Constrain model decoding with Pydantic or Zod schemas so every AI-to-code boundary returns valid, typed JSON.",
        overview:
          "Parsing freeform AI text with regex or stripping markdown ```json fences breaks constantly in production. Schema-constrained structured outputs pass a JSON Schema (`responseSchema`) directly to the model decoder—masking invalid tokens so syntax errors and missing required keys cannot happen.",
        whyItMatters:
          "Turns probabilistic text generators into reliable typed building blocks for DB writes, UI cards, and API routing.",
        analogy:
          "TypeScript/Protobuf validation enforced directly inside the LLM's output stream.",
        diagrams: [
          {
            id: "diag-schema-decode",
            kind: "mermaid",
            title: "Schema-Enforced AI Boundary",
            code: `flowchart LR
  Schema["Pydantic / Zod Schema"] --> Decoder["Constrained Token Decoder (Masks Invalid Tokens)"]
  Decoder --> JSON["Guaranteed Valid JSON"]
  JSON --> App["Typed App Object / DB Insert"]`,
            fallbackSteps: [
              { label: "Define Schema", detail: "Specify strict fields, enums, and descriptions." },
              { label: "Constrained Decode", detail: "Engine prevents malformed braces or wrong keys." },
              { label: "Validate & Persist", detail: "Parse cleanly into strongly-typed app models." }
            ]
          }
        ],
        internalWorking: [
          "Use enums (`Literal['sev1', 'sev2', 'sev3']`) to prevent creative label synonyms.",
          "Include concise field descriptions in schemas—the model reads them as hints."
        ],
        codeTitle: "Pydantic schema-enforced extraction",
        codeLanguage: "python",
        code: `from typing import Literal
from pydantic import BaseModel
from google import genai

class InvoiceSummary(BaseModel):
    vendor: str
    total_usd: float
    category: Literal["cloud", "saas", "travel"]

client = genai.Client()
res = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="AWS bill #4421 for $184.50",
    config={"response_mime_type": "application/json", "response_schema": InvoiceSummary, "temperature": 0.0},
)
invoice = InvoiceSummary.model_validate_json(res.text)`,
        practicalScenario:
          "Extracting `{ vendor, date, total_usd }` from uploaded PDFs directly into PostgreSQL without a single `JSON.parse()` exception.",
        commonMistakes: [
          "Prompting 'Please reply only in JSON' without passing `responseSchema`.",
          "Forcing rigid JSON schemas on long conversational prose where streaming markdown is better."
        ],
        quiz: [
          {
            id: "q-so-1",
            question: "Where should schema-constrained Structured Outputs always be used?",
            options: [
              "Every AI-to-code boundary (classification, extraction, UI cards, DB inserts)",
              "Only for poetry generation",
              "Never, regex is safer"
            ],
            correctIndex: 0,
            explanation: "Any downstream code parsing AI output should rely on schema-constrained JSON."
          }
        ],
        resources: [
          { label: "Gemini Structured Outputs", url: "https://ai.google.dev/gemini-api/docs/structured-output", kind: "Docs" }
        ],
        tutorPrompt: "Show how to use Zod in TypeScript with Gemini structured outputs."
      },
      {
        id: "function-calling",
        title: "Function Calling & Tool Calling",
        estimatedMinutes: 14,
        tldr: "Pass JSON Schema tool definitions so the LLM emits a typed function call request that your backend securely validates and executes.",
        overview:
          "When an LLM needs live data, database lookups, exact math, or side effects, you pass tool schemas (`get_order_status(order_id)`). Instead of guessing, the model emits `{ name, args }`; your server checks authorization, executes the real code, and sends the tool output back so the LLM writes the final user reply.",
        whyItMatters:
          "Bridges static LLM weights with live enterprise databases, REST APIs, and deterministic computation.",
        analogy:
          "An RPC dispatcher: the LLM emits a typed JSON request, and your backend controller validates auth and executes it.",
        diagrams: [
          {
            id: "diag-tools-rt",
            kind: "animated-flow",
            title: "Tool Calling Request/Response Cycle",
            steps: [
              { id: "req", label: "1. Prompt + Schemas", shortRole: "Available tools", detail: "Send 'Where is ORD-42?' plus typed `get_order_status` JSON schema.", componentType: "client" },
              { id: "emit", label: "2. Model Emits Call", shortRole: "Structured args", detail: "LLM returns `{ name: 'get_order_status', args: { order_id: 'ORD-42' } }`.", payloadExample: "get_order_status('ORD-42')", componentType: "ai" },
              { id: "exec", label: "3. Backend Executes", shortRole: "Auth + DB query", detail: "Your server checks user owns ORD-42 and returns `{ status: 'SHIPPED' }`.", componentType: "service" },
              { id: "reply", label: "4. Grounded Answer", shortRole: "Final response", detail: "LLM reads tool result and replies: 'Order ORD-42 shipped today.'", componentType: "client" }
            ]
          }
        ],
        internalWorking: [
          "The LLM never touches your database directly—your backend owns all execution and RBAC checks.",
          "Write crystal-clear tool names and parameter descriptions."
        ],
        codeTitle: "Tool declaration + round-trip payload",
        codeLanguage: "json",
        code: `{
  "declaration": {
    "name": "get_order_status",
    "description": "Fetch live shipping status for a customer order",
    "parameters": {
      "type": "object",
      "properties": { "order_id": { "type": "string" } },
      "required": ["order_id"]
    }
  },
  "model_call": { "name": "get_order_status", "args": { "order_id": "ORD-90412" } },
  "tool_result": { "status": "IN_TRANSIT", "eta": "2026-12-08" }
}`,
        practicalScenario:
          "A SaaS support assistant looks up real invoice status and recent error logs via read-only tools instead of hallucinating answers.",
        commonMistakes: [
          "Trusting model-passed `user_id` arguments instead of reading the authenticated session.",
          "Exposing unrestricted `execute_sql` or delete tools without confirmation."
        ],
        quiz: [
          {
            id: "q-fc-1",
            question: "How should you prevent a user from tricking a tool-calling bot into reading another customer's order?",
            options: [
              "Ask the user nicely not to try",
              "Derive `user_id` from the verified server session and enforce ownership inside the tool handler",
              "Lower temperature to 0.1"
            ],
            correctIndex: 1,
            explanation: "Authorization must always be enforced server-side using verified session identity."
          }
        ],
        resources: [
          { label: "Gemini Function Calling", url: "https://ai.google.dev/gemini-api/docs/function-calling", kind: "Docs" }
        ],
        tutorPrompt: "Show a complete TypeScript function-calling loop with @google/genai."
      },
      {
        id: "multimodal-pricing",
        title: "Multimodal APIs, Token Usage & API Pricing",
        estimatedMinutes: 12,
        tldr: "Modern LLM APIs accept images, PDFs, audio, and video natively alongside text—track token/media usage per request to control unit economics.",
        overview:
          "Instead of chaining separate OCR + speech-to-text + text LLM pipelines, multimodal models like Gemini accept PDFs, screenshots, audio, and video directly in `contents`. Each media input maps to metered tokens (or seconds), so logging `usageMetadata` per request lets you measure cost-per-task accurately.",
        whyItMatters:
          "Simplifies document/UI understanding pipelines while keeping per-user API spend predictable.",
        analogy:
          "One unified API endpoint acting as OCR, vision inspector, audio transcriber, and structured extractor.",
        diagrams: [
          {
            id: "diag-mm-cost",
            kind: "mermaid",
            title: "Multimodal Ingestion & Usage Metering",
            code: `flowchart LR
  Inputs["Text + PDF / Image / Audio"] --> API["Multimodal LLM + responseSchema"]
  API --> Data["Typed JSON Output"]
  API --> Usage["Log inputTokens + outputTokens -> Cost per Task"]`,
            fallbackSteps: [
              { label: "Native Media", detail: "Pass PDFs, screenshots, or audio directly via Files API or base64." },
              { label: "Structured Output", detail: "Extract typed JSON directly from charts, receipts, or UI bugs." },
              { label: "Meter Usage", detail: "Persist `usageMetadata` to compute per-feature unit cost." }
            ]
          }
        ],
        internalWorking: [
          "Resize oversized images or trim unnecessary PDF pages before sending when cost matters.",
          "Track `(input_tokens * input_rate + output_tokens * output_rate)` per feature flag or tenant."
        ],
        codeTitle: "Logging token usage & estimating USD cost",
        codeLanguage: "typescript",
        code: `function estimateCostUsd(inputTokens: number, outputTokens: number): number {
  const INPUT_PER_1M = 0.15;   // Example Flash-tier pricing
  const OUTPUT_PER_1M = 0.60;
  return (inputTokens * INPUT_PER_1M + outputTokens * OUTPUT_PER_1M) / 1_000_000;
}`,
        practicalScenario:
          "Sending mobile screenshot bug reports straight to a multimodal model with `responseSchema` extracts `{ screen, error_text, repro_steps }` in one API call.",
        commonMistakes: [
          "Uploading raw 20MB uncompressed images for simple receipt text extraction.",
          "Launching an AI feature without per-user token metering or daily spend alerts."
        ],
        quiz: [
          {
            id: "q-mm-1",
            question: "Why should every production AI wrapper log `inputTokens` and `outputTokens` per request?",
            options: [
              "To slow down responses",
              "To monitor unit economics, detect prompt bloat, and prevent runaway tenant bills",
              "Because HTTP requires it"
            ],
            correctIndex: 1,
            explanation: "Token metering reveals costly prompts, loops, and per-feature margins."
          }
        ],
        resources: [
          { label: "Gemini Multimodal Understanding", url: "https://ai.google.dev/gemini-api/docs/vision", kind: "Docs" }
        ],
        tutorPrompt: "Calculate unit economics for a PDF invoice extractor processing 50,000 pages/month."
      }
    ]
  }
];
