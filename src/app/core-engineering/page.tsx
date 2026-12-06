import type { Metadata } from "next";
import Link from "next/link";
import { DomainLandingClient } from "@/components/DomainLandingClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { DOMAIN_MAP } from "@/data/curriculum";

const domain = DOMAIN_MAP["core-engineering"];

export const metadata: Metadata = {
  title: `${domain.number}. ${domain.name} | CDA Hub`,
  description: domain.description
};

export default function CoreEngineeringPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="app-container main-layout">
        <DomainLandingClient domain={domain}>
          <section className="card-panel" aria-label="Core engineering discipline tracks">
            <div className="panel-head-row">
              <div>
                <h2 className="section-heading" style={{ fontSize: "1.3rem" }}>
                  Focused Discipline Views
                </h2>
                <p className="module-detail">
                  Quick entry points into Backend, Data, and Frontend core pillars.
                </p>
              </div>
              <div className="subpage-chip-row">
                <Link href="/backend" className="btn-secondary btn-xs">
                  Backend Pillars &rarr;
                </Link>
                <Link href="/data" className="btn-secondary btn-xs">
                  Data Pillars &rarr;
                </Link>
                <Link href="/frontend" className="btn-secondary btn-xs">
                  Frontend Pillars &rarr;
                </Link>
              </div>
            </div>
          </section>
        </DomainLandingClient>
      </main>
      <Footer />
    </>
  );
}
