"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from "react";
import type {
  LearningProgressState,
  LessonProgressRecord,
  ProgressStatus
} from "@/types/learning";

const STORAGE_KEY = "cdahub:learning-progress-v2";
const LEGACY_AI_ROADMAP_KEY = "ai-field-guide:roadmap-completed";
const LEGACY_SD_TRACKER_KEY = "codedata-ai:sd-tracker-v1";
const LEGACY_SD_CAPSTONE_KEY = "codedata-ai:sd-capstone-done";

const DEFAULT_RECORD: LessonProgressRecord = {
  status: "not_started",
  bookmarked: false,
  needsRevision: false,
  note: "",
  quizAttempts: 0
};

const INITIAL_STATE: LearningProgressState = {
  version: 2,
  lessons: {},
  recentLessonIds: [],
  migratedLegacySources: []
};

const AI_WEEK_MODULE_TO_LESSON: Record<string, string> = {
  "w1-m1": "tokenization-and-tokens",
  "w1-m2": "prompt-engineering-system-prompts",
  "w1-m3": "structured-outputs-streaming",
  "w2-m1": "document-ingestion-chunking",
  "w2-m2": "vector-databases-hnsw",
  "w2-m3": "embeddings-vector-space",
  "w3-m1": "hybrid-search-reranking",
  "w3-m2": "hybrid-search-reranking",
  "w3-m3": "rag-architecture-pipeline",
  "w4-m1": "function-calling-tools",
  "w4-m2": "agent-architecture-workflows",
  "w4-m3": "advanced-agentic-rag",
  "w5-m1": "mcp-model-context-protocol",
  "w5-m2": "mcp-model-context-protocol",
  "w5-m3": "multi-agent-systems",
  "w6-m1": "ai-evals-hallucination",
  "w6-m2": "guardrails-ai-security",
  "w6-m3": "ai-tracing-observability"
};

const SD_DAY_TO_LESSON: Record<number, string> = {
  1: "http-dns-tcp-lifecycle",
  2: "computer-networking",
  3: "realtime-protocols-sse-ws",
  4: "api-development",
  5: "auth-oauth-jwt",
  6: "acid-mvcc-isolation",
  7: "indexing-query-optimization",
  8: "acid-mvcc-isolation",
  9: "requirements-capacity-estimation",
  10: "solid-principles-ood",
  11: "design-patterns-python",
  12: "design-patterns-python",
  13: "concurrency-thread-safety-lld",
  14: "concurrency-thread-safety-lld",
  15: "load-balancing",
  16: "caching-and-cdns",
  17: "partitioning-sharding",
  18: "message-queues-event-driven",
  19: "api-gateways-rate-limiting",
  20: "cap-pacelc-consistency",
  21: "consensus-leader-election",
  22: "fault-tolerance-circuit-breakers",
  23: "distributed-transactions-saga",
  24: "requirements-capacity-estimation",
  25: "case-notification-system",
  26: "case-instagram-feed",
  27: "case-whatsapp-chat",
  28: "case-youtube-netflix",
  29: "case-uber-dispatch",
  30: "case-url-shortener"
};

function mergeLegacyProgress(base: LearningProgressState): LearningProgressState {
  const next: LearningProgressState = {
    ...base,
    lessons: { ...base.lessons },
    recentLessonIds: [...base.recentLessonIds],
    migratedLegacySources: [...base.migratedLegacySources]
  };
  const migratedSet = new Set(next.migratedLegacySources);

  const ensureCompleted = (lessonId: string) => {
    const existing = next.lessons[lessonId] ?? { ...DEFAULT_RECORD };
    if (existing.status !== "completed") {
      next.lessons[lessonId] = {
        ...existing,
        status: "completed",
        completedAt: existing.completedAt ?? new Date().toISOString()
      };
    }
  };

  try {
    if (!migratedSet.has(LEGACY_AI_ROADMAP_KEY)) {
      const raw = window.localStorage.getItem(LEGACY_AI_ROADMAP_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const modId of parsed) {
            const mapped = AI_WEEK_MODULE_TO_LESSON[String(modId)];
            if (mapped) ensureCompleted(mapped);
          }
        }
      }
      migratedSet.add(LEGACY_AI_ROADMAP_KEY);
    }

    if (!migratedSet.has(LEGACY_SD_TRACKER_KEY)) {
      const raw = window.localStorage.getItem(LEGACY_SD_TRACKER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { completedDays?: unknown[] };
        if (Array.isArray(parsed.completedDays)) {
          for (const d of parsed.completedDays) {
            const mapped = SD_DAY_TO_LESSON[Number(d)];
            if (mapped) ensureCompleted(mapped);
          }
        }
      }
      migratedSet.add(LEGACY_SD_TRACKER_KEY);
    }

    if (!migratedSet.has(LEGACY_SD_CAPSTONE_KEY)) {
      const raw = window.localStorage.getItem(LEGACY_SD_CAPSTONE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length >= 5) {
          ensureCompleted("project-tinylink-shortener");
        } else if (Array.isArray(parsed) && parsed.length > 0) {
          const existing = next.lessons["project-tinylink-shortener"] ?? { ...DEFAULT_RECORD };
          if (existing.status === "not_started") {
            next.lessons["project-tinylink-shortener"] = {
              ...existing,
              status: "in_progress"
            };
          }
        }
      }
      migratedSet.add(LEGACY_SD_CAPSTONE_KEY);
    }
  } catch {
    // Ignore storage read errors
  }

  next.migratedLegacySources = Array.from(migratedSet);
  return next;
}

