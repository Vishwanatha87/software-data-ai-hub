import type { LessonContent } from "@/types/learning";

export const FLAGSHIP_SYSTEMS_AI_LESSONS: Record<string, LessonContent> = {
  "load-balancing": {
    id: "load-balancing",
    overview:
      "A Load Balancer sits in front of a pool of backend servers, distributing incoming client traffic across healthy instances using algorithms like Round Robin, Least Connections, or Consistent Hashing while terminating TLS and removing unhealthy nodes.",
    whyItMatters:
      "Without a load balancer, a single server hits CPU/memory limits or becomes a single point of failure (SPOF) during crashes and deployments.",
    realWorldAnalogy:
      "An airport security coordinator directing arriving passengers to whichever screening lane currently has the shortest queue—and closing broken lanes automatically.",
    diagrams: [
      {
        id: "diag-lb-animated",
        kind: "animated-flow",
        title: "Step-by-Step Load Balancer Request Flow",
        caption: "Client → Load Balancer → Multiple Backend Servers → Database",
        steps: [
          {
            id: "client",
            label: "Client",
            shortRole: "HTTPS Request",
            detail: "Browser or mobile client resolves DNS to the Load Balancer Anycast IP and sends HTTPS GET /api/orders.",
            payloadExample: "GET /api/orders HTTP/2",
            componentType: "client"
          },
          {
            id: "lb",
            label: "Load Balancer (L7)",
            shortRole: "TLS + Routing",
            detail: "Terminates TLS 1.3, verifies active health checks, and selects the least-loaded healthy backend server.",
            payloadExample: "X-Forwarded-For: 203.0.113.42",
            componentType: "gateway"
          },
          {
            id: "servers",
            label: "Backend Pool (S1..S3)",
            shortRole: "Stateless Compute",
            detail: "Selected stateless API server runs business logic; failed servers are automatically drained from rotation.",
            payloadExample: "Server-2 active_conns=14 (picked)",
            componentType: "service"
          },
          {
            id: "db",
            label: "Cache / Database",
            shortRole: "Shared State",
            detail: "Backend reads Redis or PostgreSQL via pooled connections so any server can serve any user.",
            payloadExample: "SELECT * FROM orders WHERE user_id = $1",
            componentType: "database"
          }
        ]
      },
      {
        id: "diag-lb-reactflow",
        kind: "react-flow",
        title: "Interactive Load-Balanced Architecture (Click Components)",
        caption: "Click any node to inspect its role, throughput profile, and 10x failure mode.",
        nodes: [
          {
            id: "client",
            label: "Clients",
            sublabel: "Web / Mobile",
            category: "client",
            x: 10,
            y: 100,
            responsibility: "Initiates HTTPS requests with retry + backoff on 502/503.",
            metrics: "50,000 RPS peak",
            failureMode: "Aggressive zero-backoff retries amplify outages (retry storm)."
          },
          {
            id: "lb",
            label: "L7 Load Balancer",
            sublabel: "Envoy / ALB (HA Pair)",
            category: "gateway",
            x: 200,
            y: 100,
            responsibility: "Terminates TLS, runs /health checks every 5s, routes via Least Connections.",
            metrics: "< 2ms p99 proxy latency",
            failureMode: "Single LB instance is a SPOF; deploy active-active across AZs."
          },
          {
            id: "srv1",
            label: "API Server 1",
            sublabel: "AZ-A (Healthy)",
            category: "service",
            x: 410,
            y: 20,
            responsibility: "Executes stateless request handlers and returns JSON.",
            metrics: "1,500 RPS / instance",
            failureMode: "Slow GC pause triggers health check timeout."
          },
          {
            id: "srv2",
            label: "API Server 2",
            sublabel: "AZ-B (Healthy)",
            category: "service",
            x: 410,
            y: 180,
            responsibility: "Identical stateless replica in second Availability Zone.",
            metrics: "1,500 RPS / instance",
            failureMode: "Local in-memory state breaks users routed to Server 1."
          },
          {
            id: "db",
            label: "Redis + Postgres",
            sublabel: "Shared State Tier",
            category: "database",
            x: 620,
            y: 100,
            responsibility: "Stores shared sessions, cache, and durable relational records.",
            metrics: "p95 < 8ms via pooling",
            failureMode: "Connection exhaustion as stateless server count scales."
          }
        ],
        edges: [
          { id: "e-c-lb", source: "client", target: "lb", label: "TLS 1.3", animated: true },
          { id: "e-lb-s1", source: "lb", target: "srv1", label: "Least Conn", animated: true },
          { id: "e-lb-s2", source: "lb", target: "srv2", label: "Least Conn", animated: true },
          { id: "e-s1-db", source: "srv1", target: "db", label: "Pooled", animated: false },
          { id: "e-s2-db", source: "srv2", target: "db", label: "Pooled", animated: false }
        ]
      }
    ],
    internalWorking: [
      "L4 Load Balancers inspect only IP + TCP/UDP ports and forward packets fast without reading HTTP headers.",
      "L7 Load Balancers terminate TLS and parse HTTP paths, cookies, and headers—allowing `/api` and `/ws` routing or canary splits.",
      "Active health checks probe `/healthz` periodically; passive checks eject instances returning bursts of 5xx responses.",
      "Graceful draining stops sending new connections to a deploying server while letting in-flight requests complete."
    ],
    architecture: {
      summary: "Always deploy load balancers in redundant pairs across Availability Zones behind DNS/Anycast, fronting stateless compute.",
      components: [
        { name: "DNS / Anycast VIP", responsibility: "Distributes users to the nearest healthy regional edge LB." },
        { name: "L7 Reverse Proxy", responsibility: "TLS termination, HTTP/2 multiplexing, path routing, health checks." },
        { name: "Stateless Backend Pool", responsibility: "Horizontally scalable app replicas storing zero local session state." },
        { name: "Shared State (Redis/DB)", responsibility: "Externalizes sessions and durable state across all backend nodes." }
      ]
    },
    codeExamples: [
      {
        title: "Least-Connections + Health-Aware Load Balancer in Python",
        language: "python",
        code: `from dataclasses import dataclass

@dataclass
class BackendNode:
    name: str
    healthy: bool = True
    active_connections: int = 0

class LeastConnBalancer:
    def __init__(self, nodes: list[BackendNode]) -> None:
        self._nodes = nodes

    def acquire(self) -> BackendNode:
        healthy = [n for n in self._nodes if n.healthy]
        if not healthy:
            raise RuntimeError("503 Service Unavailable: no healthy backends")
        chosen = min(healthy, key=lambda n: n.active_connections)
        chosen.active_connections += 1
        return chosen

    def release(self, node: BackendNode) -> None:
        node.active_connections = max(0, node.active_connections - 1)`
      }
    ],
    practicalExample: {
      scenario: "Streaming AI chat API where some requests finish in 400ms and long tool-calling agents run for 12 seconds.",
      metricsOrNumbers: "Round Robin piles slow 12s agent requests onto unlucky servers; Least Connections keeps tail p99 latency balanced.",
      walkthrough: [
        "Use Least Connections (or Power-of-2-Choices) instead of naive Round Robin when request durations vary widely.",
        "Keep `/healthz` lightweight (process alive) and `/readyz` mindful so a brief DB blip doesn't trigger cascading restarts."
      ]
    },
    comparisons: {
      title: "L4 vs. L7 Load Balancing & Algorithms",
      columns: ["L4 (Transport)", "L7 (Application)"],
      rows: [
        { dimension: "Visibility", values: ["IP + TCP/UDP port only", "HTTP path, headers, cookies, gRPC metadata"] },
        { dimension: "TLS Termination", values: ["Pass-through to backends", "Terminates TLS at LB edge"] },
        { dimension: "Routing Power", values: ["Ultra-low overhead packet forwarding", "Canary splits, path routing, rate limiting"] }
      ]
    },
    commonMistakes: [
      "Enabling sticky sessions by default—breaks even load distribution and drops users during server deploys.",
      "Making `/healthz` run heavy DB queries across all nodes, accidentally DDoSing your own database."
    ],
    interviewQuestions: [
      {
        question: "When should you prefer Least Connections over Round Robin?",
        difficulty: "Mid-Level",
        answer:
          "Whenever request processing times vary significantly—such as LLM streaming endpoints, database-heavy queries, or mixed fast/slow API routes—because Round Robin can overload a node stuck with several long-running requests."
      }
    ],
    quiz: [
      {
        id: "q-lb-1",
        question: "Why should backend servers behind a Load Balancer remain stateless?",
        options: [
          "So any healthy server can handle any subsequent request and scale out/in freely",
          "Because HTTP forbids cookies",
          "So DNS never expires"
        ],
        correctIndex: 0,
        explanation:
          "Storing session state in Redis/DB instead of server RAM ensures seamless failover, auto-scaling, and rolling deploys."
      },
      {
        id: "q-lb-2",
        question: "Which layer load balancer can route `/api/v2/*` to a canary pool based on HTTP headers?",
        options: ["L4 Transport LB", "L7 Application LB", "ARP Switch"],
        correctIndex: 1,
        explanation:
          "Only an L7 load balancer terminates/inspects HTTP paths, headers, and cookies."
      }
    ],
    resources: [
      { label: "NGINX Load Balancing Guide", url: "https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/", kind: "Docs" }
    ],
    tutorPrompt: "Compare Round Robin, Least Connections, and Consistent Hashing with real production failure scenarios."
  },

  "ai-ml-dl-foundations": {
    id: "ai-ml-dl-foundations",
    overview:
      "Artificial Intelligence is the broad goal of building systems that perform cognitive tasks; Machine Learning learns patterns from data instead of explicit if/else rules; Deep Learning uses multi-layer neural networks to learn hierarchical features from raw text, images, and audio.",
    whyItMatters:
      "Great AI engineers don't force an LLM onto every task—they know when deterministic rules, lightweight classical ML (XGBoost), or deep learning/LLMs fit best.",
    realWorldAnalogy:
      "Rules-based AI is a tax bracket lookup table; Classical ML is a real-estate appraiser fitting weights to square footage and zip code; Deep Learning is a vision system learning edges -> shapes -> faces directly from pixels.",
    diagrams: [
      {
        id: "diag-ai-ml-dl",
        kind: "mermaid",
        title: "AI Hierarchy & Engineering Decision Spectrum",
        caption: "Choose the simplest layer that meets accuracy, latency, and cost constraints.",
        code: `flowchart TB
  AI["Artificial Intelligence (Any smart system: Rules, Search, ML)"]
  ML["Machine Learning (Learns parameters from data: Regression, Trees)"]
  DL["Deep Learning (Multi-layer Neural Nets: CNNs, Transformers)"]
  LLM["Generative Foundation Models (LLMs & Multimodal Transformers)"]
  AI --> ML --> DL --> LLM`,
        fallbackSteps: [
          { label: "AI", detail: "Broad umbrella including deterministic heuristics, search, and learned models." },
          { label: "Machine Learning", detail: "Statistical algorithms (linear models, gradient boosted trees) trained on features." },
          { label: "Deep Learning", detail: "Multi-layer neural networks learning representations automatically." },
          { label: "Foundation Models / LLMs", detail: "Massive pre-trained Transformers steered via prompts, RAG, and tools." }
        ]
      }
    ],
    internalWorking: [
      "Traditional Software: Developer writes `rules(input) -> output`.",
      "Machine Learning: Developer supplies `(input, expected_output)` examples; training optimizes parameters to minimize a loss function.",
      "Deep Learning stacks many non-linear layers so early layers detect simple patterns and deeper layers capture abstract semantics."
    ],
    practicalExample: {
      scenario: "Spam & fraud detection in a payments app.",
      metricsOrNumbers: "XGBoost tabular classifier runs in <2ms for $0.0001/1k predictions vs 500ms and 100x cost for an LLM.",
      walkthrough: [
        "Use deterministic regex/rules for known blocked patterns.",
        "Use tabular ML (XGBoost/Logistic Regression) for numerical risk features.",
        "Escalate ambiguous unstructured email text to an LLM."
      ]
    },
    comparisons: {
      title: "Rules vs. Classical ML vs. Deep Learning / LLMs",
      columns: ["Deterministic Rules", "Classical ML (Trees/Linear)", "Deep Learning / LLMs"],
      rows: [
        { dimension: "Data Needed", values: ["0 training rows (human rules)", "Hundreds–100k structured rows", "Millions of tokens (or zero-shot pre-trained LLM)"] },
        { dimension: "Best Input Type", values: ["Exact thresholds & compliance", "Tabular numbers & categories", "Unstructured text, code, images, audio"] },
        { dimension: "Latency & Cost", values: ["Microseconds / Free", "Sub-millisecond / Pennies", "100ms–seconds / GPU or token billing"] }
      ]
    },
    commonMistakes: [
      "Using an LLM to compute exact invoice sums or regex email validation when 3 lines of Python are 100% deterministic.",
      "Deploying ML models without measuring baseline accuracy against a simple heuristic."
    ],
    interviewQuestions: [
      {
        question: "When is a classical ML model (like XGBoost) better than an LLM?",
        difficulty: "Foundational",
        answer:
          "For structured tabular prediction (churn, credit risk, latency forecasting) where explainability, sub-5ms latency, deterministic numeric calibration, and low inference cost matter."
      }
    ],
    quiz: [
      {
        id: "q-aiml-1",
        question: "What fundamentally distinguishes Machine Learning from traditional rule-based programming?",
        options: [
          "ML models run without CPUs or GPUs",
          "ML learns decision rules/weights automatically from training examples instead of hand-coded if/else branches",
          "ML never makes mistakes on unseen data"
        ],
        correctIndex: 1,
        explanation:
          "ML infers parameters from labeled or unlabeled data to generalize to unseen inputs."
      }
    ],
    resources: [
      { label: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course", kind: "Guide" }
    ],
    tutorPrompt: "Give me 3 real product tasks and ask me whether to solve each with Rules, Classical ML, or an LLM."
  },

  "neural-networks-basics": {
    id: "neural-networks-basics",
    overview:
      "A neural network composes linear matrix multiplications (`W·x + b`) with non-linear activation functions (ReLU, GELU), measures error using a loss function, and updates weights via backpropagation and gradient descent.",
    whyItMatters:
      "Transformers and embedding encoders are stacked neural network layers—understanding forward passes and gradients explains fine-tuning, overfitting, and GPU memory limits.",
    realWorldAnalogy:
      "Tuning a mixing board with thousands of knobs: you play a song (forward pass), hear how off-key it is (loss), and nudge each knob slightly in the direction that reduces error (backpropagation).",
    diagrams: [
      {
        id: "diag-nn-cycle",
        kind: "animated-flow",
        title: "Training Loop: Forward Pass → Loss → Backprop → Weight Update",
        caption: "Step through one gradient descent training iteration.",
        steps: [
          { id: "forward", label: "1. Forward Pass", shortRole: "W·x + b -> Activation", detail: "Input features flow through hidden layers with non-linear activations to emit a prediction.", payloadExample: "y_hat = softmax(logits) -> [0.82, 0.18]", componentType: "ai" },
          { id: "loss", label: "2. Compute Loss", shortRole: "Prediction vs Target", detail: "Cross-entropy or MSE loss measures how wrong the prediction is with a single scalar score.", payloadExample: "loss = -log(0.82) = 0.198", componentType: "service" },
          { id: "backprop", label: "3. Backpropagation", shortRole: "Chain-rule gradients", detail: "Calculus chain rule computes ∂loss/∂W for every weight backwards from output to input.", payloadExample: "grad_W = dL/dW", componentType: "gateway" },
          { id: "step", label: "4. Optimizer Step", shortRole: "W := W - lr * grad", detail: "AdamW / SGD updates weights slightly downhill by learning rate, then repeats over mini-batches.", payloadExample: "W_new = W - 0.0003 * grad_W", componentType: "database" }
        ]
      }
    ],
    internalWorking: [
      "Without non-linear activation functions (ReLU, GELU), stacking 100 linear layers collapses mathematically into a single linear equation.",
      "Loss functions turn model quality into a smooth differentiable number (Cross-Entropy for next-token prediction; MSE for regression).",
      "During inference, backpropagation and optimizer states are skipped—only the forward pass runs."
    ],
    codeExamples: [
      {
        title: "Single neuron forward pass & gradient step in pure Python",
        language: "python",
        code: `import math

def sigmoid(z: float) -> float:
    return 1.0 / (1.0 + math.exp(-z))

# Train 1 weight on target y=1.0 for input x=2.0
w, b, lr = 0.2, 0.0, 0.1
x, y_true = 2.0, 1.0

for epoch in range(3):
    y_pred = sigmoid(w * x + b)
    error = y_pred - y_true
    # Gradient of binary cross-entropy wrt logit is (y_pred - y_true)
    w -= lr * error * x
    b -= lr * error
    print(f"epoch={epoch} pred={y_pred:.3f} w={w:.3f}")`
      }
    ],
    practicalExample: {
      scenario: "Understanding why LoRA fine-tuning needs far less GPU VRAM than full-parameter training.",
      walkthrough: [
        "Full training stores weights + gradients + Adam optimizer momentum/variance (often 4x+ weight memory).",
        "LoRA freezes huge base matrices and only stores gradients/optimizer states for tiny rank-decomposed adapter matrices."
      ]
    },
    commonMistakes: [
      "Evaluating model accuracy on the training set instead of a held-out validation/test set (hides overfitting).",
      "Setting learning rate too high so loss diverges to NaN."
    ],
    interviewQuestions: [
      {
        question: "Why do neural networks require non-linear activation functions like ReLU or GELU?",
        difficulty: "Foundational",
        answer:
          "The composition of any number of linear matrix multiplications is still a linear transformation. Non-linear activations allow multi-layer networks to approximate complex curved decision boundaries and language structure."
      }
    ],
    quiz: [
      {
        id: "q-nn-1",
        question: "Which step is ONLY executed during training, never during production inference?",
        options: ["Forward pass", "Tokenization", "Backpropagation & optimizer weight updates"],
        correctIndex: 2,
        explanation:
          "Inference only computes the forward pass with frozen model weights."
      }
    ],
    resources: [
      { label: "3Blue1Brown: Neural Networks Series", url: "https://www.3blue1brown.com/topics/neural-networks", kind: "Video" }
    ],
    tutorPrompt: "Explain backpropagation and overfitting simply with a small Python example."
  },

  "attention-transformer-architecture": {
    id: "attention-transformer-architecture",
    overview:
      "The Transformer replaces sequential recurrent processing with parallel Self-Attention: every token projects Query, Key, and Value vectors so the model dynamically weights which prior tokens are most relevant before feeding through Feed-Forward MLP blocks.",
    whyItMatters:
      "Self-attention explains why context length increases compute quadratically, why KV caching speeds up token streaming, and how LLMs resolve pronouns and code references.",
    realWorldAnalogy:
      "In a library research room, every word holds a Query card ('what context am I looking for?'), a Key label ('what topic am I?'), and a Value folder ('what information do I carry?'). Matching Queries to Keys blends the right Value folders together.",
    diagrams: [
      {
        id: "diag-transformer-block",
        kind: "mermaid",
        title: "Decoder-Only Transformer Block (GPT / Gemini / Claude)",
        caption: "Repeated N times (e.g., 32–96 layers) from Token Embeddings up to Next-Token Logits.",
        code: `flowchart TB
  Tok["Input Token IDs"] --> Emb["Token + Positional Embeddings"]
  Emb --> Attn["Masked Multi-Head Self-Attention (Q, K, V)"]
  Attn --> Add1["Residual Add & LayerNorm"]
  Add1 --> FFN["Feed-Forward MLP (GELU / SwiGLU)"]
  FFN --> Add2["Residual Add & LayerNorm"]
  Add2 --> Head["Linear LM Head + Softmax -> Next Token"]`,
        fallbackSteps: [
          { label: "Embeddings + Position", detail: "Maps discrete token IDs to dense vectors plus sequence order signal." },
          { label: "Causal Self-Attention", detail: "Each token attends only to itself and earlier tokens using Q·K^T / √d_k." },
          { label: "Feed-Forward MLP", detail: "Processes each token position independently to refine features." },
          { label: "LM Head", detail: "Projects final vector into vocabulary logits for next-token sampling." }
        ]
      },
      {
        id: "diag-attention-steps",
        kind: "animated-flow",
        title: "How Self-Attention Resolves Context ('it' -> 'server')",
        caption: "Step through Scaled Dot-Product Attention on 'The server crashed because it ran out of RAM'.",
        steps: [
          { id: "qkv", label: "1. Project Q, K, V", shortRole: "Linear projections", detail: "Each token vector creates Query (what I seek), Key (what I offer), and Value (my meaning).", payloadExample: "q_it = x_it @ W_Q", componentType: "ai" },
          { id: "scores", label: "2. Dot-Product Scores", shortRole: "Q · K^T / √d_k", detail: "Token 'it' compares its Query against every earlier token's Key; 'server' scores highest.", payloadExample: "score('it', 'server') = 4.8", componentType: "gateway" },
          { id: "softmax", label: "3. Causal Mask & Softmax", shortRole: "Attention weights", detail: "Future tokens are masked to -infinity so tokens can't peek ahead; softmax normalizes weights to sum to 1.", payloadExample: "weights = {'server': 0.78, 'crashed': 0.14}", componentType: "service" },
          { id: "blend", label: "4. Weighted Value Sum", shortRole: "Contextualized vector", detail: "Multiply weights by Value vectors so 'it' now carries the semantic representation of 'server'.", payloadExample: "out_it = 0.78*V_server + 0.14*V_crashed + ...", componentType: "database" }
        ]
      }
    ],
    internalWorking: [
      "Attention formula: `Attention(Q, K, V) = softmax((Q · K^T) / sqrt(d_k) + causal_mask) · V`.",
      "Multi-head attention runs several Q/K/V subspaces in parallel—one head tracks syntax, another tracks coreference, another tracks indentation.",
      "Decoder LLMs use a causal mask so token `t` cannot attend to future tokens `t+1..n`.",
      "KV Cache stores previously computed Key/Value tensors during autoregressive generation so generating token `t+1` doesn't recompute tokens `1..t`."
    ],
    codeExamples: [
      {
        title: "Scaled Dot-Product Self-Attention in pure Python (conceptual)",
        language: "python",
        code: `import math

def softmax(xs: list[float]) -> list[float]:
    m = max(xs)
    exps = [math.exp(x - m) for x in xs]
    s = sum(exps)
    return [e / s for e in exps]

def attention_step(q: list[float], keys: list[list[float]], values: list[list[float]]) -> list[float]:
    scale = math.sqrt(len(q))
    scores = [sum(qi * ki for qi, ki in zip(q, k)) / scale for k in keys]
    weights = softmax(scores)
    dim = len(values[0])
    return [sum(w * v[d] for w, v in zip(weights, values)) for d in range(dim)]`
      }
    ],
    practicalExample: {
      scenario: "Why prompt prefix caching lowers latency and cost for long system prompts.",
      walkthrough: [
        "Static system instructions + few-shot examples sit at the start of the prompt.",
        "Because causal attention only looks backward, K and V matrices for that static prefix stay identical across requests.",
        "Caching those K/V tensors avoids recomputing attention over thousands of prefix tokens."
      ]
    },
    commonMistakes: [
      "Thinking Transformers read words strictly one-by-one during prefill—input prompt tokens are processed in parallel!",
      "Forgetting that self-attention scales O(N^2) with sequence length N, increasing memory & latency on giant unpruned prompts."
    ],
    interviewQuestions: [
      {
        question: "What problem does the KV Cache solve during LLM generation?",
        difficulty: "Senior",
        answer:
          "Without a KV cache, generating each new token would require recomputing Key and Value projections for the entire preceding sequence (O(N^2) total work across N generated tokens). Caching past K/V tensors reduces each decoding step to attending only the new token against cached K/V states."
      }
    ],
    quiz: [
      {
        id: "q-trans-1",
        question: "Why do decoder-only LLMs apply a causal mask before softmax in self-attention?",
        options: [
          "To compress embeddings into 8-bit integers",
          "To prevent each token position from attending to future tokens during training and generation",
          "To remove punctuation tokens"
        ],
        correctIndex: 1,
        explanation:
          "Causal masking enforces autoregressive next-token prediction—token t can only see tokens <= t."
      }
    ],
    resources: [
      { label: "The Illustrated Transformer (Jay Alammar)", url: "https://jalammar.github.io/illustrated-transformer/", kind: "Guide" }
    ],
    tutorPrompt: "Walk me through Q, K, V projections and why dividing by sqrt(d_k) stabilizes training."
  },

  "rag-architecture-pipeline": {
    id: "rag-architecture-pipeline",
    overview:
      "Retrieval-Augmented Generation (RAG) pairs stateless LLMs with a live external search pipeline—indexing private documents into chunked vectors + keywords and injecting only verified top-K passages with citations into the runtime prompt.",
    whyItMatters:
      "LLMs cannot know your private company docs, yesterday's incidents, or user-scoped permissions without hallucinating; RAG grounds answers in verifiable sources.",
    realWorldAnalogy:
      "Giving a sharp engineer an open-book search index over Notion, Confluence, and GitHub—forcing them to quote exact `[source_id]` references rather than guessing from memory.",
    diagrams: [
      {
        id: "diag-rag-animated",
        kind: "animated-flow",
        title: "End-to-End RAG Pipeline Flow",
        caption: "Documents → Parsing → Chunking → Embeddings → Vector Database → Retrieval → LLM → Response",
        steps: [
          { id: "docs", label: "1. Documents", shortRole: "PDFs, MD, Tickets", detail: "Raw proprietary sources (runbooks, Confluence, API specs) arrive from ingestion connectors.", payloadExample: "runbook-webhooks.md", componentType: "storage" },
          { id: "parse", label: "2. Parsing", shortRole: "Extract structure", detail: "Extract clean text, headings, and tables while preserving source URLs and ACL permissions.", payloadExample: "title='Webhooks', acl='eng'", componentType: "service" },
          { id: "chunk", label: "3. Chunking", shortRole: "300–600 tok blocks", detail: "Split by semantic headings with 10–15% overlap and prepend parent breadcrumb headers.", payloadExample: "[Webhooks > Retries] ...", componentType: "service" },
          { id: "embed", label: "4. Embeddings", shortRole: "Dense vectorization", detail: "Encode each chunk into a normalized semantic vector using the same embedding model used at query time.", payloadExample: "[0.014, -0.082, ...]", componentType: "ai" },
          { id: "vectordb", label: "5. Vector Database", shortRole: "HNSW + BM25 + ACL", detail: "Store vector + raw text + BM25 full-text + tenant/ACL metadata inside pgvector or Qdrant.", payloadExample: "WHERE tenant_id = $2", componentType: "database" },
          { id: "retrieve", label: "6. Retrieval + Rerank", shortRole: "Hybrid RRF -> Top 5", detail: "Combine semantic + keyword search, enforce ACL filter, and rerank top 40 down to best 5 chunks.", payloadExample: "top_5_chunks (score >= 0.35)", componentType: "gateway" },
          { id: "llm", label: "7. LLM Grounding", shortRole: "Cite or refuse", detail: "Inject top 5 chunks into prompt with strict rule: cite [source_id] and say 'I don't know' if missing.", payloadExample: "temperature=0.1", componentType: "ai" },
          { id: "resp", label: "8. Cited Response", shortRole: "Verified answer", detail: "Stream grounded response with clickable citation badges back to the user.", payloadExample: "Set backoff to 30s [sec-4].", componentType: "client" }
        ]
      },
      {
        id: "diag-rag-reactflow",
        kind: "react-flow",
        title: "Interactive RAG System Architecture (Ingestion vs. Query Path)",
        caption: "Click any component to inspect its responsibility and production failure mode.",
        nodes: [
          { id: "ingest", label: "Doc Ingestion & Chunker", sublabel: "Offline Pipeline", category: "storage", x: 20, y: 20, responsibility: "Parses Markdown/PDFs into 400-token structural chunks with ACL metadata.", metrics: "Idempotent upsert by doc hash", failureMode: "Blind character slicing splits tables/code in half." },
          { id: "embed", label: "Embedding Model", sublabel: "text-embedding-004", category: "ai", x: 240, y: 20, responsibility: "Maps chunk text and user queries into matching vector coordinates.", metrics: "768–1536 dims", failureMode: "Mixing two different embedding models corrupts similarity." },
          { id: "vdb", label: "Vector + BM25 Index", sublabel: "pgvector / Qdrant", category: "database", x: 460, y: 100, responsibility: "Runs HNSW semantic + BM25 lexical search filtered by user permissions.", metrics: "< 35ms p95", failureMode: "Missing tenant_id/ACL filter leaks private data across orgs." },
          { id: "user", label: "User Query", sublabel: "Authenticated", category: "client", x: 20, y: 180, responsibility: "Sends natural-language question with verified session role.", metrics: "Streaming UI", failureMode: "Unauthenticated queries bypass ACL boundaries." },
          { id: "rerank", label: "RRF + Reranker", sublabel: "Top 40 -> Top 5", category: "gateway", x: 240, y: 180, responsibility: "Fuses keyword + dense hits and cross-encoder scores top candidates.", metrics: "~120ms stage", failureMode: "Stuffing 25 raw noisy chunks triggers 'lost in the middle'." },
          { id: "llm", label: "Grounded LLM", sublabel: "Cited Synthesis", category: "ai", x: 680, y: 100, responsibility: "Synthesizes answer strictly from retrieved chunks with [source_id] citations.", metrics: "temperature=0.1", failureMode: "No escape hatch forces hallucinations on out-of-domain queries." }
        ],
        edges: [
          { id: "r1", source: "ingest", target: "embed", label: "Chunks", animated: false },
          { id: "r2", source: "embed", target: "vdb", label: "Upsert", animated: false },
          { id: "r3", source: "user", target: "vdb", label: "Query + ACL", animated: true },
          { id: "r4", source: "vdb", target: "rerank", label: "Top 40", animated: true },
          { id: "r5", source: "rerank", target: "llm", label: "Top 5", animated: true }
        ]
      }
    ],
    internalWorking: [
      "Ingestion runs asynchronously: extract text -> split structurally -> prepend section breadcrumbs -> embed -> upsert with content hash.",
      "Query time embeds the user question with the exact same model, filters by ACL permissions, and runs Hybrid Search (BM25 + dense).",
      "A cross-encoder reranker narrows top 30–50 candidates down to the sharpest 3–5 chunks.",
      "The prompt constrains the LLM to cite `[chunk_id]` and explicitly return 'I don't know' when evidence is absent."
    ],
    codeExamples: [
      {
        title: "Grounded RAG query with ACL filter & citation enforcement",
        language: "python",
        code: `def answer_with_rag(user_query: str, user_role: str) -> str:
    chunks = hybrid_search_and_rerank(query=user_query, acl_filter=user_role, top_k=5)
    if not chunks:
        return "I couldn't find any matching internal documentation for that."

    context = "\\n\\n".join(f"[{c['id']}] ({c['url']})\\n{c['text']}" for c in chunks)
    prompt = f"""Answer using ONLY the sources below. Cite facts inline like [source_id].
If the answer isn't present, say "I don't know."

<sources>
{context}
</sources>

Question: {user_query}"""
    return llm.generate(prompt, temperature=0.1)`
      }
    ],
    practicalExample: {
      scenario: "Internal engineering Q&A bot over 12,000 Confluence & GitHub runbook pages.",
      metricsOrNumbers: "Upgrading naive dense search -> Hybrid (BM25+Dense) + Rerank lifted Recall@5 from 71% to 92%.",
      walkthrough: [
        "Attach `team_acl` metadata to every chunk during ingestion.",
        "Combine BM25 (for error codes like `ERR_502`) with cosine vector search via Reciprocal Rank Fusion.",
        "Track retrieved chunk IDs in OpenTelemetry spans so bad answers are debuggable in seconds."
      ]
    },
    comparisons: {
      title: "Naive RAG vs. Production Hybrid RAG",
      columns: ["Naive RAG", "Production Hybrid RAG"],
      rows: [
        { dimension: "Chunking", values: ["Fixed 500-char slices", "Heading/AST-aware + breadcrumb headers"] },
        { dimension: "Retrieval", values: ["Dense vector only", "BM25 + Dense (RRF) + Cross-Encoder Rerank"] },
        { dimension: "Security & Grounding", values: ["No ACL filter, no citations", "Mandatory tenant/ACL WHERE filter + [id] citations"] }
      ]
    },
    commonMistakes: [
      "Blaming the LLM for hallucinating before inspecting whether the retriever actually returned the right paragraph.",
      "Forgetting tenant/permission ACL filters in vector DB queries.",
      "Re-embedding unchanged documents on every cron run instead of hashing content."
    ],
    interviewQuestions: [
      {
        question: "A user says your RAG bot 'hallucinated' the wrong refund window. How do you debug it systematically?",
        difficulty: "Mid-Level",
        answer:
          "First inspect the trace's retrieved chunks: (1) If the right chunk wasn't retrieved, fix chunking, BM25 hybrid search, or reranking (Retrieval failure). (2) If the right chunk WAS retrieved but ignored/twisted, tighten system prompt grounding rules, lower temperature, and inspect faithfulness evals (Generation failure)."
      }
    ],
    quiz: [
      {
        id: "q-rag-1",
        question: "Why should Hybrid Search (BM25 + Dense) be preferred over Dense Embeddings alone for technical docs?",
        options: [
          "BM25 runs on GPUs only",
          "Dense vectors often miss exact identifiers like error codes (`42P01`) or function names that BM25 matches reliably",
          "BM25 eliminates the need for chunking"
        ],
        correctIndex: 1,
        explanation:
          "Lexical BM25 excels at exact identifiers while dense vectors capture paraphrased intent; RRF merges both strengths."
      },
      {
        id: "q-rag-2",
        question: "Where should user authorization / tenant permissions be enforced in RAG?",
        options: [
          "By asking the LLM in the system prompt to hide unauthorized facts",
          "Inside the Vector/Search database query filter BEFORE chunks reach the LLM prompt",
          "Only in frontend CSS"
        ],
        correctIndex: 1,
        explanation:
          "Never rely on prompt instructions for access control—filter by `tenant_id` / `acl` at database query time."
      }
    ],
    resources: [
      { label: "Google Gemini Embeddings & RAG Guide", url: "https://ai.google.dev/gemini-api/docs/embeddings", kind: "Docs" }
    ],
    tutorPrompt: "Quiz me on debugging retrieval vs generation failures in a RAG pipeline."
  },

  "case-url-shortener": {
    id: "case-url-shortener",
    overview:
      "A URL Shortener (like TinyLink / Bitly) maps long URLs to compact 7-character Base62 short codes (`https://cda.click/a9X2kP1`), serving 100:1 read-heavy HTTP 302 redirects in <15ms while capturing click analytics asynchronously.",
    whyItMatters:
      "Unites capacity estimation, Base62 encoding, Postgres partitioning, Redis Singleflight cache protection, rate limiting, and async telemetry in one crisp blueprint.",
    realWorldAnalogy:
      "A coat-check counter: drop off a bulky coat (long URL) and receive a 7-character claim ticket (Base62 code); most visitors come back just to pick up coats via fast lookup.",
    diagrams: [
      {
        id: "diag-tinylink-flow",
        kind: "react-flow",
        title: "TinyLink URL Shortener Interactive Architecture",
        caption: "Click each tier to inspect redirect latency budgets and 10x failure mitigations.",
        nodes: [
          { id: "edge", label: "API Gateway + Rate Limiter", sublabel: "Token Bucket", category: "gateway", x: 15, y: 95, responsibility: "Enforces per-IP Token Bucket limits on POST /shorten and routes GET /{code}.", metrics: "10,000 read RPS / 100 write RPS", failureMode: "Unthrottled bots flood DB with synthetic URL creations." },
          { id: "api", label: "FastAPI Redirect Service", sublabel: "Stateless Python", category: "service", x: 235, y: 95, responsibility: "Validates URLs, encodes Base62 IDs, checks Redis, issues HTTP 302 + async click event.", metrics: "p99 < 15ms on cache hit", failureMode: "Using 301 Permanent blocks click telemetry in browser caches." },
          { id: "redis", label: "Redis Cache", sublabel: "Singleflight + Negative Cache", category: "cache", x: 465, y: 20, responsibility: "Caches hot short_code -> long_url and coalesces concurrent misses.", metrics: "> 95% cache hit ratio", failureMode: "Viral link expiry triggers cache stampede against Postgres." },
          { id: "pg", label: "PostgreSQL", sublabel: "Hash/Range Partitioned", category: "database", x: 465, y: 170, responsibility: "Durable source of truth with unique index on short_code and partitioned click tables.", metrics: "~2 TB / 5 yrs", failureMode: "Single unpartitioned click table bloats vacuum & indexes." },
          { id: "queue", label: "Click Telemetry Queue", sublabel: "Async Batch Writer", category: "queue", x: 690, y: 95, responsibility: "Buffers click events off the redirect hot path and batch-inserts every 1,000 rows.", metrics: "0ms added to redirect", failureMode: "Synchronous DB INSERT on every redirect slows redirects 5x." }
        ],
        edges: [
          { id: "t1", source: "edge", target: "api", label: "HTTPS", animated: true },
          { id: "t2", source: "api", target: "redis", label: "1. Lookup", animated: true },
          { id: "t3", source: "api", target: "pg", label: "2. Miss", animated: false },
          { id: "t4", source: "api", target: "queue", label: "3. Async Click", animated: true }
        ]
      }
    ],
    internalWorking: [
      "62^7 = 3.52 trillion unique codes—ample capacity for decades at 100 writes/sec.",
      "Use HTTP `302 Found` (temporary) instead of `301 Moved Permanently` if you need accurate click analytics.",
      "Cache both valid mappings AND short-TTL negative markers (`NULL_SENTINEL`) for nonexistent codes to prevent cache penetration attacks.",
      "Use Redis Singleflight (single in-flight DB fetch per missing hot key) to stop viral link cache stampedes."
    ],
    codeExamples: [
      {
        title: "Deterministic Base62 Encoder in Python",
        language: "python",
        code: `ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
BASE = len(ALPHABET)

def encode_base62(num: int) -> str:
    if num < 0:
        raise ValueError("ID must be non-negative")
    if num == 0:
        return ALPHABET[0]
    chars: list[str] = []
    while num > 0:
        num, rem = divmod(num, BASE)
        chars.append(ALPHABET[rem])
    return "".join(reversed(chars))`
      }
    ],
    practicalExample: {
      scenario: "100M new URLs/month (~40 writes/sec, 4,000 reads/sec average, 12,000 reads/sec peak).",
      metricsOrNumbers: "600 bytes/row * 6B rows (5 yrs) ~ 3.6 TB storage; Redis 64GB cluster holds top 20% hot links.",
      walkthrough: [
        "Validate URL scheme (`https://` only) to block `javascript:` XSS phishing.",
        "Assign unique monotonic/Snowflake ID -> Base62 encode (no hash collisions!).",
        "Push click telemetry to an async queue so redirect latency never waits on analytics writes."
      ]
    },
    commonMistakes: [
      "Returning `301 Moved Permanently` and wondering why analytics drop to zero (browsers cache 301 forever and bypass your server).",
      "Taking `md5(url)[:7]` without collision handling and overwriting another user's link.",
      "Writing click analytics synchronously inside `GET /{code}`."
    ],
    interviewQuestions: [
      {
        question: "How do you prevent a viral link whose Redis TTL just expired from crashing PostgreSQL?",
        difficulty: "Mid-Level",
        answer:
          "Use Singleflight (request coalescing) so only one worker queries Postgres per expired key while concurrent requests await its result, plus jittered TTLs and proactive refresh on hot keys."
      }
    ],
    quiz: [
      {
        id: "q-url-1",
        question: "Why do analytics-enabled URL shorteners prefer HTTP 302 over HTTP 301?",
        options: [
          "302 compresses URLs smaller",
          "301 is permanently cached by browsers so future clicks never hit your server for analytics",
          "302 only works with IPv6"
        ],
        correctIndex: 1,
        explanation:
          "302 Found tells browsers to check your shortener on each click (or respect Cache-Control), preserving telemetry."
      }
    ],
    resources: [
      { label: "TinyLink Interactive Capstone Build", url: "/system-design/capstone", kind: "Guide" }
    ],
    tutorPrompt: "Quiz me on TinyLink capacity math, Base62 collisions, and Redis Singleflight."
  },

  "project-production-rag-assistant": {
    id: "project-production-rag-assistant",
    overview:
      "Build an end-to-end Grounded RAG + MCP Engineering Assistant with structure-aware Markdown chunking, pgvector + BM25 Hybrid Search, cross-encoder reranking, OpenTelemetry tracing, and a 40-case automated CI eval suite.",
    whyItMatters:
      "Combines Stage 2–6 AI Engineering concepts with real backend discipline—proving you can ship measurable, cited, cost-controlled AI systems.",
    realWorldAnalogy:
      "Your own miniature production Perplexity/Internal Engineering Copilot backed by real unit-tested retrieval and CI eval gates.",
    diagrams: [
      {
        id: "diag-proj-rag-build",
        kind: "mermaid",
        title: "5-Milestone Project Build Roadmap",
        caption: "Build and verify each stage sequentially before moving to the next.",
        code: `flowchart LR
  M1["M1: Markdown Chunker + Metadata"] --> M2["M2: pgvector + BM25 Hybrid"]
  M2 --> M3["M3: Rerank + Grounded Citations"]
  M3 --> M4["M4: Read-Only MCP Tool + Traces"]
  M4 --> M5["M5: 40-Case CI Eval Gate"]`,
        fallbackSteps: [
          { label: "M1: Ingestion", detail: "Parse Markdown by headings, prepend breadcrumbs, attach ACL metadata." },
          { label: "M2: Hybrid Search", detail: "Index vectors in pgvector + tsvector BM25, fuse via RRF." },
          { label: "M3: Grounded Generation", detail: "Rerank top 40 -> 5, enforce [source_id] citations & 'I don't know'." },
          { label: "M4: MCP + Tracing", detail: "Expose read-only ticket/status tool via MCP and emit OpenTelemetry spans." },
          { label: "M5: CI Evals", detail: "Score Recall@5, JSON schema validity, and binary faithfulness in CI." }
        ]
      }
    ],
    internalWorking: [
      "Milestone 1: Write deterministic Markdown chunker (~400 tokens) keyed by `(source_url, section_idx)` + content SHA-256.",
      "Milestone 2: Create Postgres `docs_chunks` table with HNSW vector index + GIN tsvector index + `tenant_id` ACL filter.",
      "Milestone 3: Implement RRF fusion + reranker threshold + strict citation prompt (`temperature=0.1`).",
      "Milestone 4: Wrap `retrieve`, `rerank`, and `llm_generate` in OpenTelemetry spans logging latency and token USD cost.",
      "Milestone 5: Build a 40-case golden JSON eval suite including 10 out-of-domain unanswerable questions."
    ],
    codeExamples: [
      {
        title: "Project verification eval gate (Python)",
        language: "python",
        code: `def check_release_gate(results: list[dict]) -> None:
    recall_at_5 = sum(r["found_target_chunk"] for r in results) / len(results)
    faithful_rate = sum(r["is_faithful"] for r in results) / len(results)
    assert recall_at_5 >= 0.85, f"Recall@5 too low: {recall_at_5:.2f}"
    assert faithful_rate >= 0.92, f"Faithfulness regression: {faithful_rate:.2f}"`
      }
    ],
    practicalExample: {
      scenario: "Shipping your capstone repo with reproducible evaluation badges.",
      walkthrough: [
        "Seed 100+ real engineering docs into local Postgres/pgvector via Docker Compose.",
        "Run the 40-case eval script before and after adding BM25 + reranking and record the metric delta in README.md."
      ]
    },
    commonMistakes: [
      "Skipping out-of-domain questions in the eval dataset (never testing whether the bot refuses to hallucinate).",
      "Hardcoding API keys or skipping PII redaction in trace logs."
    ],
    quiz: [
      {
        id: "q-projrag-1",
        question: "Why include ~10 unanswerable/out-of-domain questions in your 40-case RAG eval suite?",
        options: [
          "To inflate token spend",
          "To verify the assistant refuses gracefully instead of fabricating plausible hallucinations",
          "To slow down CI builds"
        ],
        correctIndex: 1,
        explanation:
          "Measuring refusal accuracy on unanswerable inputs catches prompt or threshold regressions that cause hallucinations."
      }
    ],
    resources: [
      { label: "6-Week AI Study Roadmap", url: "/ai/roadmap", kind: "Guide" },
      { label: "Hamel Husain: Your AI Product Needs Evals", url: "https://hamel.dev/blog/posts/evals/", kind: "Guide" }
    ],
    tutorPrompt: "Help me design the 40-case golden eval dataset structure for my Grounded RAG project."
  },

  "interview-prep-playbook": {
    id: "interview-prep-playbook",
    overview:
      "A practical interview and architecture-review playbook unifying System Design (5-step script), AI Engineering (RAG/Agents/Evals trade-offs), and Python LLD (clean interfaces + invariants).",
    whyItMatters:
      "Senior interviews test structured thinking under ambiguity—how you clarify constraints, justify trade-offs, and spot failure modes—rather than memorized diagrams.",
    realWorldAnalogy:
      "Running a pre-flight checklist before takeoff: clarify constraints first, draw the baseline happy path, then stress-test 10x scale and failure recovery.",
    diagrams: [
      {
        id: "diag-interview-flow",
        kind: "animated-flow",
        title: "45-Minute System & AI Design Interview Pacing",
        caption: "Follow a disciplined 5-phase clock so you never run out of time before discussing trade-offs.",
        steps: [
          { id: "p1", label: "0–5 min: Scope", shortRole: "Clarify & SLAs", detail: "Confirm functional scope, read/write ratio, latency SLOs, consistency needs, and non-goals.", componentType: "client" },
          { id: "p2", label: "5–12 min: Math & API", shortRole: "QPS + Contracts", detail: "Estimate peak QPS, storage over 5 years, and sketch core REST/gRPC/tool contracts.", componentType: "gateway" },
          { id: "p3", label: "12–25 min: Core HLD", shortRole: "Happy-path flow", detail: "Draw Client -> LB/Gateway -> Services -> Cache/Vector/DB -> Async Queue clearly.", componentType: "service" },
          { id: "p4", label: "25–38 min: Deep Dive", shortRole: "Bottlenecks & AI Evals", detail: "Dive into sharding, Singleflight, RAG hybrid+rerank, or agent loop caps & eval metrics.", componentType: "database" },
          { id: "p5", label: "38–45 min: Failure & Ops", shortRole: "10x & Observability", detail: "Cover circuit breakers, DLQs, multi-AZ failover, tracing, and cost controls.", componentType: "ai" }
        ]
      }
    ],
    internalWorking: [
      "Always state *why* you pick a component over an alternative (e.g., 'Postgres + pgvector first to avoid syncing a second DB at 100k chunks').",
      "For AI interviews, separate Retrieval metrics (Recall@K) from Generation faithfulness and cost/latency budgets.",
      "For LLD interviews, clarify invariants upfront, define small `Protocol` interfaces, and handle concurrency/validation cleanly."
    ],
    practicalExample: {
      scenario: "Answering 'Design an AI Customer Support Copilot' in 45 minutes.",
      walkthrough: [
        "Clarify: internal agent-assist vs public autonomous chat; latency target (<2s TTFT); strict tenant ACLs.",
        "Design: Hybrid RAG (BM25 + pgvector + Rerank) for policy citations + risk-tiered HITL gate before issuing refunds.",
        "Deep dive: CI golden eval suite, PII redaction guardrail, OpenTelemetry span tracing, and prompt caching."
      ]
    },
    commonMistakes: [
      "Drawing Kafka, Kubernetes, and 12 microservices in minute 2 before asking traffic scale.",
      "Proposing autonomous multi-agent swarms without step limits, guardrails, or evaluation criteria."
    ],
    quiz: [
      {
        id: "q-int-1",
        question: "What should you establish in the first 5 minutes of any System Design or AI Architecture interview?",
        options: [
          "Exact Kubernetes YAML indentation",
          "Functional scope, scale/QPS assumptions, latency/consistency SLAs, and non-goals",
          "Programming language syntax trivia"
        ],
        correctIndex: 1,
        explanation:
          "Scoping constraints first drives every downstream caching, database, and model choice."
      }
    ],
    resources: [
      { label: "30-Day System Design Tracker", url: "/system-design/tracker", kind: "Tool" },
      { label: "AI Engineering Compare Matrices", url: "/ai/compare", kind: "Guide" }
    ],
    tutorPrompt: "Run a mock 15-minute System Design & AI Engineering interview with me—ask one step at a time."
  }
};
