import type { Metadata } from "next";
import { StarterTrackPage } from "@/components/StarterTrackPage";
import { TECHNOLOGY_TRACKS, TRACK_STARTER_TOPICS } from "@/data/tracks";

export const metadata: Metadata = {
  title: "Backend Engineering Track | Code · Data · AI",
  description: "API contracts, relational indexing, queues, and production observability."
};

export default function BackendTrackPage() {
  const track = TECHNOLOGY_TRACKS.find((t) => t.id === "backend")!;
  return <StarterTrackPage track={track} topics={TRACK_STARTER_TOPICS.backend} />;
}