interface LearningProgressContextValue {
  progress: LearningProgressState;
  isHydrated: boolean;
  getRecord: (lessonId: string) => LessonProgressRecord;
  setLessonStatus: (lessonId: string, status: ProgressStatus) => void;
  markVisited: (lessonId: string) => void;
  toggleBookmark: (lessonId: string) => void;
  toggleRevision: (lessonId: string) => void;
  saveLessonNote: (lessonId: string, note: string) => void;
  recordQuizResult: (lessonId: string, scorePct: number) => void;
  resetAllProgress: () => void;
}

const LearningProgressContext = createContext<LearningProgressContextValue | null>(null);

export function LearningProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<LearningProgressState>(INITIAL_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let loaded: LearningProgressState = INITIAL_STATE;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
        if (parsed && parsed.version === 2 && parsed.lessons) {
          loaded = {
            version: 2,
            lessons: parsed.lessons,
            recentLessonIds: Array.isArray(parsed.recentLessonIds)
              ? parsed.recentLessonIds
              : [],
            migratedLegacySources: Array.isArray(parsed.migratedLegacySources)
              ? parsed.migratedLegacySources
              : []
          };
        }
      }
    } catch {
      // Ignore malformed storage
    }

    const merged = mergeLegacyProgress(loaded);
    setProgress(merged);
    setIsHydrated(true);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore write restrictions
    }
  }, []);

  const updateAndPersist = useCallback(
    (updater: (prev: LearningProgressState) => LearningProgressState) => {
      setProgress((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage write errors
        }
        return next;
      });
    },
    []
  );

  const getRecord = useCallback(
    (lessonId: string): LessonProgressRecord =>
      progress.lessons[lessonId] ?? DEFAULT_RECORD,
    [progress.lessons]
  );

  const setLessonStatus = useCallback(
    (lessonId: string, status: ProgressStatus) => {
      updateAndPersist((prev) => {
        const current = prev.lessons[lessonId] ?? { ...DEFAULT_RECORD };
        return {
          ...prev,
          lessons: {
            ...prev.lessons,
            [lessonId]: {
              ...current,
              status,
              completedAt:
                status === "completed"
                  ? current.completedAt ?? new Date().toISOString()
                  : undefined
            }
          }
        };
      });
    },
    [updateAndPersist]
  );

  const markVisited = useCallback(
    (lessonId: string) => {
      updateAndPersist((prev) => {
        const current = prev.lessons[lessonId] ?? { ...DEFAULT_RECORD };
        const nextStatus: ProgressStatus =
          current.status === "not_started" ? "in_progress" : current.status;
        const nextRecent = [
          lessonId,
          ...prev.recentLessonIds.filter((id) => id !== lessonId)
        ].slice(0, 10);

        return {
          ...prev,
          recentLessonIds: nextRecent,
          lessons: {
            ...prev.lessons,
            [lessonId]: {
              ...current,
              status: nextStatus,
              lastVisitedAt: new Date().toISOString()
            }
          }
        };
      });
    },
    [updateAndPersist]
  );

  const toggleBookmark = useCallback(
    (lessonId: string) => {
      updateAndPersist((prev) => {
        const current = prev.lessons[lessonId] ?? { ...DEFAULT_RECORD };
        return {
          ...prev,
          lessons: {
            ...prev.lessons,
            [lessonId]: {
              ...current,
              bookmarked: !current.bookmarked
            }
          }
        };
      });
    },
    [updateAndPersist]
  );

  const toggleRevision = useCallback(
    (lessonId: string) => {
      updateAndPersist((prev) => {
        const current = prev.lessons[lessonId] ?? { ...DEFAULT_RECORD };
        return {
          ...prev,
          lessons: {
            ...prev.lessons,
            [lessonId]: {
              ...current,
              needsRevision: !current.needsRevision
            }
          }
        };
      });
    },
    [updateAndPersist]
  );

  const saveLessonNote = useCallback(
    (lessonId: string, note: string) => {
      updateAndPersist((prev) => {
        const current = prev.lessons[lessonId] ?? { ...DEFAULT_RECORD };
        return {
          ...prev,
          lessons: {
            ...prev.lessons,
            [lessonId]: {
              ...current,
              note
            }
          }
        };
      });
    },
    [updateAndPersist]
  );

  const recordQuizResult = useCallback(
    (lessonId: string, scorePct: number) => {
      updateAndPersist((prev) => {
        const current = prev.lessons[lessonId] ?? { ...DEFAULT_RECORD };
        const best = Math.max(current.quizBestScore ?? 0, scorePct);
        return {
          ...prev,
          lessons: {
            ...prev.lessons,
            [lessonId]: {
              ...current,
              quizBestScore: best,
              quizAttempts: (current.quizAttempts ?? 0) + 1
            }
          }
        };
      });
    },
    [updateAndPersist]
  );

  const resetAllProgress = useCallback(() => {
    const empty: LearningProgressState = {
      version: 2,
      lessons: {},
      recentLessonIds: [],
      migratedLegacySources: [
        LEGACY_AI_ROADMAP_KEY,
        LEGACY_SD_TRACKER_KEY,
        LEGACY_SD_CAPSTONE_KEY
      ]
    };
    setProgress(empty);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <LearningProgressContext.Provider
      value={{
        progress,
        isHydrated,
        getRecord,
        setLessonStatus,
        markVisited,
        toggleBookmark,
        toggleRevision,
        saveLessonNote,
        recordQuizResult,
        resetAllProgress
      }}
    >
      {children}
    </LearningProgressContext.Provider>
  );
}

export function useLearningProgress() {
  const ctx = useContext(LearningProgressContext);
  if (!ctx) {
    throw new Error("useLearningProgress must be used within LearningProgressProvider");
  }
  return ctx;
}
