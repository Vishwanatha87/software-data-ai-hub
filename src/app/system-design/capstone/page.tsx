import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SystemDesignCapstoneClient } from "@/components/SystemDesignCapstoneClient";
import { CAPSTONE_PROJECT } from "@/data/systemDesign";

export const metadata: Metadata = {
  title: "Capstone: TinyLink + Click Telemetry | Code · Data · AI",
  description:
    "End-to-end System Design Capstone uniting HTTP 302 redirects, Postgres partitioning, Base62 LLD services, Redis Singleflight caching, and async click batching."
};

interface CapstonePageProps {
  searchParams: Promise<{ milestone?: string }>;
}

export default async function SystemDesignCapstonePage({ searchParams }: CapstonePageProps) {
  const params = await searchParams;
  const initialMilestoneId = typeof params.milestone === "string" ? params.milestone : null;

  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="section-header">
          <div className="page-intro">
            <div className="kicker">
              <span className="kicker-dot" aria-hidden="true" />
              System Design · Week 4 Synthesis Project
            </div>
            <h1 className="editorial-title">{CAPSTONE_PROJECT.title}</h1>
            <p className="lead-copy">{CAPSTONE_PROJECT.whyThisProject}</p>
          </div>
          <Link href="/system-design/tracker" className="btn-secondary">
            Back to 30-Day Tracker
          </Link>
        </section>

        <SystemDesignCapstoneClient initialMilestoneId={initialMilestoneId} />
      </main>

      <Footer />
    </>
  );
}
