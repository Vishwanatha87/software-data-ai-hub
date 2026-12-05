"use client";

import { useEffect, useRef } from "react";
import type { GlossaryTerm } from "@/data/fieldGuide";
import { CodeBlock } from "./CodeBlock";

interface CodeDrawerProps {
  term: GlossaryTerm | null;
  onClose: () => void;
}

export function CodeDrawer({ term, onClose }: CodeDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!term) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [term, onClose]);

  if (!term) return null;

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside
        className="code-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <div className="drawer-header">
          <div>
            <span className="drawer-badge">{term.categoryLabel}</span>
            <h3 className="drawer-title" id="drawer-title">
              {term.name}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close code drawer"
          >
            &times;
          </button>
        </div>

        <div className="drawer-body">
          <p className="drawer-subtitle">{term.codeTitle}</p>

          <CodeBlock title={term.codeTitle} language={term.codeLanguage} code={term.code} />

          <div className="drawer-notes">
            <div className="drawer-note-box">
              <span className="note-label">SWE Analogy</span>
              <p>{term.analogy}</p>
            </div>
            <div className="drawer-note-grid">
              <div className="callout-box callout-use">
                <span className="callout-title">When to Use</span>
                <p>{term.whenToUse}</p>
              </div>
              <div className="callout-box callout-avoid">
                <span className="callout-title">When NOT to Use</span>
                <p>{term.whenNotToUse}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
