import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ARCHITECTURE_LAYERS } from "@/data/fieldGuide";

export const metadata: Metadata = {
  title: "AI Engineering Architecture | Code · Data · AI",
  description:
    "How modern AI systems work in 5 layers: Compute, Working Memory, Knowledge, Action, and Reliability."
};

export default function AiArchitecturePage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="section-header">
          <div className="page-intro">
            <div className="kicker">
              <span className="kicker-dot" aria-hidden="true" />
              AI Engineering · Mental Model
            </div>
            <h1 className="editorial-title">How Modern AI Systems Fit Together</h1>
            <p className="lead-copy">
              Think of a production AI application as a 5-layer stack. Click any layer below to jump
              directly into the matching terms, engineering analogies, and code snippets.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <Link href="/ai/glossary" className="btn-primary">
              Browse Full Glossary &rarr;
            </Link>
            <Link href="/ai/roadmap" className="btn-secondary">
              6-Week Roadmap
            </Link>
          </div>
        </section>

        <section className="stack-list" aria-label="5-layer AI system architecture">
          {ARCHITECTURE_LAYERS.map((layer) => (
            <Link
              key={layer.id}
              href={`/ai/glossary?layer=${encodeURIComponent(layer.id)}`}
              className="stack-row-card"
            >
              <div className="stack-row-head">
                <span className="layer-num">{layer.number}</span>
                <div>
                  <div className="layer-name">{layer.title}</div>
                  <div className="layer-sub">{layer.subtitle}</div>
                </div>
              </div>

              <div>
                <p className="layer-body-desc">{layer.description}</p>
                <p className="layer-analogy-line">Analogy: {layer.analogy}</p>
              </div>

              <span className="layer-cta">{layer.termIds.length} concepts &rarr;</span>
            </Link>
          ))}
        </section>
      </main>

      <Footer />
    </>
  );
}
