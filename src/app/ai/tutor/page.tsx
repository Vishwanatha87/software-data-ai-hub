import type { Metadata } from "next";
import { AiTutorClient } from "@/components/AiTutorClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Study Tutor | Code · Data · AI",
  description:
    "Interactive streaming Study Tutor powered by @google/genai across AI, Data, Frontend, and Backend topics with curated online resources."
};

export default function AiTutorPage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="page-intro">
          <div className="kicker">
            <span className="kicker-dot" aria-hidden="true" />
            AI Engineering · Live Sandbox
          </div>
          <h1 className="editorial-title">AI Study Tutor</h1>
          <p className="lead-copy">
            Learn how a full-stack Next.js chatbot works in practice: a client UI streams tokens
            from <code>POST /api/chat</code> powered by <code>@google/genai</code> and Mini-RAG
            handbook grounding.
          </p>
        </section>

        <AiTutorClient />
      </main>

      <Footer />
    </>
  );
}
