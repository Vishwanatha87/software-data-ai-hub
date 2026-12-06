export type ComponentCategory =
  | "client"
  | "gateway"
  | "service"
  | "cache"
  | "database"
  | "queue"
  | "ai"
  | "storage";

export interface MermaidDiagramSpec {
  id: string;
  kind: "mermaid";
  title: string;
  caption?: string;
  code: string;
  fallbackSteps: Array<{ label: string; detail: string }>;
}

export interface ReactFlowNodeSpec {
  id: string;
  label: string;
  sublabel?: string;
  category: ComponentCategory;
  x: number;
  y: number;
  responsibility: string;
  metrics?: string;
  failureMode?: string;
}

export interface ReactFlowEdgeSpec {
  id: string;
  source: string;
  target: string;
  label?: string;
  animated?: boolean;
}

export interface ReactFlowDiagramSpec {
  id: string;
  kind: "react-flow";
  title: string;
  caption?: string;
  nodes: ReactFlowNodeSpec[];
  edges: ReactFlowEdgeSpec[];
}

export interface AnimatedFlowStepSpec {
  id: string;
  label: string;
  shortRole: string;
  detail: string;
  payloadExample?: string;
  componentType: ComponentCategory;
}

export interface AnimatedFlowDiagramSpec {
  id: string;
  kind: "animated-flow";
  title: string;
  caption?: string;
  steps: AnimatedFlowStepSpec[];
}

export type DiagramSpec =
  | MermaidDiagramSpec
  | ReactFlowDiagramSpec
  | AnimatedFlowDiagramSpec;

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonComparison {
  title: string;
  columns: string[];
  rows: Array<{ dimension: string; values: string[] }>;
}

export interface LessonResource {
  label: string;
  url: string;
  kind: "Docs" | "Guide" | "Repo" | "Tool" | "Video";
}

export interface SubLesson {
  id: string;
  title: string;
  estimatedMinutes: number;
  badge?: "Start Here" | "Parallel" | "Beginner" | "Intermediate" | "Advanced";
  roadmapOverview?: boolean;
  tldr: string;
  overview: string;
  whyItMatters: string;
  analogy: string;
  diagrams: DiagramSpec[];
  internalWorking: string[];
  codeTitle?: string;
  codeLanguage?: "python" | "typescript" | "sql" | "json" | "bash";
  code?: string;
  practicalScenario: string;
  comparison?: LessonComparison;
  commonMistakes: string[];
  quiz: QuizQuestion[];
  resources: LessonResource[];
  tutorPrompt: string;
}

export interface MainLesson {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  badge?: "Parallel Track" | "Projects";
  sublessons: SubLesson[];
}
