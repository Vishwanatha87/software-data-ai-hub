"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ARCHITECTURE_LAYERS,
  CATEGORIES,
  COMPARISONS,
  GLOSSARY_TERMS,
  STUDY_PLAN,
  type CategoryId,
  type GlossaryTerm
} from "@/data/fieldGuide";
import { CodeBlock } from "./CodeBlock";
import { CodeDrawer } from "./CodeDrawer";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

const ROADMAP_STORAGE_KEY = "ai-field-guide:roadmap-completed";

export function FieldGuideClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [activeLayerId, setActiveLayerId] = useState<string | null>(null);
  const [activeCompareId, setActiveCompareId] = useState(COMPARISONS[0].id);
  const [expandedCodeIds, setExpandedCodeIds] = useState<Set<string>>(() => new Set());
  const [completedModuleIds, setCompletedModuleIds] = useState<Set<string>>(() => new Set());
  const [drawerTerm, setDrawerTerm] = useState<GlossaryTerm | null>(null);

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

  const activeLayer = useMemo(
    () => ARCHITECTURE_LAYERS.find((l) => l.id === activeLayerId) ?? null,
    [activeLayerId]
  );

  const filteredTerms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((term) => {
      if (activeLayer && !activeLayer.termIds.includes(term.id)) return false;
      if (!activeLayer && activeCategory !== "all" && term.category !== activeCategory) return false;
      if (!q) return true;

      const haystack = [
        term.name,
        term.categoryLabel,
        term.definition,
        term.analogy,
        term.whenToUse,
        term.whenNotToUse,
        term.codeTitle,
        term.code
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, activeCategory, activeLayer]);

  const activeComparison = useMemo(
    () => COMPARISONS.find((c) => c.id === activeCompareId) ?? COMPARISONS[0],
    [activeCompareId]
  );

  const allModules = useMemo(() => STUDY_PLAN.flatMap((w) => w.modules), []);
  const completedCount = useMemo(
    () => allModules.filter((m) => completedModuleIds.has(m.id)).length,
    [allModules, completedModuleIds]
  );
  const roadmapPct =
    allModules.length === 0 ? 0 : Math.round((completedCount / allModules.length) * 100);

  const handleSelectCategory = (id: CategoryId) => {
    setActiveCategory(id);
    setActiveLayerId(null);
  };

  const handleLayerClick = (layerId: string) => {
    const toggledOff = activeLayerId === layerId;
    if (toggledOff) {
      setActiveLayerId(null);
      setActiveCategory("all");
      return;
    }

    setActiveLayerId(layerId);
    const layer = ARCHITECTURE_LAYERS.find((l) => l.id === layerId);
    if (layer) setActiveCategory(layer.categoryId);
    document.getElementById("glossary")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
    setActiveLayerId(null);
  };

  const toggleInlineCode = (termId: string) => {
    setExpandedCodeIds((prev) => {
      const next = new Set(prev);
      if (next.has(termId)) next.delete(termId);
      else next.add(termId);
      return next;
    });
  };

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

  const filterSummaryParts: string[] = [];
  if (activeLayer) filterSummaryParts.push(`Layer: ${activeLayer.title}`);
  else if (activeCategory !== "all") {
    const cat = CATEGORIES.find((c) => c.id === activeCategory);
    if (cat) filterSummaryParts.push(`Category: ${cat.label}`);
  }
  if (searchQuery.trim()) filterSummaryParts.push(`Query: "${searchQuery.trim()}"`);

  return (
    <>
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        activeLayerId={activeLayerId}
        onSelectCategory={handleSelectCategory}
        roadmapPct={roadmapPct}
      />

      <main id="main-content" className="app-container main-layout">
        {/* Section 1: Hero & System Architecture Stack */}
        <section id="architecture" className="section hero-section" aria-labelledby="hero-heading">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                Field Guide for Software Engineers
              </div>
              <h1 id="hero-heading" className="hero-title">
                How Modern AI Systems Actually Work
              </h1>
              <p className="hero-lead">
                Bridge traditional systems engineering with production AI. Explore the 5-layer
                stack, translate hype into concrete engineering analogies, compare architectural
                trade-offs, and follow a hands-on 6-week roadmap.
              </p>

              <div className="hero-stats" aria-label="Guide overview">
                <div className="stat-item">
                  <span className="stat-value">5</span>
                  <span className="stat-label">Architecture Layers</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{GLOSSARY_TERMS.length}</span>
                  <span className="stat-label">Core Concepts</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{COMPARISONS.length}</span>
                  <span className="stat-label">Trade-Off Matrices</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">6 Wks</span>
                  <span className="stat-label">Study Roadmap</span>
                </div>
              </div>
            </div>

            <div className="stack-panel" aria-labelledby="stack-heading">
              <div className="stack-panel-header">
                <div>
                  <h2 id="stack-heading" className="stack-panel-title">
                    System Architecture Stack
                  </h2>
                  <p className="stack-panel-hint">
                    Click any layer to highlight and filter matching glossary cards below.
                  </p>
                </div>
                {activeLayerId && (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      setActiveLayerId(null);
                      setActiveCategory("all");
                    }}
                  >
                    Clear layer
                  </button>
                )}
              </div>

              <div className="stack-diagram" role="list">
                {ARCHITECTURE_LAYERS.map((layer) => {
                  const isActive = activeLayerId === layer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      className={`stack-layer ${isActive ? "is-active" : ""}`}
                      onClick={() => handleLayerClick(layer.id)}
                      aria-pressed={isActive}
                    >
                      <div className="stack-layer-top">
                        <div className="stack-layer-name-wrap">
                          <span className="layer-num">{layer.number}</span>
                          <span className="layer-title">{layer.title}</span>
                          <span className="layer-subtitle">· {layer.subtitle}</span>
                        </div>
                        <span className="layer-count">{layer.termIds.length} terms</span>
                      </div>
                      <p className="layer-desc">{layer.description}</p>
                      <span className="layer-analogy">Analogy: {layer.analogy}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Interactive AI Terms Glossary */}
        <section id="glossary" className="section" aria-labelledby="glossary-heading">
          <div className="section-header">
            <div>
              <span className="section-kicker">02 · Concept Reference</span>
              <h2 id="glossary-heading" className="section-title">
                Interactive AI Engineering Glossary
              </h2>
              <p className="section-subtitle">
                Every concept mapped to software engineering mental models, production trade-offs,
                and runnable code patterns.
              </p>
            </div>

            <div className="glossary-controls">
              {filterSummaryParts.length > 0 && (
                <div className="active-filter-banner">
                  <span>{filterSummaryParts.join(" · ")}</span>
                  <button type="button" className="btn-inline" onClick={resetAllFilters}>
                    Reset
                  </button>
                </div>
              )}
              <span className="result-counter" aria-live="polite">
                Showing {filteredTerms.length} of {GLOSSARY_TERMS.length} terms
              </span>
            </div>
          </div>

          {filteredTerms.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">No matching concepts found</p>
              <p className="empty-desc">
                Try clearing your search query or switching back to the <strong>All</strong>{" "}
                category.
              </p>
              <button type="button" className="btn-primary" onClick={resetAllFilters}>
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="glossary-grid">
              {filteredTerms.map((term) => {
                const isExpanded = expandedCodeIds.has(term.id);
                const isLayerMatch = Boolean(
                  activeLayer && activeLayer.termIds.includes(term.id)
                );

                return (
                  <article
                    key={term.id}
                    id={`term-${term.id}`}
                    className={`term-card ${isLayerMatch ? "is-layer-highlighted" : ""}`}
                  >
                    <div className="term-card-header">
                      <h3 className="term-title">{term.name}</h3>
                      <span className={`category-badge badge-${term.category}`}>
                        {term.categoryLabel}
                      </span>
                    </div>

                    <p className="term-definition">{term.definition}</p>

                    <div className="analogy-box">
                      <span className="analogy-label">Software Engineering Analogy</span>
                      {term.analogy}
                    </div>

                    <div className="callout-pair">
                      <div className="callout-box callout-use">
                        <span className="callout-title">When to Use</span>
                        <p>{term.whenToUse}</p>
                      </div>
                      <div className="callout-box callout-avoid">
                        <span className="callout-title">When NOT to Use</span>
                        <p>{term.whenNotToUse}</p>
                      </div>
                    </div>

                    <div className="code-section">
                      <div className="code-actions-row">
                        <button
                          type="button"
                          className="code-toggle-btn"
                          onClick={() => toggleInlineCode(term.id)}
                          aria-expanded={isExpanded}
                        >
                          {isExpanded ? "Hide mini snippet" : "Show mini snippet"} (
                          {term.codeLanguage})
                        </button>
                        <button
                          type="button"
                          className="code-drawer-btn"
                          onClick={() => setDrawerTerm(term)}
                        >
                          Inspect in Drawer &rarr;
                        </button>
                      </div>

                      {isExpanded && (
                        <CodeBlock
                          title={term.codeTitle}
                          language={term.codeLanguage}
                          code={term.code}
                        />
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 3: Compare Concepts Side-by-Side */}
        <section id="compare" className="section" aria-labelledby="compare-heading">
          <div className="section-header">
            <div>
              <span className="section-kicker">03 · Decision Matrices</span>
              <h2 id="compare-heading" className="section-title">
                Compare Concepts Side-by-Side
              </h2>
              <p className="section-subtitle">
                Resolve the most common architectural points of confusion before writing glue code.
              </p>
            </div>
          </div>

          <div className="compare-shell">
            <div className="compare-tabs" role="tablist" aria-label="Concept comparisons">
              {COMPARISONS.map((comp) => {
                const isActive = comp.id === activeCompareId;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    className={`compare-tab-btn ${isActive ? "is-active" : ""}`}
                    onClick={() => setActiveCompareId(comp.id)}
                    role="tab"
                    aria-selected={isActive}
                  >
                    {comp.title}
                  </button>
                );
              })}
            </div>

            <div className="compare-content" role="tabpanel">
              <div className="compare-header">
                <h3 className="compare-title">{activeComparison.title}</h3>
                <p className="compare-subtitle">{activeComparison.subtitle}</p>
              </div>
              <div className="compare-table-wrap">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th scope="col">Dimension</th>
                      {activeComparison.columns.map((col) => (
                        <th key={col} scope="col">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activeComparison.rows.map((row) => (
                      <tr key={row.dimension}>
                        <th scope="row" className="compare-dim-cell">
                          {row.dimension}
                        </th>
                        {row.values.map((val, idx) => (
                          <td key={idx}>{val}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Interactive 6-Week Study Plan & Resource Tracker */}
        <section id="roadmap" className="section" aria-labelledby="roadmap-heading">
          <div className="section-header roadmap-header">
            <div>
              <span className="section-kicker">04 · Curriculum &amp; Tracker</span>
              <h2 id="roadmap-heading" className="section-title">
                6-Week AI Engineering Study Roadmap
              </h2>
              <p className="section-subtitle">
                From stateless LLM APIs to production RAG, MCP servers, and CI eval gates. Progress
                persists locally in your browser.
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
                <article
                  key={week.week}
                  className={`week-card ${weekComplete ? "is-complete" : ""}`}
                >
                  <div className="week-top">
                    <span className="week-badge">
                      Week {week.week} · {week.phase}
                    </span>
                    <span className="week-progress-label">
                      {weekDone}/{week.modules.length} done
                    </span>
                  </div>

                  <div>
                    <h3 className="week-title">{week.title}</h3>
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
        </section>
      </main>

      <Footer />
      <CodeDrawer term={drawerTerm} onClose={() => setDrawerTerm(null)} />
    </>
  );
}
