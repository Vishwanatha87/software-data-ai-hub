"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ARCHITECTURE_LAYERS,
  CATEGORIES,
  GLOSSARY_TERMS,
  type CategoryId,
  type GlossaryTerm
} from "@/data/fieldGuide";
import { CodeBlock } from "./CodeBlock";
import { CodeDrawer } from "./CodeDrawer";

interface AiGlossaryClientProps {
  initialLayerId?: string | null;
}

export function AiGlossaryClient({ initialLayerId = null }: AiGlossaryClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [activeLayerId, setActiveLayerId] = useState<string | null>(initialLayerId);
  const [expandedDetailIds, setExpandedDetailIds] = useState<Set<string>>(() => new Set());
  const [drawerTerm, setDrawerTerm] = useState<GlossaryTerm | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setActiveLayerId(initialLayerId);
  }, [initialLayerId]);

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

  const toggleDetails = (termId: string) => {
    setExpandedDetailIds((prev) => {
      const next = new Set(prev);
      if (next.has(termId)) next.delete(termId);
      else next.add(termId);
      return next;
    });
  };

  const resetFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
    setActiveLayerId(null);
  };

  return (
    <>
      <section className="filter-toolbar" aria-label="Glossary filters">
        <div className="filter-top-row">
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
              placeholder="Search AI concepts, analogies, or code..."
              aria-label="Search AI engineering glossary"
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

          <span className="result-counter" aria-live="polite">
            Showing {filteredTerms.length} of {GLOSSARY_TERMS.length} concepts
          </span>
        </div>

        <div className="filter-top-row">
          <div className="category-pills" role="tablist" aria-label="Filter by AI category">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id && !activeLayerId;
              const count =
                cat.id === "all"
                  ? GLOSSARY_TERMS.length
                  : GLOSSARY_TERMS.filter((t) => t.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`pill-btn ${isActive ? "is-active" : ""}`}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setActiveLayerId(null);
                  }}
                  role="tab"
                  aria-selected={isActive}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>

          {(activeLayer || searchQuery.trim() || activeCategory !== "all") && (
            <button type="button" className="btn-inline" onClick={resetFilters}>
              {activeLayer ? `Clear layer (${activeLayer.title})` : "Reset filters"}
            </button>
          )}
        </div>
      </section>

      {filteredTerms.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">No matching concepts found</p>
          <p className="empty-desc">
            Try clearing your search query or switching back to <strong>All</strong>.
          </p>
          <button type="button" className="btn-primary" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      ) : (
        <section className="glossary-grid" aria-label="AI concepts">
          {filteredTerms.map((term) => {
            const isExpanded = expandedDetailIds.has(term.id);
            return (
              <article key={term.id} id={`term-${term.id}`} className="term-card">
                <div className="term-card-header">
                  <h2 className="term-title">{term.name}</h2>
                  <span className={`category-badge badge-${term.category}`}>
                    {term.categoryLabel}
                  </span>
                </div>

                <p className="term-definition">{term.definition}</p>

                <div className="analogy-box">
                  <span className="analogy-label">Engineering Analogy</span>
                  {term.analogy}
                </div>

                <div className="term-card-footer">
                  <div className="code-actions-row">
                    <button
                      type="button"
                      className="code-toggle-btn"
                      onClick={() => toggleDetails(term.id)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? "Hide trade-offs & code" : "Show trade-offs & code"}
                    </button>
                    <button
                      type="button"
                      className="code-drawer-btn"
                      onClick={() => setDrawerTerm(term)}
                    >
                      Open in Drawer &rarr;
                    </button>
                  </div>

                  {isExpanded && (
                    <>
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
                      <CodeBlock
                        title={term.codeTitle}
                        language={term.codeLanguage}
                        code={term.code}
                      />
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      <CodeDrawer term={drawerTerm} onClose={() => setDrawerTerm(null)} />
    </>
  );
}
