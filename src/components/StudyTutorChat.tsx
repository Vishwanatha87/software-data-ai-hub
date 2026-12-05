"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CodeBlock } from "./CodeBlock";
import { useStudyTutor } from "./StudyTutorProvider";

const STARTER_PROMPTS = [
  "Explain RAG like I'm a backend engineer",
  "What is OLTP vs OLAP in Data Engineering?",
  "Explain SSR vs CSR in React & Next.js",
  "Suggest free resources to learn Backend & SQL"
];

/**
 * Renders safe inline markdown: [Title](url), **bold**, *italic*, and `inline code`.
 */
function renderInlineMarkdown(text: string): ReactNode[] {
  const pattern =
    /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*\n]+)\*/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let keyIdx = 0;

  for (const match of text.matchAll(pattern)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      parts.push(text.slice(lastIndex, idx));
    }

    const [, linkLabel, linkUrl, boldText, inlineCode, italicText] = match;
    if (linkLabel && linkUrl) {
      if (linkUrl.startsWith("/")) {
        parts.push(
          <Link key={`lnk-${keyIdx++}`} href={linkUrl} className="chat-link">
            {linkLabel}
          </Link>
        );
      } else {
        parts.push(
          <a
            key={`lnk-${keyIdx++}`}
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="chat-link"
          >
            {linkLabel} &#8599;
          </a>
        );
      }
    } else if (boldText) {
      parts.push(<strong key={`b-${keyIdx++}`}>{boldText}</strong>);
    } else if (inlineCode) {
      parts.push(
        <code key={`cd-${keyIdx++}`} className="chat-inline-code">
          {inlineCode}
        </code>
      );
    } else if (italicText) {
      parts.push(<em key={`em-${keyIdx++}`}>{italicText}</em>);
    }

    lastIndex = idx + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

/**
 * Renders structured prose blocks (headings, paragraphs, lists, horizontal rules) inside a non-code segment.
 */
function renderProseBlocks(segment: string, keyPrefix: string): ReactNode[] {
  const lines = segment.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockIdx = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      blocks.push(<hr key={`${keyPrefix}-hr-${blockIdx++}`} className="chat-hr" />);
      i += 1;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInlineMarkdown(headingMatch[2]);
      if (level <= 3) {
        blocks.push(
          <h3 key={`${keyPrefix}-h-${blockIdx++}`} className="chat-h3">
            {content}
          </h3>
        );
      } else {
        blocks.push(
          <h4 key={`${keyPrefix}-h-${blockIdx++}`} className="chat-h4">
            {content}
          </h4>
        );
      }
      i += 1;
      continue;
    }

    if (/^\s*[-*•]\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s*[-*•]\s+/, "");
        items.push(<li key={`${keyPrefix}-uli-${i}`}>{renderInlineMarkdown(itemText)}</li>);
        i += 1;
      }
      blocks.push(
        <ul key={`${keyPrefix}-ul-${blockIdx++}`} className="chat-list">
          {items}
        </ul>
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s*\d+\.\s+/, "");
        items.push(<li key={`${keyPrefix}-oli-${i}`}>{renderInlineMarkdown(itemText)}</li>);
        i += 1;
      }
      blocks.push(
        <ol key={`${keyPrefix}-ol-${blockIdx++}`} className="chat-list chat-olist">
          {items}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !/^([-*_])\1{2,}$/.test(lines[i].trim()) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push(
        <p key={`${keyPrefix}-p-${blockIdx++}`} className="chat-p">
          {renderInlineMarkdown(paraLines.join(" "))}
        </p>
      );
    }
  }

  return blocks;
}

/**
 * Renders full Markdown with fenced code blocks (including partially streamed fences) + prose formatting.
 */
