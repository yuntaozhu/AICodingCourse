/**
 * Repository layer over `@/lib/apiClient`.
 *
 *   import { curriculumRepository, workspaceRepository, prefetchModule } from "@/lib/repositories";
 *
 * apiClient exports are unchanged (existing imports keep working); migrate call sites
 * progressively. Not re-exported from apiClient on purpose: repositories import apiClient,
 * so a back-export would create an import cycle.
 */
export { curriculumRepository, type CurriculumRepository } from "./curriculumRepository";
export { workspaceRepository, type WorkspaceRepository } from "./workspaceRepository";
export { prefetchModule, type PrefetchModuleOptions } from "./prefetchModule";
export { createMemoCache, currentCacheScope, type MemoCache } from "./cache";

import { curriculumRepository } from "./curriculumRepository";
import { workspaceRepository } from "./workspaceRepository";

/** Clear every repository cache (call on sign-in / sign-out). */
export function clearRepositoryCaches(): void {
  curriculumRepository.invalidate();
  workspaceRepository.invalidate();
}
