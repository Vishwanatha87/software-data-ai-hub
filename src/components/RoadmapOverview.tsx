"use client";

interface RoadmapOverviewProps {
  onSelectLesson: (lessonId: string) => void;
}

const FOUR_PILLARS = [
  {
    verb: "Learn",
    title: "Understand AI",
    detail: "LLMs, tokens, embeddings, context windows, and conceptual transformers.",
    targetLessonId: "ai-vs-ml-dl-genai",
    tone: "emerald"
  },
  {
    verb: "Build",
    title: "Integrate AI",
    detail: "APIs, prompting, structured outputs, tool calling, and RAG.",
    targetLessonId: "llm-sdks-auth",
    tone: "indigo"
  },
  {
    verb: "Develop",
    title: "Build AI Features",
    detail: "Agents, chatbots, search, automation, and AI coding workflows.",
    targetLessonId: "ai-app-architecture",
    tone: "teal"
  },
  {
    verb: "Ship",
    title: "Productionize AI",
    detail: "Evaluation, security, reliability, monitoring, and cost optimization.",
    targetLessonId: "model-routing-selection",
    tone: "ochre"
  }
];

const BUILD_PROJECTS = [
  {
    id: "project-1-ai-chat",
    num: "Project 1",
    title: "AI Chat Application",
    level: "Beginner",
    desc: "Build a ChatGPT-style app using an LLM API, token streaming, conversation history, and structured outputs."
  },
  {
    id: "project-2-doc-rag",
    num: "Project 2",
    title: "Chat with Your Documents",
    level: "Intermediate",
    desc: "Build a RAG app with document uploads, chunking, embeddings, vector search, ACL filters, and source citations."
  },
  {
    id: "project-3-ai-agent",
    num: "Project 3",
    title: "AI Agent with Approval",
    level: "Intermediate",
    desc: "Build an agent that calls APIs, queries databases, executes tools, and pauses for human approval on writes."
  },
  {
    id: "project-4-dev-assistant",
    num: "Project 4",
    title: "AI Developer Assistant",
    level: "Advanced",
    desc: "Build a CLI/IDE tool that indexes a codebase, searches files, explains symbols, and helps debug failures."
  },
  {
    id: "project-5-prod-ai-app",
    num: "Project 5",
    title: "Production AI Application",
    level: "Advanced",
    desc: "Deploy a complete AI application with auth, Postgres, RAG, CI evals, tracing, guardrails, and cost controls."
  }
];

export function RoadmapOverview({ onSelectLesson }: RoadmapOverviewProps) {
  return (
    <div className="roadmap-overview-stack">
      {/* 4-Stage Learning Journey */}
      <section aria-label="4-stage journey">
        <div className="four-pillars-grid">
          {FOUR_PILLARS.map((p) => (
            <button
              key={p.verb}
              type="button"
              className={`pillar-card tone-${p.tone}`}
              onClick={() => onSelectLesson(p.targetLessonId)}
            >
              <span className="pillar-verb">{p.verb}</span>
              <strong className="pillar-title">{p.title}</strong>
              <span className="pillar-detail">{p.detail}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Visual Learning Dependency Architecture (Clickable!) */}
      <section className="roadmap-map-box" aria-label="AI for Software Engineers dependency map">
        <div className="roadmap-map-head">
          <span className="diagram-kind-pill">Interactive Learning Dependency Map</span>
          <p className="diagram-caption">
            Click any stage below to jump directly to its first lesson. Note that AI Coding Tools run in parallel—start anytime.
          </p>
        </div>

        <div className="roadmap-flow">
          <button
            type="button"
            className="roadmap-stage-btn stage-emerald"
            onClick={() => onSelectLesson("ai-vs-ml-dl-genai")}
          >
            <strong>01 · AI Fundamentals</strong>
            <span>LLMs · Tokens · Embeddings · Context</span>
          </button>

          <span className="roadmap-arrow" aria-hidden="true">&darr;</span>

          <button
            type="button"
            className="roadmap-stage-btn stage-blue"
            onClick={() => onSelectLesson("llm-sdks-auth")}
          >
            <strong>02 · LLM APIs and Prompting</strong>
            <span>API integration · Structured outputs · Tool calling</span>
          </button>

          <span className="roadmap-arrow" aria-hidden="true">&darr;</span>

          <div className="roadmap-split-row">
            <button
              type="button"
              className="roadmap-stage-btn stage-indigo"
              onClick={() => onSelectLesson("ai-app-architecture")}
            >
              <strong>03 · AI Applications</strong>
              <span>Chatbots · Search · Extraction · Async Jobs</span>
            </button>

            <button
              type="button"
              className="roadmap-stage-btn stage-indigo"
              onClick={() => onSelectLesson("what-is-rag")}
            >
              <strong>04 · RAG Systems</strong>
              <span>Ingestion · Chunking · Vector DB · Hybrid &amp; Eval</span>
            </button>
          </div>

          <span className="roadmap-arrow" aria-hidden="true">&darr;</span>

          <button
            type="button"
            className="roadmap-stage-btn stage-blue"
            onClick={() => onSelectLesson("what-are-agents")}
          >
            <strong>05 · Agentic Applications</strong>
            <span>Execution loop · Workflows · Memory · MCP · HITL</span>
          </button>

          <span className="roadmap-arrow" aria-hidden="true">&darr;</span>

          <button
            type="button"
            className="roadmap-stage-btn stage-ochre"
            onClick={() => onSelectLesson("model-routing-selection")}
          >
            <strong>07 · Production AI Engineering</strong>
            <span>Routing · Caching · Security · Evals · Monitoring</span>
          </button>

          <div className="roadmap-parallel-divider" aria-hidden="true" />

          <button
            type="button"
            className="roadmap-stage-btn stage-teal"
            onClick={() => onSelectLesson("coding-tools-landscape")}
          >
            <strong>06 · AI-Assisted Software Development (Parallel Track)</strong>
            <span>Start anytime: Copilot, Cursor, Claude Code, Codex, Gemini CLI, rules &amp; MCP</span>
          </button>
        </div>
      </section>

      {/* 5 Practical Build Projects */}
      <section aria-labelledby="projects-map-heading">
        <div style={{ marginBottom: "0.75rem" }}>
          <h2 id="projects-map-heading" className="article-h2">
            What You Will Build (5 Practical Projects)
          </h2>
          <p className="module-detail">
            Apply each module by building real software features—from streaming chat to production RAG and agents.
          </p>
        </div>

        <div className="projects-roadmap-grid">
          {BUILD_PROJECTS.map((proj) => (
            <button
              key={proj.id}
              type="button"
              className="project-roadmap-card"
              onClick={() => onSelectLesson(proj.id)}
            >
              <div className="project-card-top">
                <span className="diagram-kind-pill">{proj.num}</span>
                <span className={`level-pill level-${proj.level.toLowerCase()}`}>
                  {proj.level}
                </span>
              </div>
              <strong className="project-card-title">{proj.title}</strong>
              <span className="project-card-desc">{proj.desc}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