function renderMarkdownMessage(text: string): ReactNode[] {
  const normalized = text.replace(/\r\n/g, "\n");
  const fenceRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)(?:```|$)/g;
  const output: ReactNode[] = [];
  let lastIndex = 0;
  let segIdx = 0;

  for (const match of normalized.matchAll(fenceRegex)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      const proseSlice = normalized.slice(lastIndex, idx);
      output.push(...renderProseBlocks(proseSlice, `seg-${segIdx++}`));
    }

    const lang = (match[1] || "text").toLowerCase();
    const code = match[2].replace(/\n$/, "");
    output.push(
      <div key={`code-${segIdx++}`} className="chat-code-wrap">
        <CodeBlock title="Example" language={lang} code={code} />
      </div>
    );

    lastIndex = idx + match[0].length;
  }

  if (lastIndex < normalized.length) {
    output.push(...renderProseBlocks(normalized.slice(lastIndex), `seg-${segIdx++}`));
  }

  return output;
}

interface StudyTutorChatProps {
  compact?: boolean;
}

export function StudyTutorChat({ compact = false }: StudyTutorChatProps) {
  const { messages, isStreaming, error, interactionId, sendMessage, resetChat } = useStudyTutor();
  const [input, setInput] = useState("");
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: isStreaming ? "auto" : "smooth" });
  }, [messages, isStreaming]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    const text = input;
    setInput("");
    void sendMessage(text);
  };

  return (
    <div className={`tutor-shell ${compact ? "is-compact" : ""}`}>
      <div className="tutor-header-bar">
        <span className="tutor-status-pill">
          {interactionId ? "Multi-turn session" : "AI · Data · Frontend · Backend"}
        </span>
        <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-secondary btn-xs"
            onClick={() => setShowHowItWorks((v) => !v)}
          >
            {showHowItWorks ? "Hide architecture" : "How it works"}
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              className="btn-secondary btn-xs"
              onClick={resetChat}
              disabled={isStreaming}
            >
              New chat
            </button>
          )}
        </div>
      </div>

      {showHowItWorks && (
        <div className="tutor-explainer-card">
          <ol className="steps-timeline">
            <li className="step-row">
              <span className="step-num">01</span>
              <span className="step-text">
                <strong>Client:</strong> Streams from <code>POST /api/chat</code> with{" "}
                <code>previousInteractionId</code>.
              </span>
            </li>
            <li className="step-row">
              <span className="step-num">02</span>
              <span className="step-text">
                <strong>Multi-Track Grounding:</strong> Searches AI, Data, Frontend &amp; Backend
                guides + curated online resources.
              </span>
            </li>
            <li className="step-row">
              <span className="step-num">03</span>
              <span className="step-text">
                <strong>@google/genai:</strong> Streams <code>gemini-3.5-flash-lite</code> (minimal
                thinking) tokens over NDJSON.
              </span>
            </li>
          </ol>
        </div>
      )}

      <div className="tutor-messages-box" aria-live="polite">
        {messages.length === 0 ? (
          <div className="tutor-empty">
            <p className="tutor-empty-title">Ask your Study Tutor</p>
            <p className="tutor-empty-desc">
              Ask about any AI, Data, Frontend, or Backend concept—or ask for curated free courses,
              docs, and study resources.
            </p>
            <div className="starter-chips">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="starter-chip"
                  onClick={() => void sendMessage(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="tutor-thread">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-bubble ${msg.role === "user" ? "chat-user" : "chat-assistant"}`}
              >
                <div className="chat-role-label">
                  {msg.role === "user" ? "You" : "Study Tutor"}
                </div>
                <div className={msg.role === "user" ? "chat-text" : "chat-markdown"}>
                  {msg.content ? (
                    msg.role === "user" ? (
                      msg.content
                    ) : (
                      renderMarkdownMessage(msg.content)
                    )
                  ) : isStreaming ? (
                    <span className="chat-thinking">Thinking...</span>
                  ) : (
                    ""
                  )}
                </div>
                {msg.sources && msg.sources.length > 0 && (
                  <div className="chat-sources">
                    <span className="chat-sources-label">Related pages:</span>
                    {msg.sources.map((src) => (
                      <Link key={src.id} href={src.href} className="chat-source-pill">
                        {src.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {error && (
        <div className="tutor-error" role="alert">
          <strong>Error:</strong> {error}
        </div>
      )}

      <form className="tutor-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="tutor-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a study question or request resources..."
          aria-label="Ask Study Tutor"
          disabled={isStreaming}
          maxLength={2000}
        />
        <button type="submit" className="btn-primary" disabled={isStreaming || !input.trim()}>
          {isStreaming ? "..." : "Send"}
        </button>
      </form>
    </div>
  );
}
