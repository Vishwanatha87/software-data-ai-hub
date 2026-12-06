import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PracticalHubClient } from "@/components/PracticalHubClient";
import { DOMAIN_MAP } from "@/data/curriculum";

const domain = DOMAIN_MAP["practical-engineering"];

export const metadata: Metadata = {
  title: `${domain.number}. ${domain.name} | CDA Hub`,
  description: domain.description
};

interface PracticalPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function PracticalPage({ searchParams }: PracticalPageProps) {
  const params = await searchParams;
  const initialTab = typeof params.tab === "string" ? params.tab : null;

  return (
    <>
      <Navbar />
      <main id="main-content" className="app-container main-layout">
        <PracticalHubClient initialTab={initialTab} />
      </main>
      <Footer />
    </>
  );
}
