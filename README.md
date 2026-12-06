# CDA Hub — AI Engineering Learning Path

**Live Platform:** [https://www.cdahub.click/](https://www.cdahub.click/)

**CDA Hub** is a focused, visual, and interactive **AI Engineering** learning workspace built with Next.js App Router, React, TypeScript, and the Gemini Interactions API. It uses a single unified sidebar-and-reader layout with **6 Main Lessons** and **26 Sub-lessons**—no separate glossaries, scattered roadmaps, or cluttered multi-track tabs.

---

## Curriculum Structure

| Main Lesson | Sub-lessons |
| --- | --- |
| **01. AI & ML Foundations** | AI vs. ML vs. Deep Learning · Supervised, Unsupervised & Model Evaluation · Neural Networks & Backpropagation · Training vs. Inference |
| **02. Deep Learning & Transformers** | Tokenization & Token Economics · Embeddings & Vector Space · Attention, Self-Attention & Transformers · How LLMs Generate Responses |
| **03. LLM Engineering** | Choosing Models · Prompt Engineering & System Prompts · Context Windows & Context Engineering · Function Calling & Tool Use · Structured Outputs & Streaming |
| **04. RAG & Knowledge Systems** | Document Ingestion & Chunking · Vector Databases, HNSW & ACLs · End-to-End RAG Architecture · Hybrid Search (BM25 + Dense) & Reranking · Advanced, Agentic & Graph RAG |
| **05. AI Agents & Orchestration** | AI Workflows vs. Autonomous Agents · Agent Memory & Planning · Model Context Protocol (MCP) · Multi-Agent Systems · Human-in-the-Loop (HITL) |
| **06. Production AI & MLOps** | Fine-Tuning & LoRA · AI Evaluations & Hallucinations · Guardrails & AI Security · Tracing, Observability & Cost Optimization |

---

## Features

- **Unified Sidebar & Lesson Reader:** Hierarchical Main Lessons & Sub-lessons, keyboard-searchable (`/`), progress bar (`cdahub:ai-completed-v1`), Prev/Next navigation, and deep-linkable URLs (`/?lesson=rag-pipeline`).
- **Visual Explanations:** Theme-synced **Mermaid** diagrams (`mermaid`), clickable **React Flow** architecture topologies (`@xyflow/react`), and playable **Step-by-Step Animated Flows**.
- **Interactive Learning Tools:** Inline syntax-highlighted code blocks with Copy, side-by-side comparison tables inside relevant lessons, Knowledge Check quizzes, and Light/Dark theme support.
- **AI Study Tutor (`POST /api/chat`):** Collapsible right-side tutor drawer powered by `@google/genai` (`gemini-3.5-flash-lite`) grounded directly on the curriculum lessons.

---

## Local Development

```bash
npm install
```

Optional for Study Tutor in `.env.local`:

```env
GEMINI_API_KEY=your_google_ai_studio_api_key
```

Run locally or build for production:

```bash
npm run dev
npm run lint
npm run build
```
