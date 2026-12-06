import { LearningWorkspace } from "@/components/LearningWorkspace";
import { Navbar } from "@/components/Navbar";

interface HomePageProps {
  searchParams: Promise<{ lesson?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const initialLessonId = typeof params.lesson === "string" ? params.lesson : null;

  return (
    <>
      <Navbar />
      <main id="main-content" className="app-container docs-page-wrap">
        <LearningWorkspace initialLessonId={initialLessonId} />
      </main>
    </>
  );
}
