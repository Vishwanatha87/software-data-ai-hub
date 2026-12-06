import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { CURRICULUM_NODES, DOMAIN_MAP } from "@/data/curriculum";
import { GLOSSARY_TERMS, STUDY_PLAN } from "@/data/fieldGuide";
import {
  CAPSTONE_PROJECT,
  FUNDAMENTALS_TOPICS,
  HLD_MODULES,
  LLD_MODULES
} from "@/data/systemDesign";
import { CURATED_RESOURCES, TRACK_STARTER_TOPICS } from "@/data/tracks";

export const runtime = "nodejs";

interface ChatRequestBody {
  message?: unknown;
  previousInteractionId?: unknown;
}

interface RetrievedMatch {
  id: string;
  label: string;
  href: string;
  contextText: string;
  score: number;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "between",
  "by",
  "can",
  "do",
  "does",
  "explain",
  "for",
  "from",
  "give",
  "how",
  "i",
  "im",
  "in",
  "is",
  "it",
  "like",
  "me",
  "my",
  "of",
  "on",
  "or",
  "please",
  "tell",
  "the",
  "this",
  "to",
  "use",
  "vs",
  "what",
  "when",
  "where",
  "which",
  "why",
  "with",
  "you",
  "your"
]);

const SHORT_DOMAIN_TOKENS = new Set([
  "ai",
  "db",
  "ml",
  "ui",
  "ux",
  "ci",
  "cd",
  "js",
  "ts",
  "os",
  "io"
]);

function hasWordMatch(haystack: string, token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(haystack);
}

function scoreMatch(tokens: string[], title: string, body: string): number {
  const titleLower = title.toLowerCase();
  const bodyLower = body.toLowerCase();
  let score = 0;
  for (const tok of tokens) {
    if (hasWordMatch(titleLower, tok)) score += 6;
    else if (titleLower.includes(tok)) score += 3;
    if (hasWordMatch(bodyLower, tok)) score += 2;
  }
  return score;
}

/**
 * Multi-track Mini-RAG retriever across AI Glossary, System Design, Data, Frontend, and Backend topics.
 * Returns at most `limit` tightly matched concise snippets to keep prompt tokens small and fast.
 */
