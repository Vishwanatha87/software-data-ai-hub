import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import {
  CAPSTONE_PROJECT,
  FUNDAMENTALS_TOPICS,
  HLD_MODULES,
  LLD_MODULES,
  SYSTEM_DESIGN_30_DAYS
} from "@/data/systemDesign";

export const metadata: Metadata = {
  title: "System Design Track | Code · Data · AI",
  description:
    "Learn system design practically across Networking, DBMS internals, LLD patterns, HLD case studies, a 30-day daily habit tracker, and the TinyLink Capstone."
};

const STAGES = [
  {
    num: "01",
    title: "CS Fundamentals",
    subtitle: "Networking, DBMS & Concurrency",
    desc: `${FUNDAMENTALS_TOPICS.length} practical lessons with real latencies, Postgres EXPLAIN SQL, MVCC locking, and HTTP/SSE/WebSocket code.`,
    analogy: "Know how pipes, indexes, and locks work before drawing boxes.",
    href: "/system-design/fundamentals",
    cta: `${FUNDAMENTALS_TOPICS.length} lessons`
  },
  {
    num: "02",
    title: "LLD & Code Craft",
    subtitle: "SOLID, Patterns & Machine Coding",
    desc: `${LLD_MODULES.length} runnable TypeScript modules covering Dependency Inversion, Strategy + Factory, State Machine, LRU Cache, and Locker Allocation.`,
    analogy: "Turn vague class diagrams into modular, unit-testable code.",
    href: "/system-design/lld",
    cta: `${LLD_MODULES.length} modules`
  },
  {
    num: "03",
    title: "HLD & Case Studies",
    subtitle: "Building Blocks & 10x Trade-Offs",
    desc: `${HLD_MODULES.length} building blocks and real case studies—Rate Limiter, Singleflight, Consistent Hashing, Chat, News Feed, and Job Scheduler.`,
    analogy: "Combine math estimation, schemas, and bottlenecks at 10x traffic.",
    href: "/system-design/hld",
    cta: `${HLD_MODULES.length} blueprints`
  },
  {
    num: "04",
    title: "Capstone Project",
    subtitle: "TinyLink + Real-Time Click Telemetry",
    desc: `${CAPSTONE_PROJECT.milestones.length} sequential build milestones tying HTTP redirects, Postgres partitioning, Redis stampede shields, and async analytics into one system.`,
    analogy: "Synthesize every layer into one portfolio-ready build.",
    href: "/system-design/capstone",
    cta: "7 milestones"
  }
];

export default function SystemDesignHubPage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="section-header">
          <div className="page-intro">
            <div className="kicker">
              <span className="kicker-dot" aria-hidden="true" />
              System Design · Practical 30-Day Curriculum
            </div>
            <h1 className="editorial-title">
              From Networking &amp; DBMS Fundamentals to HLD, Code &amp; Capstone
            </h1>
            <p className="lead-copy">
              Built to solve three problems: curated resources (no 40-tab overwhelm), runnable
              code + real SQL schemas instead of hand-wavy boxes, and a{" "}
              <strong>{SYSTEM_DESIGN_30_DAYS.length}-day daily habit tracker</strong>.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <Link href="/system-design/tracker" className="btn-primary">
              Start 30-Day Tracker &rarr;
            </Link>
            <Link href="/system-design/capstone" className="btn-secondary">
              View Capstone Project
            </Link>
          </div>
        </section>

        <section className="stack-list" aria-label="4-stage system design progression">
          {STAGES.map((stage) => (
            <Link key={stage.num} href={stage.href} className="stack-row-card">
              <div className="stack-row-head">
                <span className="layer-num">{stage.num}</span>
                <div>
                  <div className="layer-name">{stage.title}</div>
                  <div className="layer-sub">{stage.subtitle}</div>
                </div>
              </div>

              <div>
                <p className="layer-body-desc">{stage.desc}</p>
                <p className="layer-analogy-line">Focus: {stage.analogy}</p>
              </div>

              <span className="layer-cta">{stage.cta} &rarr;</span>
            </Link>
          ))}
        </section>
      </main>

      <Footer />
    </>
  );
}
