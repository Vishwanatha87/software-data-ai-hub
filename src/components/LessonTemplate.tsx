"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CodeBlock } from "@/components/CodeBlock";
import { DiagramRenderer } from "@/components/diagrams/DiagramRenderer";
import { KnowledgeCheckQuiz } from "@/components/KnowledgeCheckQuiz";
import { useLearningProgress } from "@/components/LearningProgressProvider";
import { useStudyTutor } from "@/components/StudyTutorProvider";
import { DOMAIN_MAP } from "@/data/curriculum";
import {
  getLessonHref,
  getMissingPrerequisites,
  getNodeNextLessons,
  getNodePrerequisites
} from "@/lib/curriculumGraph";
import type {
  CurriculumNode,
  LessonContent,
  ProgressStatus
} from "@/types/learning";

interface LessonTemplateProps {
  node: CurriculumNode;
  lesson: LessonContent | null;
}

const STATUS_LABELS: Record<ProgressStatus, string> = {
  not_started: "Not Started",
  in_progress: "In Progress",
  completed: "Completed"
};

export function LessonTemplate({ node, lesson }: LessonTemplateProps) {
  const {
    progress,
    getRecord,
    setLessonStatus,
    markVisited,
    toggleBookmark,
    toggleRevision,
    saveLessonNote
  } = useLearningProgress();
  const { askTutor } = useStudyTutor();

  const domain = DOMAIN_MAP[node.primaryDomainId];
  const stage = domain.stages.find((s) => s.id === node.stageId);
  const record = getRecord(node.id);
  const [notesOpen, setNotesOpen] = useState(false);

  useEffect(() => {
    if (node.status === "implemented") {
      markVisited(node.id);
    }
  }, [node.id, node.status, markVisited]);

  const prerequisites = getNodePrerequisites(node.id);
  const missingPrereqs = getMissingPrerequisites(node.id, progress);
  const nextLessons = getNodeNextLessons(node.id);

  return (
    <div className="lesson-shell">
      {/* Top Breadcrumb & Controls */}
      <nav className="lesson-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Dashboard</Link>
        <span aria-hidden="true">/</span>
        <Link href={domain.href}>
          {domain.number}. {domain.name}
        </Link>
        {stage && (
          <>
            <span aria-hidden="true">/</span>
            <span>{stage.number}: {stage.title}</span>
          </>
        )}
      </nav>

      <header className="lesson-hero-card">
        <div className="lesson-hero-badges">
          <span className={`track-badge badge-${domain.badgeColor}`}>
            {domain.number}. {domain.shortLabel}
          </span>
          <span className="sd-time-pill">{node.difficulty}</span>
          <span className="sd-time-pill">~{node.estimatedMinutes} min</span>
          <span
            className={`status-pill ${
              node.status === "implemented" ? "is-implemented" : "is-planned"
            }`}
          >
            {node.status === "implemented" ? "Implemented Lesson" : "Planned Curriculum Node"}
          </span>
          {node.legacyHref && (
            <Link href={node.legacyHref} className="subpage-chip">
              Interactive Track View &rarr;
            </Link>
          )}
        </div>

        <h1 className="editorial-title">{node.title}</h1>
        <p className="lead-copy">{node.summary}</p>

        {/* Cross-track references */}
        {node.alsoReferencedIn && node.alsoReferencedIn.length > 0 && (
          <div className="cross-track-banner">
            <strong>Shared Concept:</strong> Also referenced in{" "}
            {node.alsoReferencedIn.map((ref, idx) => {
              const target = DOMAIN_MAP[ref.domainId];
              return (
                <span key={`${ref.domainId}-${ref.stageId}`}>
                  {idx > 0 && ", "}
                  <Link href={target.href} className="inline-text-link">
                    {target.number}. {target.name}
                  </Link>{" "}
                  ({ref.contextNote})
                </span>
              );
            })}
          </div>
        )}

        {/* Progress & Personal Study Toolbar */}
        {node.status === "implemented" && (
          <div className="lesson-action-bar">
            <div className="status-switcher" role="group" aria-label="Lesson progress status">
              {(["not_started", "in_progress", "completed"] as ProgressStatus[]).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    className={`pill-btn ${record.status === st ? "is-active" : ""}`}
                    onClick={() => setLessonStatus(node.id, st)}
                  >
                    {st === "completed" && record.status === st ? "✓ " : ""}
                    {STATUS_LABELS[st]}
                  </button>
                )
              )}
            </div>

            <div className="lesson-tool-btns">
              <button
                type="button"
                className={`pill-btn ${record.bookmarked ? "is-active" : ""}`}
                onClick={() => toggleBookmark(node.id)}
              >
                {record.bookmarked ? "★ Bookmarked" : "☆ Bookmark"}
              </button>
              <button
                type="button"
                className={`pill-btn ${record.needsRevision ? "is-active" : ""}`}
                onClick={() => toggleRevision(node.id)}
              >
                {record.needsRevision ? "↺ In Revision Queue" : "↺ Flag for Revision"}
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() => setNotesOpen((v) => !v)}
              >
                {notesOpen || record.note ? "Notes" : "+ Add Note"}
              </button>
              <button
                type="button"
                className="btn-secondary btn-xs"
                onClick={() =>
                  askTutor(
                    lesson?.tutorPrompt ??
                      `Explain ${node.title} clearly with a practical example and ask me a question.`
                  )
                }
              >
                Ask Study Tutor
              </button>
            </div>
          </div>
        )}

        {(notesOpen || record.note.trim().length > 0) && node.status === "implemented" && (
          <div className="sd-notes-wrap" style={{ marginTop: "0.9rem" }}>
            <label htmlFor={`lesson-note-${node.id}`} className="sd-notes-label">
              Personal engineering notes (auto-saved locally):
            </label>
            <textarea
              id={`lesson-note-${node.id}`}
              className="sd-notes-input"
              rows={3}
              placeholder="Write key trade-offs, formulas, or syntax you want to revise later..."
              value={record.note}
              onChange={(e) => saveLessonNote(node.id, e.target.value)}
            />
          </div>
        )}
      </header>

      {/* Prerequisites & Dependency Guidance */}
      {prerequisites.length > 0 && (
        <section
          className={`prereq-banner ${missingPrereqs.length > 0 ? "has-missing" : ""}`}
          aria-label="Lesson prerequisites"
        >
          <div className="prereq-head">
            <strong>
              {missingPrereqs.length > 0
                ? "Learn First (Recommended Prerequisites)"
                : "Prerequisites Completed"}
            </strong>
            <span className="module-detail">
              {missingPrereqs.length > 0
                ? `${missingPrereqs.length} prerequisite topic(s) recommended before this lesson.`
                : "All implemented prerequisites are complete."}
            </span>
          </div>
          <div className="subpage-chip-row">
            {prerequisites.map((pre) => {
              const preStatus = progress.lessons[pre.id]?.status ?? "not_started";
              return (
                <Link key={pre.id} href={getLessonHref(pre)} className="subpage-chip">
                  {preStatus === "completed" ? "✓ " : "○ "}
                  {pre.title}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Planned Lesson View (No fake empty stub!) */}
      {node.status === "planned" || !lesson ? (
        <section className="planned-lesson-card">
          <h2>Planned Curriculum Module</h2>
          <p>
            This topic is registered in CDA Hub&apos;s curriculum graph with full
            prerequisite links and learning scope, and is scheduled for a future full
            13-section interactive lesson.
          </p>
          <div className="analogy-box">
            <span className="analogy-label">Why This Topic Matters</span>
            <p>{node.whyImportant}</p>
          </div>
          <div className="sd-next-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                askTutor(
                  `Teach me "${node.title}" (${node.summary}) step by step with a practical engineering example.`
                )
              }
            >
              Learn Now with Study Tutor &rarr;
            </button>
            <Link href={domain.href} className="btn-secondary">
              Back to {domain.name} Roadmap
            </Link>
          </div>
        </section>
      ) : (
        <article className="lesson-body-flow">
          {/* 1. Overview & 2. Why it matters */}
          <section className="lesson-section-grid">
            <div className="article-section card-panel">
              <h2 className="article-h2">1. Overview</h2>
              <p>{lesson.overview}</p>
            </div>
            <div className="article-section card-panel">
              <h2 className="article-h2">2. Why It Matters</h2>
              <p>{lesson.whyItMatters}</p>
            </div>
          </section>

          {/* 3. Real-world analogy */}
          <section className="analogy-box">
            <span className="analogy-label">3. Real-World Analogy</span>
            <p>{lesson.realWorldAnalogy}</p>
          </section>

          {/* 4. Visual explanation */}
          {lesson.diagrams.length > 0 && (
            <section className="article-section">
              <h2 className="article-h2">4. Visual Explanation &amp; Architecture Diagrams</h2>
              <DiagramRenderer diagrams={lesson.diagrams} />
            </section>
          )}

          {/* 5. Internal working */}
          <section className="article-section">
            <h2 className="article-h2">5. Internal Working (Step-by-Step)</h2>
            <ol className="how-list">
              {lesson.internalWorking.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </section>

          {/* 6. Architecture */}
          {lesson.architecture && (
            <section className="article-section">
              <h2 className="article-h2">6. How It Fits Into a Larger System</h2>
              <p>{lesson.architecture.summary}</p>
              <div className="sd-classes-grid">
                {lesson.architecture.components.map((comp) => (
                  <div key={comp.name} className="sd-class-card">
                    <div className="sd-class-name">{comp.name}</div>
                    <div className="sd-class-resp">{comp.responsibility}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7. Implementation */}
          {lesson.codeExamples && lesson.codeExamples.length > 0 && (
            <section className="article-section">
              <h2 className="article-h2">7. Implementation</h2>
              <div className="diagrams-stack">
                {lesson.codeExamples.map((ex) => (
                  <CodeBlock
                    key={ex.title}
                    title={ex.title}
                    language={ex.language}
                    code={ex.code}
                  />
                ))}
              </div>
            </section>
          )}

          {/* 8. Practical example */}
          <section className="article-section">
            <h2 className="article-h2">8. Practical Engineering Scenario</h2>
            <div className="example-box">
              <span className="example-label">Scenario</span>
              <p>{lesson.practicalExample.scenario}</p>
              {lesson.practicalExample.metricsOrNumbers && (
                <p className="sd-real-numbers">
                  <strong>Numbers:</strong> {lesson.practicalExample.metricsOrNumbers}
                </p>
              )}
              <ul className="how-list" style={{ marginTop: "0.65rem" }}>
                {lesson.practicalExample.walkthrough.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* 9. Comparisons */}
          {lesson.comparisons && (
            <section className="article-section">
              <h2 className="article-h2">9. Comparisons &amp; Trade-Offs</h2>
              <div className="compare-table-wrap">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th scope="col">Dimension</th>
                      {lesson.comparisons.columns.map((col) => (
                        <th key={col} scope="col">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lesson.comparisons.rows.map((row) => (
                      <tr key={row.dimension}>
                        <th scope="row" className="compare-dim-cell">
                          {row.dimension}
                        </th>
                        {row.values.map((val, i) => (
                          <td key={i}>{val}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 10. Common mistakes */}
          <section className="article-section">
            <h2 className="article-h2">10. Common Mistakes &amp; Pitfalls</h2>
            <ul className="mistakes-list">
              {lesson.commonMistakes.map((mistake, idx) => (
                <li key={idx}>{mistake}</li>
              ))}
            </ul>
          </section>

          {/* 11. Interview questions */}
          {lesson.interviewQuestions && lesson.interviewQuestions.length > 0 && (
            <section className="article-section">
              <h2 className="article-h2">11. Technical Interview Questions</h2>
              <div className="interview-list">
                {lesson.interviewQuestions.map((iq, idx) => (
                  <details key={idx} className="interview-card">
                    <summary className="interview-summary">
                      <span className="sd-time-pill">{iq.difficulty}</span>
                      <span>{iq.question}</span>
                    </summary>
                    <p className="interview-answer">{iq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* 12. Knowledge check */}
          {lesson.quiz.length > 0 && (
            <section className="article-section">
              <h2 className="article-h2">12. Knowledge Check</h2>
              <KnowledgeCheckQuiz lessonId={node.id} questions={lesson.quiz} />
            </section>
          )}

          {/* 13. Further learning & Next Recommended */}
          <section className="article-section">
            <h2 className="article-h2">13. Further Learning &amp; Next Logical Steps</h2>
            {nextLessons.length > 0 && (
              <div className="next-lessons-grid">
                {nextLessons.map((nextNode) => {
                  const nextDomain = DOMAIN_MAP[nextNode.primaryDomainId];
                  return (
                    <Link
                      key={nextNode.id}
                      href={getLessonHref(nextNode)}
                      className="next-lesson-card"
                    >
                      <span className="next-lesson-kicker">
                        Next in {nextDomain.shortLabel} ·{" "}
                        {nextNode.status === "implemented" ? "Ready" : "Planned"}
                      </span>
                      <strong>{nextNode.title}</strong>
                      <span>{nextNode.summary}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            <div className="resource-row" style={{ marginTop: "0.9rem" }}>
              {lesson.resources.map((res) =>
                res.url.startsWith("/") ? (
                  <Link key={res.url} href={res.url} className="resource-badge">
                    <span className="resource-type">{res.kind}</span>
                    <span>{res.label}</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                ) : (
                  <a
                    key={res.url}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="resource-badge"
                  >
                    <span className="resource-type">{res.kind}</span>
                    <span>{res.label}</span>
                    <span aria-hidden="true">&#8599;</span>
                  </a>
                )
              )}
            </div>
          </section>
        </article>
      )}
    </div>
  );
}
