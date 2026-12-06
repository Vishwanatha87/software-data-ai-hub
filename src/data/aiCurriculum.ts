import { AI_LESSONS_PART_1 } from "@/data/aiLessonsFoundations";
import { AI_LESSONS_PART_2 } from "@/data/aiLessonsSystems";
import type { MainLesson, SubLesson } from "@/types/curriculum";

export const AI_MAIN_LESSONS: MainLesson[] = [
  ...AI_LESSONS_PART_1,
  ...AI_LESSONS_PART_2
];

export const ALL_SUBLESSONS: SubLesson[] = AI_MAIN_LESSONS.flatMap(
  (main) => main.sublessons
);

export const SUBLESSON_BY_ID: Record<string, { main: MainLesson; sub: SubLesson }> =
  AI_MAIN_LESSONS.reduce(
    (acc, main) => {
      for (const sub of main.sublessons) {
        acc[sub.id] = { main, sub };
      }
      return acc;
    },
    {} as Record<string, { main: MainLesson; sub: SubLesson }>
  );
