import {
  CURRICULUM_NODES,
  CURRICULUM_NODE_MAP,
  DOMAINS,
  DOMAIN_MAP
} from "@/data/curriculum";
import type {
  CurriculumNode,
  DomainId,
  LearningProgressState,
  ModuleDefinition,
  ProgressStatus,
  StageDefinition
} from "@/types/learning";

export interface ProgressStats {
  totalNodes: number;
  implementedNodes: number;
  plannedNodes: number;
  completedCount: number;
  inProgressCount: number;
  notStartedCount: number;
  percent: number;
}

export function getLessonStatus(
  lessonId: string,
  progress: LearningProgressState
): ProgressStatus {
  return progress.lessons[lessonId]?.status ?? "not_started";
}

export function getStageLessonIds(stage: StageDefinition): string[] {
  return stage.modules.flatMap((mod) => mod.lessonIds);
}

export function getDomainPrimaryLessonIds(domainId: DomainId): string[] {
  const domain = DOMAIN_MAP[domainId];
  if (!domain) return [];
  return domain.stages.flatMap((s) => getStageLessonIds(s));
}

export function getDomainCrossReferencedNodes(domainId: DomainId): CurriculumNode[] {
  return CURRICULUM_NODES.filter((node) =>
    node.alsoReferencedIn?.some((ref) => ref.domainId === domainId)
  );
}

export function getNodePrerequisites(nodeId: string): CurriculumNode[] {
  const node = CURRICULUM_NODE_MAP[nodeId];
  if (!node) return [];
  return node.prerequisites
    .map((id) => CURRICULUM_NODE_MAP[id])
    .filter((n): n is CurriculumNode => Boolean(n));
}

export function getNodeNextLessons(nodeId: string): CurriculumNode[] {
  const node = CURRICULUM_NODE_MAP[nodeId];
  if (!node) return [];
  return node.nextLessons
    .map((id) => CURRICULUM_NODE_MAP[id])
    .filter((n): n is CurriculumNode => Boolean(n));
}

export function getMissingPrerequisites(
  nodeId: string,
  progress: LearningProgressState
): CurriculumNode[] {
  return getNodePrerequisites(nodeId).filter(
    (prereq) =>
      prereq.status === "implemented" &&
      getLessonStatus(prereq.id, progress) !== "completed"
  );
}

export function calculateProgressStats(
  lessonIds: string[],
  progress: LearningProgressState
): ProgressStats {
  const nodes = lessonIds
    .map((id) => CURRICULUM_NODE_MAP[id])
    .filter((n): n is CurriculumNode => Boolean(n));
  const implemented = nodes.filter((n) => n.status === "implemented");
  const planned = nodes.length - implemented.length;

  let completedCount = 0;
  let inProgressCount = 0;

  for (const node of implemented) {
    const status = getLessonStatus(node.id, progress);
    if (status === "completed") completedCount += 1;
    else if (status === "in_progress") inProgressCount += 1;
  }

  const notStartedCount = Math.max(0, implemented.length - completedCount - inProgressCount);
  const percent =
    implemented.length === 0 ? 0 : Math.round((completedCount / implemented.length) * 100);

  return {
    totalNodes: nodes.length,
    implementedNodes: implemented.length,
    plannedNodes: planned,
    completedCount,
    inProgressCount,
    notStartedCount,
    percent
  };
}

export function getDomainProgress(
  domainId: DomainId,
  progress: LearningProgressState
): ProgressStats {
  return calculateProgressStats(getDomainPrimaryLessonIds(domainId), progress);
}

export function getStageProgress(
  stage: StageDefinition,
  progress: LearningProgressState
): ProgressStats {
  return calculateProgressStats(getStageLessonIds(stage), progress);
}

export function getModuleProgress(
  mod: ModuleDefinition,
  progress: LearningProgressState
): ProgressStats {
  return calculateProgressStats(mod.lessonIds, progress);
}

export function getGlobalProgress(progress: LearningProgressState): ProgressStats {
  return calculateProgressStats(
    CURRICULUM_NODES.map((n) => n.id),
    progress
  );
}

/**
 * Recommends next logical implemented lessons based on:
 * 1. Currently in-progress lessons
 * 2. Implemented lessons whose implemented prerequisites are all completed
 * 3. Remaining unstarted implemented lessons in domain order
 */
export function getRecommendedNextLessons(
  progress: LearningProgressState,
  limit = 4,
  domainFilter?: DomainId
): CurriculumNode[] {
  const domainOrder = new Map<DomainId, number>(
    DOMAINS.map((d, idx) => [d.id, idx])
  );

  const candidates = CURRICULUM_NODES.filter(
    (node) =>
      node.status === "implemented" &&
      (!domainFilter || node.primaryDomainId === domainFilter) &&
      getLessonStatus(node.id, progress) !== "completed"
  );

  const inProgress = candidates.filter(
    (node) => getLessonStatus(node.id, progress) === "in_progress"
  );

  const readyToStart = candidates.filter((node) => {
    if (getLessonStatus(node.id, progress) === "in_progress") return false;
    return getMissingPrerequisites(node.id, progress).length === 0;
  });

  const fallbackRemaining = candidates.filter(
    (node) =>
      getLessonStatus(node.id, progress) !== "in_progress" &&
      getMissingPrerequisites(node.id, progress).length > 0
  );

  const sortByDomainOrder = (a: CurriculumNode, b: CurriculumNode) =>
    (domainOrder.get(a.primaryDomainId) ?? 99) -
    (domainOrder.get(b.primaryDomainId) ?? 99);

  const ordered = [
    ...inProgress.sort(sortByDomainOrder),
    ...readyToStart.sort(sortByDomainOrder),
    ...fallbackRemaining.sort(sortByDomainOrder)
  ];

  const seen = new Set<string>();
  const result: CurriculumNode[] = [];
  for (const item of ordered) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
    if (result.length >= limit) break;
  }
  return result;
}

export function getBookmarkedLessons(progress: LearningProgressState): CurriculumNode[] {
  return CURRICULUM_NODES.filter((n) => progress.lessons[n.id]?.bookmarked);
}

export function getRevisionLessons(progress: LearningProgressState): CurriculumNode[] {
  return CURRICULUM_NODES.filter((n) => progress.lessons[n.id]?.needsRevision);
}

export function getRecentLessons(
  progress: LearningProgressState,
  limit = 5
): CurriculumNode[] {
  return progress.recentLessonIds
    .map((id) => CURRICULUM_NODE_MAP[id])
    .filter((n): n is CurriculumNode => Boolean(n))
    .slice(0, limit);
}

export function getLessonHref(node: CurriculumNode): string {
  return `/learn/${node.id}`;
}
