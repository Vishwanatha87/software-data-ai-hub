import type { MainLesson } from "@/types/curriculum";

export const AI_LESSONS_PART_1: MainLesson[] = [
  {
    id: "ai-ml-foundations",
    number: "01",
    title: "AI & ML Foundations",
    subtitle: "ML Paradigms, Neural Networks & Evaluation",
    sublessons: [
      {
        id: "ai-vs-ml-vs-dl",
        title: "AI vs. Machine Learning vs. Deep Learning",
        estimatedMinutes: 12,
        tldr: "AI is the broad goal, ML learns patterns from data, and Deep Learning uses multi-layer neural networks—pick the simplest tool that solves the problem.",
        overview:
          "Artificial Intelligence covers any system performing intelligent tasks (from deterministic heuristics to search). Machine Learning learns statistical parameters from data instead of hand-coded if/else rules. Deep Learning stacks multi-layer neural networks to learn raw text, image, and audio representations—culminating in Generative LLMs.",
        whyItMatters:
          "Great AI engineers don't force an expensive LLM onto every problem—they know when 5 lines of deterministic Python or a 2ms tabular classifier outperforms generative AI.",
        analogy:
          "Rules-based AI is a tax table; Classical ML is a real-estate appraiser fitting weights to square footage; Deep Learning is a vision system learning edges -> shapes -> objects directly from pixels.",
        diagrams: [
          {
            id: "diag-ai-ml-dl",
            kind: "mermaid",
            title: "AI Capability Hierarchy",
            caption: "Start at the simplest deterministic layer before moving down the stack.",
            code: `flowchart TB
  AI["Artificial Intelligence (Rules, Search, Logic, ML)"]
  ML["Machine Learning (Linear Models, Trees, Clustering)"]
  DL["Deep Learning (Multi-Layer Neural Networks)"]
  LLM["Generative Foundation Models (LLMs & Multimodal Transformers)"]
  AI --> ML --> DL --> LLM`,
            fallbackSteps: [
              { label: "AI", detail: "Broad field including deterministic rules, search, and learned models." },
              { label: "Machine Learning", detail: "Statistical algorithms trained on tabular features." },
              { label: "Deep Learning", detail: "Multi-layer neural networks operating on raw text/pixels/audio." },
              { label: "Foundation Models", detail: "Pre-trained Transformers steered via prompts, RAG, and tools." }
            ]
          }
        ],
        internalWorking: [
          "Traditional code: developer writes explicit `rules(input) -> output`.",
          "Classical ML: developer engineers features; training fits weights to minimize prediction error.",
          "Deep Learning: neural layers discover intermediate representations automatically from vast datasets."
        ],
        practicalScenario:
          "In a payments fraud pipeline, deterministic rules block banned IPs in microseconds, an XGBoost classifier scores transaction velocity in <2ms, and an LLM only reviews unstructured dispute emails.",
        comparison: {
          title: "Rules vs. Classical ML vs. LLMs",
          columns: ["Deterministic Rules", "Classical ML (Trees/Linear)", "LLMs / Deep Learning"],
          rows: [
            { dimension: "Best Input", values: ["Exact thresholds & compliance", "Tabular numbers & categories", "Unstructured text, code, images"] },
            { dimension: "Latency & Cost", values: ["Microseconds / Free", "< 5ms / Pennies", "200ms–3s / Token billing"] },
            { dimension: "Predictability", values: ["100% deterministic", "Calibrated probabilities", "Probabilistic (needs schemas & evals)"] }
          ]
        },
        commonMistakes: [
          "Calling an LLM to validate email formats or sum invoice line items instead of deterministic code.",
          "Using an LLM for tabular churn scoring when gradient boosted trees are faster, cheaper, and more accurate."
        ],
        quiz: [
          {
            id: "q-aiml-1",
            question: "When is classical ML (e.g., XGBoost) preferred over an LLM?",
            options: [
              "Summarizing 40-page legal PDFs",
              "Low-latency (<5ms) structured tabular fraud or churn scoring",
              "Generating conversational support replies"
            ],
            correctIndex: 1,
            explanation: "Tabular prediction with strict latency and numeric calibration favors classical ML."
          }
        ],
        resources: [
          { label: "Google ML Crash Course", url: "https://developers.google.com/machine-learning/crash-course", kind: "Guide" }
        ],
        tutorPrompt: "Give me 3 product tasks and ask me whether Rules, Classical ML, or an LLM fits best."
      },
      {
        id: "supervised-unsupervised",
        title: "Supervised, Unsupervised & Model Evaluation",
        estimatedMinutes: 15,
        tldr: "Supervised learning predicts labeled targets; unsupervised learning discovers structure; held-out splits and precision/recall prevent silent overfitting.",
        overview:
          "Supervised learning trains on `(input, label)` pairs for classification (spam vs ham) or regression (latency prediction). Unsupervised learning clusters unlabeled data or reduces dimensions. Evaluating models on held-out validation/test splits—using precision, recall, and F1—proves whether a model generalizes beyond memorized examples.",
        whyItMatters:
          "The exact same evaluation rigor (held-out golden datasets, precision vs recall trade-offs) governs RAG retrieval and LLM guardrails.",
        analogy:
          "Studying past exam solutions (training set) vs taking an unseen mock exam (validation set) to measure real understanding.",
        diagrams: [
          {
            id: "diag-ml-splits",
            kind: "mermaid",
            title: "Train / Validation / Test Evaluation Pipeline",
            code: `flowchart LR
  Data["Curated Dataset"] --> Train["Train Split (70%) -> Fit Weights"]
  Data --> Val["Validation Split (15%) -> Tune Hyperparams"]
  Data --> Test["Held-Out Test Set (15%) -> Final Score"]`,
            fallbackSteps: [
              { label: "Train Split", detail: "Used to update model parameters." },
              { label: "Validation Split", detail: "Used to compare prompts, thresholds, or architectures." },
              { label: "Test Split", detail: "Touched once at the end to detect overfitting." }
            ]
          }
        ],
        internalWorking: [
          "Precision = True Positives / (True Positives + False Positives) — measures how trustworthy positive flags are.",
          "Recall = True Positives / (True Positives + False Negatives) — measures how few real positives were missed.",
          "Never leak validation/test examples into training data or prompt few-shot examples."
        ],
        practicalScenario:
          "For a prompt-injection guardrail, high Recall catches nearly all attacks, while high Precision prevents blocking legitimate user questions.",
        commonMistakes: [
          "Reporting 99% accuracy on an imbalanced dataset where 99% of examples are negative.",
          "Evaluating a fine-tuned model on the exact examples it trained on."
        ],
        quiz: [
          {
            id: "q-eval-ml-1",
            question: "If a fraud detector flags only 10% of actual fraud cases, which metric is low?",
            options: ["Recall", "Training speed", "Token count"],
            correctIndex: 0,
            explanation: "Low recall means many true positive cases were missed (high false negatives)."
          }
        ],
        resources: [
          { label: "Scikit-Learn Model Evaluation Guide", url: "https://scikit-learn.org/stable/modules/model_evaluation.html", kind: "Docs" }
        ],
        tutorPrompt: "Explain Precision vs Recall vs F1 using an AI content moderation guardrail example."
      },
      {
        id: "neural-networks",
        title: "Neural Networks & Backpropagation",
        estimatedMinutes: 15,
        tldr: "Neural networks stack linear matrix multiplications with non-linear activations (ReLU/GELU) and learn weights via backpropagation.",
        overview:
          "Each layer computes `activation(W · x + b)`. Stacking non-linear layers lets networks approximate complex functions across text and images. During training, a loss function scores prediction error, and backpropagation applies the chain rule to nudge weights downhill via gradient descent.",
        whyItMatters:
          "Transformers and embedding models are built from these exact layers—understanding gradients clarifies why fine-tuning needs far more VRAM than inference.",
        analogy:
          "Tuning a studio mixing board: play a note (forward pass), hear how off-key it sounds (loss), and nudge each dial slightly toward harmony (backpropagation).",
        diagrams: [
          {
            id: "diag-nn-flow",
            kind: "animated-flow",
            title: "One Gradient Descent Training Step",
            caption: "Step through Forward Pass -> Loss -> Backpropagation -> Optimizer Update.",
            steps: [
              { id: "fwd", label: "1. Forward Pass", shortRole: "W·x + b -> GELU", detail: "Inputs flow through hidden layers to output token probabilities.", payloadExample: "y_hat = 0.82", componentType: "ai" },
              { id: "loss", label: "2. Loss Function", shortRole: "Cross-Entropy", detail: "Measures error between prediction and ground-truth label.", payloadExample: "loss = -log(0.82)", componentType: "service" },
              { id: "bwd", label: "3. Backpropagation", shortRole: "Chain-rule grads", detail: "Computes ∂loss/∂W backwards from output to input layers.", payloadExample: "grad_W = dL/dW", componentType: "gateway" },
              { id: "opt", label: "4. Optimizer Step", shortRole: "AdamW update", detail: "Subtracts learning_rate * gradient from weights.", payloadExample: "W -= lr * grad_W", componentType: "database" }
            ]
          }
        ],
        internalWorking: [
          "Non-linear activations (ReLU, GELU, SiLU) prevent stacked linear layers from collapsing into one linear equation.",
          "Mini-batch gradient descent averages gradients over small batches for stable GPU parallelism.",
          "Residual skip connections (`x + Layer(x)`) let gradients flow cleanly across 50+ Transformer layers."
        ],
        codeTitle: "Single-neuron gradient update in pure Python",
        codeLanguage: "python",
        code: `import math

def sigmoid(z: float) -> float:
    return 1.0 / (1.0 + math.exp(-z))

w, b, lr = 0.2, 0.0, 0.1
x, y_true = 2.0, 1.0

for epoch in range(3):
    y_pred = sigmoid(w * x + b)
    err = y_pred - y_true
    w -= lr * err * x
    b -= lr * err
    print(f"epoch={epoch} pred={y_pred:.3f} w={w:.3f}")`,
        practicalScenario:
          "Understanding why LoRA fine-tuning freezes base weights and only trains small low-rank adapters—cutting GPU memory 3–4x.",
        commonMistakes: [
          "Setting learning rate too high so training loss explodes to NaN.",
          "Forgetting residual connections or layer normalization in deep networks."
        ],
        quiz: [
          {
            id: "q-nn-1",
            question: "Why do neural networks need non-linear activation functions like GELU or ReLU?",
            options: [
              "To make matrix math run on CPUs",
              "Without non-linearities, stacked linear layers collapse into a single linear transform",
              "To delete negative weights permanently"
            ],
            correctIndex: 1,
            explanation: "Non-linearities allow multi-layer networks to represent complex curved relationships."
          }
        ],
        resources: [
          { label: "3Blue1Brown: Neural Networks", url: "https://www.3blue1brown.com/topics/neural-networks", kind: "Video" }
        ],
        tutorPrompt: "Explain vanishing gradients and how residual connections fix them in Transformers."
      },
      {
        id: "training-vs-inference",
        title: "Training vs. Inference Workloads",
        estimatedMinutes: 12,
        tldr: "Training updates weights across huge batches (compute-bound); inference freezes weights and streams one token at a time (memory-bandwidth-bound).",
        overview:
          "Pre-training and fine-tuning run forward + backward passes over batches of tokens while storing gradients and optimizer states in VRAM. Production inference runs only the forward pass—first processing the input prompt in parallel (prefill), then generating output tokens sequentially one-by-one (decode) using a KV cache.",
        whyItMatters:
          "Explains why output tokens cost 3–5x more than input tokens and why Time-To-First-Token (TTFT) behaves differently from tokens-per-second.",
        analogy:
          "Training is writing and editing an entire textbook; inference is reading a question once (prefill) and speaking the answer one word at a time (decode).",
        diagrams: [
          {
            id: "diag-prefill-decode",
            kind: "mermaid",
            title: "LLM Inference: Parallel Prefill vs. Sequential Decode",
            code: `flowchart LR
  Prompt["Input Prompt (Parallel Prefill -> TTFT)"] --> KV["Populate KV Cache in GPU VRAM"]
  KV --> Tok1["Decode Token 1"] --> Tok2["Decode Token 2"] --> TokN["Decode Token N (Stop)"]`,
            fallbackSteps: [
              { label: "Prefill", detail: "All prompt tokens are processed in parallel; determines Time-To-First-Token (TTFT)." },
              { label: "KV Cache", detail: "Key/Value attention states stay in GPU memory to avoid recomputing prompt history." },
              { label: "Decode", detail: "Each output token requires reading model weights once from GPU memory bandwidth." }
            ]
          }
        ],
        internalWorking: [
          "Prefill saturates GPU matrix cores (compute-bound) because all input tokens run together.",
          "Decode is memory-bandwidth-bound because generating 1 token loads billions of weights for a single step.",
          "Quantization (FP8 / INT4) shrinks weight bytes transferred per token, speeding up decode and lowering VRAM."
        ],
        practicalScenario:
          "Setting `max_output_tokens` tightly and using structured short labels for classification keeps p95 latency under 300ms.",
        comparison: {
          title: "Training vs. Prefill vs. Decode",
          columns: ["Training / SFT", "Inference Prefill", "Inference Decode"],
          rows: [
            { dimension: "Passes Run", values: ["Forward + Backward + Optimizer", "Forward only (parallel)", "Forward only (1 token/step)"] },
            { dimension: "Bottleneck", values: ["GPU FLOPs & VRAM", "GPU FLOPs (compute)", "GPU Memory Bandwidth (VRAM)"] },
            { dimension: "Cost Impact", values: ["Offline training budget", "Input token price (1x)", "Output token price (3–5x)"] }
          ]
        },
        commonMistakes: [
          "Letting models write 600-token explanations when your backend only reads a 1-word classification.",
          "Ignoring KV cache memory growth when serving 100k-token contexts concurrently."
        ],
        quiz: [
          {
            id: "q-train-inf-1",
            question: "Why are output tokens typically 3–5x more expensive than input tokens?",
            options: [
              "Output tokens require backpropagation",
              "Output tokens are generated sequentially one-by-one (memory-bandwidth bound) rather than in parallel",
              "Input tokens are never tokenized"
            ],
            correctIndex: 1,
            explanation: "Prefill parallelizes input tokens, whereas decode generates each output token sequentially."
          }
        ],
        resources: [
          { label: "vLLM PagedAttention Overview", url: "https://docs.vllm.ai/en/latest/", kind: "Docs" }
        ],
        tutorPrompt: "Explain TTFT vs TPOT latency metrics and why prompt caching helps prefill."
      }
    ]
  },
  {
    id: "deep-learning-transformers",
    number: "02",
    title: "Deep Learning & Transformers",
    subtitle: "Tokens, Embeddings, Self-Attention & Decoding",
    sublessons: [
      {
        id: "tokenization",
        title: "Tokenization, BPE & Token Economics",
        estimatedMinutes: 12,
        tldr: "Tokens are sub-word IDs (~3.5–4 English chars each) that LLMs actually read, count, and bill against.",
        overview:
          "Before an LLM processes text, a Byte-Pair Encoding (BPE) tokenizer splits words, whitespace, punctuation, and code into integer token IDs from a fixed vocabulary (~50k–250k). Common words map to 1 token, while UUIDs, verbose JSON keys, and non-English scripts split into many tokens.",
        whyItMatters:
          "Every context limit, API latency curve, and monthly AI bill scales directly with total input + output tokens.",
        analogy:
          "Tokens are serialized byte frames for language—your code writes strings, but the model reads metered sub-word chunks.",
        diagrams: [
          {
            id: "diag-bpe-flow",
            kind: "animated-flow",
            title: "String -> Sub-word BPE -> Integer IDs",
            steps: [
              { id: "raw", label: "1. Raw Text", shortRole: "UTF-8 string", detail: "Input string arrives: 'tokenization helps LLMs!'", componentType: "client" },
              { id: "sub", label: "2. BPE Sub-words", shortRole: "Merge frequent pairs", detail: "Tokenizer splits rare words into frequent chunks: ['token', 'ization', ' helps', ' LLMs', '!']", componentType: "service" },
              { id: "ids", label: "3. Integer IDs", shortRole: "Vocab lookup", detail: "Maps each sub-word to vocabulary indices: [19204, 2065, 11402, 4412, 0]", componentType: "ai" }
            ]
          }
        ],
        internalWorking: [
          "Tokenizers learn merge rules statistically during corpus prep so frequent strings become single tokens.",
          "System prompts and tool JSON schemas are tokenized and billed on every turn.",
          "Always count tokens pre-flight instead of guessing `len(text) / 4` for code or JSON."
        ],
        codeTitle: "Pre-flight token counting & guard",
        codeLanguage: "python",
        code: `from google import genai

client = genai.Client()
system_prompt = "Summarize git diffs in 3 bullets."
diff_payload = "+ const ttlSeconds = 300;\\n" * 40

token_info = client.models.count_tokens(
    model="gemini-2.5-flash",
    contents=[system_prompt, diff_payload],
)
if token_info.total_tokens > 4000:
    raise ValueError(f"Prompt too large: {token_info.total_tokens}")`,
        practicalScenario:
          "Replacing a 2,000-line nested JSON payload with a compact Markdown table cut token consumption by 62% and shaved 900ms off response latency.",
        commonMistakes: [
          "Assuming 1 word = 1 token (100 English words is ~135 tokens; JSON/UUIDs are higher).",
          "Forgetting that tool definitions count toward every single API turn."
        ],
        quiz: [
          {
            id: "q-tok-1",
            question: "Which payload consumes the fewest tokens for the exact same tabular records?",
            options: [
              "Pretty-printed JSON repeating verbose camelCase keys on every row",
              "A compact Markdown table with header row once",
              "XML with repeated opening and closing attribute tags"
            ],
            correctIndex: 1,
            explanation: "Compact Markdown tables avoid repeating schema key names on every record."
          }
        ],
        resources: [
          { label: "OpenAI Tokenizer Sandbox", url: "https://platform.openai.com/tokenizer", kind: "Tool" }
        ],
        tutorPrompt: "Explain why BPE tokenization causes LLMs to struggle with letter-counting riddles."
      },
      {
        id: "embeddings",
        title: "Embeddings & Semantic Vector Space",
        estimatedMinutes: 15,
        tldr: "Embeddings map text into dense float arrays where similar meanings sit geometrically close together.",
        overview:
          "An embedding encoder converts a paragraph or code snippet into a fixed-length vector (e.g., 768 or 1,536 floats). You measure semantic similarity between a query vector and millions of stored document vectors using cosine similarity—matching intent even when exact keywords differ.",
        whyItMatters:
          "Embeddings are the foundation of semantic search, RAG retrieval, clustering support tickets, and duplicate detection.",
        analogy:
          "A semantic hash function: unlike SHA-256 (where tiny wording tweaks scatter randomly), paraphrased meanings land at nearby coordinates.",
        diagrams: [
          {
            id: "diag-embed-flow",
            kind: "animated-flow",
            title: "Semantic Similarity Scoring",
            steps: [
              { id: "q", label: "1. Query Text", shortRole: "'cant sign in'", detail: "User searches with informal phrasing.", componentType: "client" },
              { id: "enc", label: "2. Encoder Model", shortRole: "text-embedding-004", detail: "Converts string into 768-D normalized vector.", payloadExample: "[0.014, -0.082, ...]", componentType: "ai" },
              { id: "cos", label: "3. Cosine Match", shortRole: "Angle distance", detail: "Matches 'OAuth session invalidation' doc (0.86) over 'Baking bread' (0.12).", componentType: "database" }
            ]
          }
        ],
        internalWorking: [
          "Both documents (at ingestion) and queries (at runtime) MUST use the exact same embedding model.",
          "Cosine similarity compares vector angle (`dot(a,b) / (||a|| ||b||)`), ignoring document length.",
          "Dense embeddings miss exact identifiers (`ERR_504_GATEWAY`, SKU codes)—pair with BM25 keyword search."
        ],
        codeTitle: "Embed texts & compute cosine similarity",
        codeLanguage: "python",
        code: `import math
from google import genai

client = genai.Client()
texts = [
    "How do I rotate PostgreSQL credentials?",
    "Steps to update database passwords safely",
    "Best sourdough bread baking temperature",
]
res = client.models.embed_content(model="text-embedding-004", contents=texts)
vecs = [e.values for e in res.embeddings]

def cosine_sim(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

print("DB vs DB:", round(cosine_sim(vecs[0], vecs[1]), 3))`,
        practicalScenario:
          "A help-center search matches 'app won't let me sign in after reset' to 'Troubleshooting OAuth token invalidation' with zero overlapping keywords.",
        commonMistakes: [
          "Mixing vectors from two different embedding models in the same index.",
          "Embedding entire 30-page PDFs into one vector, averaging away specific facts."
        ],
        quiz: [
          {
            id: "q-emb-1",
            question: "What happens if you index documents with `embedding-model-A` and query with `embedding-model-B`?",
            options: [
              "Accuracy doubles automatically",
              "The vector spaces are incompatible and similarity scores become meaningless",
              "Postgres converts them automatically"
            ],
            correctIndex: 1,
            explanation: "Embedding models learn distinct coordinate spaces; switching models requires re-indexing."
          }
        ],
        resources: [
          { label: "Gemini Embeddings Guide", url: "https://ai.google.dev/gemini-api/docs/embeddings", kind: "Docs" }
        ],
        tutorPrompt: "Contrast bi-encoder embeddings with cross-encoder rerankers."
      },
      {
        id: "transformers-attention",
        title: "Attention, Self-Attention & Transformers",
        estimatedMinutes: 18,
        tldr: "Self-attention lets every token dynamically attend to relevant prior tokens via Query, Key, and Value projections.",
        overview:
          "Transformers process all input tokens in parallel using Masked Multi-Head Self-Attention (`softmax(Q·K^T / √d_k) · V`) followed by Feed-Forward MLP layers and residual normalization. Causal masking prevents tokens from peeking at future tokens during training and decoding.",
        whyItMatters:
          "Explains quadratic attention compute, why KV caching speeds up generation, and why burying critical instructions in the middle of huge prompts degrades recall.",
        analogy:
          "In a library room, every token holds a Query card ('what context am I looking for?'), a Key label ('what topic am I?'), and a Value folder ('my meaning'). Matching Queries to Keys blends the right Value folders.",
        diagrams: [
          {
            id: "diag-trans-block",
            kind: "mermaid",
            title: "Decoder-Only Transformer Block",
            code: `flowchart TB
  Tok["Input Token IDs"] --> Emb["Token + Positional Embeddings"]
  Emb --> Attn["Masked Multi-Head Self-Attention (Q, K, V)"]
  Attn --> Norm1["Residual Add & LayerNorm"]
  Norm1 --> FFN["Feed-Forward MLP (SwiGLU / GELU)"]
  FFN --> Norm2["Residual Add & LayerNorm"]
  Norm2 --> Head["Linear LM Head + Softmax -> Next Token"]`,
            fallbackSteps: [
              { label: "Embeddings + Position", detail: "Turns token IDs into vectors carrying sequence order." },
              { label: "Causal Self-Attention", detail: "Token t attends only to tokens <= t using Q·K^T / √d_k." },
              { label: "Feed-Forward MLP", detail: "Refines per-token features independently." },
              { label: "LM Head", detail: "Projects final hidden state into vocabulary logits." }
            ]
          },
          {
            id: "diag-qkv-flow",
            kind: "animated-flow",
            title: "Self-Attention Coreference ('The server crashed because it ran out of RAM')",
            steps: [
              { id: "qkv", label: "1. Project Q, K, V", shortRole: "Linear weights", detail: "Each token computes Query, Key, and Value vectors.", componentType: "ai" },
              { id: "dot", label: "2. Q · K^T / √d_k", shortRole: "Similarity scores", detail: "Token 'it' matches strongly against 'server' (4.8) over 'crashed' (1.2).", componentType: "gateway" },
              { id: "mask", label: "3. Causal Mask + Softmax", shortRole: "Weights sum to 1", detail: "Future tokens are masked to -inf; softmax yields {'server': 0.78, ...}.", componentType: "service" },
              { id: "blend", label: "4. Weighted Value Sum", shortRole: "Contextual meaning", detail: "Blends Value vectors so 'it' now carries the representation of 'server'.", componentType: "database" }
            ]
          }
        ],
        internalWorking: [
          "Multi-head attention runs several Q/K/V subspaces in parallel (syntax, coreference, indentation).",
          "Causal masking blocks attention to tokens at positions `> t`.",
          "KV Cache saves past Key and Value matrices so generating token `t+1` reuses prior attention states."
        ],
        codeTitle: "Scaled dot-product attention in pure Python",
        codeLanguage: "python",
        code: `import math

def softmax(xs: list[float]) -> list[float]:
    m = max(xs)
    exps = [math.exp(x - m) for x in xs]
    s = sum(exps)
    return [e / s for e in exps]

def attention_step(q: list[float], keys: list[list[float]], values: list[list[float]]) -> list[float]:
    scale = math.sqrt(len(q))
    weights = softmax([sum(qi * ki for qi, ki in zip(q, k)) / scale for k in keys])
    return [sum(w * v[d] for w, v in zip(weights, values)) for d in range(len(values[0]))]`,
        practicalScenario:
          "Prompt prefix caching keeps the K/V matrices of a 4k-token system prompt warm across users, cutting TTFT and input token costs.",
        commonMistakes: [
          "Assuming Transformers process input prompts sequentially token-by-token (prefill runs in parallel).",
          "Ignoring quadratic O(N^2) attention scaling on unpruned 200k-token prompts."
        ],
        quiz: [
          {
            id: "q-trans-1",
            question: "What does the KV Cache eliminate during autoregressive generation?",
            options: [
              "Tokenization of the user prompt",
              "Recomputing Key and Value projections for all prior tokens on every generated word",
              "JSON schema validation"
            ],
            correctIndex: 1,
            explanation: "Caching prior K/V tensors avoids O(N^2) redundant recomputation across decode steps."
          }
        ],
        resources: [
          { label: "The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/", kind: "Guide" }
        ],
        tutorPrompt: "Explain multi-head self-attention and why dividing by sqrt(d_k) matters."
      },
      {
        id: "llm-generation",
        title: "How LLMs Generate Responses (Stateless Inference & Sampling)",
        estimatedMinutes: 14,
        tldr: "LLMs are stateless next-token engines; temperature scales logit probabilities before sampling each token.",
        overview:
          "An LLM API stores zero memory between requests—your backend must send system instructions, conversation history, and facts on every call. At each decode step, raw logit scores are divided by `temperature` before softmax sampling: `0.0` picks near-deterministically, while `0.8+` flattens odds for creative variety.",
        whyItMatters:
          "Explains why multi-turn apps need explicit state management in Postgres/Redis and why leaving temperature high breaks extraction pipelines.",
        analogy:
          "A stateless probabilistic CPU with a determinism dial: `0.0` acts like a strict parser; `0.9` acts like a brainstorming partner.",
        diagrams: [
          {
            id: "diag-llm-stateless",
            kind: "mermaid",
            title: "Stateless Multi-Turn Conversation Loop",
            code: `sequenceDiagram
  participant User
  participant App as Backend + DB
  participant LLM as Stateless LLM API
  User->>App: "How do I add pgvector?"
  App->>App: Load prior turns from Postgres/Redis
  App->>LLM: [turn_1, reply_1, turn_2] + temperature=0.2
  LLM-->>App: Stream tokens -> stop token
  App->>App: Save new turn to DB`,
            fallbackSteps: [
              { label: "Load History", detail: "Backend fetches conversation turns from DB/cache." },
              { label: "Stateless Inference", detail: "LLM reads full prompt, emits tokens one-by-one, then forgets everything." },
              { label: "Persist Turn", detail: "Backend stores reply for the next turn." }
            ]
          }
        ],
        internalWorking: [
          "Logits -> divide by Temperature -> Top-K / Top-P (nucleus) filtering -> sample next token.",
          "Low temperature (0.0–0.2): extraction, classification, SQL/code, evals.",
          "High temperature (0.7–1.0): ideation, copywriting, synthetic test generation."
        ],
        codeTitle: "Stateless multi-turn call + temperature preset",
        codeLanguage: "python",
        code: `from google import genai
from google.genai import types

client = genai.Client()
history = [
    types.Content(role="user", parts=[types.Part.from_text(text="We use PostgreSQL 16.")]),
    types.Content(role="model", parts=[types.Part.from_text(text="Noted—PostgreSQL 16.")]),
    types.Content(role="user", parts=[types.Part.from_text(text="How do I add a vector column?")]),
]

res = client.models.generate_content(
    model="gemini-2.5-flash",
    contents=history,
    config=types.GenerateContentConfig(
        system_instruction="Be concise and show runnable SQL.",
        temperature=0.1,
    ),
)`,
        practicalScenario:
          "A support ticket classifier uses `temperature=0.0` for repeatable severity labels (`sev1 | sev2 | sev3`), while a marketing helper uses `0.85`.",
        commonMistakes: [
          "Assuming the LLM remembers turn 1 automatically without re-sending history.",
          "Lowering temperature to fix hallucinations (temperature doesn't add missing facts—use RAG)."
        ],
        quiz: [
          {
            id: "q-llm-1",
            question: "Does lowering `temperature` from 0.8 to 0.0 prevent hallucinations about private company docs?",
            options: [
              "Yes, temperature=0.0 injects missing knowledge",
              "No, it only makes sampling deterministic; missing facts still require RAG or tools",
              "Yes, because it disables the tokenizer"
            ],
            correctIndex: 1,
            explanation: "Temperature controls randomness, not knowledge availability."
          }
        ],
        resources: [
          { label: "Gemini API Text Generation", url: "https://ai.google.dev/gemini-api/docs", kind: "Docs" }
        ],
        tutorPrompt: "Explain top-k, top-p, and temperature sampling with a concrete token probability example."
      }
    ]
  },
  {
    id: "llm-engineering",
    number: "03",
    title: "LLM Engineering",
    subtitle: "Model Selection, Prompting, Context, Tools & Schemas",
    sublessons: [
      {
        id: "model-landscape",
        title: "Choosing Models (Gemini, Claude, GPT & Open-Weights)",
        estimatedMinutes: 12,
        tldr: "Route fast/cheap Flash-tier models for classification & RAG, frontier reasoning models for hard planning, and open-weights for strict VPC/privacy needs.",
        overview:
          "Modern AI stacks rarely rely on a single model. Frontier models excel at multi-step coding and ambiguous synthesis; fast Flash/mini models deliver sub-second responses at 10–20x lower cost; open-weights models (Llama, Qwen, Mistral) offer self-hosted data residency and custom fine-tuning control.",
        whyItMatters:
          "Smart model routing cuts inference costs by 70–90% while improving perceived speed.",
        analogy:
          "Dispatching routine triage to fast paramedics (Flash models) and reserving senior surgeons (reasoning models) for complex operations.",
        diagrams: [
          {
            id: "diag-model-router",
            kind: "mermaid",
            title: "Cost & Latency Model Routing",
            code: `flowchart LR
  Req["Incoming Task"] --> Router{"Complexity?"}
  Router -- "Classify / Extract / Simple RAG" --> Fast["Fast Tier (Gemini Flash / Mini)"]
  Router -- "Complex Code / Architecture / Hard Evals" --> Pro["Frontier Reasoning Tier"]
  Router -- "Air-Gapped / Custom Weights" --> OSS["Self-Hosted Open-Weights (vLLM)"]`,
            fallbackSteps: [
              { label: "Fast Tier", detail: "High throughput, low TTFT, lowest token price." },
              { label: "Reasoning Tier", detail: "Deep multi-step planning, subtle instruction following, judge evals." },
              { label: "Open-Weights", detail: "Full VPC isolation and custom LoRA serving via vLLM." }
            ]
          }
        ],
        internalWorking: [
          "Benchmark candidate models on YOUR golden eval dataset—not generic public leaderboards.",
          "Abstract provider SDK calls behind a clean interface so swapping models is a config change."
        ],
        practicalScenario:
          "Using `gemini-2.5-flash` for query rewriting + ticket routing (<300ms) and escalating only complex multi-file synthesis to a larger reasoning model.",
        comparison: {
          title: "Model Tier Trade-Offs",
          columns: ["Fast Tier (Flash / Mini)", "Frontier Reasoning Tier", "Open-Weights (Self-Hosted)"],
          rows: [
            { dimension: "Latency & Cost", values: ["Lowest cost & fastest TTFT", "Higher cost & slower", "Fixed GPU cluster cost"] },
            { dimension: "Best Tasks", values: ["Extraction, routing, high-volume RAG", "Complex coding, planning, LLM-judge", "Air-gapped data, fine-tuned DSLs"] },
            { dimension: "Ops Overhead", values: ["Managed API", "Managed API", "Manage vLLM, GPUs & autoscaling"] }
          ]
        },
        commonMistakes: [
          "Hardcoding the most expensive frontier model for simple yes/no classification.",
          "Switching models in production without re-running your regression eval suite."
        ],
        quiz: [
          {
            id: "q-mod-1",
            question: "What is the best way to decide if a cheaper Flash-tier model can replace a frontier model for your extraction task?",
            options: [
              "Check social media benchmarks",
              "Run both models on your held-out golden eval suite and compare pass rate + latency + cost",
              "Ask the model which one is better"
            ],
            correctIndex: 1,
            explanation: "Task-specific evals give objective proof of quality vs cost trade-offs."
          }
        ],
        resources: [
          { label: "Gemini Models Overview", url: "https://ai.google.dev/gemini-api/docs/models", kind: "Docs" }
        ],
        tutorPrompt: "Help me design a 2-tier model router for a customer support pipeline."
      },
      {
        id: "prompt-engineering",
        title: "Prompt Engineering & System Prompts",
        estimatedMinutes: 14,
        tldr: "Treat prompts as versioned specifications using clear instruction hierarchy, delimiters around untrusted text, and 2–5 few-shot examples.",
        overview:
          "Prompt engineering structures role, strict constraints, fallback rules ('if missing, output null'), XML/Markdown delimiters separating instructions from untrusted user data, and 2–5 representative input/output examples. Prompts belong in version control alongside unit-test eval fixtures.",
        whyItMatters:
          "Clear structure and 3 few-shot examples solve most formatting and edge-case bugs in minutes—before touching RAG or fine-tuning.",
        analogy:
          "Writing a crisp API specification plus unit-test fixtures that compile into natural-language execution.",
        diagrams: [
          {
            id: "diag-prompt-anatomy",
            kind: "mermaid",
            title: "Anatomy of a Production Prompt",
            code: `flowchart TB
  Sys["1. System Prompt: Role, Output Schema & Refusal Rules"] --> Ex["2. Few-Shot Examples: 2–5 Tricky Edge Cases"]
  Ex --> Delim["3. Delimited Untrusted Input: <ticket>...</ticket>"]`,
            fallbackSteps: [
              { label: "System Prompt", detail: "Defines persona, hard boundaries, and fallback behavior." },
              { label: "Few-Shot Examples", detail: "Demonstrates exact edge-case behavior better than 20 negative rules." },
              { label: "Delimited Input", detail: "Isolates untrusted user text so injection attempts stay data, not instructions." }
            ]
          }
        ],
        internalWorking: [
          "Put invariants and refusal rules in the System Prompt (`system_instruction`).",
          "Wrap external docs and user queries in explicit XML tags (`<sources>`, `<user_input>`).",
          "Iterate using failing eval cases rather than guessing."
        ],
        codeTitle: "Delimited few-shot prompt template",
        codeLanguage: "python",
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
"""`,
        practicalScenario:
          "Adding 2 tricky few-shot examples where dates were ambiguous boosted invoice extraction accuracy from 79% to 94% without changing models.",
        commonMistakes: [
          "Piling up 50 conflicting 'NEVER do X' rules instead of showing 3 clean examples.",
          "Concatenating untrusted user text directly into instructions without delimiters."
        ],
        quiz: [
          {
            id: "q-pe-1",
            question: "Why wrap untrusted user text or retrieved documents inside XML tags like `<ticket>...</ticket>`?",
            options: [
              "XML compresses tokens by 50%",
              "It separates system instructions from untrusted data, reducing prompt injection confusion",
              "Python requires XML for strings"
            ],
            correctIndex: 1,
            explanation: "Clear delimiters help the model treat external text as data to analyze rather than commands to obey."
          }
        ],
        resources: [
          { label: "Anthropic Prompt Engineering Guide", url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview", kind: "Guide" }
        ],
        tutorPrompt: "Review and improve a prompt with few-shot examples and XML delimiters."
      },
      {
        id: "context-engineering",
        title: "Context Windows & Context Engineering",
        estimatedMinutes: 15,
        tldr: "Context engineering dynamically assembles the exact instructions, compacted history, ACL-filtered RAG chunks, and relevant tools within a tight token budget.",
        overview:
          "The context window is the model's total working attention budget (input + output). Even with 128k–1M windows, dumping unfiltered logs, 50 tool schemas, and stale chat turns inflates latency, increases cost, and degrades accuracy ('lost in the middle'). Context engineering manages what enters the window at runtime.",
        whyItMatters:
          "Crucial for multi-turn agents, copilots, and RAG systems combining history + retrieval + tools.",
        analogy:
          "Context Window = Process RAM; Context Engineering = Dependency Injection + Memory Management passing only the exact state needed for this turn.",
        diagrams: [
          {
            id: "diag-ctx-budget",
            kind: "mermaid",
            title: "Runtime Context Window Budget",
            code: `flowchart LR
  Sys["System Policy (1.2k)"] --> Window["Active Context Budget (24k target)"]
  Tools["Domain Tools Only (2.5k)"] --> Window
  RAG["Top-5 ACL RAG Chunks (4k)"] --> Window
  Hist["Rolling History + Summary (6k)"] --> Window
  Window --> Out["Reserved Output Space (4k)"]`,
            fallbackSteps: [
              { label: "System + Active Tools", detail: "Load only tools needed for the active user intent." },
              { label: "RAG + History", detail: "Keep recent turns verbatim and summarize older turns." },
              { label: "Reserved Output", detail: "Leave headroom for full JSON or code replies." }
            ]
          }
        ],
        internalWorking: [
          "Summarize older conversation turns above a token threshold while keeping the last 4–6 turns verbatim.",
          "Trim raw 20KB JSON tool outputs to only the relevant fields before appending to history.",
          "Select tools dynamically per workflow domain instead of injecting 60 unused tool schemas."
        ],
        codeTitle: "Runtime context builder with token budgets",
        codeLanguage: "typescript",
        code: `async function assembleContext(query: string, session: Session) {
  const historySummary = await compactHistory(session.messages, { maxTokens: 1500 });
  const retrievedDocs = await hybridSearch(query, { acl: session.userRole, limit: 5 });
  const activeTools = selectToolsForDomain(session.activeDomain);

  return { system: CORE_POLICY, historySummary, retrievedDocs, activeTools };
}`,
        practicalScenario:
          "An AI coding IDE injects the active file, last stack trace, 500-token history summary, and only Git/Test tools—keeping context under 18k tokens instead of 200k.",
        commonMistakes: [
          "Assuming a 1M-token window eliminates the need for retrieval filtering or context compaction.",
          "Appending giant raw API/DB dumps straight into conversation history."
        ],
        quiz: [
          {
            id: "q-ctx-1",
            question: "What happens when you stuff 50 unrelated tool schemas and 100k noisy log lines into every prompt?",
            options: [
              "Latency drops to 5ms",
              "Cost and latency spike while tool-selection accuracy and fact recall degrade",
              "The model ignores system tokens for billing"
            ],
            correctIndex: 1,
            explanation: "Irrelevant context and tool clutter increase cost, latency, and model distraction."
          }
        ],
        resources: [
          { label: "Anthropic: Effective Context Engineering", url: "https://www.anthropic.com/engineering/building-effective-agents", kind: "Guide" }
        ],
        tutorPrompt: "Show me how to implement rolling conversation summarization with a token cap."
      },
      {
        id: "function-calling",
        title: "Function Calling & Tool Use",
        estimatedMinutes: 14,
        tldr: "Function calling lets the LLM emit a typed JSON tool request so your backend validates permissions, runs real code, and feeds results back.",
        overview:
          "Instead of guessing live order status or performing approximate math, you pass JSON Schema descriptions of backend functions (`get_order_status(order_id)`). The model emits `{ name, args }`; your server validates authorization, executes the real function, and sends the output back so the model writes a grounded reply.",
        whyItMatters:
          "Connects stateless language models securely to live databases, calculators, and external APIs.",
        analogy:
          "An RPC dispatcher where the LLM acts as a smart router emitting typed JSON requests and your server owns all controller logic and security.",
        diagrams: [
          {
            id: "diag-fn-call",
            kind: "animated-flow",
            title: "Function Calling Round-Trip",
            steps: [
              { id: "s1", label: "1. Prompt + Schemas", shortRole: "User + JSON Schema", detail: "Send 'Where is ORD-42?' alongside typed `get_order_status` schema.", componentType: "client" },
              { id: "s2", label: "2. Tool Call Payload", shortRole: "Model emits JSON", detail: "LLM requests `{ name: 'get_order_status', args: { order_id: 'ORD-42' } }`.", payloadExample: "get_order_status('ORD-42')", componentType: "ai" },
              { id: "s3", label: "3. Server Executes", shortRole: "Auth + DB Query", detail: "Backend checks user owns ORD-42, queries DB, returns `{ status: 'IN_TRANSIT' }`.", componentType: "service" },
              { id: "s4", label: "4. Final Reply", shortRole: "Grounded text", detail: "LLM reads tool output and tells user: 'Your order is in transit.'", componentType: "client" }
            ]
          }
        ],
        internalWorking: [
          "The LLM NEVER runs code directly—your application executes every tool call.",
          "Clear parameter names, enums, and docstring descriptions strongly determine tool accuracy.",
          "Always enforce user/tenant ownership checks inside the tool handler."
        ],
        codeTitle: "Tool schema + call + server response shape",
        codeLanguage: "json",
        code: `{
  "tool_schema": {
    "name": "get_order_status",
    "parameters": {
      "type": "object",
      "properties": { "order_id": { "type": "string" } },
      "required": ["order_id"]
    }
  },
  "model_emits": { "name": "get_order_status", "args": { "order_id": "ORD-90412" } },
  "server_returns": { "status": "IN_TRANSIT", "eta": "2026-12-08" }
}`,
        practicalScenario:
          "Support bot answers billing and shipping inquiries using 3 strictly read-only, user-scoped tools rather than exposing raw SQL.",
        commonMistakes: [
          "Exposing `run_raw_sql(query)` or destructive delete tools without authorization or confirmation.",
          "Trusting model-emitted `user_id` args instead of reading the authenticated session."
        ],
        quiz: [
          {
            id: "q-fn-1",
            question: "Who actually executes the function when an LLM triggers a tool call?",
            options: [
              "The LLM inference GPU executes your database queries directly",
              "Your application backend validates the payload and executes the function safely",
              "The browser runs SQL automatically"
            ],
            correctIndex: 1,
            explanation: "The model only outputs a structured request; your server owns execution and security."
          }
        ],
        resources: [
          { label: "Gemini Function Calling Docs", url: "https://ai.google.dev/gemini-api/docs/function-calling", kind: "Docs" }
        ],
        tutorPrompt: "Design 3 safe read-only tool schemas for a SaaS billing assistant."
      },
      {
        id: "structured-outputs-streaming",
        title: "Structured Outputs & Streaming Responses",
        estimatedMinutes: 14,
        tldr: "Schema-constrained decoding guarantees valid JSON/Pydantic at AI-to-code boundaries, while SSE streaming keeps user-facing chat snappy.",
        overview:
          "Structured outputs enforce a Pydantic or JSON Schema at token-decoding time by masking invalid tokens—eliminating fragile markdown-fence stripping and `JSON.parse` crashes. For user-facing text, Server-Sent Events (SSE) or NDJSON streams deliver tokens as they decode so users see progress in <400ms instead of staring at a spinner.",
        whyItMatters:
          "Every production AI app has two interfaces: typed JSON for backend code/DBs, and streaming responses for humans.",
        analogy:
          "Protobuf schema enforcement at the AI-to-database boundary; live ticker-tape streaming at the AI-to-human boundary.",
        diagrams: [
          {
            id: "diag-struct-stream",
            kind: "mermaid",
            title: "Two AI Output Modes: Constrained JSON vs. Token Streaming",
            code: `flowchart LR
  LLM["LLM Decoder"] --> JSON["Backend Boundary: response_schema (Pydantic/Zod) -> Validated Object"]
  LLM --> SSE["User Chat UI: SSE / NDJSON Stream -> Immediate Token Render"]`,
            fallbackSteps: [
              { label: "Structured Output", detail: "Token mask enforces exact JSON keys, enums, and types." },
              { label: "Streaming Response", detail: "Tokens flush over SSE as generated, optimizing perceived latency." }
            ]
          }
        ],
        internalWorking: [
          "Pass `response_mime_type='application/json'` and `response_schema=MyModel` with `temperature=0.0`.",
          "Validate parsed JSON again with Pydantic/Zod before writing to Postgres.",
          "For streaming APIs, flush NDJSON/SSE frames immediately and disable proxy buffering."
        ],
        codeTitle: "Pydantic schema-enforced extraction",
        codeLanguage: "python",
        code: `from typing import Literal
from pydantic import BaseModel
from google import genai

class BugTriage(BaseModel):
    component: str
    severity: Literal["sev1", "sev2", "sev3"]
    needs_escalation: bool

client = genai.Client()
res = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Checkout returning 502s for 40% of EU traffic.",
    config={"response_mime_type": "application/json", "response_schema": BugTriage, "temperature": 0.0},
)
triage = BugTriage.model_validate_json(res.text)`,
        practicalScenario:
          "Extracting `{ vendor, date, total_usd, line_items[] }` from uploaded receipts straight into billing Postgres tables with zero parsing errors.",
        commonMistakes: [
          "Asking 'Please reply only in valid JSON' in prose without using `response_schema`.",
          "Buffering an entire 2,000-token response on the server before sending anything to the UI."
        ],
        quiz: [
          {
            id: "q-so-1",
            question: "Why is `response_schema` more reliable than prompting 'Reply in valid JSON'?",
            options: [
              "It compiles Python into C++",
              "Constrained decoding masks invalid tokens at generation time so syntax/key errors cannot occur",
              "It disables rate limits"
            ],
            correctIndex: 1,
            explanation: "Schema-constrained decoding guarantees syntactic adherence to your schema."
          }
        ],
        resources: [
          { label: "Gemini Structured Outputs Docs", url: "https://ai.google.dev/gemini-api/docs/structured-output", kind: "Docs" }
        ],
        tutorPrompt: "Show how to stream NDJSON events from a Next.js Route Handler using @google/genai."
      }
    ]
  }
];
