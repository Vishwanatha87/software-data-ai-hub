import { CORE_ENGINEERING_LESSONS } from "@/data/lessons/coreEngineering";
import { FLAGSHIP_SYSTEMS_AI_LESSONS } from "@/data/lessons/flagshipSystemsAndAi";
import { FOUNDATIONS_LESSONS } from "@/data/lessons/foundations";
import { buildLegacyAdaptedLessons } from "@/data/lessons/legacyAdapters";
import type { LessonContent } from "@/types/learning";

const LEGACY_ADAPTED = buildLegacyAdaptedLessons();

export const LESSON_CONTENT_MAP: Record<string, LessonContent> = {
  ...LEGACY_ADAPTED,
  ...FOUNDATIONS_LESSONS,
  ...CORE_ENGINEERING_LESSONS,
  ...FLAGSHIP_SYSTEMS_AI_LESSONS
};

export function getLessonContent(lessonId: string): LessonContent | null {
  return LESSON_CONTENT_MAP[lessonId] ?? null;
}

export const IMPLEMENTED_LESSON_IDS = Object.keys(LESSON_CONTENT_MAP);
