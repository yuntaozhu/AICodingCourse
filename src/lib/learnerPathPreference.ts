import { LEARNER_PATHS, type LearnerPersonaId } from "@/data/courseCurriculum";

export type LearnerPathFilter = "all" | LearnerPersonaId;

/** Canonical key shared by CourseCatalogHome and Reveal CourseNavSidebar. */
const CANONICAL_KEY = "aicoding_selected_path_id";
/** Legacy Reveal-only key — read once for migration. */
const LEGACY_KEY = "cursor_course_learner_path_v1";

function isValidPath(raw: string | null): raw is LearnerPathFilter {
  if (!raw) return false;
  if (raw === "all") return true;
  return LEARNER_PATHS.some((p) => p.id === raw);
}

/**
 * Load the learner path filter across catalog ↔ slides.
 * Prefers canonical localStorage, then sessionStorage, then the legacy Reveal key.
 */
export function loadLearnerPathPreference(): LearnerPathFilter {
  if (typeof window === "undefined") return "all";
  try {
    const candidates = [
      window.localStorage.getItem(CANONICAL_KEY),
      window.sessionStorage.getItem(CANONICAL_KEY),
      window.localStorage.getItem(LEGACY_KEY),
    ];
    for (const candidate of candidates) {
      if (isValidPath(candidate)) return candidate;
    }
  } catch {
    // ignore storage failures
  }
  return "all";
}

/** Persist path preference so catalog and slides stay aligned. */
export function saveLearnerPathPreference(value: LearnerPathFilter): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CANONICAL_KEY, value);
    window.sessionStorage.setItem(CANONICAL_KEY, value);
    window.localStorage.removeItem(LEGACY_KEY);
  } catch {
    // ignore quota / private mode
  }
}
