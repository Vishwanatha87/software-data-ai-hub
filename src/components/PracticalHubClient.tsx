"use client";

import Link from "next/link";
import { useState } from "react";
import { useLearningProgress } from "@/components/LearningProgressProvider";
import {
  CURRICULUM_NODES,
  DOMAIN_MAP,
  PRACTICAL_PROJECTS
} from "@/data/curriculum";
import {
  getBookmarkedLessons,
  getLessonHref,
  getRecentLessons,
  getRevisionLessons
} from "@/lib/curriculumGraph";

type PracticalTab = "projects" | "cases" | "drills" | "revision";

interface PracticalHubClientProps {
  initialTab?: string | null;
}

export function PracticalHubClient({ initialTab = null }: PracticalHubClientProps) {
  const { progress, toggleBookmark, toggleRevision } = useLearningProgress();

  const resolvedInitial: PracticalTab =
    initialTab === "cases" ||
    initialTab === "drills" ||
    initialTab === "revision"
      ? initialTab
      : "projects";

  const [tab, setTab] = useState<PracticalTab>(resolvedInitial);

  const caseStudies = CURRICULUM_NODES.filter(
    (n) => n.stageId === "sd-stage-6"
  );
  const bookmarked = getBookmarkedLessons(progress);
  const revision = getRevisionLessons(progress);
  const recent = getRecentLessons(progress, 8);
  const notesEntries = CURRICULUM_NODES.filter(
    (n) => (progress.lessons[n.id]?.note ?? "").trim().length > 0
  );
  const quizScores = CURRICULUM_NODES.filter(
    (n) => typeof progress.lessons[n.id]?.quizBestScore === "number"
  );

  return (
    <>
      <section className="page-intro">
        <div className="kicker">
          <span className="kicker-dot" aria-hidden="true" />
          Domain 05 · Practical Engineering
        </div>
        <h1 className="editorial-title">
          Projects, Real-World Case Studies, Drills &amp; Revision Hub
        </h1>
        <p className="lead-copy">
          Connect all learning domains through end-to-end builds, architecture case studies,
          interview drills, quiz assessments, and your personal bookmarks and revision queue.
        </p>
      </section>

      <div className="sd-filter-bar" role="tablist" aria-label="Practical engineering sections">
        {(
          [
            { id: "projects", label: `Hands-On Projects (${PRACTICAL_PROJECTS.length})` },
            { id: "cases", label: `Architecture Case Studies (${caseStudies.length})` },
            { id: "drills", label: "Interview & Coding Drills" },
            {
              id: "revision",
              label: `Bookmarks & Revision (${bookmarked.length + revision.length})`
            }
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`filter-pill ${tab === item.id ? "is-active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "projects" && (
        <section className="projects-grid" aria-label="Hands-on projects">
          {PRACTICAL_PROJECTS.map((proj) => {
            const domain = DOMAIN_MAP[proj.domainId];
            return (
              <article key={proj.id} className="term-card">
                <div className="term-card-header">
                  <span className={`track-badge badge-${domain.badgeColor}`}>
                    {domain.shortLabel}
                  </span>
                  <span
                    className={`status-pill ${
                      proj.status === "implemented" ? "is-implemented" : "is-planned"
                    }`}
                  >
                    {proj.status === "implemented" ? proj.estimatedHours : "Planned"}
                  </span>
                </div>
                <h2 className="term-title">{proj.title}</h2>
                <p className="term-definition">{proj.summary}</p>
                <div className="analogy-box">
                  <span className="analogy-label">Architecture Pipeline</span>
                  {proj.architectureFlow.join(" → ")}
                </div>
                <div className="subpage-chip-row">
                  {proj.skills.map((s) => (
                    <span key={s} className="subpage-chip">
                      {s}
                    </span>
                  ))}
                </div>
                <div style={{ marginTop: "auto", paddingTop: "0.6rem" }}>
                  <Link href={proj.href} className="btn-primary">
                    {proj.status === "implemented" ? "Start Build" : "View Scope"} &rarr;
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {tab === "cases" && (
        <section className="lesson-cards-grid" aria-label="Real-world system design case studies">
          {caseStudies.map((cs) => (
            <article
              key={cs.id}
              className={`lesson-roadmap-card ${cs.status === "planned" ? "is-planned" : ""}`}
            >
              <div className="lesson-card-top">
                <span
                  className={`status-pill ${
                    cs.status === "implemented" ? "is-implemented" : "is-planned"
                  }`}
                >
                  {cs.status === "implemented" ? "Case Study Ready" : "Planned"}
                </span>
                <span className="sd-time-pill">{cs.difficulty}</span>
              </div>
              <h3 className="lesson-card-title">{cs.title}</h3>
              <p className="lesson-card-summary">{cs.summary}</p>
              <div className="lesson-card-foot">
                <Link href={getLessonHref(cs)} className="btn-inline">
                  Open Blueprint &rarr;
                </Link>
                {cs.legacyHref && (
                  <Link href={cs.legacyHref} className="subpage-chip">
                    HLD View
                  </Link>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === "drills" && (
        <section className="tracks-grid" aria-label="Interview and practice drills">
          <article className="track-card">
            <div className="track-card-top">
              <span className="track-badge badge-indigo">System Design</span>
              <span className="track-status">30 Days</span>
            </div>
            <h2 className="track-title">30-Day System Design Habit Tracker</h2>
            <p className="track-desc">
              Daily 25–45 minute practice plan spanning Networking, Python LLD, HLD scaling,
              distributed theory, and TinyLink Capstone with streaks and notes.
            </p>
            <div className="track-actions">
              <Link href="/system-design/tracker" className="btn-primary">
                Open 30-Day Tracker &rarr;
              </Link>
            </div>
          </article>

          <article className="track-card">
            <div className="track-card-top">
              <span className="track-badge badge-teal">AI Engineering</span>
              <span className="track-status">6 Weeks</span>
            </div>
            <h2 className="track-title">6-Week AI Engineering Study Plan</h2>
            <p className="track-desc">
              Structured modules from tokens and structured outputs to hybrid RAG, MCP servers, and
              CI evaluation gates.
            </p>
            <div className="track-actions">
              <Link href="/ai/roadmap" className="btn-primary">
                Open 6-Week Roadmap &rarr;
              </Link>
            </div>
          </article>

          <article className="track-card">
            <div className="track-card-top">
              <span className="track-badge badge-ochre">Interview Readiness</span>
              <span className="track-status">Cross-Track</span>
            </div>
            <h2 className="track-title">Engineering Interview &amp; Review Playbook</h2>
            <p className="track-desc">
              45-minute pacing script, capacity math heuristics, AI RAG/eval trade-offs, and mock
              prompts with Study Tutor.
            </p>
            <div className="track-actions">
              <Link href="/learn/interview-prep-playbook" className="btn-primary">
                Open Playbook &rarr;
              </Link>
            </div>
          </article>
        </section>
      )}

      {tab === "revision" && (
        <section className="dashboard-split-grid" aria-label="Bookmarks, revision, notes, and quizzes">
          <div className="card-panel">
            <h2 className="section-heading" style={{ fontSize: "1.35rem" }}>
              Revision Queue ({revision.length}) &amp; Bookmarks ({bookmarked.length})
            </h2>
            {revision.length === 0 && bookmarked.length === 0 ? (
              <p className="module-detail" style={{ marginTop: "0.5rem" }}>
                Use <strong>Bookmark</strong> or <strong>Flag for Revision</strong> inside any
                lesson to build your personal review list.
              </p>
            ) : (
              <div className="lesson-compact-list" style={{ marginTop: "0.75rem" }}>
                {Array.from(new Set([...revision, ...bookmarked])).map((node) => {
                  const rec = progress.lessons[node.id];
                  return (
                    <div key={node.id} className="lesson-compact-row">
                      <div>
                        <div className="lesson-compact-meta">
                          {rec?.needsRevision && (
                            <span className="status-pill is-inprogress">Needs Revision</span>
                          )}
                          {rec?.bookmarked && (
                            <span className="status-pill is-implemented">★ Bookmarked</span>
                          )}
                        </div>
                        <Link href={getLessonHref(node)} className="lesson-compact-title">
                          {node.title}
                        </Link>
                      </div>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          type="button"
                          className="btn-inline"
                          onClick={() => toggleRevision(node.id)}
                        >
                          {rec?.needsRevision ? "Clear Rev" : "Flag Rev"}
                        </button>
                        <button
                          type="button"
                          className="btn-inline"
                          onClick={() => toggleBookmark(node.id)}
                        >
                          {rec?.bookmarked ? "Unbookmark" : "Bookmark"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <h3 className="article-h2" style={{ marginTop: "1.4rem" }}>
              Personal Notes ({notesEntries.length})
            </h3>
            {notesEntries.length === 0 ? (
              <p className="module-detail">No personal lesson notes saved yet.</p>
            ) : (
              <div className="lesson-compact-list">
                {notesEntries.map((node) => (
                  <Link key={node.id} href={getLessonHref(node)} className="lesson-compact-row">
                    <div>
                      <strong className="lesson-compact-title">{node.title}</strong>
                      <p className="module-detail">{progress.lessons[node.id]?.note}</p>
                    </div>
                    <span className="layer-cta">Edit &rarr;</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="dashboard-side-stack">
            <div className="card-panel">
              <h2 className="section-heading" style={{ fontSize: "1.25rem" }}>
                Quiz Scores ({quizScores.length})
              </h2>
              {quizScores.length === 0 ? (
                <p className="module-detail" style={{ marginTop: "0.4rem" }}>
                  Complete Knowledge Checks at the end of lessons to track quiz scores here.
                </p>
              ) : (
                <ul className="compact-link-list">
                  {quizScores.map((node) => (
                    <li key={node.id}>
                      <Link href={getLessonHref(node)} className="compact-link-item">
                        <span>{node.title}</span>
                        <span className="sd-time-pill">
                          {progress.lessons[node.id]?.quizBestScore}%
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card-panel">
              <h2 className="section-heading" style={{ fontSize: "1.25rem" }}>
                Learning History ({recent.length})
              </h2>
              {recent.length === 0 ? (
                <p className="module-detail" style={{ marginTop: "0.4rem" }}>
                  Your recently visited lessons will appear here.
                </p>
              ) : (
                <ul className="compact-link-list">
                  {recent.map((node) => (
                    <li key={node.id}>
                      <Link href={getLessonHref(node)} className="compact-link-item">
                        <span>{node.title}</span>
                        <span className="sd-time-pill">
                          {DOMAIN_MAP[node.primaryDomainId].shortLabel}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
