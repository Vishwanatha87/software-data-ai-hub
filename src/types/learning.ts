export type DomainId =
  | "foundations"
  | "core-engineering"
  | "system-design"
  | "ai-engineering"
  | "practical-engineering";

export type LessonImplementationStatus = "implemented" | "planned";

export type ProgressStatus = "not_started" | "in_progress" | "completed";

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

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

export interface InterviewQuestion {
  question: string;
  difficulty: "Foundational" | "Mid-Level" | "Senior";
  answer: string;
}

export interface LessonCodeExample {
  title: string;
  language: "python" | "typescript" | "sql" | "json" | "bash";
  code: string;
}

export interface LessonComparison {
  title: string;
  columns: string[];
  rows: Array<{ dimension: string; values: string[] }>;
}

export interface LessonResource {
  label: string;
  url: string;
  kind: "Docs" | "Guide" | "Book" | "Blog" | "Video" | "Repo" | "Tool" | "Course";
}

export interface CrossTrackReference {
  domainId: DomainId;
  stageId: string;
  contextNote: string;
}

export interface CurriculumNode {
  id: string;
  title: string;
  primaryDomainId: DomainId;
  stageId: string;
  moduleId: string;
  status: LessonImplementationStatus;
  estimatedMinutes: number;
  difficulty: DifficultyLevel;
  summary: string;
  whyImportant: string;
  prerequisites: string[];
  nextLessons: string[];
  alsoReferencedIn?: CrossTrackReference[];
  legacyHref?: string;
  tags: string[];
}

export interface LessonContent {
  id: string;
  /** 1. Overview – What is this concept? */
  overview: string;
  /** 2. Why it matters – What problem does it solve? */
  whyItMatters: string;
  /** 3. Real-world analogy – Explain it simply */
  realWorldAnalogy: string;
  /** 4. Visual explanation – Diagrams or illustrations */
  diagrams: DiagramSpec[];
  /** 5. Internal working – Technical details step by step */
  internalWorking: string[];
  /** 6. Architecture – How it fits into a larger system */
  architecture?: {
    summary: string;
    components: Array<{ name: string; responsibility: string }>;
  };
  /** 7. Implementation – Code examples where applicable */
  codeExamples?: LessonCodeExample[];
  /** 8. Practical example – A realistic engineering scenario */
  practicalExample: {
    scenario: string;
    metricsOrNumbers?: string;
    walkthrough: string[];
  };
  /** 9. Comparisons – Related concepts and alternatives */
  comparisons?: LessonComparison;
  /** 10. Common mistakes – Misconceptions and pitfalls */
  commonMistakes: string[];
  /** 11. Interview questions – Relevant technical questions */
  interviewQuestions?: InterviewQuestion[];
  /** 12. Knowledge check – Quiz or short assessment */
  quiz: QuizQuestion[];
  /** 13. Further learning – External references & study prompts */
  resources: LessonResource[];
  tutorPrompt: string;
}

export interface ModuleDefinition {
  id: string;
  title: string;
  description: string;
  lessonIds: string[];
}

export interface StageDefinition {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  modules: ModuleDefinition[];
}

export interface DomainDefinition {
  id: DomainId;
  number: string;
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  href: string;
  badgeColor: "teal" | "terracotta" | "ochre" | "slate" | "indigo";
  prerequisiteDomainIds: DomainId[];
  recommendedOutcome: string;
  stages: StageDefinition[];
  relatedProjectIds: string[];
  legacySubpages?: Array<{ label: string; href: string }>;
}

export interface PracticalProject {
  id: string;
  title: string;
  domainId: DomainId;
  difficulty: DifficultyLevel;
  estimatedHours: string;
  summary: string;
  skills: string[];
  architectureFlow: string[];
  href: string;
  status: LessonImplementationStatus;
}

export interface LessonProgressRecord {
  status: ProgressStatus;
  completedAt?: string;
  lastVisitedAt?: string;
  bookmarked: boolean;
  needsRevision: boolean;
  note: string;
  quizBestScore?: number;
  quizAttempts: number;
}

export interface LearningProgressState {
  version: 2;
  lessons: Record<string, LessonProgressRecord>;
  recentLessonIds: string[];
  migratedLegacySources: string[];
}
