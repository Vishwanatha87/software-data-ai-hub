import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { LessonTemplate } from "@/components/LessonTemplate";
import { Navbar } from "@/components/Navbar";
import { CURRICULUM_NODES, CURRICULUM_NODE_MAP, DOMAIN_MAP } from "@/data/curriculum";
import { getLessonContent } from "@/data/lessons";

interface LessonPageProps {
  params: Promise<{ lessonId: string }>;
}

export function generateStaticParams() {
  return CURRICULUM_NODES.map((node) => ({ lessonId: node.id }));
}

export async function generateMetadata({
  params
}: LessonPageProps): Promise<Metadata> {
  const { lessonId } = await params;
  const node = CURRICULUM_NODE_MAP[lessonId];
  if (!node) {
    return { title: "Lesson Not Found | CDA Hub" };
  }
  const domain = DOMAIN_MAP[node.primaryDomainId];
  return {
    title: `${node.title} · ${domain.shortLabel} | CDA Hub`,
    description: node.summary
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { lessonId } = await params;
  const node = CURRICULUM_NODE_MAP[lessonId];
  if (!node) {
    notFound();
  }
  const lesson = getLessonContent(lessonId);

  return (
    <>
      <Navbar />
      <main id="main-content" className="app-container main-layout">
        <LessonTemplate node={node} lesson={lesson} />
      </main>
      <Footer />
    </>
  );
}
