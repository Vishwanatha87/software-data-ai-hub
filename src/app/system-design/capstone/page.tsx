import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SystemDesignCapstoneClient } from "@/components/SystemDesignCapstoneClient";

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

      <main id="main-content" className="app-container docs-page-wrap">
        <SystemDesignCapstoneClient initialMilestoneId={initialMilestoneId} />
      </main>

      <Footer />
    </>
  );
}
