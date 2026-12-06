"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import type { MermaidDiagramSpec } from "@/types/learning";

interface MermaidDiagramProps {
  spec: MermaidDiagramSpec;
}

export function MermaidDiagram({ spec }: MermaidDiagramProps) {
  const { theme } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderFailed, setRenderFailed] = useState(false);
  const [showTextFallback, setShowTextFallback] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function renderChart() {
      if (!containerRef.current) return;
      try {
        const mermaidMod = await import("mermaid");
        const mermaid = mermaidMod.default;
        const isDark = theme === "dark";

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          themeVariables: {
            darkMode: isDark,
            background: isDark ? "#171d1b" : "#ffffff",
            primaryColor: isDark ? "#1e2623" : "#f3eee5",
            primaryTextColor: isDark ? "#f2efe9" : "#1c1917",
            primaryBorderColor: isDark ? "#2dd4bf" : "#0f766e",
            lineColor: isDark ? "#5eead4" : "#0f766e",
            secondaryColor: isDark ? "#232d29" : "#faf7f2",
            tertiaryColor: isDark ? "#111615" : "#ffffff",
            fontFamily: "Plus Jakarta Sans, sans-serif",
            fontSize: "13px"
          }
        });

        const { svg } = await mermaid.render(`mmd-${uid}-${theme}`, spec.code);
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg;
          setRenderFailed(false);
        }
      } catch {
        if (!cancelled) {
          setRenderFailed(true);
        }
      }
    }

    void renderChart();
    return () => {
      cancelled = true;
    };
  }, [spec.code, theme, uid]);

  return (
    <div className={`diagram-card ${isExpanded ? "is-expanded" : ""}`}>
      <div className="diagram-header">
        <div>
          <span className="diagram-kind-pill">Mermaid Diagram</span>
          <h3 className="diagram-title">{spec.title}</h3>
          {spec.caption && <p className="diagram-caption">{spec.caption}</p>}
        </div>
        <div className="diagram-controls">
          <button
            type="button"
            className="btn-inline"
            onClick={() => setShowTextFallback((v) => !v)}
          >
            {showTextFallback ? "Hide steps" : "Step breakdown"}
          </button>
          {!renderFailed && (
            <button
              type="button"
              className="btn-inline"
              onClick={() => setIsExpanded((v) => !v)}
            >
              {isExpanded ? "Compact" : "Expand"}
            </button>
          )}
        </div>
      </div>

      {!renderFailed ? (
        <div className="mermaid-viewport" ref={containerRef} aria-label={spec.title}>
          <div className="diagram-loading">Rendering diagram...</div>
        </div>
      ) : (
        <div className="diagram-fallback-notice">
          Diagram fallback view active — showing structured component flow.
        </div>
      )}

      {(renderFailed || showTextFallback) && (
        <ol className="diagram-fallback-list">
          {spec.fallbackSteps.map((step) => (
            <li key={step.label}>
              <strong>{step.label}:</strong> {step.detail}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
