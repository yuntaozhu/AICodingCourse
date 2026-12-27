export type NodeMarkStatus = "none" | "applied" | "question";

export interface ReaderProjectProfile {
  techStack: string;
  teamSize: string;
}

const PROFILE_KEY = "ce_blog_reader_profile_v1";
const MARKS_KEY = "ce_blog_node_marks_v1";
const PROFILE_EVENT = "ce:blog-reader-profile-updated";

export function loadReaderProjectProfile(): ReaderProjectProfile {
  if (typeof window === "undefined") {
    return { techStack: "Python / FastAPI", teamSize: "1–3 人小团队" };
  }
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ReaderProjectProfile>;
      return {
        techStack: parsed.techStack || "Python / FastAPI",
        teamSize: parsed.teamSize || "1–3 人小团队",
      };
    }
  } catch {
    /* ignore storage error */
  }
  return { techStack: "Python / FastAPI", teamSize: "1–3 人小团队" };
}

export function saveReaderProjectProfile(profile: ReaderProjectProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent(PROFILE_EVENT, { detail: profile }));
  } catch {
    /* ignore */
  }
}

export function subscribeReaderProjectProfile(
  cb: (profile: ReaderProjectProfile) => void
): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<ReaderProjectProfile>).detail;
    if (detail) cb(detail);
  };
  window.addEventListener(PROFILE_EVENT, handler);
  return () => window.removeEventListener(PROFILE_EVENT, handler);
}

export function loadNodeMarksForSlug(
  slug: string
): Record<string, NodeMarkStatus> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(MARKS_KEY);
    if (!raw) return {};
    const all = JSON.parse(raw) as Record<string, Record<string, NodeMarkStatus>>;
    return all[slug] ?? {};
  } catch {
    return {};
  }
}

export function saveNodeMarkForSlug(
  slug: string,
  nodeId: string,
  status: NodeMarkStatus
): Record<string, NodeMarkStatus> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(MARKS_KEY);
    const all = raw
      ? (JSON.parse(raw) as Record<string, Record<string, NodeMarkStatus>>)
      : {};
    const nextForSlug = { ...(all[slug] ?? {}) };
    if (status === "none") {
      delete nextForSlug[nodeId];
    } else {
      nextForSlug[nodeId] = status;
    }
    all[slug] = nextForSlug;
    window.localStorage.setItem(MARKS_KEY, JSON.stringify(all));
    return nextForSlug;
  } catch {
    return {};
  }
}
