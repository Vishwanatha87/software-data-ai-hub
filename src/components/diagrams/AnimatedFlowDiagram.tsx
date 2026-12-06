"use client";

import { useEffect, useState } from "react";
import type { AnimatedFlowDiagramSpec } from "@/types/curriculum";

interface AnimatedFlowDiagramProps {
  spec: AnimatedFlowDiagramSpec;
}

export function AnimatedFlowDiagram({ spec }: AnimatedFlowDiagramProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying || spec.steps.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % spec.steps.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isPlaying, spec.steps.length]);

  const activeStep = spec.steps[activeIdx] ?? spec.steps[0];
  if (!activeStep) return null;

  return (
    <div className="diagram-card">
      <div className="diagram-header">
        <div>
          <span className="diagram-kind-pill">Step-by-Step Flow</span>
          <h3 className="diagram-title">{spec.title}</h3>
          {spec.caption && <p className="diagram-caption">{spec.caption}</p>}
        </div>

        <div className="diagram-controls">
          <button
            type="button"
            className="btn-secondary btn-xs"
            onClick={() => setIsPlaying((p) => !p)}
          >
            {isPlaying ? "Pause" : "Auto-play"}
          </button>
          <button
            type="button"
            className="btn-inline"
            onClick={() => {
              setIsPlaying(false);
              setActiveIdx((prev) => (prev - 1 + spec.steps.length) % spec.steps.length);
            }}
          >
            &larr; Prev
          </button>
          <button
            type="button"
            className="btn-inline"
            onClick={() => {
              setIsPlaying(false);
              setActiveIdx((prev) => (prev + 1) % spec.steps.length);
            }}
          >
            Next &rarr;
          </button>
        </div>
      </div>

      <div className="animated-flow-track" role="list" aria-label={spec.title}>
        {spec.steps.map((step, idx) => {
          const isActive = idx === activeIdx;
          const isVisited = idx < activeIdx;
          return (
            <div key={step.id} className="animated-flow-item" role="listitem">
              <button
                type="button"
                className={`animated-node ${isActive ? "is-active" : ""} ${
                  isVisited ? "is-visited" : ""
                }`}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIdx(idx);
                }}
                aria-current={isActive ? "step" : undefined}
              >
                <span className="animated-node-step">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <strong className="animated-node-label">{step.label}</strong>
                <span className="animated-node-role">{step.shortRole}</span>
              </button>
              {idx < spec.steps.length - 1 && (
                <div
                  className={`animated-connector ${
                    isVisited || isActive ? "is-flowing" : ""
                  }`}
                  aria-hidden="true"
                >
                  <span className="animated-pulse" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="diagram-inspector" aria-live="polite">
        <div className="diagram-inspector-head">
          <span className="diagram-inspector-kicker">
            Step {activeIdx + 1} of {spec.steps.length} · {activeStep.shortRole}
          </span>
          {activeStep.payloadExample && (
            <code className="diagram-payload-pill">{activeStep.payloadExample}</code>
          )}
        </div>
        <div className="diagram-inspector-title">{activeStep.label}</div>
        <p className="diagram-inspector-body">{activeStep.detail}</p>
      </div>
    </div>
  );
}
