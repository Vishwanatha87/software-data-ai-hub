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
    "Progress from single-server Networking, APIs & DBMS fundamentals to Python LLD patterns, HLD scaling blocks, distributed reliability, case studies, and TinyLink Capstone."
};

const STAGES = [
  {
    num: "01",
    title: "Phase 1 · Foundations & Prerequisites",
    subtitle: "Networking, APIs, DBMS & Core Metrics",
    desc: `${FUNDAMENTALS_TOPICS.length} lessons including the "Type a URL into a Browser" milestone, REST/GraphQL/gRPC, JWT/OAuth2, B+ Tree vs Hash indexes, ACID/MVCC & Availability Nines.`,
    analogy: "Master single-machine communication and storage before scaling out.",
    href: "/system-design/fundamentals",
    cta: `${FUNDAMENTALS_TOPICS.length} lessons`
  },
  {
    num: "02",
    title: "Phase 2 · Python LLD & Clean Code",
    subtitle: "SOLID, Patterns & Machine Coding in Python",
    desc: `${LLD_MODULES.length} runnable Python 3 modules covering Protocols (Dependency Inversion), Strategy + Factory, State Machine, thread-safe O(1) LRU Cache, and Locker Allocation.`,
    analogy: "Turn vague class diagrams into clean, unit-testable Python modules.",
    href: "/system-design/lld",
    cta: `${LLD_MODULES.length} Python modules`
  },
  {
    num: "03",
    title: "Phases 3 & 4 · Scaling, Distributed Theory & Cases",
    subtitle: "5-Step Framework + Beginner/Intermediate/Advanced",
    desc: `${HLD_MODULES.length} blueprints spanning Load Balancers, Caching/CDNs, Sharding, CAP/PACELC, Raft/Snowflake IDs, Circuit Breakers, plus Chat, News Feed, Crawler, Video & Uber.`,
    analogy: "Combine the 5-step interview script with Python code and 10x failure fixes.",
    href: "/system-design/hld",
    cta: `${HLD_MODULES.length} blueprints`
  },
  {
    num: "04",
    title: "Capstone · TinyLink + Click Telemetry",
    subtitle: "End-to-End Python + PostgreSQL Build",
    desc: `${CAPSTONE_PROJECT.milestones.length} sequential milestones unifying HTTP 302 redirects, Postgres partitioning, Base62 Python LLD, Redis Singleflight, Token Buckets, and async click batching.`,
    analogy: "Synthesize every phase into one portfolio-ready build.",
    href: "/system-design/capstone",
    cta: `${CAPSTONE_PROJECT.milestones.length} milestones`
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
              System Design · 4-Phase Roadmap + 30-Day Tracker
            </div>
            <h1 className="editorial-title">
              From Single-Server Foundations to Fault-Tolerant Systems in Python
            </h1>
            <p className="lead-copy">
              Structured around a progressive 4-phase roadmap—pairing curated resources, runnable{" "}
              <strong>Python + SQL</strong> code, the repeatable 5-step design framework, and a{" "}
              <strong>{SYSTEM_DESIGN_30_DAYS.length}-day daily habit tracker</strong>.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <Link href="/system-design/tracker" className="btn-primary">
              Start 30-Day Tracker &rarr;
            </Link>
            <Link href="/system-design/capstone" className="btn-secondary">
              View TinyLink Capstone
            </Link>
          </div>
        </section>

        <section className="stack-list" aria-label="4-phase system design progression">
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
