"use client";

import { useEffect, useMemo, useState } from "react";
import { STUDY_PLAN } from "@/data/fieldGuide";

const ROADMAP_STORAGE_KEY = "ai-field-guide:roadmap-completed";

export function AiRoadmapClient() {
  const [completedModuleIds, setCompletedModuleIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ROADMAP_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setCompletedModuleIds(new Set(parsed));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistModules = (next: Set<string>) => {
    try {
      window.localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // Ignore storage errors
    }
  };

  const allModules = useMemo(() => STUDY_PLAN.flatMap((w) => w.modules), []);
  const completedCount = useMemo(
    () => allModules.filter((m) => completedModuleIds.has(m.id)).length,
    [allModules, completedModuleIds]
  );
  const roadmapPct =
    allModules.length === 0 ? 0 : Math.round((completedCount / allModules.length) * 100);

  const toggleModule = (modId: string) => {
    setCompletedModuleIds((prev) => {
      const next = new Set(prev);
      if (next.has(modId)) next.delete(modId);
      else next.add(modId);
      persistModules(next);
      return next;
    });
  };

  const resetRoadmap = () => {
    const empty = new Set<string>();
    setCompletedModuleIds(empty);
    persistModules(empty);
  };

  return (
    <>
      <div className="section-header">
        <div className="page-intro">
          <div className="kicker">
            <span className="kicker-dot" aria-hidden="true" />
            AI Engineering · 6-Week Curriculum
          </div>
          <h1 className="editorial-title">Study Roadmap &amp; Progress Tracker</h1>
          <p className="lead-copy">
            Work step-by-step from stateless LLM calls to production RAG, MCP servers, and CI eval
            suites. Your checkboxes persist locally in your browser.
          </p>
        </div>

        <div className="progress-card" aria-label="Study roadmap completion">
          <div className="progress-top">
            <span className="progress-label">Overall Progress</span>
            <span className="progress-pct">{roadmapPct}% Complete</span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={roadmapPct}
          >
            <div className="progress-fill" style={{ width: `${roadmapPct}%` }} />
          </div>
          <div className="progress-bottom">
            <span className="progress-count">
              {completedCount} of {allModules.length} modules completed
            </span>
            <button type="button" className="btn-inline" onClick={resetRoadmap}>
              Reset progress
            </button>
          </div>
        </div>
      </div>

      <div className="roadmap-grid">
        {STUDY_PLAN.map((week) => {
          const weekDone = week.modules.filter((m) => completedModuleIds.has(m.id)).length;
          const weekComplete = weekDone === week.modules.length;

          return (
            <article key={week.week} className={`week-card ${weekComplete ? "is-complete" : ""}`}>
              <div className="week-top">
                <span className="week-badge">
                  Week {week.week} · {week.phase}
                </span>
                <span className="week-progress-label">
                  {weekDone}/{week.modules.length} done
                </span>
              </div>

              <div>
                <h2 className="week-title">{week.title}</h2>
                <p className="week-goal">{week.goal}</p>
              </div>

              <ul className="module-list">
                {week.modules.map((mod) => {
                  const checked = completedModuleIds.has(mod.id);
                  return (
                    <li key={mod.id} className={`module-item ${checked ? "is-checked" : ""}`}>
                      <label className="module-label">
                        <input
                          type="checkbox"
                          className="module-checkbox"
                          checked={checked}
                          onChange={() => toggleModule(mod.id)}
                        />
                        <span className="module-text">
                          <span className="module-title">{mod.title}</span>
                          <span className="module-detail">{mod.detail}</span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <div className="resource-row" aria-label={`Week ${week.week} resources`}>
                {week.resources.map((res) => (
                  <a
                    key={res.url}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="resource-badge"
                  >
                    <span className="resource-type">{res.type}</span>
                    <span>{res.label}</span>
                    <span aria-hidden="true">&#8599;</span>
                  </a>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
