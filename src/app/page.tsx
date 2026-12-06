import { DashboardClient } from "@/components/DashboardClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="app-container main-layout">
        <DashboardClient />
      </main>

      <Footer />
    </>
  );
}
