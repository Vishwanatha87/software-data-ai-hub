"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const activeIdx = CAPSTONE_PROJECT.milestones.findIndex((m) => m.id === selectedId);
  const safeIdx = activeIdx >= 0 ? activeIdx : 0;
  const active = CAPSTONE_PROJECT.milestones[safeIdx];
  const prevMilestone = safeIdx > 0 ? CAPSTONE_PROJECT.milestones[safeIdx - 1] : null;
  const nextMilestone =
    safeIdx < CAPSTONE_PROJECT.milestones.length - 1
      ? CAPSTONE_PROJECT.milestones[safeIdx + 1]
      : null;

  const selectMilestone = (id: string) => {
    setSelectedId(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="docs-shell">
      <div className="mobile-docs-bar">
        <button
          type="button"
          className="mobile-sidebar-toggle"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
        >
          <span>
            Capstone Step {active.stepNumber}/{CAPSTONE_PROJECT.milestones.length} ·{" "}
            {active.phaseLabel}
          </span>
          <span>{mobileMenuOpen ? "Close ▲" : "Browse ▼"}</span>
        </button>
      </div>

      <aside
        className={`docs-sidebar ${mobileMenuOpen ? "is-open" : ""}`}
        aria-label="Capstone milestones navigation"
      >
        <div className="sidebar-sticky">
          <div className="sidebar-group">
            <div className="sidebar-group-label">
              TinyLink Capstone ({doneIds.length}/{CAPSTONE_PROJECT.milestones.length})
            </div>
            <ul className="sidebar-list">
              {CAPSTONE_PROJECT.milestones.map((m) => {
                const isCurrent = m.id === active.id;
                const isDone = doneIds.includes(m.id);
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      className={`sidebar-item-btn ${isCurrent ? "is-active" : ""}`}
                      onClick={() => selectMilestone(m.id)}
                      aria-current={isCurrent ? "page" : undefined}
                    >
                      <span>
                        {isDone ? "✓ " : ""}Step {m.stepNumber}: {m.phaseLabel}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="sidebar-group">
            <div className="sidebar-group-label">Target Production Scale</div>
            <div className="sd-sidebar-stats">
              {CAPSTONE_PROJECT.targetScale.map((stat) => (
                <div key={stat.label} className="sd-sidebar-stat">
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <div className="docs-main">
        <article className="concept-article">
          <div className="article-meta-row">
            <span className="track-badge badge-indigo">
              Milestone {active.stepNumber} of {CAPSTONE_PROJECT.milestones.length} ·{" "}
              {active.dayRange}
            </span>
            <label className="sd-milestone-check">
              <input
                type="checkbox"
                checked={doneIds.includes(active.id)}
                onChange={() => toggleMilestoneDone(active.id)}
              />
              <span>Mark milestone built</span>
            </label>
            <Link href="/system-design/tracker" className="layer-crumb-link">
              30-Day Tracker &rarr;
            </Link>
          </div>

          <h1 className="editorial-title">{active.title}</h1>
          <p className="sd-detail-lead">{active.goal}</p>

          <div className="tldr-box">
            <span className="tldr-label">{CAPSTONE_PROJECT.title}</span>
            <p>{CAPSTONE_PROJECT.whyThisProject}</p>
          </div>

          <section className="article-section">
            <h2 className="article-h2">What You Build in This Step</h2>
            <ul className="sd-bullet-list">
              {active.deliverables.map((d, idx) => (
                <li key={idx}>{d}</li>
              ))}
            </ul>
          </section>

          <section className="article-section">
            <h2 className="article-h2">Component Flow</h2>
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
            <h2 className="article-h2">Reference Implementation Module</h2>
            <CodeBlock title={active.codeTitle} language={active.codeLanguage} code={active.code} />
          </section>

          <section className="article-section">
            <h2 className="article-h2">Self-Check Questions Before Moving On</h2>
            <ul className="mistakes-list">
              {active.selfCheck.map((q, idx) => (
                <li key={idx}>{q}</li>
              ))}
            </ul>
          </section>

          <div className="sd-action-footer">
            <span className="sd-phase-tag">Stuck or ready to test your architecture?</span>
            <button
              type="button"
              className="btn-primary"
              onClick={() => askTutor(active.tutorPrompt)}
            >
              Review with Study Tutor
            </button>
          </div>

          <nav className="reader-pager" aria-label="Capstone milestone pagination">
            {prevMilestone ? (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => selectMilestone(prevMilestone.id)}
              >
                &larr; Step {prevMilestone.stepNumber}: {prevMilestone.phaseLabel}
              </button>
            ) : (
              <span />
            )}
            {nextMilestone && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => selectMilestone(nextMilestone.id)}
              >
                Step {nextMilestone.stepNumber}: {nextMilestone.phaseLabel} &rarr;
              </button>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
