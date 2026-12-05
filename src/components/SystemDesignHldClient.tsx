"use client";

import { useEffect, useMemo, useState } from "react";
import { HLD_MODULES, type HldKind } from "@/data/systemDesign";
import { CodeBlock } from "./CodeBlock";
import { useStudyTutor } from "./StudyTutorProvider";

interface SystemDesignHldClientProps {
  initialStudyId?: string | null;
}

export function SystemDesignHldClient({ initialStudyId = null }: SystemDesignHldClientProps) {
  const { askTutor } = useStudyTutor();
  const [kindFilter, setKindFilter] = useState<HldKind | "all">("all");
  const [selectedId, setSelectedId] = useState<string>(
    initialStudyId && HLD_MODULES.some((m) => m.id === initialStudyId)
      ? initialStudyId
      : HLD_MODULES[0].id
  );

  useEffect(() => {
    if (initialStudyId && HLD_MODULES.some((m) => m.id === initialStudyId)) {
      setSelectedId(initialStudyId);
      setKindFilter("all");
    }
  }, [initialStudyId]);

  const visible = useMemo(
    () => (kindFilter === "all" ? HLD_MODULES : HLD_MODULES.filter((m) => m.kind === kindFilter)),
    [kindFilter]
  );

  const activeStudy = useMemo(
    () => visible.find((m) => m.id === selectedId) ?? visible[0],
    [visible, selectedId]
  );

  return (
    <div className="sd-stack-section">
      <div className="sd-filter-bar" role="tablist" aria-label="Filter HLD topics">
        <button
          type="button"
          role="tab"
          aria-selected={kindFilter === "all"}
          className={`filter-pill ${kindFilter === "all" ? "is-active" : ""}`}
          onClick={() => setKindFilter("all")}
        >
          All ({HLD_MODULES.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={kindFilter === "building-block"}
          className={`filter-pill ${kindFilter === "building-block" ? "is-active" : ""}`}
          onClick={() => setKindFilter("building-block")}
        >
          Building Blocks ({HLD_MODULES.filter((m) => m.kind === "building-block").length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={kindFilter === "case-study"}
          className={`filter-pill ${kindFilter === "case-study" ? "is-active" : ""}`}
          onClick={() => setKindFilter("case-study")}
        >
          Real Case Studies ({HLD_MODULES.filter((m) => m.kind === "case-study").length})
        </button>
      </div>

      <div className="sd-module-tabs">
        {visible.map((item) => {
          const isActive = activeStudy?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`sd-module-tab ${isActive ? "is-active" : ""}`}
              onClick={() => setSelectedId(item.id)}
            >
              <span className="sd-tab-num">{item.kindLabel}</span>
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      {activeStudy && (
        <article className="sd-detail-card">
          <div className="article-meta-row">
            <span className="track-badge badge-indigo">{activeStudy.kindLabel}</span>
            <button
              type="button"
              className="btn-secondary btn-xs"
              onClick={() =>
                askTutor(
                  `Give me a concise 45-minute mock interview deep dive on "${activeStudy.title}": summarize the core bottleneck first, then ask me 1 scaling question.`
                )
              }
            >
              Mock Interview with Tutor
            </button>
          </div>

          <h2 className="sd-detail-title">{activeStudy.title}</h2>
          <p className="sd-detail-lead">{activeStudy.summary}</p>

          <div className="analogy-box">
            <span className="analogy-label">Intuition</span>
            <p>{activeStudy.analogy}</p>
          </div>

          <section className="article-section">
            <h3 className="sd-subhead">Back-of-the-Envelope &amp; SLA Numbers</h3>
            <div className="sd-math-grid">
              {activeStudy.capacityMath.map((m) => (
                <div key={m.label} className="sd-math-card">
                  <span className="sd-math-label">{m.label}</span>
                  <span className="sd-math-val">{m.value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="article-section">
            <h3 className="sd-subhead">Request Flow &amp; System Topology</h3>
            <div className="sd-diagram" role="list" aria-label="Architecture topology steps">
              {activeStudy.topology.map((hop, idx) => (
                <div key={hop.node} className="sd-diagram-step" role="listitem">
                  <div className="sd-node">
                    <span className="sd-node-idx">{String(idx + 1).padStart(2, "0")}</span>
                    <strong className="sd-node-title">{hop.node}</strong>
                    <span className="sd-node-role">{hop.role}</span>
                  </div>
                  {idx < activeStudy.topology.length - 1 && (
                    <span className="sd-arrow" aria-hidden="true">
                      &rarr;
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="article-section">
            <h3 className="sd-subhead">Core Mechanism Implementation</h3>
            <CodeBlock
              title={activeStudy.codeTitle}
              language={activeStudy.codeLanguage}
              code={activeStudy.code}
            />
          </section>

          <section className="article-section">
            <h3 className="sd-subhead">What Breaks at 10× Traffic?</h3>
            <div className="sd-tradeoff-list">
              {activeStudy.breaksAt10x.map((item, idx) => (
                <div key={idx} className="sd-tradeoff-row">
                  <div className="sd-bottleneck">
                    <strong>Failure Mode:</strong> {item.bottleneck}
                  </div>
                  <div className="sd-fix">
                    <strong>Production Fix:</strong> {item.fix}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="sd-resource-links">
            {activeStudy.resources.map((res) => (
              <a
                key={res.url}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="resource-pill"
              >
                {res.kind}: {res.label} &#8599;
              </a>
            ))}
          </div>
        </article>
      )}
    </div>
  );
}
