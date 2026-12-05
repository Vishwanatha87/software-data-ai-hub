import type { Metadata } from "next";
import { AiGlossaryClient } from "@/components/AiGlossaryClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "AI Concepts Handbook | Code · Data · AI",
  description:
    "Interactive AI engineering handbook with beginner step-by-step mental models, real-world scenarios, pitfalls, and code examples."
};

interface AiGlossaryPageProps {
  searchParams: Promise<{ layer?: string; term?: string }>;
}

export default async function AiGlossaryPage({ searchParams }: AiGlossaryPageProps) {
  const params = await searchParams;
  const initialLayerId = typeof params.layer === "string" ? params.layer : null;
  const initialTermId = typeof params.term === "string" ? params.term : null;

  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container docs-page-wrap">
        <AiGlossaryClient initialLayerId={initialLayerId} initialTermId={initialTermId} />
      </main>

      <Footer />
    </>
  );
}
