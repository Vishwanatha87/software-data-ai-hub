import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { AI_MAIN_LESSONS } from "@/data/aiCurriculum";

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
  "a", "an", "and", "are", "as", "at", "be", "between", "by", "can", "do", "does",
  "explain", "for", "from", "give", "how", "i", "im", "in", "is", "it", "like",
  "me", "my", "of", "on", "or", "please", "tell", "the", "this", "to", "use",
  "vs", "what", "when", "where", "which", "why", "with", "you", "your"
]);

const SHORT_DOMAIN_TOKENS = new Set(["ai", "ml", "dl", "kv", "nn"]);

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

function retrieveLessonContext(query: string, limit = 2): RetrievedMatch[] {
  const rawTokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => !STOP_WORDS.has(w) && (w.length >= 3 || SHORT_DOMAIN_TOKENS.has(w)));

  const tokens = Array.from(new Set(rawTokens));
  if (tokens.length === 0) return [];

  const candidates: RetrievedMatch[] = [];
  for (const main of AI_MAIN_LESSONS) {
    for (const sub of main.sublessons) {
      const score = scoreMatch(
        tokens,
        `${main.title} ${sub.title}`,
        `${sub.tldr} ${sub.overview} ${sub.analogy}`
      );
      if (score >= 4) {
        candidates.push({
          id: sub.id,
          label: `${main.number}. ${sub.title}`,
          href: `/?lesson=${encodeURIComponent(sub.id)}`,
          contextText: `[${main.title} · ${sub.title}] ${sub.tldr} (Analogy: ${sub.analogy})`,
          score
        });
      }
    }
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, limit);
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Missing GEMINI_API_KEY. Add GEMINI_API_KEY=... to .env.local and restart the dev server."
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

  const matched = retrieveLessonContext(message, 2);
  const sourcesPayload = matched.map((m) => ({
    id: m.id,
    name: m.label,
    href: m.href
  }));

  const groundingContext =
    matched.length > 0
      ? matched.map((m) => m.contextText).join("\n")
      : "No exact lesson matched; answer from your practical AI engineering knowledge.";

  const systemInstruction = [
    "You are the Study Tutor for CDA Hub — AI for Software Engineers.",
    "Help application developers understand AI conceptually, integrate LLM APIs, build RAG & agentic features, use AI coding tools (Copilot, Cursor, Claude Code, Codex, Gemini CLI), and productionize AI safely.",
    "Avoid unnecessary deep ML calculus or training-from-scratch math unless specifically asked.",
    "Answer directly using both <lesson_context> and your practical software engineering knowledge.",
    "Use crisp Markdown: short ### headings, concise bullet points, bold key terms, and brief TypeScript/Python/SQL snippets when helpful.",
    "",
    "<lesson_context>",
    groundingContext,
    "</lesson_context>"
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
