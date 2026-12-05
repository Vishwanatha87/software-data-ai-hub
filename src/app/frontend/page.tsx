import type { Metadata } from "next";
import { StarterTrackPage } from "@/components/StarterTrackPage";
import { TECHNOLOGY_TRACKS, TRACK_STARTER_TOPICS } from "@/data/tracks";

export const metadata: Metadata = {
  title: "Frontend Engineering Track | Code · Data · AI",
  description: "Rendering modes, state colocation, design tokens, and Core Web Vitals."
};

export default function FrontendTrackPage() {
  const track = TECHNOLOGY_TRACKS.find((t) => t.id === "frontend")!;
  return <StarterTrackPage track={track} topics={TRACK_STARTER_TOPICS.frontend} />;
}
