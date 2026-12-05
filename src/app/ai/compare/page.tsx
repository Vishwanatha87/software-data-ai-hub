import type { Metadata } from "next";
import { AiCompareClient } from "@/components/AiCompareClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Compare AI Concepts | Code · Data · AI",
  description:
    "Side-by-side decision matrices comparing Prompting vs RAG vs Fine-Tuning, Workflows vs Agents, Function Calling vs MCP, and Naive vs Agentic RAG."
};

export default function AiComparePage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="page-intro">
          <div className="kicker">
            <span className="kicker-dot" aria-hidden="true" />
            AI Engineering · Decision Matrices
          </div>
          <h1 className="editorial-title">Compare Concepts Side-by-Side</h1>
          <p className="lead-copy">
            Resolve common architectural trade-offs before writing glue code or picking an agent
            pattern.
          </p>
        </section>

        <AiCompareClient />
      </main>

      <Footer />
    </>
  );
}
