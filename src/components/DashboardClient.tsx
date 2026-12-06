"use client";

import Link from "next/link";
import { DiagramRenderer } from "@/components/diagrams/DiagramRenderer";
import { useLearningProgress } from "@/components/LearningProgressProvider";
import {
  DOMAINS,
  DOMAIN_MAP,
  PRACTICAL_PROJECTS
} from "@/data/curriculum";
import {
  getBookmarkedLessons,
  getDomainProgress,
  getGlobalProgress,
  getLessonHref,
  getLessonStatus,
  getRecentLessons,
  getRecommendedNextLessons,
  getRevisionLessons
} from "@/lib/curriculumGraph";
import type { DiagramSpec } from "@/types/learning";

const GLOBAL_DEPENDENCY_DIAGRAM: DiagramSpec[] = [
  {
    id: "diag-global-paths",
    kind: "mermaid",
    title: "Cross-Domain Learning Dependency Architecture",
    caption:
      "Follow prerequisite paths cleanly: Foundations -> Core Engineering -> System Design & AI Engineering -> Practical Capstones.",
    code: `flowchart LR
  F["01. Foundations\\nPython, TS, SQL, OS, Net"] --> C["02. Core Engineering\\nAPIs, DBs, ETL, Docker"]
  C --> SD["03. System Design\\nCS -> DB -> LLD -> HLD -> Dist -> Cases"]
  C --> AI["04. AI Engineering\\nML -> Transformers -> LLM -> RAG -> Agents -> Ops"]
  SD --> P["05. Practical Engineering\\nCapstones, Case Studies & Interviews"]
  AI --> P`,
    fallbackSteps: [
      { label: "01. Foundations", detail: "Programming, Python, TS, SQL, OS, Networking & Math." },
      { label: "02. Core Engineering", detail: "APIs, Databases, Data Pipelines, Cloud, Docker & CI/CD." },
      { label: "03. System Design", detail: "6-stage progression from CS fundamentals to real-world cases." },
      { label: "04. AI Engineering", detail: "6-stage progression from ML & Transformers to RAG, Agents & MLOps." },
      { label: "05. Practical Engineering", detail: "Projects, challenges, interviews, and revision." }
    ]
  }
];

