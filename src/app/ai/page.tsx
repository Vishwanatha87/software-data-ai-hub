import type { Metadata } from "next";
import Link from "next/link";
import { DomainLandingClient } from "@/components/DomainLandingClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { DOMAIN_MAP } from "@/data/curriculum";
import { ARCHITECTURE_LAYERS } from "@/data/fieldGuide";

const domain = DOMAIN_MAP["ai-engineering"];

export const metadata: Metadata = {
  title: `${domain.number}. ${domain.name} | CDA Hub`,
  description: domain.description
};

export default function AiArchitecturePage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="app-container main-layout">
        <DomainLandingClient domain={domain}>
          <section className="card-panel" aria-label="5-layer AI system mental model">
            <div className="panel-head-row" style={{ marginBottom: "0.9rem" }}>
              <div>
                <h2 className="section-heading" style={{ fontSize: "1.35rem" }}>
                  5-Layer Production AI Stack (Quick Mental Model)
                </h2>
                <p className="module-detail">
                  Explore how Compute, Working Memory, Knowledge, Action, and Reliability fit
                  together, or browse the Glossary, Compare matrices, and 6-Week Roadmap.
                </p>
              </div>
              <div className="subpage-chip-row">
                <Link href="/ai/glossary" className="btn-primary btn-xs">
                  Glossary
                </Link>
                <Link href="/ai/compare" className="btn-secondary btn-xs">
                  Compare
                </Link>
                <Link href="/ai/roadmap" className="btn-secondary btn-xs">
                  6-Week Plan
                </Link>
                <Link href="/ai/cheatsheet" className="btn-secondary btn-xs">
                  Cheat Sheet
                </Link>
              </div>
            </div>

            <div className="stack-list">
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
            </div>
          </section>
        </DomainLandingClient>
      </main>
      <Footer />
    </>
  );
}
