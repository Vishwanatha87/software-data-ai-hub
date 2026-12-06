import type { Metadata } from "next";
import { DomainLandingClient } from "@/components/DomainLandingClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { DOMAIN_MAP } from "@/data/curriculum";

const domain = DOMAIN_MAP.foundations;

export const metadata: Metadata = {
  title: `${domain.number}. ${domain.name} | CDA Hub`,
  description: domain.description
};

export default function FoundationsPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="app-container main-layout">
        <DomainLandingClient domain={domain} />
      </main>
      <Footer />
    </>
  );
}
