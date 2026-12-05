import type { Metadata } from "next";
import { AiGlossaryClient } from "@/components/AiGlossaryClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "AI Engineering Glossary | Code · Data · AI",
  description:
    "Searchable AI concepts with software engineering analogies, trade-offs, and runnable code examples."
};

interface AiGlossaryPageProps {
  searchParams: Promise<{ layer?: string }>;
}

export default async function AiGlossaryPage({ searchParams }: AiGlossaryPageProps) {
  const params = await searchParams;
  const initialLayerId = typeof params.layer === "string" ? params.layer : null;

  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="page-intro">
          <div className="kicker">
            <span className="kicker-dot" aria-hidden="true" />
            AI Engineering · Concept Reference
          </div>
          <h1 className="editorial-title">AI Engineering Glossary</h1>
          <p className="lead-copy">
            23 essential terms explained in plain English with software engineering analogies.
            Expand any card for trade-offs and code, or open the side drawer for focused reading.
          </p>
        </section>

        <AiGlossaryClient initialLayerId={initialLayerId} />
      </main>

      <Footer />
    </>
  );
}
