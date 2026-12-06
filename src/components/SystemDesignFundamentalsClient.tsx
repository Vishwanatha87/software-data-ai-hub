"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  FUNDAMENTAL_GROUPS,
  FUNDAMENTALS_TOPICS,
  type FundamentalGroup,
  type FundamentalTopic
} from "@/data/systemDesign";
import { getCanonicalLessonHrefFromLegacy } from "@/lib/legacyLessonLinks";
import { CodeBlock } from "./CodeBlock";
import { useStudyTutor } from "./StudyTutorProvider";

interface SystemDesignFundamentalsClientProps {
  initialTopicId?: string | null;
}

export function SystemDesignFundamentalsClient({
  initialTopicId = null
}: SystemDesignFundamentalsClientProps) {
  const { askTutor } = useStudyTutor();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<FundamentalGroup | "all">("all");
  const [selectedId, setSelectedId] = useState<string>(
    initialTopicId && FUNDAMENTALS_TOPICS.some((t) => t.id === initialTopicId)
      ? initialTopicId
      : FUNDAMENTALS_TOPICS[0].id
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialTopicId && FUNDAMENTALS_TOPICS.some((t) => t.id === initialTopicId)) {
      setSelectedId(initialTopicId);
    }
  }, [initialTopicId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
  }, []);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FUNDAMENTALS_TOPICS.filter((topic) => {
      if (activeGroup !== "all" && topic.group !== activeGroup) return false;
      if (!q) return true;
      return `${topic.title} ${topic.tldr} ${topic.analogy} ${topic.howItWorks.join(" ")} ${topic.code}`
        .toLowerCase()
        .includes(q);
    });
  }, [activeGroup, searchQuery]);

  const groupedTopics = useMemo(() => {
    return FUNDAMENTAL_GROUPS.map((g) => ({
      ...g,
      items: filteredTopics.filter((t) => t.group === g.id)
    })).filter((g) => g.items.length > 0);
  }, [filteredTopics]);

  const activeTopic: FundamentalTopic | null = useMemo(() => {
    if (filteredTopics.length === 0) return null;
    return filteredTopics.find((t) => t.id === selectedId) ?? filteredTopics[0];
  }, [filteredTopics, selectedId]);

  const activeIdx = activeTopic ? filteredTopics.findIndex((t) => t.id === activeTopic.id) : -1;
  const prevTopic = activeIdx > 0 ? filteredTopics[activeIdx - 1] : null;
  const nextTopic =
    activeIdx >= 0 && activeIdx < filteredTopics.length - 1 ? filteredTopics[activeIdx + 1] : null;

  const selectTopic = (id: string) => {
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
            Fundamentals ({filteredTopics.length})
            {activeTopic ? ` · ${activeTopic.title}` : ""}
          </span>
          <span>{mobileMenuOpen ? "Close ▲" : "Browse ▼"}</span>
        </button>
      </div>

      <aside
        className={`docs-sidebar ${mobileMenuOpen ? "is-open" : ""}`}
        aria-label="System design fundamentals navigation"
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
                placeholder="Filter Networking, DBMS..."
                aria-label="Search system design fundamentals"
              />
              {!searchQuery ? (
                <kbd className="search-kbd">/</kbd>
              ) : (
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

            <div className="sidebar-cats" role="tablist" aria-label="Filter fundamentals group">
              <button
                type="button"
                className={`sidebar-cat-pill ${activeGroup === "all" ? "is-active" : ""}`}
                onClick={() => setActiveGroup("all")}
              >
                All ({FUNDAMENTALS_TOPICS.length})
              </button>
              {FUNDAMENTAL_GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`sidebar-cat-pill ${activeGroup === g.id ? "is-active" : ""}`}
                  onClick={() => setActiveGroup(g.id)}
                >
                  {g.label.split(/[\s,&]+/)[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-nav-scroll">
            {groupedTopics.length === 0 ? (
              <div className="sidebar-empty">
                <p>No matching lessons.</p>
                <button
                  type="button"
                  className="btn-inline"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveGroup("all");
                  }}
                >
                  Reset
                </button>
              </div>
            ) : (
              groupedTopics.map((group) => (
                <div key={group.id} className="sidebar-group">
                  <div className="sidebar-group-label">{group.label}</div>
                  <ul className="sidebar-list">
                    {group.items.map((topic) => {
                      const isCurrent = activeTopic?.id === topic.id;
                      return (
                        <li key={topic.id}>
                          <button
                            type="button"
                            className={`sidebar-item-btn ${isCurrent ? "is-active" : ""}`}
                            onClick={() => selectTopic(topic.id)}
                            aria-current={isCurrent ? "page" : undefined}
                          >
                            <span>{topic.title}</span>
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
        {!activeTopic ? (
          <div className="empty-state">
            <p className="empty-title">No matching fundamental found</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setSearchQuery("");
                setActiveGroup("all");
              }}
            >
              Show all topics
            </button>
          </div>
        ) : (
          <article className="concept-article">
            <div className="article-meta-row">
              <span className="track-badge badge-indigo">{activeTopic.groupLabel}</span>
              <span className="article-index-meta">
                Lesson {activeIdx + 1} of {filteredTopics.length}
              </span>
              <Link href="/system-design/tracker" className="layer-crumb-link">
                Open 30-Day Tracker &rarr;
              </Link>
              {(() => {
                const fullHref = getCanonicalLessonHrefFromLegacy("sd-fund", activeTopic.id);
                return fullHref ? (
                  <Link href={fullHref} className="subpage-chip">
                    Visual Lesson &amp; Quiz &rarr;
                  </Link>
                ) : null;
              })()}
            </div>

            <h1 className="editorial-title">{activeTopic.title}</h1>

            <div className="tldr-box">
              <span className="tldr-label">Core Takeaway (TL;DR)</span>
              <p>{activeTopic.tldr}</p>
            </div>

            <div className="sd-numbers-strip">
              <strong>Real Numbers:</strong> {activeTopic.realNumbers}
            </div>

            <section className="article-section">
              <div className="analogy-box analogy-box-lg">
                <span className="analogy-label">Everyday Analogy</span>
                <p>{activeTopic.analogy}</p>
              </div>
            </section>

            <section className="article-section">
              <h2 className="article-h2">How It Works Step-by-Step</h2>
              <ol className="steps-timeline">
                {activeTopic.howItWorks.map((step, idx) => (
                  <li key={idx} className="step-row">
                    <span className="step-num">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="step-text">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="article-section">
              <h2 className="article-h2">Working Code / SQL Example</h2>
              <CodeBlock
                title={activeTopic.codeTitle}
                language={activeTopic.codeLanguage}
                code={activeTopic.code}
              />
            </section>

            <section className="article-section">
              <h2 className="article-h2">Common Production Mistakes</h2>
              <ul className="mistakes-list">
                {activeTopic.commonMistakes.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </section>

            <section className="article-section sd-action-footer">
              <div className="sd-resources-box">
                <span className="tldr-label">Curated Reading (High-Signal Only)</span>
                <div className="sd-resource-links">
                  {activeTopic.resources.map((res) => (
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
                    `Quiz me with 2 practical engineering questions about "${activeTopic.title}". Wait for my answer after each question or keep it concise.`
                  )
                }
              >
                Practice with Study Tutor
              </button>
            </section>

            <nav className="reader-pager" aria-label="Fundamentals pagination">
              {prevTopic ? (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => selectTopic(prevTopic.id)}
                >
                  &larr; {prevTopic.title}
                </button>
              ) : (
                <span />
              )}
              {nextTopic && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => selectTopic(nextTopic.id)}
                >
                  {nextTopic.title} &rarr;
                </button>
              )}
            </nav>
          </article>
        )}
      </div>
    </div>
  );
}
