import type { Metadata } from "next";
import { StarterTrackPage } from "@/components/StarterTrackPage";
import { TECHNOLOGY_TRACKS, TRACK_STARTER_TOPICS } from "@/data/tracks";

export const metadata: Metadata = {
  title: "Data Engineering Track | Code · Data · AI",
  description: "Foundations of OLTP vs OLAP, idempotent pipelines, data quality, and streaming."
};

export default function DataTrackPage() {
  const track = TECHNOLOGY_TRACKS.find((t) => t.id === "data")!;
  return <StarterTrackPage track={track} topics={TRACK_STARTER_TOPICS.data} />;
}
