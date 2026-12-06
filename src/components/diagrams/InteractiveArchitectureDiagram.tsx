"use client";

import "@xyflow/react/dist/style.css";

import { useMemo, useState } from "react";
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node
} from "@xyflow/react";
import { useTheme } from "@/components/ThemeProvider";
import type {
  ComponentCategory,
  ReactFlowDiagramSpec,
  ReactFlowNodeSpec
} from "@/types/curriculum";

interface InteractiveArchitectureDiagramProps {
  spec: ReactFlowDiagramSpec;
}

const CATEGORY_COLORS: Record<
  ComponentCategory,
  { label: string; lightBg: string; lightBorder: string; darkBg: string; darkBorder: string }
> = {
  client: {
    label: "Client",
    lightBg: "#f3eee5",
    lightBorder: "#78716c",
    darkBg: "#262f2c",
    darkBorder: "#94a3b8"
  },
  gateway: {
    label: "Gateway / Rerank",
    lightBg: "rgba(180, 83, 9, 0.1)",
    lightBorder: "#b45309",
    darkBg: "rgba(251, 191, 36, 0.14)",
    darkBorder: "#fbbf24"
  },
  service: {
    label: "Service / Tool",
    lightBg: "rgba(15, 118, 110, 0.1)",
    lightBorder: "#0f766e",
    darkBg: "rgba(45, 212, 191, 0.14)",
    darkBorder: "#2dd4bf"
  },
  cache: {
    label: "Cache",
    lightBg: "rgba(194, 65, 12, 0.1)",
    lightBorder: "#c2410c",
    darkBg: "rgba(251, 146, 60, 0.14)",
    darkBorder: "#fb923c"
  },
  database: {
    label: "Vector / Index",
    lightBg: "rgba(67, 56, 202, 0.1)",
    lightBorder: "#4338ca",
    darkBg: "rgba(129, 140, 248, 0.16)",
    darkBorder: "#818cf8"
  },
  queue: {
    label: "Queue",
    lightBg: "rgba(190, 18, 60, 0.08)",
    lightBorder: "#be123c",
    darkBg: "rgba(251, 113, 133, 0.14)",
    darkBorder: "#fb7185"
  },
  ai: {
    label: "AI / LLM",
    lightBg: "rgba(4, 120, 87, 0.11)",
    lightBorder: "#047857",
    darkBg: "rgba(52, 211, 153, 0.16)",
    darkBorder: "#34d399"
  },
  storage: {
    label: "Docs / Storage",
    lightBg: "#f3eee5",
    lightBorder: "#57534e",
    darkBg: "#1e2623",
    darkBorder: "#8a857b"
  }
};

export function InteractiveArchitectureDiagram({
  spec
}: InteractiveArchitectureDiagramProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [selectedNodeId, setSelectedNodeId] = useState<string>(spec.nodes[0]?.id ?? "");

  const selectedSpec: ReactFlowNodeSpec | undefined = useMemo(
    () => spec.nodes.find((n) => n.id === selectedNodeId) ?? spec.nodes[0],
    [spec.nodes, selectedNodeId]
  );

  const flowNodes: Node[] = useMemo(
    () =>
      spec.nodes.map((node) => {
        const palette = CATEGORY_COLORS[node.category];
        const isSelected = node.id === selectedNodeId;
        return {
          id: node.id,
          position: { x: node.x, y: node.y },
          data: {
            label: (
              <div className="rf-node-inner">
                <span className="rf-node-cat">{palette.label}</span>
                <strong className="rf-node-title">{node.label}</strong>
                {node.sublabel && <span className="rf-node-sub">{node.sublabel}</span>}
              </div>
            )
          },
          style: {
            background: isDark ? palette.darkBg : palette.lightBg,
            color: isDark ? "#f2efe9" : "#1c1917",
            border: `${isSelected ? "2.5px" : "1.5px"} solid ${
              isDark ? palette.darkBorder : palette.lightBorder
            }`,
            borderRadius: "10px",
            padding: "8px 10px",
            width: 190,
            cursor: "pointer"
          }
        };
      }),
    [spec.nodes, selectedNodeId, isDark]
  );

  const flowEdges: Edge[] = useMemo(
    () =>
      spec.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        animated: Boolean(edge.animated),
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isDark ? "#2dd4bf" : "#0f766e"
        },
        style: {
          stroke: isDark ? "#2dd4bf" : "#0f766e",
          strokeWidth: 1.75
        },
        labelStyle: {
          fill: isDark ? "#f2efe9" : "#1c1917",
          fontSize: 11,
          fontWeight: 600
        },
        labelBgStyle: {
          fill: isDark ? "#171d1b" : "#faf7f2",
          fillOpacity: 0.9
        }
      })),
    [spec.edges, isDark]
  );

  return (
    <div className="diagram-card">
      <div className="diagram-header">
        <div>
          <span className="diagram-kind-pill">Interactive Architecture</span>
          <h3 className="diagram-title">{spec.title}</h3>
          {spec.caption && <p className="diagram-caption">{spec.caption}</p>}
        </div>
      </div>

      <div className="reactflow-viewport" aria-label={spec.title}>
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          onNodeClick={(_, node) => setSelectedNodeId(node.id)}
          nodesDraggable={false}
          nodesConnectable={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={18} size={1} color={isDark ? "#27312e" : "#e6dfd3"} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      {selectedSpec && (
        <div className="diagram-inspector" aria-live="polite">
          <div className="diagram-inspector-head">
            <span className="diagram-inspector-kicker">
              Selected: {CATEGORY_COLORS[selectedSpec.category].label}
            </span>
            {selectedSpec.metrics && (
              <span className="sd-time-pill">{selectedSpec.metrics}</span>
            )}
          </div>
          <div className="diagram-inspector-title">{selectedSpec.label}</div>
          <p className="diagram-inspector-body">{selectedSpec.responsibility}</p>
          {selectedSpec.failureMode && (
            <p className="diagram-inspector-warn">
              <strong>Watch out:</strong> {selectedSpec.failureMode}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