export function DashboardClient() {
  const { progress } = useLearningProgress();

  const globalStats = getGlobalProgress(progress);
  const recentLessons = getRecentLessons(progress, 4);
  const recommendedNext = getRecommendedNextLessons(progress, 4);
  const bookmarked = getBookmarkedLessons(progress);
  const revisionQueue = getRevisionLessons(progress);

  const continueTarget = recentLessons[0] ?? recommendedNext[0] ?? null;

  return (
    <>
      <section className="dashboard-hero">
        <div className="page-intro">
          <div className="kicker">
            <span className="kicker-dot" aria-hidden="true" />
            CDA Hub · Visual &amp; Dependency-Driven Engineering Platform
          </div>
          <h1 className="editorial-title">
            Master System Design, AI Engineering &amp; Core Software Architecture.
          </h1>
          <p className="lead-copy">
            Follow a connected 5-domain roadmap—from CS foundations and production APIs to
            distributed architectures, Transformers, RAG, and agentic systems—with interactive
            diagrams, code, and tracked mastery.
          </p>
        </div>

        <div className="dashboard-hero-cards">
          <div className="progress-card" aria-label="Overall platform mastery">
            <div className="progress-top">
              <span className="progress-label">Platform Mastery</span>
              <span className="progress-pct">{globalStats.percent}% Complete</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={globalStats.percent}
            >
              <div className="progress-fill" style={{ width: `${globalStats.percent}%` }} />
            </div>
            <div className="progress-bottom">
              <span className="progress-count">
                {globalStats.completedCount} of {globalStats.implementedNodes} active lessons
                completed ({globalStats.plannedNodes} planned in roadmap)
              </span>
            </div>
          </div>

          {continueTarget && (
            <div className="sd-next-card">
              <div className="sd-next-top">
                <span className="track-badge badge-teal">
                  {recentLessons.length > 0 ? "Continue Learning" : "Start Your Path"}
                </span>
                <span className="sd-time-pill">~{continueTarget.estimatedMinutes} min</span>
              </div>
              <h2 className="sd-next-title">{continueTarget.title}</h2>
              <p className="sd-next-desc">{continueTarget.summary}</p>
              <div className="sd-next-actions">
                <Link href={getLessonHref(continueTarget)} className="btn-primary">
                  Open Lesson &rarr;
                </Link>
                <Link
                  href={DOMAIN_MAP[continueTarget.primaryDomainId].href}
                  className="btn-secondary"
                >
                  {DOMAIN_MAP[continueTarget.primaryDomainId].shortLabel} Roadmap
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5 Major Learning Domains */}
      <section aria-labelledby="domains-heading">
        <div className="section-header" style={{ marginBottom: "1.1rem" }}>
          <div>
            <h2 id="domains-heading" className="section-heading">
              Five Learning Domains
            </h2>
            <p className="lead-copy" style={{ marginTop: "0.3rem" }}>
              Organized cleanly from shared prerequisites to specialized architecture and hands-on
              projects.
            </p>
          </div>
        </div>

        <div className="tracks-grid">
          {DOMAINS.map((domain) => {
            const stats = getDomainProgress(domain.id, progress);
            return (
              <article key={domain.id} className="track-card">
                <div className="track-card-top">
                  <span className={`track-badge badge-${domain.badgeColor}`}>
                    Domain {domain.number}
                  </span>
                  <span className="track-status">
                    {stats.completedCount}/{stats.implementedNodes} done · {domain.stages.length}{" "}
                    stages
                  </span>
                </div>

                <div>
                  <h3 className="track-title">{domain.name}</h3>
                  <p className="track-tagline">{domain.tagline}</p>
                </div>

                <p className="track-desc">{domain.description}</p>

                <div className="domain-mini-progress">
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${stats.percent}%` }} />
                  </div>
                  <span className="result-counter">
                    {stats.percent}% ({stats.implementedNodes} ready
                    {stats.plannedNodes > 0 ? `, ${stats.plannedNodes} planned` : ""})
                  </span>
                </div>

                <ul className="track-highlights">
                  {domain.stages.slice(0, 4).map((stage) => (
                    <li key={stage.id}>
                      {stage.number}: {stage.title}
                    </li>
                  ))}
                </ul>

                <div className="track-actions">
                  <div className="subpage-chip-row">
                    {domain.prerequisiteDomainIds.length > 0 ? (
                      domain.prerequisiteDomainIds.map((preId) => (
                        <Link key={preId} href={DOMAIN_MAP[preId].href} className="subpage-chip">
                          Requires: {DOMAIN_MAP[preId].shortLabel}
                        </Link>
                      ))
                    ) : (
                      <span className="subpage-chip">Entry Point</span>
                    )}
                  </div>
                  <Link href={domain.href} className="btn-primary">
                    Open {domain.shortLabel} &rarr;
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recommended Next Lessons & Personal Quick Access */}
      <section className="dashboard-split-grid" aria-label="Recommendations and personal study hub">
        <div className="card-panel">
          <div className="panel-head-row">
            <div>
              <h2 className="section-heading" style={{ fontSize: "1.35rem" }}>
                Recommended Next Lessons
              </h2>
              <p className="module-detail">
                Ordered dynamically by prerequisite readiness and in-progress work.
              </p>
            </div>
          </div>

          <div className="lesson-compact-list">
            {recommendedNext.map((node) => {
              const d = DOMAIN_MAP[node.primaryDomainId];
              const st = getLessonStatus(node.id, progress);
              return (
                <Link key={node.id} href={getLessonHref(node)} className="lesson-compact-row">
                  <div>
                    <div className="lesson-compact-meta">
                      <span className={`track-badge badge-${d.badgeColor}`}>
                        {d.number}. {d.shortLabel}
                      </span>
                      <span className="sd-time-pill">~{node.estimatedMinutes}m</span>
                      {st === "in_progress" && (
                        <span className="status-pill is-inprogress">In Progress</span>
                      )}
                    </div>
                    <strong className="lesson-compact-title">{node.title}</strong>
                    <p className="module-detail">{node.whyImportant}</p>
                  </div>
                  <span className="layer-cta">Study &rarr;</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="dashboard-side-stack">
          <div className="card-panel">
            <h2 className="section-heading" style={{ fontSize: "1.25rem" }}>
              Recently Visited
            </h2>
            {recentLessons.length === 0 ? (
              <p className="module-detail" style={{ marginTop: "0.4rem" }}>
                Open any lesson to start building your recent study history.
              </p>
            ) : (
              <ul className="compact-link-list">
                {recentLessons.map((node) => (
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

          <div className="card-panel">
            <div className="panel-head-row">
              <h2 className="section-heading" style={{ fontSize: "1.25rem" }}>
                Bookmarks &amp; Revision
              </h2>
              <Link href="/practical?tab=revision" className="btn-inline">
                Open Hub &rarr;
              </Link>
            </div>
            <div className="quick-stats-row">
              <div className="sd-math-card">
                <span className="sd-math-label">Bookmarked</span>
                <span className="sd-math-val">{bookmarked.length} lessons</span>
              </div>
              <div className="sd-math-card">
                <span className="sd-math-label">Needs Revision</span>
                <span className="sd-math-val">{revisionQueue.length} flagged</span>
              </div>
            </div>
            {(bookmarked.length > 0 || revisionQueue.length > 0) && (
              <div className="subpage-chip-row" style={{ marginTop: "0.75rem" }}>
                {[...revisionQueue, ...bookmarked].slice(0, 4).map((n) => (
                  <Link key={n.id} href={getLessonHref(n)} className="subpage-chip">
                    {n.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Hands-On Projects */}
      <section aria-labelledby="projects-heading">
        <div className="panel-head-row" style={{ marginBottom: "1rem" }}>
          <div>
            <h2 id="projects-heading" className="section-heading">
              Hands-On Engineering Projects
            </h2>
            <p className="lead-copy" style={{ marginTop: "0.3rem" }}>
              Synthesize architecture, data modeling, and AI engineering into portfolio builds.
            </p>
          </div>
          <Link href="/practical" className="btn-secondary">
            Explore Practical Hub &rarr;
          </Link>
        </div>

        <div className="projects-grid">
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
                <h3 className="term-title">{proj.title}</h3>
                <p className="term-definition">{proj.summary}</p>
                <div className="subpage-chip-row">
                  {proj.skills.map((s) => (
                    <span key={s} className="subpage-chip">
                      {s}
                    </span>
                  ))}
                </div>
                <div style={{ marginTop: "auto", paddingTop: "0.5rem" }}>
                  <Link href={proj.href} className="btn-primary">
                    {proj.status === "implemented" ? "Open Project Guide" : "View Scope"} &rarr;
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Cross-Domain Dependency Graph */}
      <section aria-label="Learning dependency architecture">
        <DiagramRenderer diagrams={GLOBAL_DEPENDENCY_DIAGRAM} />
      </section>
    </>
  );
}
