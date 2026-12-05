import type { Metadata } from "next";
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

      <main id="main-content" className="app-container docs-page-wrap">
        <SystemDesignHldClient initialStudyId={initialStudyId} />
      </main>

      <Footer />
    </>
  );
}
