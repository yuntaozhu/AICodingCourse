import type { CourseSubView } from "@/components/course/CourseSystemApp";

export type WebsitePageRoute =
  | "home"
  | "courses"
  | "blog"
  | "cases"
  | "teens"
  | "teams"
  | "colophon"
  | "concepts"
  | "packs";

export type WebsiteViewMode =
  | "website"
  | "courses"
  | "course-detail"
  | "blog"
  | "blog-detail"
  | "cases"
  | "teens"
  | "teams"
  | "colophon"
  | "concepts"
  | "packs";

export type AppViewMode = WebsiteViewMode | "workspace" | "slides";

/**
 * Full `/app` deep-link state.
 * URL contract: `/app?view=<subView>&m=<moduleId>&u=<unitId>&spec=<templateSlug>&case=<caseId>`
 * plus legacy organ context params `organ` / `course` / `mode` (kept as-is).
 */
export interface WorkspaceRouteState {
  subView?: CourseSubView;
  moduleId?: string;
  unitId?: string;
  /** `spec` query param → project template slug. */
  templateSlug?: string;
  caseId?: string;
  organContext?: { organ?: string; course?: string; mode?: string };
  /** Raw `view` value that failed validation (so the shell can warn the user). */
  invalidView?: string;
}

export interface DetectedRoute {
  mode: AppViewMode;
  blogSlug?: string;
  blogPreview?: boolean;
  conceptSlug?: string;
  courseSlug?: string;
  organContext?: { organ?: string; course?: string; mode?: string };
  workspace?: WorkspaceRouteState;
}

const APP_SUB_VIEWS: readonly CourseSubView[] = [
  "catalog",
  "cases",
  "diagnosis",
  "module",
  "projects",
  "knowledge",
  "vault",
  "cohort",
  "instructor",
  "admin",
];

export function isCourseSubView(value: unknown): value is CourseSubView {
  return typeof value === "string" && (APP_SUB_VIEWS as readonly string[]).includes(value);
}

export function parseWorkspaceSearch(search: string): WorkspaceRouteState {
  const params = new URLSearchParams(search);
  const rawView = params.get("view") || undefined;
  const moduleId = params.get("m") || undefined;
  const unitId = params.get("u") || undefined;
  const templateSlug = params.get("spec") || undefined;
  const caseId = params.get("case") || undefined;
  const organ = params.get("organ") || undefined;
  const course = params.get("course") || undefined;
  const mode = params.get("mode") || undefined;

  const subView = isCourseSubView(rawView) ? rawView : undefined;
  return {
    subView: subView ?? (moduleId ? "module" : undefined),
    moduleId,
    unitId,
    templateSlug,
    caseId,
    organContext: organ || course || mode ? { organ, course, mode } : undefined,
    invalidView: rawView && !subView ? rawView : undefined,
  };
}

export interface BuildAppPathInput {
  subView?: CourseSubView;
  moduleId?: string;
  unitId?: string;
  templateSlug?: string;
  caseId?: string;
  /** Extra raw query string (e.g. legacy `organ=..&course=..`). Leading `?` optional. */
  queryParams?: string;
}

export function buildAppPath(input: BuildAppPathInput = {}): string {
  const params = new URLSearchParams(input.queryParams?.replace(/^\?/, "") ?? "");
  if (input.subView) params.set("view", input.subView);
  if (input.moduleId) params.set("m", input.moduleId);
  if (input.unitId) params.set("u", input.unitId);
  if (input.templateSlug) params.set("spec", input.templateSlug);
  if (input.caseId) params.set("case", input.caseId);
  const qs = params.toString();
  return qs ? `/app?${qs}` : "/app";
}

export const WEBSITE_PAGE_PATHS: Record<WebsitePageRoute, string> = {
  home: "/",
  courses: "/courses",
  blog: "/blog",
  cases: "/cases",
  teens: "/teens",
  teams: "/teams",
  colophon: "/colophon",
  concepts: "/concepts",
  packs: "/packs",
};

