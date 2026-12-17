/**
 * Curriculum repository — read-mostly access to catalog / module detail / quiz / blueprint /
 * participation. Thin adapter over `@/lib/apiClient` (no behavior change for writes) that adds
 * in-flight dedup + short TTL caching for idempotent GETs.
 */
import {
  fetchAllBlueprintsApi,
  fetchAuthorizedModuleDetail,
  fetchBlueprintDetailApi,
  fetchCatalog,
  fetchSanitizedQuiz,
  fetchThreeStateProgressApi,
  recordModuleParticipationApi,
  submitQuizAnswers,
} from "@/lib/apiClient";
import { createMemoCache } from "./cache";

const cache = createMemoCache(30_000);

export interface CurriculumRepository {
  getCatalog(): ReturnType<typeof fetchCatalog>;
  getModuleDetail(moduleId: string): ReturnType<typeof fetchAuthorizedModuleDetail>;
  getQuiz(moduleId: string): ReturnType<typeof fetchSanitizedQuiz>;
  submitQuiz(moduleId: string, answers: Record<string, number>): ReturnType<typeof submitQuizAnswers>;
  listBlueprints(): ReturnType<typeof fetchAllBlueprintsApi>;
  getBlueprint(moduleId: string): ReturnType<typeof fetchBlueprintDetailApi>;
  getThreeStateProgress(moduleId?: string): ReturnType<typeof fetchThreeStateProgressApi>;
  recordParticipation(
    payload: Parameters<typeof recordModuleParticipationApi>[0]
  ): ReturnType<typeof recordModuleParticipationApi>;
  /** Drop cached reads (call after sign-in/out or when you need fresh data). */
  invalidate(prefix?: string): void;
}

export const curriculumRepository: CurriculumRepository = {
  getCatalog: () => cache.get("catalog", () => fetchCatalog(), 5 * 60_000),
  getModuleDetail: (moduleId) =>
    cache.get(`module:${moduleId}`, () => fetchAuthorizedModuleDetail(moduleId)),
  getQuiz: (moduleId) => cache.get(`quiz:${moduleId}`, () => fetchSanitizedQuiz(moduleId)),
  submitQuiz: async (moduleId, answers) => {
    const result = await submitQuizAnswers(moduleId, answers);
    cache.invalidate("progress:");
    cache.invalidate(`quiz:${moduleId}`);
    return result;
  },
  listBlueprints: () => cache.get("blueprints", () => fetchAllBlueprintsApi()),
  getBlueprint: (moduleId) =>
    cache.get(`blueprint:${moduleId}`, () => fetchBlueprintDetailApi(moduleId)),
  getThreeStateProgress: (moduleId) =>
    cache.get(`progress:${moduleId ?? "*"}`, () => fetchThreeStateProgressApi(moduleId), 10_000),
  recordParticipation: async (payload) => {
    const result = await recordModuleParticipationApi(payload);
    cache.invalidate("progress:");
    return result;
  },
  invalidate: (prefix) => cache.invalidate(prefix),
};
