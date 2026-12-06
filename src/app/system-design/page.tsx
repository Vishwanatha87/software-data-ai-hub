import type { Metadata } from "next";
import Link from "next/link";
import { DomainLandingClient } from "@/components/DomainLandingClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { DOMAIN_MAP } from "@/data/curriculum";

const domain = DOMAIN_MAP["system-design"];

export const metadata: Metadata = {
  title: `${domain.number}. ${domain.name} | CDA Hub`,
  description: domain.description
};

export default function SystemDesignHubPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="app-container main-layout">
        <DomainLandingClient domain={domain}>
          <section className="card-panel" aria-label="System Design interactive workspaces">
            <div className="panel-head-row">
              <div>
                <h2 className="section-heading" style={{ fontSize: "1.3rem" }}>
                  Interactive System Design Workspaces
                </h2>
                <p className="module-detail">
                  Jump directly into Python LLD, HLD blueprints, 30-day habit tracking, or the
                  TinyLink Capstone.
                </p>
              </div>
              <div className="subpage-chip-row">
                <Link href="/system-design/fundamentals" className="btn-secondary btn-xs">
                  Fundamentals
                </Link>
                <Link href="/system-design/lld" className="btn-secondary btn-xs">
                  Python LLD
                </Link>
                <Link href="/system-design/hld" className="btn-secondary btn-xs">
                  HLD &amp; Case Studies
                </Link>
                <Link href="/system-design/tracker" className="btn-primary btn-xs">
                  30-Day Tracker
                </Link>
                <Link href="/system-design/capstone" className="btn-secondary btn-xs">
                  TinyLink Capstone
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
