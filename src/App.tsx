import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import type { CourseSubView } from "@/components/course/CourseSystemApp";
import BillingModal from "@/components/lms/BillingModal";
import EmailLoginModal from "@/components/lms/EmailLoginModal";
import { useAuth } from "@/context/authContextCore";
import WebsiteShell from "@/website/shell/WebsiteShell";
import type {
  AppResumeAction,
  OpenLoginOptions,
  WebsiteActions,
} from "@/website/shell/websiteActionsCore";
import {
  buildAppPath,
  buildWebsitePath,
  readStoredBlogHubSearch,
  writeStoredBlogHubSearch,
  detectInitialRoute,
  isWebsiteViewMode,
  resolveNavPage,
  type AppViewMode,
  type DetectedRoute,
  type WebsitePageRoute,
} from "@/website/shell/routeRegistry";
import AppNoticeProvider from "@/shared/ui/AppNotice";
import { useAppNotice } from "@/shared/ui/appNoticeCore";
import { runWithViewTransition } from "@/website/shared/hooks/useViewTransitionNavigate";
import type { BlogPostRecord } from "@/data/blogPosts";
import { AUTHOR_PROFILE_CONFIG } from "@/data/blogAuthorAndFeatured";
import { getCourseBySlug } from "@/data/coursesCatalogData";
import {
  clearPendingVaultClip,
  loadPendingVaultClip,
} from "@/data/personalVaultStore";
import { clearRevealReturnContext, peekRevealReturnContext } from "@/data/revealReturnContext";
import {
  clearPendingProjectDraft,
  loadPendingProjectDraft,
  saveProjectIntakePrefill,
  type ProjectIntakePrefillPayload,
} from "@/data/projectCustomStore";
import { analyzeProposalDraftApi, upsertPersonalVaultItemApi } from "@/lib/apiClient";
import { drainOfflineQueue, runAfterWriteSuccess } from "@/lib/offlineQueue";
import { syncRouteSeoMetadata } from "@/lib/seoMeta";
import { syncPendingLocalVaultItems } from "@/lib/vaultClipClient";

const OfficialHomePage = lazy(() => import("@/website/features/home/OfficialHomePage"));
const CoursesCatalogPage = lazy(() => import("@/website/features/courses/CoursesCatalogPage"));
const CourseDetailPage = lazy(() => import("@/website/features/courses/CourseDetailPage"));
const BlogHubPage = lazy(() => import("@/website/features/blog/hub/BlogHubPage"));
const BlogPostDetailPage = lazy(() => import("@/website/features/blog/detail/BlogPostDetailPage"));
const CaseLibraryPage = lazy(() => import("@/website/features/cases/CaseLibraryPage"));
const TeensLandingPage = lazy(() => import("@/website/features/landings/TeensLandingPage"));
const TeamsLandingPage = lazy(() => import("@/website/features/landings/TeamsLandingPage"));
const ColophonPage = lazy(() => import("@/website/features/blog/trust/ColophonPage"));
const ConceptsIndexPage = lazy(() => import("@/website/features/blog/concepts/ConceptsIndexPage"));
const PacksIndexPage = lazy(() => import("@/website/features/blog/packs/PacksIndexPage"));
const CourseSystemApp = lazy(() => import("@/components/course/CourseSystemApp"));
const Presentation = lazy(() => import("@/components/Presentation"));

type SlidesDeckModule = import("@/slides/slideModuleRegistry").SlidesDeck;

function RouteFallback({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={
        dark
          ? "flex h-screen w-screen items-center justify-center bg-[#020205] text-slate-400"
          : "flex min-h-[50vh] w-full items-center justify-center bg-[#F8FAFC] text-slate-500"
      }
    >
      <p className="text-sm tracking-wide">加载中…</p>
    </div>
  );
}