function retrieveStudyContext(query: string, limit = 2): RetrievedMatch[] {
  const rawTokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => !STOP_WORDS.has(w) && (w.length >= 3 || SHORT_DOMAIN_TOKENS.has(w)));

  const tokens = Array.from(new Set(rawTokens));
  if (tokens.length === 0) return [];

  const searchableEntries: Array<{
    id: string;
    label: string;
    href: string;
    title: string;
    body: string;
    contextText: string;
  }> = [
    ...CURRICULUM_NODES.filter((n) => n.status === "implemented").map((node) => {
      const domain = DOMAIN_MAP[node.primaryDomainId];
      return {
        id: `lesson-${node.id}`,
        label: `${domain.number}. ${domain.shortLabel}: ${node.title}`,
        href: `/learn/${node.id}`,
        title: `${node.title} ${node.tags.join(" ")} ${domain.name}`,
        body: `${node.summary} ${node.whyImportant}`,
        contextText: `[${domain.name} · ${node.title}] ${node.summary} (Why it matters: ${node.whyImportant})`
      };
    }),
    ...GLOSSARY_TERMS.map((term) => ({
      id: term.id,
      label: term.name,
      href: `/ai/glossary?term=${encodeURIComponent(term.id)}`,
      title: term.name,
      body: `${term.tldr} ${term.analogy} ${term.definition}`,
      contextText: `[AI · ${term.name}] ${term.tldr} (Analogy: ${term.analogy})`
    })),
    ...(["data", "frontend", "backend"] as const).flatMap((trackId) =>
      TRACK_STARTER_TOPICS[trackId].map((topic) => ({
        id: `${trackId}-${topic.title}`,
        label: `${trackId.toUpperCase()}: ${topic.title}`,
        href: `/${trackId}`,
        title: `${topic.title} ${topic.tag}`,
        body: `${topic.summary} ${topic.analogy} ${topic.keyTakeaways.join(" ")}`,
        contextText: `[${trackId.toUpperCase()} · ${topic.title}] ${topic.summary} (Analogy: ${topic.analogy})`
      }))
    ),
    ...FUNDAMENTALS_TOPICS.map((item) => ({
      id: `sd-fund-${item.id}`,
      label: `SD Fundamentals: ${item.title}`,
      href: `/system-design/fundamentals?topic=${encodeURIComponent(item.id)}`,
      title: `${item.title} ${item.groupLabel}`,
      body: `${item.tldr} ${item.analogy} ${item.howItWorks.join(" ")}`,
      contextText: `[System Design · ${item.groupLabel} · ${item.title}] ${item.tldr} (Analogy: ${item.analogy})`
    })),
    ...LLD_MODULES.map((mod) => ({
      id: `sd-lld-${mod.id}`,
      label: `SD LLD: ${mod.title}`,
      href: `/system-design/lld?module=${encodeURIComponent(mod.id)}`,
      title: `${mod.title} ${mod.categoryLabel} lld`,
      body: `${mod.problemStatement} ${mod.designInsights.join(" ")}`,
      contextText: `[System Design · LLD · ${mod.title}] ${mod.problemStatement}`
    })),
    ...HLD_MODULES.map((mod) => ({
      id: `sd-hld-${mod.id}`,
      label: `SD HLD: ${mod.title}`,
      href: `/system-design/hld?study=${encodeURIComponent(mod.id)}`,
      title: `${mod.title} ${mod.kindLabel} hld`,
      body: `${mod.summary} ${mod.analogy} ${mod.breaksAt10x.map((b) => b.bottleneck).join(" ")}`,
      contextText: `[System Design · HLD · ${mod.title}] ${mod.summary} (Analogy: ${mod.analogy})`
    })),
    ...CAPSTONE_PROJECT.milestones.map((m) => ({
      id: `sd-cap-${m.id}`,
      label: `TinyLink Capstone: ${m.title}`,
      href: `/system-design/capstone?milestone=${encodeURIComponent(m.id)}`,
      title: `tinylink url shortener capstone ${m.title} ${m.phaseLabel}`,
      body: `${m.goal} ${m.deliverables.join(" ")}`,
      contextText: `[TinyLink Capstone · Step ${m.stepNumber}] ${m.goal}`
    }))
  ];

  const candidates: RetrievedMatch[] = [];
  for (const entry of searchableEntries) {
    const score = scoreMatch(tokens, entry.title, entry.body);
    if (score >= 4) {
      candidates.push({
        id: entry.id,
        label: entry.label,
        href: entry.href,
        contextText: entry.contextText,
        score
      });
    }
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, limit);
}

/**
 * Selects relevant online learning resources across AI, System Design, Data, Frontend, and Backend.
 */