/** Persist Hub filter query (`type/kind/q/series/tag`) across detail/colophon round-trips. */
export const BLOG_HUB_SEARCH_STORAGE_KEY = "aicoding.blogHubSearch";

export function readStoredBlogHubSearch(): string {
  if (typeof window === "undefined") return "";
  try {
    return (sessionStorage.getItem(BLOG_HUB_SEARCH_STORAGE_KEY) || "").replace(/^\?/, "").trim();
  } catch {
    return "";
  }
}

export function writeStoredBlogHubSearch(qs: string): void {
  if (typeof window === "undefined") return;
  const cleaned = qs.replace(/^\?/, "").trim();
  try {
    if (cleaned) sessionStorage.setItem(BLOG_HUB_SEARCH_STORAGE_KEY, cleaned);
    else sessionStorage.removeItem(BLOG_HUB_SEARCH_STORAGE_KEY);
  } catch {
    /* private mode / quota */
  }
}

const PREFIX_ROUTE_RULES: Array<{ prefix: string; mode: WebsiteViewMode }> = [
  { prefix: "/cases", mode: "cases" },
  { prefix: "/teens", mode: "teens" },
  { prefix: "/teams", mode: "teams" },
  { prefix: "/colophon", mode: "colophon" },
  { prefix: "/concepts", mode: "concepts" },
  { prefix: "/packs", mode: "packs" },
];

export function buildWebsitePath(page: WebsitePageRoute): string {
  return WEBSITE_PAGE_PATHS[page] ?? "/";
}

export function isWebsiteViewMode(mode: AppViewMode): mode is WebsiteViewMode {
  return mode !== "workspace" && mode !== "slides";
}

export function resolveNavPage(mode: WebsiteViewMode): WebsitePageRoute {
  if (mode === "course-detail") return "courses";
  if (mode === "blog-detail") return "blog";
  if (mode === "website") return "home";
  return mode;
}

export function detectInitialRoute(): DetectedRoute {
  if (typeof window === "undefined") return { mode: "website" };
  if (window.location.hash.startsWith("#/")) {
    return { mode: "slides" };
  }

  const path = window.location.pathname;
  if (path.startsWith("/app")) {
    const workspace = parseWorkspaceSearch(window.location.search);
    return {
      mode: "workspace",
      organContext: workspace.organContext,
      workspace,
    };
  }

  if (path.startsWith("/courses/")) {
    const slug = decodeURIComponent(path.slice("/courses/".length).replace(/\/+$/, ""));
    if (slug) return { mode: "course-detail", courseSlug: slug };
    return { mode: "courses" };
  }
  if (path === "/courses" || path === "/courses/") {
    return { mode: "courses" };
  }

  if (path.startsWith("/blog/")) {
    const slug = decodeURIComponent(path.slice("/blog/".length).replace(/\/+$/, ""));
    const preview = new URLSearchParams(window.location.search).get("preview") === "1";
    if (slug) return { mode: "blog-detail", blogSlug: slug, blogPreview: preview };
    return { mode: "blog" };
  }
  if (path === "/blog" || path === "/blog/") {
    return { mode: "blog" };
  }

  if (path === "/colophon" || path === "/colophon/") {
    return { mode: "colophon" };
  }

  if (path.startsWith("/concepts/")) {
    const slug = decodeURIComponent(path.slice("/concepts/".length).replace(/\/+$/, ""));
    return { mode: "concepts", conceptSlug: slug || undefined };
  }
  if (path === "/concepts" || path === "/concepts/") {
    return { mode: "concepts" };
  }

  if (path.startsWith("/packs/") || path === "/packs") {
    return { mode: "packs" };
  }

  const matchedPrefix = PREFIX_ROUTE_RULES.find((rule) => path.startsWith(rule.prefix));
  if (matchedPrefix) {
    return { mode: matchedPrefix.mode };
  }

  return { mode: "website" };
}
