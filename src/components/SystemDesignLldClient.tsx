"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { LLD_CATEGORIES, LLD_MODULES, type LldCategory } from "@/data/systemDesign";
import { getCanonicalLessonHrefFromLegacy } from "@/lib/legacyLessonLinks";
import { CodeBlock } from "./CodeBlock";
import { useStudyTutor } from "./StudyTutorProvider";

interface SystemDesignLldClientProps {
  initialModuleId?: string | null;
}

export function SystemDesignLldClient({ initialModuleId = null }: SystemDesignLldClientProps) {
  const { askTutor } = useStudyTutor();
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<LldCategory | "all">("all");
  const [selectedId, setSelectedId] = useState<string>(
    initialModuleId && LLD_MODULES.some((m) => m.id === initialModuleId)
      ? initialModuleId
      : LLD_MODULES[0].id
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialModuleId && LLD_MODULES.some((m) => m.id === initialModuleId)) {
      setSelectedId(initialModuleId);
      setCategory("all");
    }
  }, [initialModuleId]);

  const visibleModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LLD_MODULES.filter((mod) => {
      if (category !== "all" && mod.category !== category) return false;
      if (!q) return true;
      return `${mod.title} ${mod.problemStatement} ${mod.designInsights.join(" ")} ${mod.code}`
        .toLowerCase()
        .includes(q);
    });
  }, [category, searchQuery]);

  const groupedModules = useMemo(() => {
    const cats = LLD_CATEGORIES.filter((c) => c.id !== "all") as Array<{
      id: LldCategory;
      label: string;
    }>;
    return cats
      .map((cat) => ({
        ...cat,
        items: visibleModules.filter((m) => m.category === cat.id)
      }))
      .filter((g) => g.items.length > 0);
  }, [visibleModules]);

  const activeModule = useMemo(
    () => visibleModules.find((m) => m.id === selectedId) ?? visibleModules[0] ?? null,
    [visibleModules, selectedId]
  );

  const activeIdx = activeModule ? visibleModules.findIndex((m) => m.id === activeModule.id) : -1;
  const prevMod = activeIdx > 0 ? visibleModules[activeIdx - 1] : null;
  const nextMod =
    activeIdx >= 0 && activeIdx < visibleModules.length - 1 ? visibleModules[activeIdx + 1] : null;

  const selectModule = (id: string) => {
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
            LLD Modules ({visibleModules.length})
            {activeModule ? ` · ${activeModule.title}` : ""}
          </span>
          <span>{mobileMenuOpen ? "Close ▲" : "Browse ▼"}</span>
        </button>
      </div>

      <aside
        className={`docs-sidebar ${mobileMenuOpen ? "is-open" : ""}`}
        aria-label="LLD modules navigation"
      >
        <div className="sidebar-sticky">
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
                ref={searchInputRef}
                type="search"
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter SOLID, patterns..."
                aria-label="Search LLD modules"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                >
                  &times;
                </button>
              )}
            </div>

            <div className="sidebar-cats" role="tablist" aria-label="Filter LLD category">
              {LLD_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={category === cat.id}
                  className={`sidebar-cat-pill ${category === cat.id ? "is-active" : ""}`}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.id === "all" ? "All" : cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-nav-scroll">
            {groupedModules.length === 0 ? (
              <div className="sidebar-empty">
                <p>No matching LLD modules.</p>
                <button
                  type="button"
                  className="btn-inline"
                  onClick={() => {
                    setSearchQuery("");
                    setCategory("all");
                  }}
                >
                  Reset
                </button>
              </div>
            ) : (
              groupedModules.map((group) => (
                <div key={group.id} className="sidebar-group">
                  <div className="sidebar-group-label">{group.label}</div>
                  <ul className="sidebar-list">
                    {group.items.map((mod) => {
                      const isCurrent = activeModule?.id === mod.id;
                      return (
                        <li key={mod.id}>
                          <button
                            type="button"
                            className={`sidebar-item-btn ${isCurrent ? "is-active" : ""}`}
                            onClick={() => selectModule(mod.id)}
                            aria-current={isCurrent ? "page" : undefined}
                          >
                            <span>{mod.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>

      <div className="docs-main">
        {!activeModule ? (
          <div className="empty-state">
            <p className="empty-title">No matching LLD module found</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setSearchQuery("");
                setCategory("all");
              }}
            >
              Show all LLD modules
            </button>
          </div>
        ) : (
          <article className="concept-article">
            <div className="article-meta-row">
              <span className="track-badge badge-indigo">{activeModule.categoryLabel}</span>
              <span className="article-index-meta">
                Module {activeIdx + 1} of {visibleModules.length}
              </span>
              <Link href="/system-design/tracker" className="layer-crumb-link">
                Open 30-Day Tracker &rarr;
              </Link>
              {(() => {
                const fullHref = getCanonicalLessonHrefFromLegacy("sd-lld", activeModule.id);
                return fullHref ? (
                  <Link href={fullHref} className="subpage-chip">
                    UML &amp; Full Lesson &rarr;
                  </Link>
                ) : null;
              })()}
            </div>

            <h1 className="editorial-title">{activeModule.title}</h1>
            <p className="sd-detail-lead">{activeModule.problemStatement}</p>

            <div className="sd-two-col">
              <div className="sd-subpanel">
                <h2 className="sd-subhead">Design Reasoning</h2>
                <ul className="sd-bullet-list">
                  {activeModule.designInsights.map((ins, i) => (
                    <li key={i}>{ins}</li>
                  ))}
                </ul>
              </div>

              <div className="sd-subpanel">
                <h2 className="sd-subhead">Class &amp; Interface Roles</h2>
                <dl className="sd-class-list">
                  {activeModule.keyClasses.map((cls) => (
                    <div key={cls.name} className="sd-class-row">
                      <dt>
                        <code>{cls.name}</code>
                      </dt>
                      <dd>{cls.responsibility}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <section className="article-section">
              <h2 className="article-h2">Working Python Implementation</h2>
              <CodeBlock
                title={activeModule.codeTitle}
                language={activeModule.codeLanguage}
                code={activeModule.code}
              />
            </section>

            <section className="article-section">
              <h2 className="article-h2">Concurrency &amp; Edge Cases</h2>
              <ul className="mistakes-list">
                {activeModule.concurrencyAndEdgeCases.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="article-section sd-action-footer">
              <div className="sd-resources-box">
                <span className="tldr-label">Curated Reference</span>
                <div className="sd-resource-links">
                  {activeModule.resources.map((res) => (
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
              </div>

              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  askTutor(
                    `Review LLD pattern "${activeModule.title}" with me: explain how its classes collaborate and ask me 1 follow-up refactoring question.`
                  )
                }
              >
                Discuss in Study Tutor
              </button>
            </section>

            <nav className="reader-pager" aria-label="LLD pagination">
              {prevMod ? (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => selectModule(prevMod.id)}
                >
                  &larr; {prevMod.title}
                </button>
              ) : (
                <span />
              )}
              {nextMod && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => selectModule(nextMod.id)}
                >
                  {nextMod.title} &rarr;
                </button>
              )}
            </nav>
          </article>
        )}
      </div>
    </div>
  );
}
