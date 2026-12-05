"use client";

import { useState } from "react";
import { tokenizeCode } from "@/lib/highlight";

interface CodeBlockProps {
  title: string;
  language: string;
  code: string;
}

export function CodeBlock({ title, language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const segments = tokenizeCode(code, language);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="inline-code-panel">
      <div className="code-toolbar">
        <span className="code-lang">
          {title} · {language}
        </span>
        <button type="button" className="btn-copy" onClick={handleCopy}>
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="code-block">
        <code>
          {segments.map((seg, idx) =>
            seg.kind === "plain" ? (
              <span key={idx}>{seg.text}</span>
            ) : (
              <span key={idx} className={`tok-${seg.kind}`}>
                {seg.text}
              </span>
            )
          )}
        </code>
      </pre>
    </div>
  );
}
