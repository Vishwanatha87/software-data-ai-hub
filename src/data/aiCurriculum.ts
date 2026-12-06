import { AGENTS_AND_TOOLS_MODULES } from "@/data/modules/agentsAndTools";
import { APPS_AND_RAG_MODULES } from "@/data/modules/appsAndRag";
import { FOUNDATIONS_AND_APIS_MODULES } from "@/data/modules/foundationsAndApis";
import { PRODUCTION_AND_PROJECTS_MODULES } from "@/data/modules/productionAndProjects";
import type { MainLesson, SubLesson } from "@/types/curriculum";

export const AI_MAIN_LESSONS: MainLesson[] = [
  ...FOUNDATIONS_AND_APIS_MODULES,
  ...APPS_AND_RAG_MODULES,
  ...AGENTS_AND_TOOLS_MODULES,
  ...PRODUCTION_AND_PROJECTS_MODULES
];

export const ALL_SUBLESSONS: SubLesson[] = AI_MAIN_LESSONS.flatMap(
  (main) => main.sublessons
);

export const TRACKABLE_SUBLESSONS: SubLesson[] = ALL_SUBLESSONS.filter(
  (sub) => !sub.roadmapOverview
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