function findMatchingResources(query: string, limit = 5) {
  const q = query.toLowerCase();
  const trackHints: Array<"ai" | "system-design" | "data" | "frontend" | "backend"> = [];
  if (/(ai|llm|rag|agent|mcp|eval|prompt|vector|embedding)/.test(q)) trackHints.push("ai");
  if (
    /(system design|lld|hld|dns|tcp|http|sse|websocket|btree|mvcc|wal|locking|solid|strategy|lru|token bucket|rate limit|singleflight|consistent hash|outbox|tinylink|shortener|cap|pacelc|raft|paxos|snowflake|circuit breaker|bulkhead|saga|2pc|cdc|crawler|uber|geohash|hls|dynamodb|quorum|graphql|grpc|jwt|oauth|sharding|replica|scheduler)/.test(
      q
    )
  ) {
    trackHints.push("system-design");
  }
  if (/(data|sql|etl|cdc|pipeline|warehouse|olap|oltp|kafka|stream)/.test(q)) trackHints.push("data");
  if (/(front|react|next|css|ui|dom|ssr|csr|ssg|web)/.test(q)) trackHints.push("frontend");
  if (/(back|api|postgres|database|index|queue|worker|auth|server|system)/.test(q)) {
    trackHints.push("backend");
  }

  const allStudyPlanResources = STUDY_PLAN.flatMap((w) =>
    w.resources.map((r) => ({
      track: "ai" as const,
      title: r.label,
      url: r.url,
      kind: r.type,
      note: `Week ${w.week}: ${w.title}`
    }))
  );

  const combined = [...CURATED_RESOURCES, ...allStudyPlanResources];
  const filtered =
    trackHints.length > 0
      ? combined.filter((r) => trackHints.includes(r.track))
      : CURATED_RESOURCES;

  // Deduplicate by URL
  const seen = new Set<string>();
  return filtered
    .filter((r) => {
      if (seen.has(r.url)) return false;
      seen.add(r.url);
      return true;
    })
    .slice(0, limit);
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Missing GEMINI_API_KEY. Paste your key from Google AI Studio into .env.local (GEMINI_API_KEY=...) and restart npm run dev."
      },
      { status: 500 }
    );
  }

  let body: ChatRequestBody;
  try {
    body = (await req.json()) as ChatRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
  }
  if (message.length > 2000) {
    return NextResponse.json(
      { error: "Message is too long (max 2,000 characters)." },
      { status: 400 }
    );
  }

  const previousInteractionId =
    typeof body.previousInteractionId === "string" && body.previousInteractionId.trim()
      ? body.previousInteractionId.trim()
      : undefined;

  const matchedTopics = retrieveStudyContext(message, 2);
  const sourcesPayload = matchedTopics.map((m) => ({
    id: m.id,
    name: m.label,
    href: m.href
  }));

  const wantsResources =
    /(resource|course|learn|book|tutorial|doc|link|video|guide|where to study)/i.test(message);
  const relevantResources = findMatchingResources(message, wantsResources ? 4 : 2);
  const resourceContext = relevantResources
    .map((r) => `- [${r.title}](${r.url}) (${r.kind})`)
    .join("\n");

  const groundingContext =
    matchedTopics.length > 0
      ? matchedTopics.map((m) => m.contextText).join("\n")
      : "No exact site note matched; answer from your engineering knowledge.";

  const systemInstruction = [
    "You are the Study Tutor for CDA Hub (Code · Data · AI), helping engineers learn Foundations, Core Engineering, System Design, AI Engineering, and Practical Projects.",
    "Answer directly using both <handbook_context> and your broader software/system-design/AI/data engineering knowledge.",
    "Use crisp Markdown: short ### headings, concise bullet points, bold key terms, and brief code blocks when helpful.",
    "When the user asks for courses, docs, or study resources (or when helpful), include 2–3 relevant Markdown links [Title](url) from <curated_resources> or official docs.",
    "Keep explanations beginner-friendly, practical, and scannable.",
    "",
    "<handbook_context>",
    groundingContext,
    "</handbook_context>",
    "",
    "<curated_resources>",
    resourceContext,
    "</curated_resources>"
  ].join("\n");

  const ai = new GoogleGenAI({ apiKey });
  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      const sendLine = (payload: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
      };

      try {
        const stream = await ai.interactions.create({
          model: "gemini-3.5-flash-lite",
          input: message,
          ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
          system_instruction: systemInstruction,
          generation_config: {
            temperature: 0.3,
            max_output_tokens: 1800,
            thinking_level: "minimal"
          },
          stream: true
        });

        let sentMeta = false;
        for await (const event of stream) {
          if (event.event_type === "interaction.created" && event.interaction?.id) {
            sendLine({
              type: "meta",
              interactionId: event.interaction.id,
              sources: sourcesPayload
            });
            sentMeta = true;
          } else if (
            event.event_type === "step.delta" &&
            event.delta?.type === "text" &&
            event.delta.text
          ) {
            if (!sentMeta) {
              sendLine({ type: "meta", interactionId: null, sources: sourcesPayload });
              sentMeta = true;
            }
            sendLine({ type: "delta", text: event.delta.text });
          } else if (event.event_type === "error") {
            sendLine({
              type: "error",
              message: event.error?.message || "Gemini stream returned an error."
            });
          }
        }

        sendLine({ type: "done" });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to generate response.";
        sendLine({ type: "error", message: msg });
      } finally {
        controller.close();
      }
    }
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform"
    }
  });
}
