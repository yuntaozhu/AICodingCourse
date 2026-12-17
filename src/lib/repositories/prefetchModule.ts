/**
 * prefetchModule — warm everything a learner is likely to need when opening a module:
 *   - slides chunk (`slideModuleRegistry`)          [default on]
 *   - authorized module detail (curriculumRepository) [default on, only when signed in]
 *   - sanitized quiz                                 [default off]
 *
 * Fire-and-forget: never throws, safe to call from hover/focus handlers.
 */
import { isUserSignedIn } from "@/lib/authTokenStore";
import { curriculumRepository } from "./curriculumRepository";

export interface PrefetchModuleOptions {
  slides?: boolean;
  detail?: boolean;
  quiz?: boolean;
}

export function prefetchModule(moduleId: string, options: PrefetchModuleOptions = {}): void {
  const { slides = true, detail = true, quiz = false } = options;
  if (!moduleId) return;

  if (slides) {
    // Dynamic import keeps the registry (and slide chunks) out of callers' static graph.
    void import("@/slides/slideModuleRegistry")
      .then((reg) => {
        if (reg.hasSlideModule(moduleId)) reg.prefetchSlideModule(moduleId);
      })
      .catch(() => {});
  }

  if (isUserSignedIn()) {
    if (detail) void curriculumRepository.getModuleDetail(moduleId).catch(() => {});
    if (quiz) void curriculumRepository.getQuiz(moduleId).catch(() => {});
  }
}
