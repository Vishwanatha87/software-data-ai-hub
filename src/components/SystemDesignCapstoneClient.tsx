"use client";

import { useEffect, useState } from "react";
import { CAPSTONE_PROJECT } from "@/data/systemDesign";
import { CodeBlock } from "./CodeBlock";
import { useStudyTutor } from "./StudyTutorProvider";

interface SystemDesignCapstoneClientProps {
  initialMilestoneId?: string | null;
}

const CAPSTONE_STORAGE_KEY = "codedata-ai:sd-capstone-done";

export function SystemDesignCapstoneClient({
  initialMilestoneId = null
}: SystemDesignCapstoneClientProps) {
  const { askTutor } = useStudyTutor();
  const [selectedId, setSelectedId] = useState<string>(
    initialMilestoneId && CAPSTONE_PROJECT.milestones.some((m) => m.id === initialMilestoneId)
      ? initialMilestoneId
      : CAPSTONE_PROJECT.milestones[0].id
  );
  const [doneIds, setDoneIds] = useState<string[]>([]);

  useEffect(() => {
    if (
      initialMilestoneId &&
      CAPSTONE_PROJECT.milestones.some((m) => m.id === initialMilestoneId)
    ) {
      setSelectedId(initialMilestoneId);
    }
  }, [initialMilestoneId]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CAPSTONE_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) setDoneIds(parsed);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleMilestoneDone = (id: string) => {
    const next = doneIds.includes(id) ? doneIds.filter((x) => x !== id) : [...doneIds, id];
    setDoneIds(next);
    try {
      window.localStorage.setItem(CAPSTONE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const active =
    CAPSTONE_PROJECT.milestones.find((m) => m.id === selectedId) ??
    CAPSTONE_PROJECT.milestones[0];

  return (
    <div className="sd-stack-section">
      <div className="sd-math-grid">
        {CAPSTONE_PROJECT.targetScale.map((stat) => (
          <div key={stat.label} className="sd-math-card">
            <span className="sd-math-label">{stat.label}</span>
            <span className="sd-math-val">{stat.value}</span>
          </div>
        ))}
      </div>

      <div className="sd-milestone-nav" role="tablist" aria-label="Capstone build milestones">
        {CAPSTONE_PROJECT.milestones.map((m) => {
          const isCurrent = m.id === active.id;
          const isDone = doneIds.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={`sd-milestone-btn ${isCurrent ? "is-active" : ""} ${isDone ? "is-done" : ""}`}
              onClick={() => setSelectedId(m.id)}
            >
              <span className="sd-tab-num">
                Step {m.stepNumber} · {m.dayRange}
              </span>
              <span>{m.phaseLabel}</span>
            </button>
          );
        })}
      </div>

      <article className="sd-detail-card">
        <div className="article-meta-row">
          <span className="track-badge badge-indigo">
            Milestone {active.stepNumber} of 7 · {active.dayRange}
          </span>
          <label className="sd-milestone-check">
            <input
              type="checkbox"
              checked={doneIds.includes(active.id)}
              onChange={() => toggleMilestoneDone(active.id)}
            />
            <span>Mark milestone built</span>
          </label>
          <button
            type="button"
            className="btn-secondary btn-xs"
            onClick={() => askTutor(active.tutorPrompt)}
          >
            Review with Study Tutor
          </button>
        </div>

        <h2 className="sd-detail-title">{active.title}</h2>
        <p className="sd-detail-lead">{active.goal}</p>

        <section className="article-section">
          <h3 className="sd-subhead">What You Build in This Step</h3>
          <ul className="sd-bullet-list">
            {active.deliverables.map((d, idx) => (
              <li key={idx}>{d}</li>
            ))}
          </ul>
        </section>

        <section className="article-section">
          <h3 className="sd-subhead">Component Flow</h3>
          <div className="sd-diagram">
            {active.topology.map((hop, idx) => (
              <div key={hop.node} className="sd-diagram-step">
                <div className="sd-node">
                  <span className="sd-node-idx">{String(idx + 1).padStart(2, "0")}</span>
                  <strong className="sd-node-title">{hop.node}</strong>
                  <span className="sd-node-role">{hop.role}</span>
                </div>
                {idx < active.topology.length - 1 && (
                  <span className="sd-arrow" aria-hidden="true">
                    &rarr;
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="article-section">
          <h3 className="sd-subhead">Reference Implementation Module</h3>
          <CodeBlock title={active.codeTitle} language={active.codeLanguage} code={active.code} />
        </section>

        <section className="article-section">
          <h3 className="sd-subhead">Self-Check Questions Before Moving On</h3>
          <ul className="mistakes-list">
            {active.selfCheck.map((q, idx) => (
              <li key={idx}>{q}</li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
