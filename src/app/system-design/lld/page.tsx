import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SystemDesignLldClient } from "@/components/SystemDesignLldClient";

export const metadata: Metadata = {
  title: "Low-Level Design (LLD) & Patterns | Code · Data · AI",
  description:
    "Practical SOLID principles, Strategy, Factory, State Machine, Observer, O(1) LRU Cache, and Locker Allocator implemented cleanly in TypeScript."
};

interface LldPageProps {
  searchParams: Promise<{ module?: string }>;
}

export default async function SystemDesignLldPage({ searchParams }: LldPageProps) {
  const params = await searchParams;
  const initialModuleId = typeof params.module === "string" ? params.module : null;

  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="section-header">
          <div className="page-intro">
            <div className="kicker">
              <span className="kicker-dot" aria-hidden="true" />
              System Design · Low-Level Design
            </div>
            <h1 className="editorial-title">LLD Patterns &amp; Working TypeScript Code</h1>
            <p className="lead-copy">
              Move beyond UML boxes: inspect clean interfaces, dependency inversion, state
              machines, and classic machine-coding modules with concurrency &amp; edge-case notes.
            </p>
          </div>
          <Link href="/system-design/tracker" className="btn-secondary">
            Track Daily Progress &rarr;
          </Link>
        </section>

        <SystemDesignLldClient initialModuleId={initialModuleId} />
      </main>

      <Footer />
    </>
  );
}
