"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CATEGORIES, GLOSSARY_TERMS, type CategoryId } from "@/data/fieldGuide";
import { useTheme } from "./ThemeProvider";

interface NavbarProps {
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  activeCategory?: CategoryId;
  activeLayerId?: string | null;
  onSelectCategory?: (id: CategoryId) => void;
  roadmapPct?: number;
}

export function Navbar({
  searchQuery = "",
  onSearchChange,
  activeCategory = "all",
  activeLayerId = null,
  onSelectCategory,
  roadmapPct = 0
}: NavbarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const showInteractiveFilters = pathname === "/" && Boolean(onSearchChange && onSelectCategory);

  useEffect(() => {
    if (!showInteractiveFilters || !onSearchChange) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && document.activeElement === searchInputRef.current && searchQuery) {
        onSearchChange("");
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
  }, [showInteractiveFilters, onSearchChange, searchQuery]);

  return (
    <header className="site-header" id="top">
      <div className="header-inner app-container">
        <div className="header-top-row">
          <Link href="/" className="brand" aria-label="AI Engineering Field Guide home">
            <span className="brand-mark" aria-hidden="true">
              AI
            </span>
            <span className="brand-text">
              <span className="brand-title">AI Engineering Field Guide</span>
              <span className="brand-sub">Next.js App Router · Docs &amp; Roadmap</span>
            </span>
          </Link>

          <nav className="quick-nav" aria-label="Primary navigation">
            <Link href="/" className={`nav-link ${pathname === "/" ? "is-active" : ""}`}>
              Field Guide
            </Link>
            <Link
              href="/cheatsheet"
              className={`nav-link ${pathname === "/cheatsheet" ? "is-active" : ""}`}
            >
              Cheat Sheet
            </Link>
            {pathname === "/" && (
              <>
                <a href="#architecture" className="nav-link">
                  Stack
                </a>
                <a href="#glossary" className="nav-link">
                  Glossary
                </a>
                <a href="#compare" className="nav-link">
                  Compare
                </a>
                <a href="#roadmap" className="nav-link">
                  Roadmap
                </a>
              </>
            )}
          </nav>

          <div className="header-actions">
            {showInteractiveFilters && onSearchChange && (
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
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search terms, analogies, code..."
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
                      onSearchChange("");
                      searchInputRef.current?.focus();
                    }}
                  >
                    &times;
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              id="theme-toggle"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              aria-pressed={theme === "dark"}
              title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            >
              <svg className="icon-sun" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7l1.3 1.3M14 14l1.3 1.3M15.3 4.7 14 6M6 14l-1.3 1.3"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <svg className="icon-moon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M16.2 12.6A6.8 6.8 0 0 1 7.4 3.8a7 7 0 1 0 8.8 8.8Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {showInteractiveFilters && onSelectCategory && (
          <div className="header-filter-row">
            <div className="category-pills" role="tablist" aria-label="Filter glossary by category">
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
                    onClick={() => onSelectCategory(cat.id)}
                    role="tab"
                    aria-selected={isActive}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>
            <div className="header-status-meta">
              <span className="meta-pill">{GLOSSARY_TERMS.length} concepts</span>
              <span className="meta-pill meta-pill-accent">{roadmapPct}% Roadmap</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
