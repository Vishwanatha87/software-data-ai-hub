import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SystemDesignFundamentalsClient } from "@/components/SystemDesignFundamentalsClient";

export const metadata: Metadata = {
  title: "System Design Fundamentals | Code · Data · AI",
  description:
    "Practical CS fundamentals for System Design: DNS, TCP vs UDP, HTTP/2 & HTTP/3, SSE vs WebSockets, B+ Tree indexes, MVCC, locking, WAL, and capacity math."
};

interface FundamentalsPageProps {
  searchParams: Promise<{ topic?: string }>;
}

export default async function SystemDesignFundamentalsPage({
  searchParams
}: FundamentalsPageProps) {
  const params = await searchParams;
  const initialTopicId = typeof params.topic === "string" ? params.topic : null;

  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container docs-page-wrap">
        <SystemDesignFundamentalsClient initialTopicId={initialTopicId} />
      </main>

      <Footer />
    </>
  );
}
