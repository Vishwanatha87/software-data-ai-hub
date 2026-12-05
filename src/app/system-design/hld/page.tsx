import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SystemDesignHldClient } from "@/components/SystemDesignHldClient";

export const metadata: Metadata = {
  title: "High-Level Design (HLD) & Case Studies | Code · Data · AI",
  description:
    "Practical HLD building blocks and real-world system blueprints with back-of-the-envelope math, topology flows, working code, and 10x failure modes."
};

interface HldPageProps {
  searchParams: Promise<{ study?: string }>;
}

export default async function SystemDesignHldPage({ searchParams }: HldPageProps) {
  const params = await searchParams;
  const initialStudyId = typeof params.study === "string" ? params.study : null;

  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="section-header">
          <div className="page-intro">
            <div className="kicker">
              <span className="kicker-dot" aria-hidden="true" />
              System Design · High-Level Design
            </div>
            <h1 className="editorial-title">HLD Building Blocks &amp; Real Case Studies</h1>
            <p className="lead-copy">
              Every blueprint pairs back-of-the-envelope SLA numbers with request topology, real
              SQL/TypeScript code, and what actually breaks first at 10&times; traffic.
            </p>
          </div>
          <Link href="/system-design/capstone" className="btn-secondary">
            Explore Capstone Build &rarr;
          </Link>
        </section>

        <SystemDesignHldClient initialStudyId={initialStudyId} />
      </main>

      <Footer />
    </>
  );
}
