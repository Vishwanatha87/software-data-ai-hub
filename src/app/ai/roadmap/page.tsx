import type { Metadata } from "next";
import { AiRoadmapClient } from "@/components/AiRoadmapClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "6-Week AI Study Roadmap | Code · Data · AI",
  description:
    "Structured 6-week AI engineering curriculum with localStorage progress tracking and curated resources."
};

export default function AiRoadmapPage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <AiRoadmapClient />
      </main>

      <Footer />
    </>
  );
}
