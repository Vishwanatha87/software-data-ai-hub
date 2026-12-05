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
              <strong>Want to expand the {track.shortLabel} track?</strong>
              <p className="module-detail" style={{ margin: "0.2rem 0 0" }}>
                Add subpages under <code>src/app/{track.id}/&lt;subpage&gt;/page.tsx</code> and
                register them in <code>src/data/tracks.ts</code>.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <Link href="/ai" className="btn-primary">
                Explore AI Track &rarr;
              </Link>
              <Link href="/" className="btn-secondary">
                All Tracks
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
