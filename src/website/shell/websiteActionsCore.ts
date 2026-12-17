import { createContext, useContext } from "react";
import type { CourseSubView } from "@/components/course/CourseSystemApp";
import type { ProjectIntakePrefillPayload } from "@/data/projectCustomStore";
import type { WebsitePageRoute } from "./routeRegistry";

export interface WorkspaceEnterOptions {
  subView?: CourseSubView;
  templateSlug?: string;
  caseId?: string;
  unitId?: string;
  queryParams?: string;
}

/**
 * A command to replay after a blocking interruption (typically login).
 * Serializable on purpose so it can also travel over the `app:open-login` window event.
 */
export type AppResumeAction =
  | { type: "navigatePage"; page: WebsitePageRoute; anchorId?: string }
  | { type: "openBlogPost"; slug: string; preview?: boolean }
  | { type: "enterWorkspace"; moduleId?: string; options?: WorkspaceEnterOptions }
  | { type: "enterProjects"; templateSlug?: string }
  | { type: "openBilling" };

export interface OpenLoginOptions {
  /** Path (pathname + search) to restore after the login flow finishes. */
  returnTo?: string;
  /** Command to replay once the session becomes available. */
  resume?: AppResumeAction;
}

export interface WebsiteActions {
  navigatePage: (page: WebsitePageRoute) => void;
  /** Navigate to `page`, then scroll to `anchorId` once the target page has mounted. */
  navigateToAnchor: (page: WebsitePageRoute, anchorId: string) => void;
  openCourseDetail: (slug: string) => void;
  openBlogPost: (slug: string, preview?: boolean) => void;
  enterWorkspace: (moduleId?: string, options?: WorkspaceEnterOptions) => void;
  enterPersonalVault: () => void;
  enterProjects: (templateSlug?: string) => void;
  enterCaseStudio: (caseId?: string) => void;
  enterDiagnosis: () => void;
  enterCohortPanel: () => void;
  enterInstructorCockpit: () => void;
  enterAdminConsole: () => void;
  enterSlides: (moduleId?: string) => void;
  startCustomProject: (prefill?: ProjectIntakePrefillPayload) => void;
  openBilling: () => void;
  openInquiry: () => void;
  openLogin: (mode?: "login" | "register", options?: OpenLoginOptions) => void;

  /** Anchor element id waiting to be scrolled into view by the shell after the page mounts. */
  pendingAnchorId: string | null;
  /** Called by the shell once the anchor has been scrolled to (or given up on). */
  consumePendingAnchor: (anchorId?: string) => void;
  /** Where to go back to after an interruption (login, billing...). */
  returnTo: string | null;
  setReturnTo: (path: string | null) => void;
  /** Command queued to run after login succeeds. */
  resumeAction: AppResumeAction | null;
  setResumeAction: (action: AppResumeAction | null) => void;
}

/** `WebsiteActions` evolved into the app-wide command bus. */
export type AppCommandBus = WebsiteActions;

export const WebsiteActionsContext = createContext<WebsiteActions | null>(null);
export const AppCommandBusContext = WebsiteActionsContext;

export function useOptionalWebsiteActions(): WebsiteActions | null {
  return useContext(WebsiteActionsContext);
}

export function useWebsiteActions(): WebsiteActions {
  const ctx = useContext(WebsiteActionsContext);
  if (!ctx) {
    throw new Error("useWebsiteActions must be used within WebsiteActionsProvider");
  }
  return ctx;
}

export const useOptionalAppCommandBus = useOptionalWebsiteActions;
export const useAppCommandBus = useWebsiteActions;
