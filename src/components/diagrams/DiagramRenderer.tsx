"use client";

import dynamic from "next/dynamic";
import type { DiagramSpec } from "@/types/learning";
import { AnimatedFlowDiagram } from "./AnimatedFlowDiagram";

const MermaidDiagram = dynamic(
  () => import("./MermaidDiagram").then((mod) => mod.MermaidDiagram),
  {
    ssr: false,
    loading: () => <div className="diagram-card diagram-loading">Loading diagram...</div>
  }
);

const InteractiveArchitectureDiagram = dynamic(
  () =>
    import("./InteractiveArchitectureDiagram").then(
      (mod) => mod.InteractiveArchitectureDiagram
    ),
  {
    ssr: false,
    loading: () => (
      <div className="diagram-card diagram-loading">Loading interactive architecture...</div>
    )
  }
);

interface DiagramRendererProps {
  diagrams: DiagramSpec[];
}

export function DiagramRenderer({ diagrams }: DiagramRendererProps) {
  if (diagrams.length === 0) return null;

  return (
    <div className="diagrams-stack">
      {diagrams.map((spec) => {
        if (spec.kind === "mermaid") {
          return <MermaidDiagram key={spec.id} spec={spec} />;
        }
        if (spec.kind === "react-flow") {
          return <InteractiveArchitectureDiagram key={spec.id} spec={spec} />;
        }
        return <AnimatedFlowDiagram key={spec.id} spec={spec} />;
      })}
    </div>
  );
}
