"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ARCHITECTURE_LAYERS,
  CATEGORIES,
  GLOSSARY_TERMS,
  type CategoryId,
  type GlossaryTerm
} from "@/data/fieldGuide";
import { getCanonicalLessonHrefFromLegacy } from "@/lib/legacyLessonLinks";
import { CodeBlock } from "./CodeBlock";

interface AiGlossaryClientProps {
  initialLayerId?: string | null;
  initialTermId?: string | null;
}

export function AiGlossaryClient({
  initialLayerId = null,
  initialTermId = null
}: AiGlossaryClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [activeLayerId, setActiveLayerId] = useState<string | null>(initialLayerId);
  const [selectedTermId, setSelectedTermId] = useState<string>(
    initialTermId || GLOSSARY_TERMS[0].id
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setActiveLayerId(initialLayerId);
    if (initialLayerId) {
      const layer = ARCHITECTURE_LAYERS.find((l) => l.id === initialLayerId);
      if (layer && layer.termIds.length > 0 && !initialTermId) {
        setSelectedTermId(layer.termIds[0]);
      }
    }
  }, [initialLayerId, initialTermId]);

  useEffect(() => {
    if (initialTermId && GLOSSARY_TERMS.some((t) => t.id === initialTermId)) {
      setSelectedTermId(initialTermId);
    }
  }, [initialTermId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && document.activeElement === searchInputRef.current && searchQuery) {
        setSearchQuery("");
        return;
      }

      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const active = document.activeElement as HTMLElement | null;
        const tag = active?.tagName;
        const isEditable =
          tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || active?.isContentEditable;
        if (!isEditable) {
          e.preventDefault();
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchQuery]);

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
        term.tldr,
        term.definition,
        term.analogy,
        term.realWorldExample,
        term.howItWorks.join(" "),
        term.commonMistakes.join(" "),
        term.codeTitle,
        term.code
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, activeCategory, activeLayer]);

  // Keep selected term valid within filtered list when possible
  useEffect(() => {
    if (filteredTerms.length === 0) return;
    if (!filteredTerms.some((t) => t.id === selectedTermId)) {
      setSelectedTermId(filteredTerms[0].id);
    }
  }, [filteredTerms, selectedTermId]);

  const activeTerm: GlossaryTerm | null = useMemo(() => {
    if (filteredTerms.length === 0) return null;
    return filteredTerms.find((t) => t.id === selectedTermId) ?? filteredTerms[0];
  }, [filteredTerms, selectedTermId]);

  const activeIndex = activeTerm
    ? filteredTerms.findIndex((t) => t.id === activeTerm.id)
    : -1;
  const prevTerm = activeIndex > 0 ? filteredTerms[activeIndex - 1] : null;
  const nextTerm =
    activeIndex >= 0 && activeIndex < filteredTerms.length - 1
      ? filteredTerms[activeIndex + 1]
      : null;

  // Group filtered terms by category for clean sidebar scanning
  const groupedTerms = useMemo(() => {
    const groups: { categoryId: string; label: string; items: GlossaryTerm[] }[] = [];
    for (const cat of CATEGORIES) {
      if (cat.id === "all") continue;
      const items = filteredTerms.filter((t) => t.category === cat.id);
      if (items.length > 0) {
        groups.push({ categoryId: cat.id, label: cat.label, items });
      }
    }
    return groups;
  }, [filteredTerms]);

  const activeTermLayer = useMemo(
    () =>
      activeTerm
        ? ARCHITECTURE_LAYERS.find((l) => l.id === activeTerm.layerId) ?? null
        : null,
    [activeTerm]
  );

  const selectTerm = (termId: string) => {
    setSelectedTermId(termId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
    setActiveLayerId(null);
  };

  return (
    <div className="docs-shell">
      {/* Mobile Concept Picker Toggle */}
      <div className="mobile-docs-bar">
        <button
          type="button"
          className="mobile-sidebar-toggle"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
        >
          <span>
            Concepts ({filteredTerms.length})
            {activeTerm ? ` · ${activeTerm.name}` : ""}
          </span>
          <span>{mobileMenuOpen ? "Close ▲" : "Browse ▼"}</span>
        </button>
      </div>

      {/* Left Sidebar: Search, Category Filter & Grouped Concept List */}
      <aside
        className={`docs-sidebar ${mobileMenuOpen ? "is-open" : ""}`}
        aria-label="AI concepts navigation"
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
                id="search-input"
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter concepts..."
                aria-label="Search AI engineering concepts"
                autoComplete="off"
                spellCheck={false}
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
                    searchInputRef.current?.focus();
                  }}
                >
                  &times;
                </button>
              )}
            </div>

            <div className="sidebar-cats" role="tablist" aria-label="Filter by category">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id && !activeLayerId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`sidebar-cat-pill ${isActive ? "is-active" : ""}`}
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setActiveLayerId(null);
                    }}
                    role="tab"
                    aria-selected={isActive}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {activeLayer && (
              <div className="sidebar-layer-banner">
                <span>Layer: {activeLayer.title}</span>
                <button type="button" className="btn-inline" onClick={resetFilters}>
                  Clear
                </button>
              </div>
            )}
          </div>

          <div className="sidebar-nav-scroll">
            {groupedTerms.length === 0 ? (
              <div className="sidebar-empty">
                <p>No matching concepts.</p>
                <button type="button" className="btn-inline" onClick={resetFilters}>
                  Reset filters
                </button>
              </div>
            ) : (
              groupedTerms.map((group) => (
                <div key={group.categoryId} className="sidebar-group">
                  <div className="sidebar-group-label">{group.label}</div>
                  <ul className="sidebar-list">
                    {group.items.map((term) => {
                      const isCurrent = activeTerm?.id === term.id;
                      return (
                        <li key={term.id}>
                          <button
                            type="button"
                            className={`sidebar-item-btn ${isCurrent ? "is-active" : ""}`}
                            onClick={() => selectTerm(term.id)}
                            aria-current={isCurrent ? "page" : undefined}
                          >
                            <span>{term.name}</span>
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

      {/* Main Content Pane: Deep, Beginner-Friendly Concept Guide */}
      <div className="docs-main">
        {!activeTerm ? (
          <div className="empty-state">
            <p className="empty-title">No matching concepts found</p>
            <p className="empty-desc">
              Try clearing your search query or switching back to <strong>All</strong>.
            </p>
            <button type="button" className="btn-primary" onClick={resetFilters}>
              Reset all filters
            </button>
          </div>
        ) : (
          <article className="concept-article">
            {/* Breadcrumb & Badges */}
            <div className="article-meta-row">
              <span className={`category-badge badge-${activeTerm.category}`}>
                {activeTerm.categoryLabel}
              </span>
              {activeTermLayer && (
                <Link
                  href={`/ai/glossary?layer=${encodeURIComponent(activeTermLayer.id)}`}
                  className="layer-crumb-link"
                >
                  Layer {activeTermLayer.number}: {activeTermLayer.title}
                </Link>
              )}
              <span className="article-index-meta">
                Concept {activeIndex + 1} of {filteredTerms.length}
              </span>
              {(() => {
                const fullHref = getCanonicalLessonHrefFromLegacy("ai-term", activeTerm.id);
                return fullHref ? (
                  <Link href={fullHref} className="subpage-chip">
                    Visual Lesson &amp; Quiz &rarr;
                  </Link>
                ) : null;
              })()}
            </div>

            <h1 className="editorial-title">{activeTerm.name}</h1>

            {/* TL;DR Banner */}
            <div className="tldr-box">
              <span className="tldr-label">In One Sentence (TL;DR)</span>
              <p>{activeTerm.tldr}</p>
            </div>

            {/* Plain-English Definition */}
            <section className="article-section">
              <h2 className="article-h2">What It Is</h2>
              <p className="article-prose">{activeTerm.definition}</p>
            </section>

            {/* Engineering Analogy */}
            <section className="article-section">
              <div className="analogy-box analogy-box-lg">
                <span className="analogy-label">Software Engineering Analogy</span>
                <p>{activeTerm.analogy}</p>
              </div>
            </section>

            {/* Step-by-Step How It Works */}
            <section className="article-section">
              <h2 className="article-h2">How It Works (Step-by-Step)</h2>
              <ol className="steps-timeline">
                {activeTerm.howItWorks.map((step, idx) => (
                  <li key={idx} className="step-row">
                    <span className="step-num">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="step-text">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Real-World Example */}
            <section className="article-section">
              <h2 className="article-h2">Real-World Scenario</h2>
              <div className="scenario-card">
                <p>{activeTerm.realWorldExample}</p>
              </div>
            </section>

            {/* When to Use vs When NOT to Use */}
            <section className="article-section">
              <h2 className="article-h2">When to Use vs. When NOT to Use</h2>
              <div className="callout-pair callout-pair-2col">
                <div className="callout-box callout-use">
                  <span className="callout-title">When to Use</span>
                  <p>{activeTerm.whenToUse}</p>
                </div>
                <div className="callout-box callout-avoid">
                  <span className="callout-title">When NOT to Use</span>
                  <p>{activeTerm.whenNotToUse}</p>
                </div>
              </div>
            </section>

            {/* Common Beginner Mistakes */}
            <section className="article-section">
              <h2 className="article-h2">Common Beginner Mistakes</h2>
              <ul className="pitfalls-list">
                {activeTerm.commonMistakes.map((mistake) => (
                  <li key={mistake}>{mistake}</li>
                ))}
              </ul>
            </section>

            {/* Runnable Code Example */}
            <section className="article-section">
              <h2 className="article-h2">Code Example</h2>
              <CodeBlock
                title={activeTerm.codeTitle}
                language={activeTerm.codeLanguage}
                code={activeTerm.code}
              />
            </section>

            {/* Sequential Prev / Next Concept Navigation */}
            <nav className="article-pager" aria-label="Adjacent concepts">
              {prevTerm ? (
                <button
                  type="button"
                  className="pager-btn pager-prev"
                  onClick={() => selectTerm(prevTerm.id)}
                >
                  <span className="pager-dir">&larr; Previous Concept</span>
                  <span className="pager-name">{prevTerm.name}</span>
                </button>
              ) : (
                <div />
              )}

              {nextTerm && (
                <button
                  type="button"
                  className="pager-btn pager-next"
                  onClick={() => selectTerm(nextTerm.id)}
                >
                  <span className="pager-dir">Next Concept &rarr;</span>
                  <span className="pager-name">{nextTerm.name}</span>
                </button>
              )}
            </nav>
          </article>
        )}
      </div>
    </div>
  );
}
