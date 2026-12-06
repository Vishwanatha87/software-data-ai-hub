# CDA Hub — AI for Software Engineers

**Understand AI. Build with AI. Engineer AI-powered applications.**

**Live Platform:** [https://www.cdahub.click/](https://www.cdahub.click/)

CDA Hub is a practical learning platform teaching software engineers the AI concepts, LLM APIs, application patterns, RAG pipelines, agentic workflows, AI coding tools, and production guardrails needed to ship reliable AI-powered software.

---

## Curriculum Structure (`00`–`08`)

| Module | Focus |
| --- | --- |
| **00. Start Here · Roadmap** | 4-stage journey (*Learn → Build → Develop → Ship*), clickable dependency map & 5 build projects |
| **01. AI Fundamentals for Developers** | AI/ML/DL/GenAI, how LLMs work conceptually, tokens, context windows, training vs. inference, conceptual Transformers, embeddings & popular models |
| **02. Working with LLM APIs** | OpenAI/Anthropic/Gemini SDKs, message roles, prompting, context engineering, temperature, streaming, structured outputs, tool calling & pricing |
| **03. Building AI-Powered Applications** | Full-stack AI architecture, chatbots & memory, backend/DB integration, file processing, search/extraction, streaming UI, retries & async jobs |
| **04. RAG & Knowledge-Based Applications** | RAG fundamentals, document parsing, chunking strategies, vector DBs, ACL metadata filtering, hybrid search & reranking, advanced RAG & evals |
| **05. AI Agents & Automation** | Workflows vs. agents, execution loops, planning, memory/state, frameworks vs. direct SDKs, MCP, HITL approvals & multi-agent evals |
| **06. AI Coding Tools & Productivity** *(Parallel Track)* | Copilot, Cursor, Claude Code, Codex, Gemini CLI, `AGENTS.md`/rules, codegen/refactoring, debugging/testing, agentic workflows, MCP dev tools & AI SDLC |
| **07. Production AI & Security** | Model routing & practical fine-tuning overview, semantic caching, cost/latency tuning, prompt injection & privacy, guardrails, CI evals & OTel tracing |
| **08. Hands-On Build Projects** | 5 practical capstones: AI Chat App · Chat with Your Documents · AI Agent with Approval · AI Developer Assistant · Production AI Application |

---

## Local Development

```bash
npm install
```

Optional for the streaming Study Tutor (`POST /api/chat`) in `.env.local`:

```env
GEMINI_API_KEY=your_google_ai_studio_api_key
```

Run locally or verify build:

```bash
npm run dev
npm run lint
npm run build
```
