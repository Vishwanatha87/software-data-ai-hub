"use client";

import Link from "next/link";
import { useStudyTutor } from "./StudyTutorProvider";
import { useTheme } from "./ThemeProvider";

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { isOpen, toggleTutor } = useStudyTutor();

  return (
    <header className="site-header" id="top">
      <div className="header-inner app-container">
        <div className="header-top-row">
          <Link href="/" className="brand" aria-label="CDA Hub — AI Engineering Learning Path">
            <span className="brand-mark" aria-hidden="true">
              CDA
            </span>
            <span className="brand-text">
              <span className="brand-title">CDA Hub</span>
              <span className="brand-sub">AI Engineering Learning Path</span>
            </span>
          </Link>

          <div className="header-right-controls">
            <button
              type="button"
              className={`tutor-nav-btn ${isOpen ? "is-active" : ""}`}
              onClick={toggleTutor}
              aria-expanded={isOpen}
            >
              <span className="tutor-fab-dot" aria-hidden="true" />
              <span>{isOpen ? "Hide Tutor" : "Study Tutor"}</span>
            </button>

            <button
              type="button"
              id="theme-toggle"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              aria-pressed={theme === "dark"}
              title={
                theme === "dark" ? "Switch to light paper theme" : "Switch to dark forest theme"
              }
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
      </div>
    </header>
  );
}
