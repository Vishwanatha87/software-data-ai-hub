import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SITE_META, TECHNOLOGY_TRACKS } from "@/data/tracks";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="page-intro">
          <div className="kicker">
            <span className="kicker-dot" aria-hidden="true" />
            {SITE_META.fullTitle}
          </div>
          <h1 className="editorial-title">
            Clear, practical engineering guides across AI, System Design, Data, Frontend &amp;
            Backend.
          </h1>
          <p className="lead-copy">
            Choose a technology track below. Follow focused handbooks, inspect working code
            mechanisms, or build a daily habit with the{" "}
            <Link href="/system-design/tracker" className="inline-text-link">
              30-Day System Design Tracker
            </Link>
            .
          </p>
        </section>

        <section className="tracks-grid" aria-label="Technology learning tracks">
          {TECHNOLOGY_TRACKS.map((track) => (
            <article key={track.id} className="track-card">
              <div className="track-card-top">
                <span className={`track-badge badge-${track.badgeColor}`}>
                  {track.shortLabel} Track
                </span>
                <span className="track-status">{track.status}</span>
              </div>

              <div>
                <h2 className="track-title">{track.name}</h2>
                <p className="track-tagline">{track.tagline}</p>
              </div>

              <p className="track-desc">{track.description}</p>

              <ul className="track-highlights">
                {track.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <div className="track-actions">
                <div className="subpage-chip-row">
                  {track.subpages.map((sub) => (
                    <Link key={sub.href} href={sub.href} className="subpage-chip">
                      {sub.label}
                    </Link>
                  ))}
                </div>
                <Link href={track.href} className="btn-primary">
                  Open {track.shortLabel} &rarr;
                </Link>
              </div>
            </article>
          ))}
        </section>
      </main>

      <Footer />
    </>
  );
}
