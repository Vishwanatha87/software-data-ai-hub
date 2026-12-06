# CDA Hub — Software, Data, System Design & AI Engineering Platform

**Live Platform:** [https://www.cdahub.click/](https://www.cdahub.click/)

**CDA Hub** (`Code · Data · AI`) is a structured, visual, and dependency-driven engineering learning platform built with Next.js App Router, React, TypeScript, and the Gemini Interactions API. It takes learners from computer science foundations and core engineering through System Design, AI Engineering, and hands-on capstone builds.

---

## Learning Architecture

CDA Hub organizes **98 curriculum topics** (`66` implemented lessons + `32` roadmap-tracked planned nodes) across **5 interconnected domains** without duplicating shared concepts:

| Domain | Route | Focus |
| --- | --- | --- |
| **01. Foundations** | `/foundations` | Programming fundamentals, Python, JS/TS, OOP, DSA, SQL, Operating Systems, Networking, Linux, Git, Math & Statistics |
| **02. Core Engineering** | `/core-engineering` | Backend architecture, REST/GraphQL/gRPC APIs, OAuth2/JWT, SQL vs. NoSQL, OLTP/OLAP, Data Warehousing, ETL/ELT, Streaming, Cloud, Docker & Kubernetes, CI/CD, IaC |
| **03. System Design** | `/system-design` | 6-Stage progression: CS Foundations → Database Engineering → Python LLD → HLD Scaling Blocks → Distributed Systems → Real-World Case Studies |
| **04. AI Engineering** | `/ai` | 6-Stage progression: AI/ML Foundations → Deep Learning & Transformers → LLM Engineering → RAG & Knowledge Systems → AI Agents & MCP → Production AI & MLOps |
| **05. Practical Engineering** | `/practical` | Hands-on capstones (TinyLink URL Shortener, Grounded RAG + MCP Assistant), architecture case studies, 30-day & 6-week drills, interview playbook, and Bookmarks/Revision hub |

---

## Key Capabilities

- **Dependency Graph & Recommendations:** Curriculum nodes track `prerequisites`, `nextLessons`, and cross-domain references (`src/data/curriculum.ts`, `src/lib/curriculumGraph.ts`) to surface *"Learn First"* prerequisite banners and dynamic **Recommended Next** lessons on the dashboard.
- **Standardized 13-Section Lesson Template (`/learn/[lessonId]`):** Overview, Why It Matters, Real-World Analogy, Visual Diagrams, Internal Working, System Architecture, Code Implementation (`CodeBlock`), Practical Scenario, Comparisons, Common Mistakes, Expandable Interview Questions, Interactive Knowledge Check Quizzes, and Further Learning.
- **Visual Learning System:**
  - **Mermaid (`mermaid`):** Theme-synced flowcharts, sequence diagrams, and class/UML diagrams with step-by-step text fallbacks.
  - **Interactive Architecture (`@xyflow/react`):** Clickable component topology graphs with a live component inspector (responsibility, latency/throughput metrics, and failure modes).
  - **Animated Step-by-Step Flows:** Playable packet-flow walkthroughs for pipelines like RAG (`Documents → Parsing → Chunking → Embeddings → Vector DB → Retrieval → LLM → Response`), Load Balancing, and Self-Attention.
- **Multi-Level Progress & Study Tools:** Browser-persisted tracking (`cdahub:learning-progress-v2`) across Domain → Stage → Module → Lesson (`Not Started`, `In Progress`, `Completed`), bookmarks, personal notes, quiz best scores, revision queue, and recent history—plus automatic non-destructive migration from legacy trackers (`ai-field-guide:roadmap-completed`, `codedata-ai:sd-tracker-v1`, `codedata-ai:sd-capstone-done`).
- **Gemini Study Tutor (`/api/chat` & Dock):** Streaming AI tutor powered by `@google/genai` (`gemini-3.5-flash-lite` via Interactions API) with local Mini-RAG grounding across all domains and curated resources.
- **Warm Editorial Paper & Forest Ink Theme:** Responsive desktop/tablet/mobile layouts with Light and Dark theme toggling.

---

## Tech Stack

- **Framework:** Next.js `16.5.0` (App Router, Turbopack), React `19.3.1`, TypeScript `5.8.3`
- **Styling:** Tailwind CSS `3.4.17` + CSS custom properties in `src/app/globals.css`
- **Diagrams:** `mermaid`, `@xyflow/react`, and custom interactive SVG/CSS components
- **AI SDK:** `@google/genai` (`^3.7.0`)

---

## Project Structure

```text
src/
├── app/
│   ├── page.tsx                       # 5-Domain Dashboard
│   ├── foundations/page.tsx           # Domain 01 Landing Page
│   ├── core-engineering/page.tsx      # Domain 02 Landing Page
│   ├── system-design/                 # Domain 03 Landing + Fundamentals, LLD, HLD, Tracker, Capstone
│   ├── ai/                            # Domain 04 Landing + Glossary, Compare, Roadmap, Cheat Sheet, Tutor
│   ├── practical/page.tsx             # Domain 05 Hub (Projects, Case Studies, Drills, Revision)
│   ├── learn/[lessonId]/page.tsx      # Canonical SSG Lesson Route
│   ├── data/, frontend/, backend/     # Preserved discipline starter views
│   └── api/chat/route.ts              # Streaming Study Tutor + Mini-RAG endpoint
├── components/
│   ├── diagrams/                      # MermaidDiagram, InteractiveArchitectureDiagram, AnimatedFlowDiagram
│   ├── DashboardClient.tsx            # Dashboard UI
│   ├── DomainLandingClient.tsx        # Reusable Domain Roadmap & Stages view
│   ├── LessonTemplate.tsx             # 13-section canonical lesson layout
│   ├── KnowledgeCheckQuiz.tsx         # Interactive quiz with score persistence
│   ├── LearningProgressProvider.tsx   # Multi-level progress, notes, bookmarks & migration
│   └── StudyTutor*.tsx                # Study Tutor provider, dock & chat UI
├── data/
│   ├── curriculum.ts                  # 5-domain taxonomy, stages, modules & dependency graph
│   ├── lessons/                       # Flagship lessons & legacy track adapters
│   ├── fieldGuide.ts                  # AI concepts, comparisons, 6-week plan & cheat sheet
│   ├── systemDesign.ts                # Fundamentals, Python LLD, HLD, 30-day tracker & TinyLink Capstone
│   └── tracks.ts                      # Discipline starter topics & curated external resources
├── lib/
│   ├── curriculumGraph.ts             # Progress rollups & recommendation engine
│   ├── legacyLessonLinks.ts           # Canonical lesson cross-links for legacy track views
│   └── highlight.ts                   # Lightweight syntax tokenizer
└── types/
    └── learning.ts                    # Core TypeScript domain & lesson schemas
```

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional for Study Tutor):**
   Create `.env.local` in the project root:
   ```env
   GEMINI_API_KEY=your_google_ai_studio_api_key
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Type-check and build for production:**
   ```bash
   npm run lint
   npm run build
   ```