function LazyRoute({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <Suspense fallback={<RouteFallback dark={dark} />}>{children}</Suspense>;
}

/** Queued login-resume commands older than this are discarded (user abandoned the flow). */
const RESUME_ACTION_TTL_MS = 10 * 60 * 1000;

function currentLocationPath(): string {
  if (typeof window === "undefined") return "/";
  return `${window.location.pathname}${window.location.search}`;
}

function AppContent() {
  const { session, ensureFirebase } = useAuth();
  const notice = useAppNotice();
  const [initialRoute] = useState<DetectedRoute>(() => detectInitialRoute());
  const [appMode, setAppMode] = useState<AppViewMode>(initialRoute.mode);
  const [activeCourseSlug, setActiveCourseSlug] = useState<string>(initialRoute.courseSlug || "");
  const [activeBlogSlug, setActiveBlogSlug] = useState<string>(initialRoute.blogSlug || "");
  const [activeBlogPreview, setActiveBlogPreview] = useState<boolean>(
    Boolean(initialRoute.blogPreview)
  );
  const [activeBlogPostForSeo, setActiveBlogPostForSeo] = useState<BlogPostRecord | undefined>(
    undefined
  );

  const [workspaceModuleId, setWorkspaceModuleId] = useState<string | undefined>(
    initialRoute.workspace?.moduleId
  );
  const [workspaceSubView, setWorkspaceSubView] = useState<CourseSubView | undefined>(
    initialRoute.workspace?.subView
  );
  const [workspaceUnitId, setWorkspaceUnitId] = useState<string | undefined>(
    initialRoute.workspace?.unitId
  );
  const [workspaceTemplateSlug, setWorkspaceTemplateSlug] = useState<string | undefined>(
    initialRoute.workspace?.templateSlug
  );
  const [workspaceCaseId, setWorkspaceCaseId] = useState<string | undefined>(
    initialRoute.workspace?.caseId
  );
  const [workspaceVaultItemId, setWorkspaceVaultItemId] = useState<string | undefined>(undefined);
  const [workspaceOrganContext, setWorkspaceOrganContext] = useState<
    { organ?: string; course?: string; mode?: string } | undefined
  >(initialRoute.organContext);
  /** Bumped on popstate so CourseSystemApp remounts and fully restores deep-link state. */
  const [workspaceRestoreSeq, setWorkspaceRestoreSeq] = useState(0);
  const [billingOpen, setBillingOpen] = useState(false);
  const [emailLoginOpen, setEmailLoginOpen] = useState(false);

  // Firebase is deferred on marketing pages; load it once the user enters /app.
  useEffect(() => {
    if (appMode === "workspace") void ensureFirebase().catch(() => undefined);
  }, [appMode, ensureFirebase]);
  const [emailLoginMode, setEmailLoginMode] = useState<"login" | "register">("login");

  // AppCommandBus transient state: anchor scroll target, return path, login-resume command.
  const [pendingAnchorId, setPendingAnchorId] = useState<string | null>(null);
  const [returnTo, setReturnToState] = useState<string | null>(null);
  const [resumeAction, setResumeActionState] = useState<AppResumeAction | null>(null);
  const returnToRef = useRef<string | null>(null);
  const resumeRef = useRef<{ action: AppResumeAction; at: number } | null>(null);

  const setReturnTo = useCallback((path: string | null) => {
    returnToRef.current = path;
    setReturnToState(path);
  }, []);
  const setResumeAction = useCallback((action: AppResumeAction | null) => {
    resumeRef.current = action ? { action, at: Date.now() } : null;
    setResumeActionState(action);
  }, []);
  const consumePendingAnchor = useCallback((anchorId?: string) => {
    setPendingAnchorId((prev) => (!anchorId || prev === anchorId ? null : prev));
  }, []);
  const [pendingRevealTarget, setPendingRevealTarget] = useState<{
    h: number;
    v?: number;
  } | null>(null);
  const [slidesDeck, setSlidesDeck] = useState<SlidesDeckModule | null>(null);

  // Resume pending Blog/Unit clip + project draft after login — clear only on write success.
  // Also drain any previously failed OfflineQueue items for the same kinds.
  useEffect(() => {
    if (!session?.user?.id) return;
    let cancelled = false;

    const openProjectsWorkspace = () => {
      setWorkspaceSubView("projects");
      if (typeof window !== "undefined") {
        window.history.pushState(null, "", buildAppPath({ subView: "projects" }));
        window.scrollTo({ top: 0 });
      }
      setAppMode("workspace");
    };

    void (async () => {
      const pendingClip = loadPendingVaultClip();
      if (pendingClip && !cancelled) {
        await runAfterWriteSuccess({
          kind: "vault_clip",
          id: pendingClip.id || `vault-${pendingClip.sourceId || "clip"}`,
          payload: pendingClip,
          write: (clip) => upsertPersonalVaultItemApi(clip),
          onSuccess: () => {
            clearPendingVaultClip();
            notice.success("专栏摘录已同步到我的知识库。");
          },
          onFailure: () => {
            notice.warn("专栏摘录同步失败，登录态下可稍后重试；草稿仍保留。");
          },
        });
      }

      const pendingProject = loadPendingProjectDraft();
      if (pendingProject && !cancelled) {
        await runAfterWriteSuccess({
          kind: "project_draft",
          id: `project-${pendingProject.sourceArticleSlug || "draft"}`,
          payload: pendingProject,
          write: (draft) =>
            analyzeProposalDraftApi({
              title: draft.title,
              projectGoal: draft.projectGoal,
              backgroundLevel: draft.backgroundLevel,
              expectedOutcome: draft.expectedOutcome,
              sourceArticleSlug: draft.sourceArticleSlug,
            }),
          onSuccess: () => {
            clearPendingProjectDraft();
            openProjectsWorkspace();
            notice.success("项目草稿已提交分析，已为你打开实操工作台。");
          },
          onFailure: () => {
            notice.warn("项目草稿自动分析失败，草稿仍保留，请进入实操工作台重新提交。");
          },
        });
      }

      if (cancelled) return;
      void syncPendingLocalVaultItems().then((count) => {
        if (count > 0 && !cancelled) {
          notice.success(`已将本地暂存的 ${count} 条个人笔记同步至云端。`);
        }
      });

      const drain = await drainOfflineQueue([
        {
          kind: "vault_clip",
          write: (payload) =>
            upsertPersonalVaultItemApi(
              payload as Parameters<typeof upsertPersonalVaultItemApi>[0]
            ),
          onSuccess: () => {
            clearPendingVaultClip();
            notice.success("已重试同步离线专栏摘录。");
          },
        },
        {
          kind: "project_draft",
          write: (payload) => {
            const draft = payload as {
              title?: string;
              projectGoal: string;
              backgroundLevel: "non_tech" | "beginner" | "engineer";
              expectedOutcome?: string;
              sourceArticleSlug?: string;
            };
            return analyzeProposalDraftApi({
              title: draft.title,
              projectGoal: draft.projectGoal,
              backgroundLevel: draft.backgroundLevel,
              expectedOutcome: draft.expectedOutcome,
              sourceArticleSlug: draft.sourceArticleSlug,
            });
          },
          onSuccess: () => {
            clearPendingProjectDraft();
            openProjectsWorkspace();
            notice.success("已重试提交离线项目草稿。");
          },
        },
      ]);
      if (!cancelled && drain.failed > 0) {
        notice.warn(`仍有 ${drain.failed} 条离线草稿同步失败，可稍后重试。`);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, notice]);

  // Warn once when the initial /app deep link carried an unknown `view`.
  useEffect(() => {
    const invalid = initialRoute.workspace?.invalidView;
    if (invalid) {
      notice.warn(`链接中的视图「${invalid}」无效，已为你打开默认页面。`);
    }
  }, [initialRoute, notice]);

  // Sync route SEO metadata & JSON-LD
  useEffect(() => {
    const pathname = typeof window !== "undefined" ? window.location.pathname : "/";
    if (appMode === "blog-detail" && activeBlogPostForSeo) {
      syncRouteSeoMetadata({
        title: `${activeBlogPostForSeo.title} · ${AUTHOR_PROFILE_CONFIG.displayName}`,
        description: activeBlogPostForSeo.summary,
        pathname,
        blogPost: activeBlogPostForSeo,
      });
      return;
    }
    if (appMode === "blog") {
      syncRouteSeoMetadata({
        title: `公开专栏 · Coding Everything · ${AUTHOR_PROFILE_CONFIG.displayName}`,
        description: "持续更新 AI Coding 工程实践长文、案例实录视频、读者问答与可收藏知识条目。",
        pathname: "/blog",
      });
      return;
    }
    if (appMode === "course-detail") {
      const course = getCourseBySlug(activeCourseSlug);
      if (course) {
        syncRouteSeoMetadata({
          title: `${course.title} · Coding Everything 课程体系`,
          description: course.intro,
          pathname,
          course: {
            title: course.title,
            subtitle: course.tagline,
            oneLiner: course.intro,
            slug: course.slug,
            durationOrScope: course.cadence,
          },
        });
        return;
      }
    }
    if (appMode === "courses") {
      syncRouteSeoMetadata({
        title: `课程体系 · 第二外脑六大功能区与 12 门专题课 · ${AUTHOR_PROFILE_CONFIG.displayName}`,
        description:
          "用 Coding Everything 重塑第二外脑：覆盖核心、五官、躯干、左脑、双手与意志六大功能区的 12 门实战课与 1 套工程底座。",
        pathname: "/courses",
      });
      return;
    }
    syncRouteSeoMetadata({
      title: "Coding Everything · AI 学习工作台 · 把阅读与实操记成可带走的个人知识资产",
      description: AUTHOR_PROFILE_CONFIG.tagline,
      pathname,
    });
  }, [appMode, activeBlogPostForSeo, activeCourseSlug]);

  // Load Reveal deck only when entering slides mode
  useEffect(() => {
    if (appMode !== "slides" || slidesDeck) return;
    let cancelled = false;
    void import("@/slides/slideModuleRegistry").then((reg) => reg.loadSlidesDeck()).then((mod) => {
      if (!cancelled) setSlidesDeck(mod);
    });
    return () => {
      cancelled = true;
    };
  }, [appMode, slidesDeck]);

  // Release the slides deck (all slide component refs + nav metadata) when leaving the
  // presentation view. The dynamic import is re-resolved on next entry.
  useEffect(() => {
    if (appMode !== "slides") return;
    return () => {
      setSlidesDeck(null);
      setPendingRevealTarget(null);
      void import("@/slides/slideModuleRegistry").then((reg) => reg.releaseSlidesDeck());
    };
  }, [appMode]);

  const handleOpenCourseSystem = (
    moduleId?: string,
    subView?: CourseSubView,
    options?: {
      templateSlug?: string;
      caseId?: string;
      unitId?: string;
      queryParams?: string;
      vaultItemId?: string;
    }
  ) => {
    setWorkspaceModuleId(moduleId);
    setWorkspaceSubView(subView);
    setWorkspaceUnitId(options?.unitId);
    setWorkspaceTemplateSlug(options?.templateSlug);
    setWorkspaceCaseId(options?.caseId);
    setWorkspaceVaultItemId(options?.vaultItemId);
    if (options?.queryParams) {
      const params = new URLSearchParams(options.queryParams);
      setWorkspaceOrganContext({
        organ: params.get("organ") || undefined,
        course: params.get("course") || undefined,
        mode: params.get("mode") || undefined,
      });
    } else {
      setWorkspaceOrganContext(undefined);
    }
    if (typeof window !== "undefined") {
      const targetUrl = buildAppPath({
        subView,
        moduleId,
        unitId: options?.unitId,
        templateSlug: options?.templateSlug,
        caseId: options?.caseId,
        queryParams: options?.queryParams,
      });
      if (
        window.location.hash.startsWith("#/") ||
        `${window.location.pathname}${window.location.search}` !== targetUrl
      ) {
        window.history.pushState(null, "", targetUrl);
      }
      window.scrollTo({ top: 0 });
    }
    setAppMode("workspace");
  };

  const handleOpenCourseDetail = (slug: string) => {
    const targetPath = `/courses/${encodeURIComponent(slug)}`;
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", targetPath);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    runWithViewTransition(() => {
      setActiveCourseSlug(slug);
      setAppMode("course-detail");
    });
  };

  const handleOpenBlogPost = (slug: string, preview = false) => {
    const targetPath = `/blog/${encodeURIComponent(slug)}${preview ? "?preview=1" : ""}`;
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", targetPath);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    runWithViewTransition(() => {
      setActiveBlogSlug(slug);
      setActiveBlogPreview(preview);
      setActiveBlogPostForSeo(undefined);
      setAppMode("blog-detail");
    });
  };

  /** Restore view state from a URL (popstate / post-login returnTo). */
  const applyDetectedRoute = useCallback(
    (next: DetectedRoute) => {
      setAppMode(next.mode);
      if (next.blogSlug) setActiveBlogSlug(next.blogSlug);
      if (next.courseSlug) setActiveCourseSlug(next.courseSlug);
      setActiveBlogPreview(Boolean(next.blogPreview));
      setPendingAnchorId(null);
      setWorkspaceOrganContext(next.organContext);
      if (next.mode === "workspace") {
        const ws = next.workspace;
        setWorkspaceModuleId(ws?.moduleId);
        setWorkspaceSubView(ws?.subView);
        setWorkspaceUnitId(ws?.unitId);
        setWorkspaceTemplateSlug(ws?.templateSlug);
        setWorkspaceCaseId(ws?.caseId);
        setWorkspaceRestoreSeq((seq) => seq + 1);
        if (ws?.invalidView) {
          notice.warn(`链接中的视图「${ws.invalidView}」无效，已为你打开默认页面。`);
        }
      }
    },
    [notice]
  );

  /** Open the login modal, remembering where to return and what to resume after success. */
  const openLoginWithContext = useCallback(
    (mode: "login" | "register" = "login", options?: OpenLoginOptions) => {
      setEmailLoginMode(mode);
      setEmailLoginOpen(true);
      setReturnTo(options?.returnTo ?? currentLocationPath());
      if (options?.resume) setResumeAction(options.resume);
    },
    [setReturnTo, setResumeAction]
  );

  // Always points at the latest command bus so window-event bridges never use stale closures.
  const websiteActionsRef = useRef<WebsiteActions | null>(null);

  useEffect(() => {
    const handleOpenBilling = () => setBillingOpen(true);
    const handleOpenLogin = (ev: Event) => {
      const customEv = ev as CustomEvent<
        { mode?: "login" | "register" } & OpenLoginOptions
      >;
      openLoginWithContext(customEv.detail?.mode === "register" ? "register" : "login", {
        returnTo: customEv.detail?.returnTo,
        resume: customEv.detail?.resume,
      });
    };
    const handleOpenRegister = () => {
      openLoginWithContext("register");
    };
    const handleNavigateAnchorEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<{ page?: WebsitePageRoute; anchorId?: string }>;
      if (customEv.detail?.page && customEv.detail?.anchorId) {
        websiteActionsRef.current?.navigateToAnchor(customEv.detail.page, customEv.detail.anchorId);
      }
    };
    const handleNavigatePageEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<{ page?: WebsitePageRoute }>;
      if (customEv.detail?.page) {
        websiteActionsRef.current?.navigatePage(customEv.detail.page);
      }
    };
    const handleEnterWorkspaceEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<{
        moduleId?: string;
        subView?: CourseSubView;
        templateSlug?: string;
      }>;
      websiteActionsRef.current?.enterWorkspace(customEv.detail?.moduleId, {
        subView: customEv.detail?.subView,
        templateSlug: customEv.detail?.templateSlug,
      });
    };
    const handleOpenVault = (ev: Event) => {
      const customEv = ev as CustomEvent<{ itemId?: string }>;
      handleOpenCourseSystem(undefined, "vault", {
        vaultItemId: customEv.detail?.itemId,
      });
    };
    const handleOpenBlogPostEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<{ slug?: string; preview?: boolean }>;
      if (customEv.detail?.slug) {
        handleOpenBlogPost(customEv.detail.slug, Boolean(customEv.detail.preview));
      }
    };
    const handlePopState = () => {
      applyDetectedRoute(detectInitialRoute());
    };
    window.addEventListener("app:navigate-anchor", handleNavigateAnchorEvent);
    window.addEventListener("app:navigate-page", handleNavigatePageEvent);
    window.addEventListener("app:enter-workspace", handleEnterWorkspaceEvent);
    const handleOpenInquiry = () => {
      websiteActionsRef.current?.openInquiry();
    };
    window.addEventListener("app:open-billing", handleOpenBilling);
    window.addEventListener("app:open-inquiry", handleOpenInquiry);
    window.addEventListener("app:open-login", handleOpenLogin);
    window.addEventListener("app:open-register", handleOpenRegister);
    window.addEventListener("app:open-vault", handleOpenVault);
    window.addEventListener("app:open-blog-post", handleOpenBlogPostEvent);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("app:navigate-anchor", handleNavigateAnchorEvent);
      window.removeEventListener("app:navigate-page", handleNavigatePageEvent);
      window.removeEventListener("app:enter-workspace", handleEnterWorkspaceEvent);
      window.removeEventListener("app:open-billing", handleOpenBilling);
      window.removeEventListener("app:open-inquiry", handleOpenInquiry);
      window.removeEventListener("app:open-login", handleOpenLogin);
      window.removeEventListener("app:open-register", handleOpenRegister);
      window.removeEventListener("app:open-vault", handleOpenVault);
      window.removeEventListener("app:open-blog-post", handleOpenBlogPostEvent);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [applyDetectedRoute, openLoginWithContext]);

  const handleSwitchToReveal = (target: {
    moduleId?: string;
    labId?: string;
    slideId?: string;
    slideOffset?: number;
  }) => {
    // Any new Reveal entry resets stale return context; flows that want a return path
    // (quiz remediation) save it right after calling this.
    clearRevealReturnContext();
    if (typeof window !== "undefined" && !window.location.hash.startsWith("#/")) {
      window.history.pushState(null, "", `${window.location.pathname}#/`);
    }
    void import("@/slides/slideModuleRegistry").then((reg) => reg.loadSlidesDeck()).then((deck) => {
      setSlidesDeck(deck);
      setPendingRevealTarget(deck.resolveRevealJump(target));
      setAppMode("slides");
    });
  };

  const handleNavigateWebsitePage = (
    page: WebsitePageRoute,
    navOptions?: { scrollTop?: boolean }
  ) => {
    let targetPath = buildWebsitePath(page);
    // Hub filters: prefer a freshly pushed `/blog?…` (e.g. wikilink search),
    // otherwise restore the last session filters when returning from detail/colophon/nav.
    if (page === "blog" && typeof window !== "undefined") {
      const onHubIndex =
        window.location.pathname === "/blog" || window.location.pathname === "/blog/";
      const currentQs = window.location.search.replace(/^\?/, "").trim();
      if (onHubIndex && currentQs) {
        writeStoredBlogHubSearch(currentQs);
        targetPath = `/blog?${currentQs}`;
      } else {
        const saved = readStoredBlogHubSearch();
        if (saved) targetPath = `/blog?${saved}`;
      }
    }
    const nextMode: AppViewMode = page === "home" ? "website" : page;
    // A plain page navigation supersedes any anchor that has not been consumed yet.
    if (!navOptions || navOptions.scrollTop !== false) {
      setPendingAnchorId(null);
    }
    if (typeof window !== "undefined") {
      const pathChanged =
        window.location.hash.startsWith("#/") ||
        `${window.location.pathname}${window.location.search}` !== targetPath;
      if (pathChanged) {
        window.history.pushState(null, "", targetPath);
      }
      if (navOptions?.scrollTop !== false) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
    runWithViewTransition(() => {
      setAppMode(nextMode);
    });
  };

  /**
   * Navigate to `page` and scroll to `anchorId` after the page mounts.
   * The anchor is stored as `pendingAnchorId` and consumed by WebsiteShell (no timers).
   */
  const handleNavigateToAnchor = (page: WebsitePageRoute, anchorId: string) => {
    setPendingAnchorId(anchorId);
    const targetMode: AppViewMode = page === "home" ? "website" : page;
    const alreadyThere =
      appMode === targetMode &&
      (typeof window === "undefined" || !window.location.hash.startsWith("#/"));
    if (!alreadyThere) {
      handleNavigateWebsitePage(page, { scrollTop: false });
      // Reset instantly so the smooth anchor scroll starts from the top of the new page.
      if (typeof window !== "undefined") window.scrollTo({ top: 0 });
    }
  };

  const handleGoOfficialHome = () => {
    handleNavigateWebsitePage("home");
  };

  const handleStartCustomProjectFromWebsite = (prefill?: ProjectIntakePrefillPayload) => {
    if (prefill) {
      saveProjectIntakePrefill(prefill);
    }
    handleNavigateToAnchor("home", "custom-project");
  };

  const handleOpenInquiryFromWebsite = () => {
    handleNavigateToAnchor("home", "inquiry");
  };

  /** Replay a command queued before login (see AppResumeAction). */
  const runResumeAction = (action: AppResumeAction) => {
    switch (action.type) {
      case "navigatePage":
        if (action.anchorId) handleNavigateToAnchor(action.page, action.anchorId);
        else handleNavigateWebsitePage(action.page);
        return;
      case "openBlogPost":
        handleOpenBlogPost(action.slug, Boolean(action.preview));
        return;
      case "enterWorkspace":
        handleOpenCourseSystem(
          action.moduleId,
          action.options?.subView ?? (action.moduleId ? "module" : "catalog"),
          action.options
        );
        return;
      case "enterProjects":
        handleOpenCourseSystem(undefined, "projects", { templateSlug: action.templateSlug });
        return;
      case "openBilling":
        setBillingOpen(true);
        return;
    }
  };

  // After login succeeds: replay the queued command, or restore the saved returnTo path.
  useEffect(() => {
    if (!session?.user?.id) return;
    const queued = resumeRef.current;
    const savedReturnTo = returnToRef.current;
    if (!queued && !savedReturnTo) return;
    setResumeAction(null);
    setReturnTo(null);

    if (queued && Date.now() - queued.at <= RESUME_ACTION_TTL_MS) {
      setEmailLoginOpen(false);
      runResumeAction(queued.action);
      notice.success("登录成功，已继续刚才的操作。");
      return;
    }
    if (savedReturnTo && typeof window !== "undefined" && savedReturnTo !== currentLocationPath()) {
      setEmailLoginOpen(false);
      window.history.pushState(null, "", savedReturnTo);
      applyDetectedRoute(detectInitialRoute());
    }
    // Intentionally keyed on the signed-in user only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  const websiteActions: WebsiteActions = {
    navigatePage: (page) => handleNavigateWebsitePage(page),
    navigateToAnchor: handleNavigateToAnchor,
    pendingAnchorId,
    consumePendingAnchor,
    returnTo,
    setReturnTo,
    resumeAction,
    setResumeAction,
    openCourseDetail: handleOpenCourseDetail,
    openBlogPost: handleOpenBlogPost,
    enterWorkspace: (moduleId, options) =>
      handleOpenCourseSystem(
        moduleId,
        options?.subView ?? (moduleId ? "module" : "catalog"),
        options
      ),
    enterPersonalVault: () => handleOpenCourseSystem(undefined, "vault"),
    enterProjects: (templateSlug) =>
      handleOpenCourseSystem(undefined, "projects", { templateSlug }),
    enterCaseStudio: (caseId) => handleOpenCourseSystem(undefined, "cases", { caseId }),
    enterDiagnosis: () => handleOpenCourseSystem(undefined, "diagnosis"),
    enterCohortPanel: () => handleOpenCourseSystem(undefined, "cohort"),
    enterInstructorCockpit: () => handleOpenCourseSystem(undefined, "instructor"),
    enterAdminConsole: () => handleOpenCourseSystem(undefined, "admin"),
    enterSlides: (moduleId) => handleSwitchToReveal({ moduleId }),
    startCustomProject: handleStartCustomProjectFromWebsite,
    openBilling: () => setBillingOpen(true),
    openInquiry: handleOpenInquiryFromWebsite,
    openLogin: openLoginWithContext,
  };
  useEffect(() => {
    websiteActionsRef.current = websiteActions;
  });

  return (
    <main
      className={
        appMode === "slides"
          ? "h-screen w-screen overflow-hidden bg-[#020205] text-slate-100"
          : "min-h-screen w-screen bg-[#F8FAFC] text-slate-900"
      }
    >
      {isWebsiteViewMode(appMode) && (
        <WebsiteShell
          activePage={resolveNavPage(appMode)}
          actions={websiteActions}
          hideNavbar={(() => {
            if (appMode !== "blog-detail" || typeof window === "undefined") return false;
            const params = new URLSearchParams(window.location.search);
            const isShareParam =
              params.get("utm_source") === "share" ||
              params.get("utm_medium") === "qr" ||
              params.get("reader") === "1" ||
              params.get("embed") === "1";
            const isWeChat = /MicroMessenger/i.test(window.navigator?.userAgent || "");
            return isShareParam || isWeChat;
          })()}
        >
          {appMode === "website" && (
            <LazyRoute dark>
              <OfficialHomePage />
            </LazyRoute>
          )}

          {appMode === "courses" && (
            <LazyRoute>
              <CoursesCatalogPage />
            </LazyRoute>
          )}

          {appMode === "course-detail" && (
            <LazyRoute>
              <CourseDetailPage key={activeCourseSlug} courseSlug={activeCourseSlug} />
            </LazyRoute>
          )}

          {appMode === "blog" && (
            <LazyRoute>
              <BlogHubPage />
            </LazyRoute>
          )}

          {appMode === "blog-detail" && (
            <LazyRoute>
              <BlogPostDetailPage
                slug={activeBlogSlug}
                preview={activeBlogPreview}
                onPostLoaded={(loaded) => setActiveBlogPostForSeo(loaded)}
              />
            </LazyRoute>
          )}

          {appMode === "cases" && (
            <LazyRoute>
              <CaseLibraryPage />
            </LazyRoute>
          )}

          {appMode === "teens" && (
            <LazyRoute>
              <TeensLandingPage />
            </LazyRoute>
          )}

          {appMode === "teams" && (
            <LazyRoute>
              <TeamsLandingPage />
            </LazyRoute>
          )}

          {appMode === "colophon" && (
            <LazyRoute>
              <ColophonPage />
            </LazyRoute>
          )}

          {appMode === "concepts" && (
            <LazyRoute>
              <ConceptsIndexPage
                conceptSlug={
                  typeof window !== "undefined" && window.location.pathname.startsWith("/concepts/")
                    ? decodeURIComponent(
                        window.location.pathname.slice("/concepts/".length).replace(/\/+$/, "")
                      ) || undefined
                    : undefined
                }
              />
            </LazyRoute>
          )}

          {appMode === "packs" && (
            <LazyRoute>
              <PacksIndexPage
                packSlug={
                  typeof window !== "undefined" && window.location.pathname.startsWith("/packs/")
                    ? decodeURIComponent(
                        window.location.pathname.slice("/packs/".length).replace(/\/+$/, "")
                      ) || undefined
                    : undefined
                }
              />
            </LazyRoute>
          )}
        </WebsiteShell>
      )}

      {appMode === "workspace" && (
        <LazyRoute>
          <CourseSystemApp
            key={workspaceRestoreSeq}
            initialModuleId={workspaceModuleId}
            initialSubView={workspaceSubView}
            initialUnitId={workspaceUnitId}
            initialTemplateSlug={workspaceTemplateSlug}
            initialCaseId={workspaceCaseId}
            initialVaultItemId={workspaceVaultItemId}
            initialOrganContext={workspaceOrganContext}
            onGoOfficialHome={handleGoOfficialHome}
            onOpenBilling={() => setBillingOpen(true)}
            onSwitchToReveal={handleSwitchToReveal}
          />
        </LazyRoute>
      )}

      {appMode === "slides" && (
        <LazyRoute dark>
          {slidesDeck ? (
            <Presentation
              modules={slidesDeck.modules}
              labs={slidesDeck.labs}
              slideIds={slidesDeck.slideIds}
              initialJumpTarget={pendingRevealTarget}
              onOpenCourseSystem={(modId) => {
                // Entered Reveal from quiz remediation? Return to the originating module
                // (ModuleLearningPage restores unit/tab and clears the context).
                const ret = peekRevealReturnContext();
                if (ret) {
                  handleOpenCourseSystem(ret.returnModuleId, "module");
                } else {
                  handleOpenCourseSystem(modId);
                }
              }}
            >
              {slidesDeck.allSlides.map((SlideComponent: ComponentType, index: number) => (
                <SlideComponent key={slidesDeck.slideIds[index] ?? index} />
              ))}
            </Presentation>
          ) : (
            <RouteFallback dark />
          )}
        </LazyRoute>
      )}

      <BillingModal
        open={billingOpen}
        onClose={() => setBillingOpen(false)}
        onEntitled={() => {
          setBillingOpen(false);
          notice.success("权益已开通，可继续学习已解锁模块。");
        }}
      />

      <EmailLoginModal
        open={emailLoginOpen}
        initialMode={emailLoginMode}
        onClose={() => setEmailLoginOpen(false)}
      />
    </main>
  );
}

function App() {
  return (
    <AppNoticeProvider>
      <AppContent />
    </AppNoticeProvider>
  );
}

export default App;
