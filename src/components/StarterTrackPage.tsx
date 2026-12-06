import Link from "next/link";
import type { StarterTopic, TechnologyTrack } from "@/data/tracks";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

interface StarterTrackPageProps {
  track: TechnologyTrack;
  topics: StarterTopic[];
}

export function StarterTrackPage({ track, topics }: StarterTrackPageProps) {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="page-intro">
          <div className="kicker">
            <span className="kicker-dot" aria-hidden="true" />
            {track.shortLabel} Track · {track.status}
          </div>
          <h1 className="editorial-title">{track.name}</h1>
          <p className="lead-copy">{track.description}</p>
        </section>

        <section className="glossary-grid" aria-label={`${track.name} core pillars`}>
          {topics.map((topic) => (
            <article key={topic.title} className="term-card">
              <div className="term-card-header">
                <h2 className="term-title">{topic.title}</h2>
                <span className={`track-badge badge-${track.badgeColor}`}>{topic.tag}</span>
              </div>

              <p className="term-definition">{topic.summary}</p>

              <div className="analogy-box">
                <span className="analogy-label">Engineering Analogy</span>
                {topic.analogy}
              </div>

              <ul className="module-list">
                {topic.keyTakeaways.map((point) => (
                  <li key={point} className="module-item">
                    <div className="module-label" style={{ cursor: "default" }}>
                      <span className="module-text">
                        <span className="module-detail" style={{ color: "var(--text-secondary)" }}>
                          {point}
                        </span>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className="filter-toolbar">
          <div className="filter-top-row">
            <div>
              <strong>Want to explore the full {track.shortLabel} curriculum?</strong>
              <p className="module-detail" style={{ margin: "0.2rem 0 0" }}>
                These core pillars are now integrated into Domains 01 &amp; 02 with visual
                diagrams, prerequisites, and knowledge checks.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <Link
                href={track.id === "frontend" ? "/foundations" : "/core-engineering"}
                className="btn-primary"
              >
                Open {track.id === "frontend" ? "Foundations" : "Core Engineering"} &rarr;
              </Link>
              <Link href="/" className="btn-secondary">
                Dashboard
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
