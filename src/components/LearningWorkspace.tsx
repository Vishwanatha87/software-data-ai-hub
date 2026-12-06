"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AI_MAIN_LESSONS,
  ALL_SUBLESSONS,
  SUBLESSON_BY_ID,
  TRACKABLE_SUBLESSONS
} from "@/data/aiCurriculum";
import { CodeBlock } from "./CodeBlock";
import { DiagramRenderer } from "./diagrams/DiagramRenderer";
import { KnowledgeCheck } from "./KnowledgeCheck";
import { RoadmapOverview } from "./RoadmapOverview";
import { useStudyTutor } from "./StudyTutorProvider";

const PROGRESS_KEY = "cdahub:ai-completed-v1";

interface LearningWorkspaceProps {
  initialLessonId?: string | null;
}

export function LearningWorkspace({ initialLessonId = null }: LearningWorkspaceProps) {
  const { askTutor } = useStudyTutor();
  const searchRef = useRef<HTMLInputElement>(null);

  const defaultId =
    initialLessonId && SUBLESSON_BY_ID[initialLessonId]
      ? initialLessonId
      : ALL_SUBLESSONS[0].id;

  const [selectedId, setSelectedId] = useState<string>(defaultId);
  const [searchQuery, setSearchQuery] = useState("");
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [expandedMainIds, setExpandedMainIds] = useState<Set<string>>(() => {
    const initialParent = SUBLESSON_BY_ID[defaultId]?.main.id;
    return new Set([
      "roadmap-overview-group",
      "ai-fundamentals-devs",
      ...(initialParent ? [initialParent] : [])
    ]);
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (initialLessonId && SUBLESSON_BY_ID[initialLessonId]) {
      setSelectedId(initialLessonId);
      const parentId = SUBLESSON_BY_ID[initialLessonId].main.id;
      setExpandedMainIds((prev) => new Set([...prev, parentId]));
    }
  }, [initialLessonId]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setCompletedIds(parsed.map(String));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const active = document.activeElement as HTMLElement | null;
        const tag = active?.tagName;
        const isEditable =
          tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || active?.isContentEditable;
        if (!isEditable) {
          e.preventDefault();
          searchRef.current?.focus();
          searchRef.current?.select();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const persistCompleted = (next: string[]) => {
    setCompletedIds(next);
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleCompleted = (id: string) => {
    const next = completedIds.includes(id)
      ? completedIds.filter((x) => x !== id)
      : [...completedIds, id];
    persistCompleted(next);
  };

  const markCompleted = (id: string) => {
    if (completedIds.includes(id)) return;
    persistCompleted([...completedIds, id]);
  };

  const toggleMainGroup = (mainId: string) => {
    setExpandedMainIds((prev) => {
      const next = new Set(prev);
      if (next.has(mainId)) next.delete(mainId);
      else next.add(mainId);
      return next;
    });
  };

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return AI_MAIN_LESSONS.map((main) => {
      const matchingSubs = q
        ? main.sublessons.filter((sub) =>
            `${main.title} ${sub.title} ${sub.tldr} ${sub.overview}`
              .toLowerCase()
              .includes(q)
          )
        : main.sublessons;
      return { ...main, sublessons: matchingSubs };
    }).filter((g) => g.sublessons.length > 0);
  }, [searchQuery]);

  const activeEntry = SUBLESSON_BY_ID[selectedId] ?? SUBLESSON_BY_ID[ALL_SUBLESSONS[0].id];
  const { main: activeMain, sub: activeSub } = activeEntry;

  const flatIndex = ALL_SUBLESSONS.findIndex((s) => s.id === activeSub.id);
  const prevSub = flatIndex > 0 ? ALL_SUBLESSONS[flatIndex - 1] : null;
  const nextSub =
    flatIndex >= 0 && flatIndex < ALL_SUBLESSONS.length - 1
      ? ALL_SUBLESSONS[flatIndex + 1]
      : null;

  const selectSublesson = (id: string) => {
    setSelectedId(id);
    setMobileMenuOpen(false);
    const parent = SUBLESSON_BY_ID[id]?.main;
    if (parent) {
      setExpandedMainIds((prev) => new Set([...prev, parent.id]));
    }
    try {
      window.history.replaceState(null, "", `/?lesson=${encodeURIComponent(id)}`);
    } catch {
      // Ignore history restrictions
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const completedCount = TRACKABLE_SUBLESSONS.filter((s) => completedSet.has(s.id)).length;
  const progressPct =
    TRACKABLE_SUBLESSONS.length === 0
      ? 0
      : Math.round((completedCount / TRACKABLE_SUBLESSONS.length) * 100);
  const isDone = completedSet.has(activeSub.id);

  return (
    <div className="docs-shell">
      {/* Mobile Lesson Picker Bar */}
      <div className="mobile-docs-bar">
        <button
          type="button"
          className="mobile-sidebar-toggle"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
        >
          <span>
            {activeMain.number}. {activeSub.title} ({completedCount}/{TRACKABLE_SUBLESSONS.length})
          </span>
          <span>{mobileMenuOpen ? "Close ▲" : "Roadmap ▼"}</span>
        </button>
      </div>

      {/* Left Sidebar: AI for Software Engineers Curriculum */}
      <aside
        className={`docs-sidebar ${mobileMenuOpen ? "is-open" : ""}`}
        aria-label="AI for Software Engineers curriculum sidebar"
      >
        <div className="sidebar-sticky">
          <div className="sidebar-progress-box">
            <div className="progress-top">
              <span className="progress-label">Course Progress</span>
              <span className="progress-pct">
                {completedCount}/{TRACKABLE_SUBLESSONS.length}
              </span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
            >
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <div className="sidebar-search-block">
            <div className="search-wrap">
              <svg className="search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M9 15.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm7.5 1-3.6-3.6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <input
                ref={searchRef}
                type="search"
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter lessons & projects..."
                aria-label="Filter AI lessons"
              />
              {!searchQuery ? (
                <kbd className="search-kbd" title="Press / to focus">
                  /
                </kbd>
              ) : (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery("");
                    searchRef.current?.focus();
                  }}
                >
                  &times;
                </button>
              )}
            </div>
          </div>

          <nav className="sidebar-nav-scroll" aria-label="Main lessons and sublessons">
            {filteredGroups.length === 0 ? (
              <div className="sidebar-empty">
                <p>No matching lessons.</p>
                <button
                  type="button"
                  className="btn-inline"
                  onClick={() => setSearchQuery("")}
                >
                  Clear filter
                </button>
              </div>
            ) : (
              filteredGroups.map((main) => {
                const isExpanded = searchQuery.trim().length > 0 || expandedMainIds.has(main.id);
                const trackableInMain = main.sublessons.filter((s) => !s.roadmapOverview);
                const mainDoneCount = trackableInMain.filter((s) => completedSet.has(s.id)).length;

                return (
                  <div key={main.id} className="sidebar-group">
                    <button
                      type="button"
                      className="sidebar-main-btn"
                      onClick={() => toggleMainGroup(main.id)}
                      aria-expanded={isExpanded}
                    >
                      <span className="sidebar-main-label">
                        <span className="sidebar-main-num">{main.number}</span>
                        <span>{main.title}</span>
                      </span>
                      <span className="sidebar-main-count">
                        {main.badge === "Parallel Track" && (
                          <span className="sidebar-tag">Parallel</span>
                        )}
                        {trackableInMain.length > 0 && `${mainDoneCount}/${trackableInMain.length}`}{" "}
                        {isExpanded ? "▾" : "▸"}
                      </span>
                    </button>

                    {isExpanded && (
                      <ul className="sidebar-list">
                        {main.sublessons.map((sub) => {
                          const isCurrent = sub.id === activeSub.id;
                          const subDone = completedSet.has(sub.id);
                          return (
                            <li key={sub.id}>
                              <button
                                type="button"
                                className={`sidebar-item-btn ${isCurrent ? "is-active" : ""}`}
                                onClick={() => selectSublesson(sub.id)}
                                aria-current={isCurrent ? "page" : undefined}
                              >
                                <span className="sidebar-sub-title">
                                  {!sub.roadmapOverview && (
                                    <span
                                      className={`sidebar-dot ${subDone ? "is-done" : ""}`}
                                      aria-hidden="true"
                                    >
                                      {subDone ? "✓" : ""}
                                    </span>
                                  )}
                                  <span>{sub.title}</span>
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })
            )}
          </nav>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="docs-main">
        <article className="concept-article">
          <div className="article-meta-row">
            <span className="category-badge">
              {activeMain.number}. {activeMain.title}
            </span>
            {activeSub.badge && (
              <span className="sd-time-pill">{activeSub.badge}</span>
            )}
            <span className="sd-time-pill">~{activeSub.estimatedMinutes} min</span>
            <span className="article-index-meta">
              {flatIndex + 1} / {ALL_SUBLESSONS.length}
            </span>
          </div>

          <div className="lesson-title-row">
            <h1 className="editorial-title">{activeSub.title}</h1>
            <div className="lesson-header-actions">
              {!activeSub.roadmapOverview && (
                <button
                  type="button"
                  className={`pill-btn ${isDone ? "is-active" : ""}`}
                  onClick={() => toggleCompleted(activeSub.id)}
                >
                  {isDone ? "✓ Completed" : "Mark Complete"}
                </button>
              )}
              <button
                type="button"
                className="btn-secondary btn-xs"
                onClick={() => askTutor(activeSub.tutorPrompt)}
              >
                Ask Study Tutor
              </button>
            </div>
          </div>

          <div className="tldr-box">
            <span className="tldr-label">Core Takeaway</span>
            <p>{activeSub.tldr}</p>
          </div>

          {activeSub.roadmapOverview ? (
            <>
              <section className="article-section">
                <p className="article-prose">{activeSub.overview}</p>
              </section>
              <RoadmapOverview onSelectLesson={selectSublesson} />
            </>
          ) : (
            <>
              <section className="article-section">
                <h2 className="article-h2">Overview</h2>
                <p className="article-prose">{activeSub.overview}</p>
              </section>

              <section className="article-section">
                <h2 className="article-h2">Why It Matters</h2>
                <p className="article-prose">{activeSub.whyItMatters}</p>
              </section>

              <section className="article-section">
                <div className="analogy-box analogy-box-lg">
                  <span className="analogy-label">Engineering Analogy</span>
                  <p>{activeSub.analogy}</p>
                </div>
              </section>

              {activeSub.diagrams.length > 0 && (
                <section className="article-section">
                  <h2 className="article-h2">Visual Explanation</h2>
                  <DiagramRenderer diagrams={activeSub.diagrams} />
                </section>
              )}

              <section className="article-section">
                <h2 className="article-h2">How It Works in Practice</h2>
                <ol className="how-list">
                  {activeSub.internalWorking.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </section>

              {activeSub.code && activeSub.codeTitle && activeSub.codeLanguage && (
                <section className="article-section">
                  <h2 className="article-h2">Implementation</h2>
                  <CodeBlock
                    title={activeSub.codeTitle}
                    language={activeSub.codeLanguage}
                    code={activeSub.code}
                  />
                </section>
              )}

              <section className="article-section">
                <div className="example-box">
                  <span className="example-label">Real-World Scenario</span>
                  <p>{activeSub.practicalScenario}</p>
                </div>
              </section>

              {activeSub.comparison && (
                <section className="article-section">
                  <h2 className="article-h2">{activeSub.comparison.title}</h2>
                  <div className="compare-table-wrap">
                    <table className="compare-table">
                      <thead>
                        <tr>
                          <th scope="col">Dimension</th>
                          {activeSub.comparison.columns.map((col) => (
                            <th key={col} scope="col">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {activeSub.comparison.rows.map((row) => (
                          <tr key={row.dimension}>
                            <th scope="row" className="compare-dim-cell">
                              {row.dimension}
                            </th>
                            {row.values.map((val, i) => (
                              <td key={i}>{val}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              <section className="article-section">
                <h2 className="article-h2">Common Mistakes</h2>
                <ul className="mistakes-list">
                  {activeSub.commonMistakes.map((mistake, idx) => (
                    <li key={idx}>{mistake}</li>
                  ))}
                </ul>
              </section>

              {activeSub.quiz.length > 0 && (
                <section className="article-section">
                  <KnowledgeCheck
                    lessonId={activeSub.id}
                    questions={activeSub.quiz}
                    onPassed={() => markCompleted(activeSub.id)}
                  />
                </section>
              )}

              {activeSub.resources.length > 0 && (
                <section className="article-section">
                  <h2 className="article-h2">Further Reading</h2>
                  <div className="resource-row">
                    {activeSub.resources.map((res) => (
                      <a
                        key={res.url}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="resource-badge"
                      >
                        <span className="resource-type">{res.kind}</span>
                        <span>{res.label}</span>
                        <span aria-hidden="true">&#8599;</span>
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          <nav className="reader-pager" aria-label="Lesson navigation">
            {prevSub ? (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => selectSublesson(prevSub.id)}
              >
                &larr; {prevSub.title}
              </button>
            ) : (
              <span />
            )}
            {nextSub && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => selectSublesson(nextSub.id)}
              >
                Next: {nextSub.title} &rarr;
              </button>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
