import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { CHEATSHEET_CARDS } from "@/data/fieldGuide";

export const metadata: Metadata = {
  title: "AI Engineering Cheat Sheet | Field Guide",
  description:
    "Quick-reference rules of thumb for token budgets, temperature presets, RAG upgrades, and production eval gates."
};

export default function CheatSheetPage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="section">
          <div className="section-header">
            <div>
              <span className="section-kicker">Quick Reference · /cheatsheet</span>
              <h1 className="section-title">AI Engineering Production Cheat Sheet</h1>
              <p className="section-subtitle">
                Fast engineering heuristics for sizing context windows, tuning RAG retrieval, and
                gating deployments. Built as a dedicated Next.js App Router page (
                <code>src/app/cheatsheet/page.tsx</code>).
              </p>
            </div>
            <Link href="/" className="btn-primary" style={{ textDecoration: "none" }}>
              &larr; Back to Field Guide
            </Link>
          </div>

          <div className="glossary-grid">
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
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
