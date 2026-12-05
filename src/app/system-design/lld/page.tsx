import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SystemDesignLldClient } from "@/components/SystemDesignLldClient";

export const metadata: Metadata = {
  title: "Low-Level Design (LLD) & Patterns | Code · Data · AI",
  description:
    "Practical SOLID principles, Strategy, Factory, State Machine, Observer, O(1) LRU Cache, and Locker Allocator implemented cleanly in TypeScript."
};

interface LldPageProps {
  searchParams: Promise<{ module?: string }>;
}

export default async function SystemDesignLldPage({ searchParams }: LldPageProps) {
  const params = await searchParams;
  const initialModuleId = typeof params.module === "string" ? params.module : null;

  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container docs-page-wrap">
        <SystemDesignLldClient initialModuleId={initialModuleId} />
      </main>

      <Footer />
    </>
  );
}
