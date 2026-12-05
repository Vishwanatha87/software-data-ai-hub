import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { CHEATSHEET_CARDS } from "@/data/fieldGuide";

export const metadata: Metadata = {
  title: "AI Engineering Cheat Sheet | Code · Data · AI",
  description:
    "Quick-reference rules of thumb for token budgets, temperature presets, RAG upgrades, and production eval gates."
};

export default function AiCheatSheetPage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="section-header">
          <div className="page-intro">
            <div className="kicker">
              <span className="kicker-dot" aria-hidden="true" />
              AI Engineering · Cheat Sheet
            </div>
            <h1 className="editorial-title">Production Rules of Thumb</h1>
            <p className="lead-copy">
              Fast engineering heuristics for sizing context windows, tuning retrieval precision, and
              gating production deployments.
            </p>
          </div>
          <Link href="/ai/glossary" className="btn-secondary">
            Open Glossary &rarr;
          </Link>
        </section>

        <section className="glossary-grid">
          {CHEATSHEET_CARDS.map((card) => (
            <article key={card.title} className="term-card">
              <div className="term-card-header">
                <h2 className="term-title">{card.title}</h2>
                <span className="category-badge badge-core-llm">{card.kicker}</span>
              </div>
              <p className="term-definition">{card.summary}</p>
              <ul className="module-list">
                {card.bullets.map((bullet) => (
                  <li key={bullet} className="module-item">
                    <div className="module-label" style={{ cursor: "default" }}>
                      <span className="module-text">
                        <span className="module-detail" style={{ color: "var(--text-secondary)" }}>
                          {bullet}
                        </span>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      </main>

      <Footer />
    </>
  );
}
