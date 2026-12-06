"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { HLD_MODULES, type HldKind } from "@/data/systemDesign";
import { getCanonicalLessonHrefFromLegacy } from "@/lib/legacyLessonLinks";
import { CodeBlock } from "./CodeBlock";
import { useStudyTutor } from "./StudyTutorProvider";

interface SystemDesignHldClientProps {
  initialStudyId?: string | null;
}

export function SystemDesignHldClient({ initialStudyId = null }: SystemDesignHldClientProps) {
  const { askTutor } = useStudyTutor();
  const [searchQuery, setSearchQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<HldKind | "all">("all");
  const [selectedId, setSelectedId] = useState<string>(
    initialStudyId && HLD_MODULES.some((m) => m.id === initialStudyId)
      ? initialStudyId
      : HLD_MODULES[0].id
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialStudyId && HLD_MODULES.some((m) => m.id === initialStudyId)) {
      setSelectedId(initialStudyId);
      setKindFilter("all");
    }
  }, [initialStudyId]);

  const visible = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HLD_MODULES.filter((item) => {
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (!q) return true;
      return `${item.title} ${item.summary} ${item.analogy} ${item.code}`
        .toLowerCase()
        .includes(q);
    });
  }, [kindFilter, searchQuery]);

  const grouped = useMemo(() => {
    const groups: Array<{ kind: HldKind; label: string }> = [
      { kind: "scaling-block", label: "Phase 2 · Scaling Building Blocks" },
      { kind: "distributed-reliability", label: "Phase 3 · Distributed Systems" },
      { kind: "case-study", label: "Phase 4 · Framework & Case Studies" }
    ];
    return groups
      .map((g) => ({
        ...g,
        items: visible.filter((item) => item.kind === g.kind)
      }))
      .filter((g) => g.items.length > 0);
  }, [visible]);

  const activeStudy = useMemo(
    () => visible.find((m) => m.id === selectedId) ?? visible[0] ?? null,
    [visible, selectedId]
  );

  const activeIdx = activeStudy ? visible.findIndex((m) => m.id === activeStudy.id) : -1;
  const prevStudy = activeIdx > 0 ? visible[activeIdx - 1] : null;
  const nextStudy =
    activeIdx >= 0 && activeIdx < visible.length - 1 ? visible[activeIdx + 1] : null;

  const selectStudy = (id: string) => {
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
            HLD Blueprints ({visible.length})
            {activeStudy ? ` · ${activeStudy.title}` : ""}
          </span>
          <span>{mobileMenuOpen ? "Close ▲" : "Browse ▼"}</span>
        </button>
      </div>

      <aside
        className={`docs-sidebar ${mobileMenuOpen ? "is-open" : ""}`}
        aria-label="HLD blueprints navigation"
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
                placeholder="Filter cache, chat, queues..."
                aria-label="Search HLD blueprints"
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

            <div className="sidebar-cats" role="tablist" aria-label="Filter HLD kind">
              <button
                type="button"
                role="tab"
                aria-selected={kindFilter === "all"}
                className={`sidebar-cat-pill ${kindFilter === "all" ? "is-active" : ""}`}
                onClick={() => setKindFilter("all")}
              >
                All ({HLD_MODULES.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={kindFilter === "scaling-block"}
                className={`sidebar-cat-pill ${kindFilter === "scaling-block" ? "is-active" : ""}`}
                onClick={() => setKindFilter("scaling-block")}
              >
                Scaling
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={kindFilter === "distributed-reliability"}
                className={`sidebar-cat-pill ${kindFilter === "distributed-reliability" ? "is-active" : ""}`}
                onClick={() => setKindFilter("distributed-reliability")}
              >
                Theory
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={kindFilter === "case-study"}
                className={`sidebar-cat-pill ${kindFilter === "case-study" ? "is-active" : ""}`}
                onClick={() => setKindFilter("case-study")}
              >
                Cases
              </button>
            </div>
          </div>

          <div className="sidebar-nav-scroll">
            {grouped.length === 0 ? (
              <div className="sidebar-empty">
                <p>No matching blueprints.</p>
                <button
                  type="button"
                  className="btn-inline"
                  onClick={() => {
                    setSearchQuery("");
                    setKindFilter("all");
                  }}
                >
                  Reset
                </button>
              </div>
            ) : (
              grouped.map((group) => (
                <div key={group.kind} className="sidebar-group">
                  <div className="sidebar-group-label">{group.label}</div>
                  <ul className="sidebar-list">
                    {group.items.map((item) => {
                      const isCurrent = activeStudy?.id === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            className={`sidebar-item-btn ${isCurrent ? "is-active" : ""}`}
                            onClick={() => selectStudy(item.id)}
                            aria-current={isCurrent ? "page" : undefined}
                          >
                            <span>{item.title}</span>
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
        {!activeStudy ? (
          <div className="empty-state">
            <p className="empty-title">No matching HLD blueprint found</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setSearchQuery("");
                setKindFilter("all");
              }}
            >
              Show all blueprints
            </button>
          </div>
        ) : (
          <article className="concept-article">
            <div className="article-meta-row">
              <span className="track-badge badge-indigo">{activeStudy.kindLabel}</span>
              {activeStudy.level && (
                <span className="sd-time-pill">{activeStudy.level}</span>
              )}
              <span className="article-index-meta">
                Blueprint {activeIdx + 1} of {visible.length}
              </span>
              <Link href="/system-design/capstone" className="layer-crumb-link">
                Explore Capstone Build &rarr;
              </Link>
              {(() => {
                const fullHref = getCanonicalLessonHrefFromLegacy("sd-hld", activeStudy.id);
                return fullHref ? (
                  <Link href={fullHref} className="subpage-chip">
                    Interactive Diagram &amp; Quiz &rarr;
                  </Link>
                ) : null;
              })()}
            </div>

            <h1 className="editorial-title">{activeStudy.title}</h1>
            <p className="sd-detail-lead">{activeStudy.summary}</p>

            <div className="analogy-box">
              <span className="analogy-label">Intuition</span>
              <p>{activeStudy.analogy}</p>
            </div>

            <section className="article-section">
              <h2 className="article-h2">Back-of-the-Envelope &amp; SLA Numbers</h2>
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
              <h2 className="article-h2">Request Flow &amp; System Topology</h2>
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
              <h2 className="article-h2">Core Mechanism Implementation</h2>
              <CodeBlock
                title={activeStudy.codeTitle}
                language={activeStudy.codeLanguage}
                code={activeStudy.code}
              />
            </section>

            <section className="article-section">
              <h2 className="article-h2">What Breaks at 10&times; Traffic?</h2>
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

            <section className="article-section sd-action-footer">
              <div className="sd-resources-box">
                <span className="tldr-label">Curated Reading</span>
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
              </div>

              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  askTutor(
                    `Give me a concise 45-minute mock interview deep dive on "${activeStudy.title}": summarize the core bottleneck first, then ask me 1 scaling question.`
                  )
                }
              >
                Mock Interview with Tutor
              </button>
            </section>

            <nav className="reader-pager" aria-label="HLD pagination">
              {prevStudy ? (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => selectStudy(prevStudy.id)}
                >
                  &larr; {prevStudy.title}
                </button>
              ) : (
                <span />
              )}
              {nextStudy && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => selectStudy(nextStudy.id)}
                >
                  {nextStudy.title} &rarr;
                </button>
              )}
            </nav>
          </article>
        )}
      </div>
    </div>
  );
}
