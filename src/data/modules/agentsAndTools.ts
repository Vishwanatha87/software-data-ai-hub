import type { MainLesson } from "@/types/curriculum";

export const AGENTS_AND_TOOLS_MODULES: MainLesson[] = [
  {
    id: "ai-agents-automation",
    number: "05",
    title: "AI Agents & Automation",
    subtitle: "Loops · Memory · Frameworks · MCP · HITL",
    sublessons: [
      {
        id: "what-are-agents",
        title: "What Are AI Agents? (LLM vs. Workflow vs. Agent)",
        estimatedMinutes: 14,
        tldr: "Single LLM calls solve 1-step tasks; Workflows follow developer-coded paths (predictable); Agents let the LLM loop over tools until a goal finishes.",
        overview:
          "Software engineers should pick the simplest control structure: (1) a single LLM call for summarization/classification, (2) a deterministic **AI Workflow** where your code controls branches (`if/else`, parallel calls), or (3) an **AI Agent** where the LLM iteratively picks tools, inspects outputs, and decides when the task is complete.",
        whyItMatters:
          "Avoids wrapping simple 2-step pipelines in slow, expensive, unpredictable agent loops.",
        analogy:
          "A deterministic CI/CD DAG (Workflow) vs an engineer debugging a failing test suite interactively in a terminal (Agent).",
        diagrams: [
          {
            id: "diag-lwa",
            kind: "mermaid",
            title: "LLM Call vs. Workflow vs. Autonomous Agent",
            code: `flowchart LR
  subgraph L["1. Single LLM"]
    L1["Prompt -> Output"]
  end
  subgraph W["2. Deterministic Workflow"]
    W1["Step A"] --> W2{"Code Branch"} --> W3["Parallel Steps"]
  end
  subgraph A["3. Bounded Agent"]
    A1["Think -> Pick Tool"] --> A2["Observe Result"] --> A1
  end`,
            fallbackSteps: [
              { label: "Single LLM", detail: "One prompt -> one structured or prose response." },
              { label: "Workflow", detail: "Developer owns control flow; predictable latency and cost." },
              { label: "Agent", detail: "LLM controls tool loop when step count cannot be known upfront." }
            ]
          }
        ],
        internalWorking: [
          "Default to Workflows whenever steps are known in advance.",
          "Reserve Agents for open-ended exploration (code debugging, multi-step research, dynamic troubleshooting)."
        ],
        comparison: {
          title: "Workflow vs. AI Agent",
          columns: ["Deterministic Workflow", "Autonomous AI Agent"],
          rows: [
            { dimension: "Control Ownership", values: ["Application code (`if/else`, DAG)", "LLM picks tools & stop condition"] },
            { dimension: "Latency & Cost", values: ["Fixed & predictable", "Variable (must cap `MAX_STEPS`)"] },
            { dimension: "Reliability", values: ["High; easy stage unit tests", "Requires trajectory evals & guardrails"] }
          ]
        },
        practicalScenario:
          "An invoice extractor is a 2-step Workflow; an automated PR bug-fixer that searches files, runs tests, and iterates on errors is an Agent.",
        commonMistakes: [
          "Calling every 2-step prompt chain an 'autonomous agent'.",
          "Deploying an agent loop with no `MAX_STEPS` or token cap."
        ],
        quiz: [
          {
            id: "q-wa-1",
            question: "When is an AI Workflow strictly better than an autonomous Agent?",
            options: [
              "When the sequence of steps is known upfront (e.g., classify -> extract -> save)",
              "When debugging an unknown failure across 400 files",
              "Never"
            ],
            correctIndex: 0,
            explanation: "Predictable multi-step tasks run faster, cheaper, and more reliably as developer-coded workflows."
          }
        ],
        resources: [
          { label: "Building Effective Agents (Anthropic)", url: "https://www.anthropic.com/engineering/building-effective-agents", kind: "Guide" }
        ],
        tutorPrompt: "Give me 3 product specs and ask me whether each should be a Single Call, Workflow, or Agent."
      },
      {
        id: "agent-loop-tools",
        title: "Agent Execution Loop & Tool Calling",
        estimatedMinutes: 14,
        tldr: "An agent loop is a bounded `for step in range(MAX_STEPS)` cycle: send history + tools -> execute returned tool calls -> append results -> repeat.",
        overview:
          "Under the hood, an AI agent isn't magic—it is a clean `for` loop around an LLM API. Each iteration passes the conversation + tool declarations; if the model emits `tool_calls`, your server validates and runs them, appends tool outputs to history, and calls the LLM again until it returns final text or hits `MAX_STEPS`.",
        whyItMatters:
          "Seeing the 20-line loop removes mystery and highlights where validation, timeouts, and cost caps belong.",
        analogy:
          "A standard `while` event loop dispatching commands and feeding stdout observations back into the next turn.",
        diagrams: [
          {
            id: "diag-agent-loop",
            kind: "animated-flow",
            title: "Inside the Bounded Agent Loop",
            steps: [
              { id: "init", label: "1. Goal + Tools", shortRole: "step = 0", detail: "Send user goal and JSON Schema tools to the LLM.", componentType: "client" },
              { id: "decide", label: "2. LLM Decides", shortRole: "Text or tool_call?", detail: "If model returns final text, break and return; if tool_call, continue.", componentType: "ai" },
              { id: "run", label: "3. Execute Tool", shortRole: "Validate + run", detail: "Backend validates args, executes tool safely, catches errors as strings.", componentType: "service" },
              { id: "obs", label: "4. Append & Loop", shortRole: "step < MAX_STEPS", detail: "Append observation to history and iterate until done or budget exhausted.", componentType: "gateway" }
            ]
          }
        ],
        internalWorking: [
          "Return tool validation errors *as readable text* to the LLM so it can self-correct arguments on the next step.",
          "Enforce both `MAX_STEPS` (e.g., 8) and total token/wall-clock timeout."
        ],
        codeTitle: "Bounded agent execution loop (Python)",
        codeLanguage: "python",
        code: `MAX_STEPS = 8

def run_agent(goal: str, tools: dict) -> str:
    history = [{"role": "user", "content": goal}]
    for _ in range(MAX_STEPS):
        reply = llm.generate(history, tools=list(tools.keys()))
        if not reply.tool_calls:
            return reply.text
        for call in reply.tool_calls:
            fn = tools.get(call.name)
            try:
                obs = fn(**call.args) if fn else f"Error: unknown tool {call.name}"
            except Exception as exc:
                obs = f"Tool error: {exc}"
            history.append({"role": "tool", "name": call.name, "content": str(obs)})
    raise TimeoutError("Agent reached MAX_STEPS without completing")`,
        practicalScenario:
          "When a SQL/API tool returns `'Error: missing start_date'`, feeding that error string back lets the model immediately fix its arguments on step 2.",
        commonMistakes: [
          "Crashing the whole request on a minor tool argument error instead of returning the error message as an observation.",
          "Using `while True:` with zero step or budget limit."
        ],
        quiz: [
          {
            id: "q-loop-1",
            question: "Why return recoverable tool errors as text observations instead of throwing immediately?",
            options: [
              "So the LLM can read the error and self-correct its tool arguments on the next turn",
              "To hide bugs from logs",
              "Because Python lacks exceptions"
            ],
            correctIndex: 0,
            explanation: "Self-correction from clear error messages is a core strength of tool-using loops (while still logging errors)."
          }
        ],
        resources: [
          { label: "Gemini Function Calling Guide", url: "https://ai.google.dev/gemini-api/docs/function-calling", kind: "Docs" }
        ],
        tutorPrompt: "Add duplicate-tool-call loop detection to the `run_agent` Python loop."
      },
      {
        id: "planning-workflows",
        title: "Planning, Decomposition & Multi-Step Workflows",
        estimatedMinutes: 13,
        tldr: "Break complex goals into explicit steps using Prompt Chaining, Parallel Fan-Out, Routing, or Plan-and-Execute checklists.",
        overview:
          "Rather than asking one prompt to do five jobs at once, decompose work using proven software patterns: **Routing** (classify intent first), **Chaining** (Step 1 outline -> Step 2 verify -> Step 3 format), **Parallelization** (fan out independent checks simultaneously), and **Plan-and-Execute** (generate a checklist before executing tools).",
        whyItMatters:
          "Each focused step gets a cleaner prompt, simpler evals, and lower latency via parallel fan-out.",
        analogy:
          "Breaking a 400-line God function into small, single-responsibility functions orchestrated cleanly.",
        diagrams: [
          {
            id: "diag-wf-patterns",
            kind: "mermaid",
            title: "Three High-Leverage Workflow Patterns",
            code: `flowchart LR
  In["User Request"] --> Route["Router (Classify Intent)"]
  Route -->|Parallel Fan-Out| A["Check Security"]
  Route -->|Parallel Fan-Out| B["Check Style"]
  A --> Merge["Synthesize Final Report"]
  B --> Merge`,
            fallbackSteps: [
              { label: "Router", detail: "Direct input to specialized prompt/model." },
              { label: "Parallel Fan-Out", detail: "Run independent subtasks concurrently with `Promise.all` / `asyncio.gather`." },
              { label: "Synthesize", detail: "Merge structured outputs into one cohesive result." }
            ]
          }
        ],
        internalWorking: [
          "Run independent LLM checks in parallel (`Promise.all`) to cut wall time.",
          "Validate outputs between chained steps using Pydantic/Zod."
        ],
        codeTitle: "Parallel fan-out code review workflow (TypeScript)",
        codeLanguage: "typescript",
        code: `async function reviewPullRequest(diff: string) {
  const [security, performance, tests] = await Promise.all([
    runCheck("security-auditor", diff),
    runCheck("perf-reviewer", diff),
    runCheck("test-coverage", diff),
  ]);
  return synthesizeReview({ security, performance, tests });
}`,
        practicalScenario:
          "Splitting PR review into 3 parallel specialist prompts reduced missed security bugs and cut review latency from 9s sequential to 3.2s.",
        commonMistakes: [
          "Chaining 6 sequential LLM calls when 4 of them have zero data dependency and could run in parallel.",
          "Stuffing 5 unrelated tasks into one mega-prompt."
        ],
        quiz: [
          {
            id: "q-plan-1",
            question: "Which workflow pattern cuts wall-clock latency when running 3 independent checks on one document?",
            options: ["Sequential chaining", "Parallel fan-out (`Promise.all` / `asyncio.gather`)", "Raising temperature"],
            correctIndex: 1,
            explanation: "Independent LLM calls execute concurrently in the wall time of the slowest call."
          }
        ],
        resources: [
          { label: "Anthropic Workflow Patterns", url: "https://www.anthropic.com/engineering/building-effective-agents", kind: "Guide" }
        ],
        tutorPrompt: "Show an Orchestrator-Workers workflow in TypeScript with typed subtask schemas."
      },
      {
        id: "agent-memory-state",
        title: "Agent Memory & State Management",
        estimatedMinutes: 13,
        tldr: "Separate short-term execution state (scratchpad & checkpoints) from persistent user/task memory stored cleanly in Postgres.",
        overview:
          "Long-running agents need durable state so crashes or pauses don't restart from scratch. Persist step checkpoints (`thread_id`, `step_idx`, `tool_results`) in Postgres/Redis, compact bulky tool logs before adding them to context, and store verified user preferences separately as structured memory.",
        whyItMatters:
          "Enables pause/resume, human approvals, debugging replays, and consistent multi-session personalization.",
        analogy:
          "Saving state snapshots in a durable workflow engine (like Temporal or DB checkpoints) rather than keeping state only in volatile RAM.",
        diagrams: [
          {
            id: "diag-state-mem",
            kind: "mermaid",
            title: "Short-Term Scratchpad vs. Durable Checkpoint State",
            code: `flowchart TB
  Step["Agent Step N"] --> Compact["Extract Key Observation (Keep Prompt Lean)"]
  Step --> DB["Persist Full Step & State to Postgres Checkpoint"]
  Prefs["Long-Term Memory (Verified User Prefs)"] --> Step`,
            fallbackSteps: [
              { label: "Compact Scratchpad", detail: "Keep active context concise." },
              { label: "Durable Checkpoints", detail: "Save every step to DB for crash recovery and HITL pause/resume." },
              { label: "Scoped Long-Term Memory", detail: "Persist explicit user preferences with tenant isolation." }
            ]
          }
        ],
        internalWorking: [
          "Keep raw tool outputs in DB logs for debugging, while putting concise summaries in the LLM prompt.",
          "Let users view and delete stored long-term memory entries."
        ],
        practicalScenario:
          "An agent awaiting manager approval persists step #4 to Postgres, shuts down its serverless worker, and resumes seamlessly 3 hours later when approved.",
        commonMistakes: [
          "Keeping agent state solely in server memory (lost on deploy or serverless timeout).",
          "Allowing unverified model guesses to overwrite persistent user memory."
        ],
        quiz: [
          {
            id: "q-am-1",
            question: "Why persist agent step checkpoints to Postgres or Redis between tool executions?",
            options: [
              "To enable crash recovery, HITL pause/resume, and auditability across stateless serverless runs",
              "Because JSON cannot hold strings",
              "To increase token prices"
            ],
            correctIndex: 0,
            explanation: "Externalized checkpoints make multi-step workflows durable and resumable."
          }
        ],
        resources: [
          { label: "Durable Execution Concepts", url: "https://useworkflow.dev/", kind: "Docs" }
        ],
        tutorPrompt: "Design a Postgres checkpoint table for resumable multi-step agents."
      },
      {
        id: "agent-frameworks",
        title: "Agent Frameworks vs. Direct SDK Loops",
        estimatedMinutes: 11,
        tldr: "Start with direct provider SDKs (~40 lines of typed code); adopt frameworks only when you genuinely need durable replay, graph state, or multi-provider adapters.",
        overview:
          "Frameworks like Vercel AI SDK, PydanticAI, LangGraph, and CrewAI provide ready-made streaming, state graphs, and tool loops—but heavy abstractions can obscure prompts, complicate debugging, and lag behind new model features. Direct SDK calls keep your prompts and control flow 100% transparent.",
        whyItMatters:
          "Saves teams from wrestling opaque framework abstractions when 50 lines of TypeScript or Python suffice.",
        analogy:
          "Choosing plain `fetch` / SQL vs adopting a heavy ORM—pick abstractions only when their concrete capabilities outweigh indirection.",
        diagrams: [
          {
            id: "diag-fw-choice",
            kind: "mermaid",
            title: "When to Use Direct SDKs vs. Frameworks",
            code: `flowchart LR
  Need["Project Needs"] --> Simple{"Standard chat / RAG / <10 tools?"}
  Simple -- "Yes" --> Direct["Direct SDK (@google/genai / AI SDK) — Transparent & Fast"]
  Simple -- "No (Durable Pause / Complex Graphs)" --> FW["Typed Framework (PydanticAI / LangGraph / Workflow)"]`,
            fallbackSteps: [
              { label: "Direct SDK", detail: "Full prompt visibility, easy debugging, zero lock-in." },
              { label: "Framework / Durable Runtime", detail: "Adopt when you need built-in UI streaming hooks, durable sleep/resume, or complex state graphs." }
            ]
          }
        ],
        internalWorking: [
          "Even if you use a framework, always inspect the exact raw JSON/messages actually sent to the LLM.",
          "Prefer lightweight, strongly-typed SDKs (`@google/genai`, `ai`, `pydantic-ai`)."
        ],
        comparison: {
          title: "Direct Provider SDK vs. Agent Framework",
          columns: ["Direct Provider SDK", "Lightweight Typed SDK (AI SDK / PydanticAI)", "Heavy Orchestration Framework"],
          rows: [
            { dimension: "Transparency", values: ["100% clear", "High", "Can obscure raw prompts & retries"] },
            { dimension: "Best For", values: ["Custom loops, single workflows", "Streaming React UIs + typed tools", "Complex stateful graphs / durable replay"] }
          ]
        },
        practicalScenario:
          "Replacing a 600-line multi-abstraction agent chain with 60 lines of typed Python cut debugging time from hours to minutes.",
        commonMistakes: [
          "Installing a massive framework before understanding the underlying 20-line tool-calling loop.",
          "Being unable to see the actual system prompt sent after framework wrappers mutate it."
        ],
        quiz: [
          {
            id: "q-fw-1",
            question: "What is the main risk of adopting a heavy agent framework too early?",
            options: [
              "It prevents using TypeScript",
              "Opaque wrapper layers hide exact prompts, tool schemas, and failure causes",
              "It doubles CPU clock speed"
            ],
            correctIndex: 1,
            explanation: "Visibility into raw prompts and tool payloads is essential for debugging and evals."
          }
        ],
        resources: [
          { label: "Building Effective Agents (Frameworks Advice)", url: "https://www.anthropic.com/engineering/building-effective-agents", kind: "Guide" }
        ],
        tutorPrompt: "Compare Vercel AI SDK, PydanticAI, and raw `@google/genai` for a TypeScript + Python team."
      },
      {
        id: "mcp-integration",
        title: "MCP (Model Context Protocol) & Tool Integration",
        estimatedMinutes: 14,
        tldr: "MCP standardizes how AI hosts (IDEs, CLIs, agents) discover and call external tools and data servers over JSON-RPC—USB-C for AI tools.",
        overview:
          "Instead of writing bespoke Postgres, GitHub, or Sentry integrations for every agent and IDE, MCP defines an open client-server protocol (`tools/list`, `tools/call`, `resources/list`, `prompts/list`) over stdio or Streamable HTTP. Write an MCP server once and reuse it everywhere.",
        whyItMatters:
          "Rapidly becoming the universal integration layer across coding assistants and enterprise agents.",
        analogy:
          "USB-C for AI integrations: build a Jira or Postgres MCP server once, plug it into Cursor, Claude Code, Gemini CLI, and internal Slack bots.",
        diagrams: [
          {
            id: "diag-mcp",
            kind: "mermaid",
            title: "MCP Client-Server Architecture",
            code: `flowchart LR
  Host["AI Host (IDE / CLI / App Agent)"] --> Client["MCP Client"]
  Client -->|JSON-RPC: tools/list & tools/call| S1["Postgres MCP Server"]
  Client -->|JSON-RPC: resources/read| S2["Internal Docs MCP Server"]`,
            fallbackSteps: [
              { label: "Dynamic Discovery", detail: "Client fetches available tools via `tools/list`." },
              { label: "Standardized Execution", detail: "Host routes tool calls to the server via `tools/call`." }
            ]
          }
        ],
        internalWorking: [
          "Keep MCP servers least-privilege: expose read-only operations by default or gate writes.",
          "Inspect and test local MCP servers cleanly with MCP Inspector."
        ],
        codeTitle: "MCP JSON-RPC tools/call example",
        codeLanguage: "json",
        code: `{
  "jsonrpc": "2.0",
  "id": 42,
  "method": "tools/call",
  "params": {
    "name": "get_recent_errors",
    "arguments": { "service": "checkout", "limit": 5 }
  }
}`,
        practicalScenario:
          "Platform engineers ship one read-only `metrics-mcp` server shared by developers in their editors and the on-call triage bot.",
        commonMistakes: [
          "Building an MCP server for 2 tiny private helper functions inside one app (inline function calling is simpler).",
          "Giving an MCP server unrestricted admin DB credentials."
        ],
        quiz: [
          {
            id: "q-mcp-1",
            question: "When should you build an MCP server instead of plain inline function calling?",
            options: [
              "When you want to share reusable tool/data integrations across multiple AI hosts, IDEs, CLIs, or teams",
              "For a single private 5-line helper function",
              "To replace CSS"
            ],
            correctIndex: 0,
            explanation: "MCP shines for portable, reusable integrations across multiple AI clients."
          }
        ],
        resources: [
          { label: "Model Context Protocol Docs", url: "https://modelcontextprotocol.io/introduction", kind: "Docs" }
        ],
        tutorPrompt: "Walk through building a minimal read-only MCP server in TypeScript."
      },
      {
        id: "human-in-the-loop",
        title: "Human-in-the-Loop (HITL) Systems",
        estimatedMinutes: 12,
        tldr: "Tag tools by risk tier; let read-only lookups run autonomously while pausing high-stakes writes for human diff approval.",
        overview:
          "Never let an autonomous loop silently issue refunds, send external emails, or alter production infra. Classify tools into `READ_ONLY` vs `HIGH_RISK`. When the agent proposes a `HIGH_RISK` action, persist workflow state, present an Approve/Edit/Reject preview in the UI, and log human edits into your eval dataset.",
        whyItMatters:
          "Makes agentic automation safe enough for real financial, customer, and engineering workflows.",
        analogy:
          "A GitHub Pull Request review or `terraform plan` confirmation before mutating production.",
        diagrams: [
          {
            id: "diag-hitl-gate",
            kind: "mermaid",
            title: "Risk-Tiered Human Approval Gate",
            code: `flowchart LR
  Prop["Tool Call Proposed"] --> Tier{"Risk Tier?"}
  Tier -- "READ_ONLY" --> Exec["Run Immediately"]
  Tier -- "HIGH_RISK" --> Pause["Persist State + Preview Diff"]
  Pause --> Review{"Approve?"}
  Review -- "Yes" --> Exec
  Review -- "Edit / Reject" --> Eval["Save to Golden Evals"]`,
            fallbackSteps: [
              { label: "Read-Only Autonomy", detail: "Search and lookups execute without friction." },
              { label: "Approval Pause", detail: "Writes wait for explicit human confirmation." }
            ]
          }
        ],
        internalWorking: [
          "Avoid asking humans to approve every tiny search (causes approval fatigue).",
          "Show exact side effects and diff previews cleanly."
        ],
        codeTitle: "Risk-tiered tool dispatcher (TypeScript)",
        codeLanguage: "typescript",
        code: `type RiskTier = "READ_ONLY" | "HIGH_RISK";

async function dispatchTool(call: { name: string; args: unknown; risk: RiskTier }) {
  if (call.risk === "HIGH_RISK") {
    const ticketId = await approvalQueue.createPending({ tool: call.name, args: call.args });
    return { status: "AWAITING_APPROVAL", ticketId };
  }
  return executeReadOnly(call.name, call.args);
}`,
        practicalScenario:
          "A customer support agent investigates an outage autonomously, drafts a $150 credit note with reasoning, and waits for a lead's 1-click approval.",
        commonMistakes: [
          "Requiring human clicks on harmless read-only queries.",
          "Executing irreversible external mutations with zero review."
        ],
        quiz: [
          {
            id: "q-hitl-1",
            question: "Why avoid prompting humans to approve read-only tool calls?",
            options: [
              "Approval fatigue causes reviewers to click 'Approve' blindly without reading high-risk actions",
              "Read-only calls are slower",
              "JSON forbids boolean flags"
            ],
            correctIndex: 0,
            explanation: "Reserve human attention strictly for impactful mutations."
          }
        ],
        resources: [
          { label: "Human-in-the-Loop Patterns", url: "https://useworkflow.dev/", kind: "Docs" }
        ],
        tutorPrompt: "How can human rejections and edits in a HITL UI improve future AI accuracy?"
      },
      {
        id: "multi-agent-eval",
        title: "Multi-Agent Systems & Agent Evaluation",
        estimatedMinutes: 14,
        tldr: "Isolate specialized agent roles (Investigator -> Implementer -> Reviewer) with concise handoffs, and evaluate agents on both final state and tool trajectories.",
        overview:
          "Multi-agent systems split complex tasks across focused workers—each with its own minimal prompt, bounded toolset, and clean context—coordinating via typed handoffs. Unlike single-turn QA, evaluating agents requires checking (1) final end-state correctness, (2) tool call trajectories, and (3) step/cost efficiency.",
        whyItMatters:
          "Prevents context bloat and conflicting instructions while keeping autonomous loops measurable.",
        analogy:
          "Microservices with bounded contexts + end-to-end integration tests verifying both side effects and call counts.",
        diagrams: [
          {
            id: "diag-ma-rf",
            kind: "react-flow",
            title: "Isolated Multi-Agent Bug Resolution (Click Roles)",
            nodes: [
              { id: "inv", label: "Investigator", sublabel: "Read-Only Tools", category: "service", x: 20, y: 80, responsibility: "Searches code & logs; returns concise root-cause summary.", metrics: "Clean context", failureMode: "Passing 50k raw logs bloats next agent." },
              { id: "imp", label: "Implementer", sublabel: "Edit + Test Tools", category: "ai", x: 255, y: 80, responsibility: "Applies minimal patch and runs unit test suite.", metrics: "Max 5 steps", failureMode: "Without test feedback, ships syntax bugs." },
              { id: "rev", label: "Reviewer", sublabel: "Diff Auditor", category: "gateway", x: 490, y: 80, responsibility: "Audits diff independently for security and edge cases.", metrics: "Fresh unbiased context", failureMode: "Same context reviewing its own patch misses flaws." }
            ],
            edges: [
              { id: "e1", source: "inv", target: "imp", label: "Typed Summary", animated: true },
              { id: "e2", source: "imp", target: "rev", label: "Git Diff", animated: true }
            ]
          }
        ],
        internalWorking: [
          "Only introduce multiple agents when a single agent hits tool overload (>15 tools) or conflicting roles.",
          "Evaluate trajectories in CI: verify the agent called the expected tool with valid args in <= N steps."
        ],
        practicalScenario:
          "A PR automation pipeline separates read-only bug investigation from patch implementation and an independent security reviewer.",
        commonMistakes: [
          "Creating 5 chatty 'persona' agents for a task one structured prompt solves in 1 call.",
          "Evaluating only final prose while ignoring infinite retries or wrong tool arguments."
        ],
        quiz: [
          {
            id: "q-mae-1",
            question: "What two things should agent evaluations measure beyond final text quality?",
            options: [
              "CSS font weights",
              "Tool-call trajectories / final DB state and step/token efficiency",
              "Developer typing speed"
            ],
            correctIndex: 1,
            explanation: "Trajectory and state assertions verify the agent took valid actions within budget."
          }
        ],
        resources: [
          { label: "Building Effective Agents", url: "https://www.anthropic.com/engineering/building-effective-agents", kind: "Guide" }
        ],
        tutorPrompt: "Design a trajectory eval test case for a customer-refund agent."
      }
    ]
  },
  {
    id: "ai-coding-tools",
    number: "06",
    title: "AI Coding Tools & Productivity",
    subtitle: "Parallel Track · Copilot, Cursor, Claude Code, Codex & Gemini CLI",
    badge: "Parallel Track",
    sublessons: [
      {
        id: "coding-tools-landscape",
        title: "GitHub Copilot, Cursor, Claude Code, Codex & Gemini CLI",
        estimatedMinutes: 12,
        badge: "Parallel",
        tldr: "Modern AI dev tools span three complementary modes: inline autocomplete (Copilot), IDE multi-file chat/edit (Cursor), and terminal/cloud coding agents (Claude Code, Codex, Gemini CLI).",
        overview:
          "You don't need to finish learning Transformers before boosting your daily engineering speed. AI coding tools work in three modes: **Inline Tab Completion** for fast boilerplate, **IDE Workspace Editors** (Cursor, Copilot Edits) for visual multi-file diffs, and **Agentic CLI/Background Agents** (Claude Code, OpenAI Codex, Gemini CLI) that read repos, run tests, and fix bugs end-to-end.",
        whyItMatters:
          "Picking the right mode for each task multiplies shipping speed without sacrificing code quality.",
        analogy:
          "Tab completion is smart typing; IDE chat is pair programming at your desk; CLI coding agents are delegating a well-scoped ticket to a fast junior teammate who runs tests.",
        diagrams: [
          {
            id: "diag-dev-modes",
            kind: "mermaid",
            title: "Three Modes of AI-Assisted Coding",
            code: `flowchart LR
  M1["1. Inline Tab (Copilot / Cursor Tab): Fast line & function completion"]
  M2["2. IDE Multi-File Composer (Cursor / Copilot): Interactive visual diffs"]
  M3["3. Terminal / Cloud Agents (Claude Code / Codex / Gemini CLI): Read -> Edit -> Run Tests"]`,
            fallbackSteps: [
              { label: "Inline Autocomplete", detail: "Zero-friction boilerplate, types, and repetitive tests." },
              { label: "IDE Multi-File Edit", detail: "Interactive UI/component refactors with instant visual diff review." },
              { label: "CLI / Background Agents", detail: "Autonomous multi-step terminal workflows verified by real test runs." }
            ]
          }
        ],
        internalWorking: [
          "CLI agents excel when given a clear verification loop (e.g., 'fix failing test X and run `npm run lint`').",
          "Always review generated diffs as critically as a human PR—never merge code you don't understand."
        ],
        comparison: {
          title: "AI Coding Tool Modes",
          columns: ["Inline Autocomplete", "IDE Composer", "CLI / Background Agents"],
          rows: [
            { dimension: "Examples", values: ["GitHub Copilot, Cursor Tab", "Cursor, VS Code Copilot Chat", "Claude Code, Codex, Gemini CLI"] },
            { dimension: "Best For", values: ["Single functions & tests", "Visual UI & multi-file edits", "Migrations, bug hunts, test-driven loops"] }
          ]
        },
        practicalScenario:
          "Use Cursor Tab while writing React components, and hand 'migrate 14 API routes to Zod v4 and verify `tsc --noEmit`' to a CLI agent.",
        commonMistakes: [
          "Accepting large multi-file diffs blindly without running tests or reading security boundaries.",
          "Giving a vague 1-sentence prompt to a CLI agent with no verification command."
        ],
        quiz: [
          {
            id: "q-ct-1",
            question: "What makes terminal coding agents (Claude Code, Codex, Gemini CLI) dramatically more reliable on multi-file tasks?",
            options: [
              "Giving them a clear verification command (like `npm test` or `pytest`) so they observe real errors and self-correct",
              "Disabling linters",
              "Using temperature=1.5"
            ],
            correctIndex: 0,
            explanation: "Compiler and test feedback closes the loop so agents catch and fix their own mistakes."
          }
        ],
        resources: [
          { label: "Claude Code Overview", url: "https://docs.anthropic.com/en/docs/claude-code/overview", kind: "Docs" },
          { label: "Gemini CLI GitHub", url: "https://github.com/google-gemini/gemini-cli", kind: "Repo" }
        ],
        tutorPrompt: "Recommend when to use IDE autocomplete vs multi-file composer vs a CLI coding agent."
      },
      {
        id: "codebase-context-rules",
        title: "Codebase Understanding, Rules & Project Context",
        estimatedMinutes: 12,
        badge: "Parallel",
        tldr: "Give coding agents durable repository context via `AGENTS.md`, `.cursorrules`, skills, and explicit file references instead of repeating conventions every prompt.",
        overview:
          "AI tools generate generic or mismatched code when they don't know your repo's stack, folder boundaries, or lint commands. Project instruction files (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules`, and reusable Skills) inject architectural conventions, preferred libraries, and exact verification commands automatically into every session.",
        whyItMatters:
          "Turns generic AI completions into repo-idiomatic code that matches your team's standards on the first try.",
        analogy:
          "An onboarding README written specifically for AI teammates—always loaded before they touch a file.",
        diagrams: [
          {
            id: "diag-rules",
            kind: "mermaid",
            title: "How Repository Context Steers Coding Agents",
            code: `flowchart LR
  Repo["AGENTS.md / .cursorrules / Skills"] --> Agent["AI Coding Agent"]
  Files["Referenced Files & Symbol Search"] --> Agent
  Agent --> Output["Idiomatic Code + Exact Test Commands"]`,
            fallbackSteps: [
              { label: "Project Rules", detail: "Document framework version, styling tokens, and forbidden patterns." },
              { label: "Targeted Files", detail: "Point the agent to 2–4 reference files matching the pattern you want." }
            ]
          }
        ],
        internalWorking: [
          "Keep `AGENTS.md` / rules concise and concrete (exact commands, architectural boundaries, key gotchas)—bloated 2,000-line rules waste tokens and get ignored.",
          "Include 'Always run `npm run lint` after edits' directly in project rules."
        ],
        codeTitle: "Concise AGENTS.md example",
        codeLanguage: "bash",
        code: `# Project Rules (AGENTS.md)
- Stack: Next.js 16 App Router, TypeScript strict, Tailwind CSS.
- Keep data schemas in src/types/ and UI islands in src/components/.
- Do not introduce new dependencies without asking first.
- Verify every change with: npm run lint && npm run build`,
        practicalScenario:
          "Adding a 25-line `AGENTS.md` stopped AI agents from writing legacy Pages Router patterns or breaking custom CSS theme variables.",
        commonMistakes: [
          "Leaving project rules empty and re-explaining your stack in every chat.",
          "Writing a 50-page rules file full of outdated contradictions."
        ],
        quiz: [
          {
            id: "q-cr-1",
            question: "What belongs in `AGENTS.md` / `.cursorrules`?",
            options: [
              "Production database passwords",
              "Concise stack conventions, architecture boundaries, and exact lint/test commands",
              "Every single line of `package-lock.json`"
            ],
            correctIndex: 1,
            explanation: "Keep project context concise, actionable, and free of secrets."
          }
        ],
        resources: [
          { label: "AGENTS.md Standard", url: "https://agents.md/", kind: "Docs" }
        ],
        tutorPrompt: "Draft a crisp 20-line AGENTS.md file for a Next.js + FastAPI monorepo."
      },
      {
        id: "ai-codegen-refactoring",
        title: "AI-Assisted Code Generation, Refactoring & Reviews",
        estimatedMinutes: 12,
        badge: "Parallel",
        tldr: "Specify interfaces, edge cases, and constraints upfront; refactor incrementally in small diffs; use AI as a second-pair-of-eyes diff reviewer.",
        overview:
          "Asking AI to 'build the whole feature' produces tangled code. Instead, design the types/interfaces first, generate small focused modules, refactor duplicated logic cleanly, and run an AI diff review specifically checking for race conditions, missing auth checks, N+1 queries, and edge cases before opening your PR.",
        whyItMatters:
          "Keeps codebase architecture yours while offloading mechanical implementation and spotting subtle review bugs.",
        analogy:
          "You act as the tech lead writing interface contracts and reviewing diffs; AI acts as a high-speed pair programmer.",
        diagrams: [
          {
            id: "diag-codegen",
            kind: "animated-flow",
            title: "High-Quality AI Coding Loop",
            steps: [
              { id: "spec", label: "1. Types & Scope", shortRole: "Define contract", detail: "Write the TypeScript interface or Python Pydantic model and constraints first.", componentType: "gateway" },
              { id: "gen", label: "2. Small Diff", shortRole: "Focused module", detail: "Generate one clean module/helper at a time against existing patterns.", componentType: "ai" },
              { id: "rev", label: "3. Security & Perf Review", shortRole: "Audit diff", detail: "Ask AI to review `git diff` strictly for auth leaks, edge cases, and duplication.", componentType: "service" },
              { id: "test", label: "4. Verify", shortRole: "Lint + Tests", detail: "Run deterministic compiler/tests before committing.", componentType: "database" }
            ]
          }
        ],
        internalWorking: [
          "Give 1 existing reference file ('Follow the exact pattern in `src/components/CodeBlock.tsx`').",
          "Separate structural refactors from behavior changes."
        ],
        practicalScenario:
          "Running an AI diff review on a new API route caught an unvalidated `limit` parameter that could request 1,000,000 rows.",
        commonMistakes: [
          "Prompting vague 1,000-line feature dumps with no existing file references or type contracts.",
          "Letting AI duplicate helpers across files instead of extracting shared utilities."
        ],
        quiz: [
          {
            id: "q-cg-1",
            question: "What dramatically improves code consistency when asking an AI tool to add a new API route or component?",
            options: [
              "Pointing it to 1 existing well-written file in your repo as a reference pattern + explicit types",
              "Asking it to invent a brand-new architecture every time",
              "Hiding existing files"
            ],
            correctIndex: 0,
            explanation: "Concrete in-repo examples anchor conventions far better than abstract prose."
          }
        ],
        resources: [
          { label: "GitHub Copilot Best Practices", url: "https://docs.github.com/en/copilot", kind: "Docs" }
        ],
        tutorPrompt: "Give me a strict AI pull-request self-review prompt checking security, perf, and edge cases."
      },
      {
        id: "ai-debugging-testing",
        title: "AI-Assisted Debugging & Automated Testing",
        estimatedMinutes: 12,
        badge: "Parallel",
        tldr: "Paste exact stack traces + failing code + reproduction inputs; have AI write regression tests FIRST to reproduce bugs before fixing them.",
        overview:
          "AI shines at root-cause diagnosis when fed real evidence: full stack traces, exact error logs, network payloads, and the relevant function. Even better: use AI to generate comprehensive unit and edge-case tests (null inputs, boundary values, 429 retries, concurrency races) that catch regressions automatically.",
        whyItMatters:
          "Cuts hours of log sifting down to minutes while raising automated test coverage.",
        analogy:
          "Handing a diagnostic detective the crime-scene logs and having them write a reproducible failing test case before touching production code.",
        diagrams: [
          {
            id: "diag-debug-tdd",
            kind: "mermaid",
            title: "Reproduce-First AI Debugging Workflow",
            code: `flowchart LR
  Err["1. Stack Trace + Repro Input"] --> Test["2. AI Writes Failing Regression Test"]
  Test --> Fix["3. Implement Minimal Root-Cause Fix"]
  Fix --> Pass["4. Run Test Suite -> Green"]`,
            fallbackSteps: [
              { label: "Provide Evidence", detail: "Share full error stack, relevant code, and actual input." },
              { label: "Reproduce First", detail: "Lock the bug into a failing unit/integration test." },
              { label: "Verify Fix", detail: "Ensure the new test and full suite pass." }
            ]
          }
        ],
        internalWorking: [
          "Never ask 'why doesn't this work?' without the actual error output.",
          "Ask AI explicitly: 'List 5 edge cases my current tests don't cover.'"
        ],
        practicalScenario:
          "Pasting a subtle timezone off-by-one streak bug into an AI coding assistant immediately surfaced UTC vs local-date mismatch and generated 4 DST boundary tests.",
        commonMistakes: [
          "Letting AI 'fix' a failing test by weakening the test assertion instead of fixing the production bug.",
          "Guessing symptoms instead of sharing the exact stack trace."
        ],
        quiz: [
          {
            id: "q-dbg-1",
            question: "What critical mistake must you watch for when an AI coding agent fixes a failing test?",
            options: [
              "Making sure it fixed the actual production bug rather than relaxing or deleting the failing test assertion",
              "Checking if comments are capitalized",
              "Using TypeScript"
            ],
            correctIndex: 0,
            explanation: "Always inspect test file diffs so agents never cheat by weakening assertions."
          }
        ],
        resources: [
          { label: "Playwright / Vitest Testing Guides", url: "https://vitest.dev/guide/", kind: "Docs" }
        ],
        tutorPrompt: "Given a function signature, show how to prompt AI for thorough edge-case unit tests."
      },
      {
        id: "agentic-coding-workflows",
        title: "Agentic Coding Workflows & CLI Agents",
        estimatedMinutes: 12,
        badge: "Parallel",
        tldr: "Run plan-then-execute loops with CLI agents: let the agent inspect the repo, propose a plan, apply changes, and prove correctness with real build/test runs.",
        overview:
          "Agentic coding tools (Claude Code, Codex, Gemini CLI) can read dozens of files, search symbols with `rg`, edit code, and execute shell test suites autonomously. The secret to high success is **scoping**: ask for a short plan before big refactors, give crisp acceptance criteria, and require passing compiler/test checks.",
        whyItMatters:
          "Transforms multi-file migrations, API upgrades, and scaffolding from days into focused supervised runs.",
        analogy:
          "Delegating a well-specified PR to an autonomous developer who must pass CI locally before asking you to review.",
        diagrams: [
          {
            id: "diag-agentic-code",
            kind: "mermaid",
            title: "Plan-Execute-Verify Agentic Coding Loop",
            code: `flowchart LR
  P["1. Inspect Repo & Propose Plan"] --> A["2. Human Approves Plan"]
  A --> E["3. Edit Files + Run Lint/Tests"]
  E --> Check{"Tests Green?"}
  Check -- "No" --> E
  Check -- "Yes" --> Diff["4. Human Reviews Git Diff"]`,
            fallbackSteps: [
              { label: "Inspect & Plan", detail: "Prevent wasted edits by aligning on file changes upfront." },
              { label: "Verify Loop", detail: "Agent iterates against real `tsc`, `eslint`, and test output." },
              { label: "Final Diff Review", detail: "Developer inspects `git diff` before commit/push." }
            ]
          }
        ],
        internalWorking: [
          "Use `/plan` or plan-first prompts for architectural changes touching 5+ files.",
          "Keep git working trees clean before starting an agentic session so `git diff` shows every change clearly."
        ],
        practicalScenario:
          "Starting from a clean git commit, asking a CLI agent to plan first, implement a new endpoint + tests, and pass `npm run lint && npm test` before review.",
        commonMistakes: [
          "Running an autonomous coding agent on top of messy uncommitted work from 3 unrelated tasks.",
          "Skipping plan review on cross-cutting architecture changes."
        ],
        quiz: [
          {
            id: "q-acw-1",
            question: "Why start a large agentic coding task on a clean git working tree?",
            options: [
              "So `git diff` isolates every change cleanly and you can easily revert if the plan goes off track",
              "Because git refuses commits otherwise",
              "To speed up npm install"
            ],
            correctIndex: 0,
            explanation: "Clean git state makes review and rollback trivial."
          }
        ],
        resources: [
          { label: "Claude Code Best Practices", url: "https://www.anthropic.com/engineering/claude-code-best-practices", kind: "Guide" }
        ],
        tutorPrompt: "Share a 5-point checklist for supervising an autonomous CLI coding agent safely."
      },
      {
        id: "mcp-dev-tools",
        title: "MCP for Developer Tools",
        estimatedMinutes: 11,
        badge: "Parallel",
        tldr: "Connect your IDE or CLI agent directly to Postgres schemas, GitHub issues, Sentry errors, Figma specs, and official docs via MCP servers.",
        overview:
          "Without MCP, developers constantly copy-paste Sentry stack traces, database schemas, and doc pages into AI chats. Plugging MCP servers (GitHub MCP, Postgres read-only MCP, Docs MCP, Browser DevTools MCP) into Cursor, Claude Code, or Gemini CLI lets your coding assistant fetch live schema truth and verify UIs automatically.",
        whyItMatters:
          "Eliminates hallucinated column names, outdated library APIs, and manual copy-pasting.",
        analogy:
          "Giving your IDE direct USB-C plugins to your database schema, issue tracker, and live browser.",
        diagrams: [
          {
            id: "diag-mcp-dev",
            kind: "mermaid",
            title: "Developer IDE/CLI Connected via MCP",
            code: `flowchart LR
  IDE["Cursor / Claude Code / Gemini CLI"] --> Docs["Official Docs MCP (Up-to-Date APIs)"]
  IDE --> DB["Read-Only DB MCP (Exact Table Schemas)"]
  IDE --> Browser["Browser / DevTools MCP (Live UI & Console Checks)"]`,
            fallbackSteps: [
              { label: "Docs MCP", detail: "Prevents deprecated SDK usage by reading live documentation." },
              { label: "DB MCP", detail: "Inspects real column types before generating migrations or queries." },
              { label: "Browser MCP", detail: "Verifies rendered UI and console logs end-to-end." }
            ]
          }
        ],
        internalWorking: [
          "Grant developer MCP servers read-only DB credentials in local/staging—never production write access.",
          "Pair Docs MCP servers with fast-moving frameworks (Next.js, AI SDKs) to eliminate training-cutoff API mistakes."
        ],
        practicalScenario:
          "Before writing a migration, your coding agent queries the read-only Postgres MCP to inspect existing foreign keys and indexes accurately.",
        commonMistakes: [
          "Connecting a coding agent MCP directly to production databases with write permissions.",
          "Enabling 20 unused MCP servers at once, crowding the agent's tool context."
        ],
        quiz: [
          {
            id: "q-md-1",
            question: "What problem does an Official Docs MCP server solve for fast-moving SDKs?",
            options: [
              "It prevents the agent from writing deprecated API syntax from stale training data",
              "It compiles TypeScript faster",
              "It replaces Git"
            ],
            correctIndex: 0,
            explanation: "Live doc lookups ground generated code in current SDK methods."
          }
        ],
        resources: [
          { label: "Official MCP Servers Directory", url: "https://github.com/modelcontextprotocol/servers", kind: "Repo" }
        ],
        tutorPrompt: "Which 3 MCP servers give the highest productivity boost to a full-stack web engineer?"
      },
      {
        id: "ai-sdlc",
        title: "AI-Assisted Software Development Lifecycle",
        estimatedMinutes: 12,
        badge: "Parallel",
        tldr: "Embed AI across the full SDLC—spec clarification, prototyping, coding, PR checks, docs, and incident triage—while keeping humans accountable for architecture and safety.",
        overview:
          "AI-assisted engineering isn't just typing faster. Across the SDLC: (1) clarify edge cases in product specs, (2) scaffold prototypes quickly, (3) implement small reviewed diffs with tests, (4) automate first-pass PR security/lint checks, and (5) summarize incident logs and postmortems—always keeping human engineers as owners of architecture, security, and production sign-off.",
        whyItMatters:
          "Aligns team workflows so AI accelerates delivery without creating unmaintainable 'slop' codebases.",
        analogy:
          "Power tools in carpentry: you build faster, yet the architect still owns structural load calculations and final inspection.",
        diagrams: [
          {
            id: "diag-sdlc",
            kind: "animated-flow",
            title: "AI Across the Modern Engineering SDLC",
            steps: [
              { id: "spec", label: "1. Spec & Design", shortRole: "Find edge cases", detail: "Stress-test requirements, API schemas, and trade-offs upfront.", componentType: "client" },
              { id: "build", label: "2. Implement + Tests", shortRole: "Small verified diffs", detail: "Generate idiomatic code + edge-case tests inside repo rules.", componentType: "ai" },
              { id: "ci", label: "3. PR & CI Gates", shortRole: "Review + Evals", detail: "Run linters, unit tests, security scans, and AI diff checks.", componentType: "gateway" },
              { id: "ops", label: "4. Triage & Docs", shortRole: "Logs & runbooks", detail: "Summarize production traces/logs and keep docs synced with code.", componentType: "service" }
            ]
          }
        ],
        internalWorking: [
          "Keep PRs small and human-reviewable—never dump 3,000-line AI-generated PRs on teammates.",
          "Invest saved coding time into better architecture, evals, and automated testing."
        ],
        practicalScenario:
          "A 4-person team uses `AGENTS.md` + CI tests + AI first-pass PR security reviews to ship 2x faster with fewer production regressions.",
        commonMistakes: [
          "Skipping code review or automated tests because 'the AI wrote it'.",
          "Allowing massive unreviewed AI PRs that nobody on the team understands."
        ],
        quiz: [
          {
            id: "q-sdlc-1",
            question: "What rule keeps AI-assisted teams from accumulating unmaintainable technical debt?",
            options: [
              "Disable TypeScript strict mode",
              "Keep diffs small, enforce automated tests/lints in CI, and require human review & ownership",
              "Generate all files in one giant commit"
            ],
            correctIndex: 1,
            explanation: "Small reviewed diffs plus strong CI gates keep codebase quality high."
          }
        ],
        resources: [
          { label: "DORA AI Capabilities Guide", url: "https://dora.dev/", kind: "Guide" }
        ],
        tutorPrompt: "Create a team adoption playbook for rolling out AI coding tools safely across 10 engineers."
      }
    ]
  }
];
