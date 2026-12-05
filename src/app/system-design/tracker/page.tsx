import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SystemDesignTrackerClient } from "@/components/SystemDesignTrackerClient";

export const metadata: Metadata = {
  title: "30-Day System Design Daily Tracker | Code · Data · AI",
  description:
    "Build a 25-minute daily System Design habit across Fundamentals, LLD, HLD, and TinyLink Capstone with streak tracking, study notes, and Study Tutor quizzes."
};

export default function SystemDesignTrackerPage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <section className="page-intro">
          <div className="kicker">
            <span className="kicker-dot" aria-hidden="true" />
            System Design · 30-Day Habit Plan
          </div>
          <h1 className="editorial-title">30-Day System Design Daily Tracker</h1>
          <p className="lead-copy">
            One focused 25–30 minute lesson per day—pairing a practical coding/SQL exercise with 1
            curated reading link, saved takeaway notes, and a Study Tutor quiz button.
          </p>
        </section>

        <SystemDesignTrackerClient />
      </main>

      <Footer />
    </>
  );
}
