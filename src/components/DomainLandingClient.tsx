"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { DiagramRenderer } from "@/components/diagrams/DiagramRenderer";
import { useLearningProgress } from "@/components/LearningProgressProvider";
import {
  CURRICULUM_NODE_MAP,
  DOMAIN_MAP,
  PRACTICAL_PROJECTS
} from "@/data/curriculum";
import {
  getDomainCrossReferencedNodes,
  getDomainProgress,
  getLessonHref,
  getLessonStatus,
  getNodePrerequisites,
  getRecommendedNextLessons,
  getStageProgress
} from "@/lib/curriculumGraph";
import type { DiagramSpec, DomainDefinition } from "@/types/learning";

interface DomainLandingClientProps {
  domain: DomainDefinition;
  children?: ReactNode;
}

export function DomainLandingClient({ domain, children }: DomainLandingClientProps) {
  const { progress } = useLearningProgress();
  const [statusFilter, setStatusFilter] = useState<"all" | "implemented" | "planned">("all");

  const domainStats = getDomainProgress(domain.id, progress);
  const recommendedInDomain = getRecommendedNextLessons(progress, 3, domain.id);
  const crossReferenced = getDomainCrossReferencedNodes(domain.id);
  const relatedProjects = PRACTICAL_PROJECTS.filter((p) =>
    domain.relatedProjectIds.includes(p.id)
  );

  const stageRoadmapDiagrams: DiagramSpec[] = useMemo(() => {
    if (domain.stages.length < 2) return [];
    const lines = domain.stages.map((stage, idx) => {
      const safeId = `S${idx + 1}`;
      const label = `${stage.number}: ${stage.title}`.replace(/"/g, "'");
      return `${safeId}["${label}"]`;
    });
    const edges = domain.stages
      .slice(0, -1)
      .map((_, idx) => `S${idx + 1} --> S${idx + 2}`);

    return [
      {
        id: `diag-roadmap-${domain.id}`,
        kind: "mermaid",
        title: `${domain.name} — Recommended Stage Sequence`,
        caption: "Progress stage-by-stage; prerequisites across tracks are linked inside each lesson.",
        code: `flowchart LR\n  ${lines.join("\n  ")}\n  ${edges.join("\n  ")}`,
        fallbackSteps: domain.stages.map((s) => ({
          label: `${s.number}: ${s.title}`,
          detail: s.description
        }))
      }
    ];
  }, [domain]);

  return (
    <>
      {/* Domain Hero & Progress */}
      <section className="dashboard-hero">
        <div className="page-intro">
          <div className="kicker">
            <span className="kicker-dot" aria-hidden="true" />
            Domain {domain.number} · {domain.name}
          </div>
          <h1 className="editorial-title">{domain.name}</h1>
          <p className="lead-copy">{domain.description}</p>
          <p className="module-detail" style={{ marginTop: "0.65rem" }}>
            <strong>Outcome:</strong> {domain.recommendedOutcome}
          </p>

          {domain.prerequisiteDomainIds.length > 0 && (
            <div className="cross-track-banner" style={{ marginTop: "0.9rem" }}>
              <strong>Prerequisite Domains:</strong>{" "}
              {domain.prerequisiteDomainIds.map((preId, idx) => {
                const pre = DOMAIN_MAP[preId];
                return (
                  <span key={preId}>
                    {idx > 0 && " · "}
                    <Link href={pre.href} className="inline-text-link">
                      {pre.number}. {pre.name}
                    </Link>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div className="dashboard-hero-cards">
          <div className="progress-card" aria-label={`${domain.name} progress`}>
            <div className="progress-top">
              <span className="progress-label">{domain.shortLabel} Mastery</span>
              <span className="progress-pct">{domainStats.percent}% Complete</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={domainStats.percent}
            >
              <div className="progress-fill" style={{ width: `${domainStats.percent}%` }} />
            </div>
            <div className="progress-bottom">
              <span className="progress-count">
                {domainStats.completedCount} of {domainStats.implementedNodes} active lessons done
                {domainStats.plannedNodes > 0 ? ` · ${domainStats.plannedNodes} planned` : ""}
              </span>
            </div>
          </div>

          {recommendedInDomain[0] && (
            <div className="sd-next-card">
              <div className="sd-next-top">
                <span className={`track-badge badge-${domain.badgeColor}`}>
                  Recommended Next
                </span>
                <span className="sd-time-pill">
                  ~{recommendedInDomain[0].estimatedMinutes} min
                </span>
              </div>
              <h2 className="sd-next-title">{recommendedInDomain[0].title}</h2>
              <p className="sd-next-desc">{recommendedInDomain[0].whyImportant}</p>
              <div className="sd-next-actions">
                <Link href={getLessonHref(recommendedInDomain[0])} className="btn-primary">
                  Start Lesson &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Optional Domain-Specific Mental Model / Children */}
      {children}

      {/* Visual Learning Roadmap */}
      {stageRoadmapDiagrams.length > 0 && (
        <section aria-label={`${domain.name} visual roadmap`}>
          <DiagramRenderer diagrams={stageRoadmapDiagrams} />
        </section>
      )}

      {/* Stages & Modules */}
      <section aria-labelledby="stages-heading">
        <div className="panel-head-row" style={{ marginBottom: "1.1rem" }}>
          <div>
            <h2 id="stages-heading" className="section-heading">
              Stages, Modules &amp; Prerequisites
            </h2>
            <p className="module-detail">
              Implemented lessons open full visual &amp; code handbooks; planned nodes show scope
              and prerequisites cleanly.
            </p>
          </div>
          <div className="sd-filter-bar" role="tablist" aria-label="Filter lessons by availability">
            {(
              [
                { id: "all", label: `All (${domainStats.totalNodes})` },
                { id: "implemented", label: `Implemented (${domainStats.implementedNodes})` },
                { id: "planned", label: `Planned (${domainStats.plannedNodes})` }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                className={`filter-pill ${statusFilter === tab.id ? "is-active" : ""}`}
                onClick={() => setStatusFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="stages-stack">
          {domain.stages.map((stage) => {
            const stageStats = getStageProgress(stage, progress);
            return (
              <section key={stage.id} className="stage-card">
                <div className="stage-card-head">
                  <div>
                    <div className="kicker" style={{ marginBottom: "0.25rem" }}>
                      {stage.number} · {stage.subtitle}
                    </div>
                    <h3 className="stage-title">{stage.title}</h3>
                    <p className="stage-desc">{stage.description}</p>
                  </div>
                  <div className="stage-progress-box">
                    <span className="progress-pct">
                      {stageStats.completedCount}/{stageStats.implementedNodes} done
                    </span>
                    <div className="progress-track" style={{ width: "140px" }}>
                      <div
                        className="progress-fill"
                        style={{ width: `${stageStats.percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {stage.modules.map((mod) => {
                  const lessons = mod.lessonIds
                    .map((id) => CURRICULUM_NODE_MAP[id])
                    .filter((n): n is NonNullable<typeof n> => Boolean(n))
                    .filter((n) => statusFilter === "all" || n.status === statusFilter);

                  if (lessons.length === 0) return null;

                  return (
                    <div key={mod.id} className="module-block">
                      <div className="module-block-head">
                        <strong>{mod.title}</strong>
                        <span className="module-detail">{mod.description}</span>
                      </div>

                      <div className="lesson-cards-grid">
                        {lessons.map((node) => {
                          const userStatus = getLessonStatus(node.id, progress);
                          const prereqs = getNodePrerequisites(node.id);
                          const isBookmarked = Boolean(progress.lessons[node.id]?.bookmarked);

                          return (
                            <article
                              key={node.id}
                              className={`lesson-roadmap-card ${
                                node.status === "planned" ? "is-planned" : ""
                              } ${userStatus === "completed" ? "is-completed" : ""}`}
                            >
                              <div className="lesson-card-top">
                                <span
                                  className={`status-pill ${
                                    node.status === "implemented"
                                      ? "is-implemented"
                                      : "is-planned"
                                  }`}
                                >
                                  {node.status === "implemented" ? "Ready" : "Planned"}
                                </span>
                                <div className="lesson-card-badges">
                                  {isBookmarked && <span title="Bookmarked">★</span>}
                                  {userStatus === "completed" && (
                                    <span className="status-pill is-done">✓ Done</span>
                                  )}
                                  {userStatus === "in_progress" && (
                                    <span className="status-pill is-inprogress">In Progress</span>
                                  )}
                                  <span className="sd-time-pill">{node.estimatedMinutes}m</span>
                                </div>
                              </div>

                              <h4 className="lesson-card-title">{node.title}</h4>
                              <p className="lesson-card-summary">{node.summary}</p>

                              {prereqs.length > 0 && (
                                <p className="lesson-prereq-line">
                                  <strong>Learn first:</strong>{" "}
                                  {prereqs.map((p) => p.title).join(", ")}
                                </p>
                              )}

                              <div className="lesson-card-foot">
                                <Link href={getLessonHref(node)} className="btn-inline">
                                  {node.status === "implemented"
                                    ? "Open Lesson →"
                                    : "View Scope & Tutor →"}
                                </Link>
                                {node.legacyHref && (
                                  <Link href={node.legacyHref} className="subpage-chip">
                                    Track View
                                  </Link>
                                )}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </section>
            );
          })}
        </div>
      </section>

      {/* Shared Cross-Track References */}
      {crossReferenced.length > 0 && (
        <section className="card-panel" aria-label="Shared prerequisites from other domains">
          <h2 className="section-heading" style={{ fontSize: "1.3rem" }}>
            Shared Lessons Referenced by {domain.name}
          </h2>
          <p className="module-detail" style={{ marginBottom: "0.75rem" }}>
            Canonical lessons hosted in prerequisite domains so concepts are never duplicated.
          </p>
          <div className="lesson-compact-list">
            {crossReferenced.map((node) => {
              const homeDomain = DOMAIN_MAP[node.primaryDomainId];
              const refNote = node.alsoReferencedIn?.find(
                (r) => r.domainId === domain.id
              )?.contextNote;
              return (
                <Link key={node.id} href={getLessonHref(node)} className="lesson-compact-row">
                  <div>
                    <div className="lesson-compact-meta">
                      <span className={`track-badge badge-${homeDomain.badgeColor}`}>
                        From {homeDomain.number}. {homeDomain.shortLabel}
                      </span>
                    </div>
                    <strong className="lesson-compact-title">{node.title}</strong>
                    {refNote && <p className="module-detail">{refNote}</p>}
                  </div>
                  <span className="layer-cta">Open &rarr;</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Related Projects */}
      {relatedProjects.length > 0 && (
        <section aria-label="Related hands-on projects">
          <h2 className="section-heading" style={{ fontSize: "1.4rem", marginBottom: "0.9rem" }}>
            Related Hands-On Projects
          </h2>
          <div className="projects-grid">
            {relatedProjects.map((proj) => (
              <article key={proj.id} className="term-card">
                <div className="term-card-header">
                  <h3 className="term-title">{proj.title}</h3>
                  <span
                    className={`status-pill ${
                      proj.status === "implemented" ? "is-implemented" : "is-planned"
                    }`}
                  >
                    {proj.status === "implemented" ? proj.estimatedHours : "Planned"}
                  </span>
                </div>
                <p className="term-definition">{proj.summary}</p>
                <div style={{ marginTop: "auto" }}>
                  <Link href={proj.href} className="btn-primary">
                    Open Project &rarr;
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
