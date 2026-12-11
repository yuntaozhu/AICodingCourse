import { useEffect, useState } from "react";
import CourseSystemApp, { type CourseSubView } from "@/components/course/CourseSystemApp";
import BillingModal from "@/components/lms/BillingModal";
import EmailLoginModal from "@/components/lms/EmailLoginModal";
import Presentation, { type LabJumpItem, type ModuleNavItem } from "@/components/Presentation";
import BlogHubPage from "@/components/website/BlogHubPage";
import BlogPostDetailPage from "@/components/website/BlogPostDetailPage";
import CaseLibraryPage from "@/components/website/CaseLibraryPage";
import CourseDetailPage from "@/components/website/CourseDetailPage";
import CoursesCatalogPage from "@/components/website/CoursesCatalogPage";
import OfficialHomePage from "@/components/website/OfficialHomePage";
import TeensLandingPage from "@/components/website/TeensLandingPage";
import TeamsLandingPage from "@/components/website/TeamsLandingPage";
import type { WebsitePageRoute } from "@/components/website/WebsiteNavbar";
import { Module1Slides } from "@/components/slides/Module1";
import { Module2Slides } from "@/components/slides/Module2";
import { Module3Slides } from "@/components/slides/Module3";
import { Module4Slides } from "@/components/slides/Module4";
import { Module5Slides } from "@/components/slides/Module5";
import { Module6Slides } from "@/components/slides/Module6";
import { Module7Slides } from "@/components/slides/Module7";
import { Module8Slides } from "@/components/slides/Module8";
import { Module9Slides } from "@/components/slides/Module9";
import {
  AestheticsLabSlide,
  VibeCodingAestheticsSlides,
} from "@/components/slides/Module10";
import { Module11Slides } from "@/components/slides/Module11";
import { Module12Slides } from "@/components/slides/Module12";
import { Module13GovSlides } from "@/components/slides/Module13Gov";
import { Module13EngSlides } from "@/components/slides/Module13Eng";
import P7 from "@/components/slides/Module1/P7";
import P12e from "@/components/slides/Module2/P12e";
import P31c from "@/components/slides/Module4/P31c";
import P31d from "@/components/slides/Module4/P31d";
import P32 from "@/components/slides/Module4/P32";
import P32b from "@/components/slides/Module4/P32b";
import P85d from "@/components/slides/Module6/P85d";
import P85e from "@/components/slides/Module6/P85e";
import P85f from "@/components/slides/Module6/P85f";
import P85g from "@/components/slides/Module6/P85g";
import P92d from "@/components/slides/Module7/P92d";
import P99b from "@/components/slides/Module7/P99b";
import KnowledgeBaseSlide from "@/components/slides/Module8/KnowledgeBaseSlide";
import AgentHarnessSlide from "@/components/slides/Module8/AgentHarnessSlide";
import V5 from "@/components/slides/Module9/V5";
import V5d from "@/components/slides/Module9/V5d";
import RuntimeKbSlide from "@/components/slides/Module12/RuntimeKbSlide";
import AgentLoopSlide from "@/components/slides/Module12/AgentLoopSlide";
import GovEvalSlide from "@/components/slides/Module13Gov/GovEvalSlide";
import { useAuth } from "@/context/authContextCore";
import { AI_BOOKS_KNOWLEDGE_BASE } from "@/data/aiBooksKnowledgeBase";
import { AUTHOR_PROFILE_CONFIG, type BlogPostRecord } from "@/data/blogPosts";
import { getCourseBySlug } from "@/data/coursesCatalogData";
import { consumePendingVaultClip } from "@/data/personalVaultStore";
import {
  consumePendingProjectDraft,
  saveProjectIntakePrefill,
  type ProjectIntakePrefillPayload,
} from "@/data/projectCustomStore";
import { analyzeProposalDraftApi, upsertPersonalVaultItemApi } from "@/lib/apiClient";
import { syncRouteSeoMetadata } from "@/lib/seoMeta";

type AppViewMode =
  | "website"
  | "courses"
  | "course-detail"
  | "blog"
  | "blog-detail"
  | "cases"
  | "teens"
  | "teams"
  | "workspace"
  | "slides";

function detectInitialRoute(): {
  mode: AppViewMode;
  blogSlug?: string;
  blogPreview?: boolean;
  courseSlug?: string;
  organContext?: { organ?: string; course?: string; mode?: string };
} {
  if (typeof window === "undefined") return { mode: "website" };
  if (window.location.hash.startsWith("#/")) {
    return { mode: "slides" };
  }
  const path = window.location.pathname;
  if (path.startsWith("/app")) {
    const params = new URLSearchParams(window.location.search);
    const organ = params.get("organ") || undefined;
    const course = params.get("course") || undefined;
    const mode = params.get("mode") || undefined;
    return {
      mode: "workspace",
      organContext: organ || course || mode ? { organ, course, mode } : undefined,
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
  if (path.startsWith("/cases")) {
    return { mode: "cases" };
  }
  if (path.startsWith("/teens")) {
    return { mode: "teens" };
  }
  if (path.startsWith("/teams")) {
    return { mode: "teams" };
  }
  return { mode: "website" };
}

function App() {
  const { session } = useAuth();
  const initialRoute = detectInitialRoute();
  const [appMode, setAppMode] = useState<AppViewMode>(initialRoute.mode);
  const [activeCourseSlug, setActiveCourseSlug] = useState<string>(initialRoute.courseSlug || "");
  const [activeBlogSlug, setActiveBlogSlug] = useState<string>(initialRoute.blogSlug || "");
  const [activeBlogPreview, setActiveBlogPreview] = useState<boolean>(
    Boolean(initialRoute.blogPreview)
  );
  const [activeBlogPostForSeo, setActiveBlogPostForSeo] = useState<BlogPostRecord | undefined>(
    undefined
  );

  const [workspaceModuleId, setWorkspaceModuleId] = useState<string | undefined>(undefined);
  const [workspaceSubView, setWorkspaceSubView] = useState<CourseSubView | undefined>(undefined);
  const [workspaceTemplateSlug, setWorkspaceTemplateSlug] = useState<string | undefined>(undefined);
  const [workspaceCaseId, setWorkspaceCaseId] = useState<string | undefined>(undefined);
  const [workspaceOrganContext, setWorkspaceOrganContext] = useState<
    { organ?: string; course?: string; mode?: string } | undefined
  >(initialRoute.organContext);
  const [billingOpen, setBillingOpen] = useState(false);
  const [emailLoginOpen, setEmailLoginOpen] = useState(false);
  const [emailLoginMode, setEmailLoginMode] = useState<"login" | "register">("login");
  const [pendingRevealTarget, setPendingRevealTarget] = useState<{
    h: number;
    v?: number;
  } | null>(null);

  // Resume pending Blog/Unit clip save into Personal Vault right after login
  useEffect(() => {
    if (!session?.user?.id) return;
    const pendingClip = consumePendingVaultClip();
    if (pendingClip) {
      void upsertPersonalVaultItemApi(pendingClip).catch(() => null);
    }

    const pendingProject = consumePendingProjectDraft();
    if (pendingProject) {
      void analyzeProposalDraftApi({
        title: pendingProject.title,
        projectGoal: pendingProject.projectGoal,
        backgroundLevel: pendingProject.backgroundLevel,
        expectedOutcome: pendingProject.expectedOutcome,
        sourceArticleSlug: pendingProject.sourceArticleSlug,
      })
        .then(() => {
          setWorkspaceSubView("projects");
          if (typeof window !== "undefined") {
            window.history.pushState(null, "", "/app");
            window.scrollTo({ top: 0 });
          }
          setAppMode("workspace");
        })
        .catch(() => null);
    }
  }, [session?.user?.id]);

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
        title: `课程体系 · 第二外脑六大功能区与 16 门专题课 · ${AUTHOR_PROFILE_CONFIG.displayName}`,
        description:
          "用 Coding Everything 重塑第二外脑：覆盖核心、左脑、五官、躯干、双手与意志六大功能区的 16 门实战课。",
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

  const handleOpenCourseSystem = (
    moduleId?: string,
    subView?: CourseSubView,
    options?: { templateSlug?: string; caseId?: string; queryParams?: string }
  ) => {
    setWorkspaceModuleId(moduleId);
    setWorkspaceSubView(subView);
    setWorkspaceTemplateSlug(options?.templateSlug);
    setWorkspaceCaseId(options?.caseId);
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
      const targetUrl = options?.queryParams ? `/app?${options.queryParams}` : "/app";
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
    setActiveCourseSlug(slug);
    const targetPath = `/courses/${encodeURIComponent(slug)}`;
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", targetPath);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setAppMode("course-detail");
  };

  const handleOpenBlogPost = (slug: string, preview = false) => {
    setActiveBlogSlug(slug);
    setActiveBlogPreview(preview);
    setActiveBlogPostForSeo(undefined);
    const targetPath = `/blog/${encodeURIComponent(slug)}${preview ? "?preview=1" : ""}`;
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", targetPath);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setAppMode("blog-detail");
  };

  useEffect(() => {
    const handleOpenBilling = () => setBillingOpen(true);
    const handleOpenLogin = (ev: Event) => {
      const customEv = ev as CustomEvent<{ mode?: "login" | "register" }>;
      setEmailLoginMode(customEv.detail?.mode === "register" ? "register" : "login");
      setEmailLoginOpen(true);
    };
    const handleOpenRegister = () => {
      setEmailLoginMode("register");
      setEmailLoginOpen(true);
    };
    const handleOpenVault = () => {
      handleOpenCourseSystem(undefined, "vault");
    };
    const handleOpenBlogPostEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<{ slug?: string; preview?: boolean }>;
      if (customEv.detail?.slug) {
        handleOpenBlogPost(customEv.detail.slug, Boolean(customEv.detail.preview));
      }
    };
    const handlePopState = () => {
      const next = detectInitialRoute();
      setAppMode(next.mode);
      if (next.blogSlug) setActiveBlogSlug(next.blogSlug);
      if (next.courseSlug) setActiveCourseSlug(next.courseSlug);
      setWorkspaceOrganContext(next.organContext);
      setActiveBlogPreview(Boolean(next.blogPreview));
    };
    window.addEventListener("app:open-billing", handleOpenBilling);
    window.addEventListener("app:open-login", handleOpenLogin);
    window.addEventListener("app:open-register", handleOpenRegister);
    window.addEventListener("app:open-vault", handleOpenVault);
    window.addEventListener("app:open-blog-post", handleOpenBlogPostEvent);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("app:open-billing", handleOpenBilling);
      window.removeEventListener("app:open-login", handleOpenLogin);
      window.removeEventListener("app:open-register", handleOpenRegister);
      window.removeEventListener("app:open-vault", handleOpenVault);
      window.removeEventListener("app:open-blog-post", handleOpenBlogPostEvent);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const moduleGroups = [
    { id: "m1", label: "M1 Cursor范式", title: "Module 1: Cursor AI Coding 研发范式革命", slides: Module1Slides },
    { id: "m2", label: "M2 @上下文", title: "Module 2: Cursor 上下文工程与全量理解", slides: Module2Slides },
    { id: "m3", label: "M3 全栈实战", title: "Module 3: Cursor 独立产品实战练习", slides: Module3Slides },
    { id: "m4", label: "M4 Rules·MCP", title: "Module 4: .cursor/rules、AGENTS.md 与 MCP 架构", slides: Module4Slides },
    { id: "m5", label: "M5 DoD自愈", title: "Module 5: DoD 完成定义与终端自愈流程", slides: Module5Slides },
    { id: "m6", label: "M6 异步Bugbot", title: "Module 6: Background Agents、CLI 与 Bugbot", slides: Module6Slides },
    { id: "m7", label: "M7 ROI演进", title: "Module 7: 独立开发者 ROI 与架构大脑", slides: Module7Slides },
    { id: "m8", label: "M8 长程Harness", title: "Module 8: 长程软件任务的 Harness 与多 Coding Agent 协同", slides: Module8Slides },
    { id: "m9", label: "M9 全栈图谱", title: "Module 9: Vibe Coder's Handbook 全栈工具图谱与白盒实战", slides: Module9Slides },
    { id: "m10", label: "M10 审美与效能", title: "Module 10: AI Coding 审美积累与 VibeCoding 效能实践", slides: VibeCodingAestheticsSlides },
    { id: "m11", label: "M11 Agent蓝图", title: "Module 11: Agent 产品蓝图、Workflow 决策与治理架构", slides: Module11Slides },
    { id: "m12", label: "M12 运行时KB", title: "Module 12: 运行时 Agent 工作流与领域知识库工程实现", slides: Module12Slides },
    { id: "m13-gov", label: "M13-Gov 治理", title: "Module 13-Gov: Agent 系统产品与治理 Capstone（无代码版）", slides: Module13GovSlides },
    { id: "m13-eng", label: "M13-Eng 工程", title: "Module 13-Eng: 生产级 Agent、Harness 与运行时 KB 工程 Capstone", slides: Module13EngSlides },
  ];

  let runningIndex = 0;
  const modules: ModuleNavItem[] = moduleGroups.map((group) => {
    const item: ModuleNavItem = {
      id: group.id,
      label: group.label,
      title: group.title,
      startIndex: runningIndex,
      slideCount: group.slides.length,
    };
    runningIndex += group.slides.length;
    return item;
  });

  const extraSlides = [KnowledgeBaseSlide];
  const allSlides = [...moduleGroups.flatMap((group) => group.slides), ...extraSlides];

  const labs: LabJumpItem[] = [
    { id: "plan-prompt", label: "01 Plan→Agent 提示词沙盘", h: allSlides.indexOf(P7), v: 2 },
    { id: "cursor-rules", label: "02 .mdc 规则与 AGENTS 沙盘", h: allSlides.indexOf(P31c), v: 1 },
    { id: "mcp-toolbox", label: "03 MCP 配置与轨迹模拟", h: allSlides.indexOf(P32), v: 2 },
    { id: "bugbot-review", label: "04 Bugbot 实时评审台", h: allSlides.indexOf(P85d), v: 0 },
    { id: "book-kb", label: `05 AI书籍知识库与备课 (${AI_BOOKS_KNOWLEDGE_BASE.length}册)`, h: allSlides.indexOf(KnowledgeBaseSlide), v: 0 },
    { id: "agent-harness", label: "06 长程 Coding Harness & Worktree (M8)", h: allSlides.indexOf(AgentHarnessSlide), v: 0 },
    { id: "vibe-stack-map", label: "07 Vibe 全栈图谱与报错解码 (Handbook)", h: allSlides.indexOf(V5), v: 0 },
    { id: "ui-inspiration", label: "08 前端审美与组件参考库 (23站)", h: allSlides.indexOf(AestheticsLabSlide), v: 0 },
    { id: "efficiency-assessment", label: "09 AI 编码效能自测 (Sonar 7 Habits)", h: allSlides.indexOf(P99b), v: 0 },
    { id: "devops-ai-first", label: "10 DevOps vs AI-First 仪表盘 (D3.js)", h: allSlides.indexOf(P85e), v: 0 },
    { id: "arch-decision-sim", label: "11 架构决策模拟器 (Module 9 小游戏)", h: allSlides.indexOf(V5d), v: 0 },
    { id: "smart-code-review", label: "12 Smart Code Review 沙盘 (Bugbot)", h: allSlides.indexOf(P85f), v: 0 },
    { id: "code-health-sim", label: "13 Code Health 演化模拟器 (M6)", h: allSlides.indexOf(P85g), v: 0 },
    { id: "prompt-crafting", label: "14 Prompt Crafting 规则生成器 (M4)", h: allSlides.indexOf(P31d), v: 0 },
    { id: "velocity-heatmap", label: "15 Developer Velocity 热力图 (D3.js)", h: allSlides.indexOf(P92d), v: 0 },
    { id: "mcp-registry", label: "16 MCP Registry 浏览器 (M4)", h: allSlides.indexOf(P32b), v: 0 },
    { id: "context-slice", label: "17 上下文切片与 Token 预算沙盘 (M2)", h: allSlides.indexOf(P12e), v: 0 },
    { id: "runtime-kb-rag", label: "18 运行时 KB：ACL Pre-filter 沙盘 (M12)", h: allSlides.indexOf(RuntimeKbSlide), v: 0 },
    { id: "agent-workflow-sim", label: "19 运行时 Agent 工具循环与熔断 (M12)", h: allSlides.indexOf(AgentLoopSlide), v: 0 },
    { id: "gov-trajectory-eval", label: "20 无代码 Agent 预制轨迹评审台 (M13-Gov)", h: allSlides.indexOf(GovEvalSlide), v: 0 },
  ];

  const handleSwitchToReveal = (target: {
    moduleId?: string;
    labId?: string;
    slideOffset?: number;
  }) => {
    if (typeof window !== "undefined" && !window.location.hash.startsWith("#/")) {
      window.history.pushState(null, "", `${window.location.pathname}#/`);
    }
    if (target.labId) {
      const lab = labs.find((l) => l.id === target.labId);
      if (lab && lab.h >= 0) {
        setPendingRevealTarget({ h: lab.h, v: lab.v });
        setAppMode("slides");
        return;
      }
    }
    if (target.moduleId) {
      const mod = modules.find((m) => m.id === target.moduleId);
      if (mod) {
        setPendingRevealTarget({ h: mod.startIndex + (target.slideOffset ?? 0), v: 0 });
        setAppMode("slides");
        return;
      }
    }
    setPendingRevealTarget(null);
    setAppMode("slides");
  };

  const handleNavigateWebsitePage = (page: WebsitePageRoute) => {
    const targetPath =
      page === "courses"
        ? "/courses"
        : page === "blog"
        ? "/blog"
        : page === "cases"
        ? "/cases"
        : page === "teens"
        ? "/teens"
        : page === "teams"
        ? "/teams"
        : "/";
    const nextMode: AppViewMode = page === "home" ? "website" : page;
    if (typeof window !== "undefined") {
      if (window.location.hash.startsWith("#/") || window.location.pathname !== targetPath) {
        window.history.pushState(null, "", targetPath);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setAppMode(nextMode);
  };

  const handleGoOfficialHome = () => {
    handleNavigateWebsitePage("home");
  };

  const handleStartCustomProjectFromWebsite = (prefill?: ProjectIntakePrefillPayload) => {
    if (prefill) {
      saveProjectIntakePrefill(prefill);
    }
    handleNavigateWebsitePage("home");
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        document.getElementById("custom-project")?.scrollIntoView({ behavior: "smooth" });
      }, 90);
    }
  };

  return (
    <main
      className={
        appMode === "slides"
          ? "h-screen w-screen overflow-hidden bg-[#020205] text-slate-100"
          : "min-h-screen w-screen bg-[#F8FAFC] text-slate-900"
      }
    >
      {appMode === "website" && (
        <OfficialHomePage
          onNavigatePage={handleNavigateWebsitePage}
          onOpenBlogPost={(slug) => handleOpenBlogPost(slug)}
          onEnterWorkspace={(moduleId) => handleOpenCourseSystem(moduleId, moduleId ? "module" : "catalog")}
          onEnterPersonalVault={() => handleOpenCourseSystem(undefined, "vault")}
          onEnterProjects={() => handleOpenCourseSystem(undefined, "projects")}
          onEnterCaseStudio={(caseId) => handleOpenCourseSystem(undefined, "cases", { caseId })}
          onEnterDiagnosis={() => handleOpenCourseSystem(undefined, "diagnosis")}
          onEnterSlides={(moduleId) => handleSwitchToReveal({ moduleId })}
          onOpenBilling={() => setBillingOpen(true)}
          onOpenCohortPanel={() => handleOpenCourseSystem(undefined, "cohort")}
          onOpenInstructorCockpit={() => handleOpenCourseSystem(undefined, "instructor")}
          onOpenAdminConsole={() => handleOpenCourseSystem(undefined, "admin")}
        />
      )}

      {appMode === "courses" && (
        <CoursesCatalogPage
          onNavigatePage={handleNavigateWebsitePage}
          onOpenCourseDetail={handleOpenCourseDetail}
          onEnterWorkspace={(moduleId, queryParams) =>
            handleOpenCourseSystem(moduleId, moduleId ? "module" : "catalog", { queryParams })
          }
          onEnterPersonalVault={() => handleOpenCourseSystem(undefined, "vault")}
          onEnterProjects={(templateSlug) =>
            handleOpenCourseSystem(undefined, "projects", { templateSlug })
          }
          onOpenBilling={() => setBillingOpen(true)}
          onOpenInquiry={() => {
            handleNavigateWebsitePage("home");
            if (typeof window !== "undefined") {
              window.setTimeout(() => {
                document.getElementById("inquiry")?.scrollIntoView({ behavior: "smooth" });
              }, 90);
            }
          }}
          onOpenCohortPanel={() => handleOpenCourseSystem(undefined, "cohort")}
          onOpenInstructorCockpit={() => handleOpenCourseSystem(undefined, "instructor")}
          onOpenAdminConsole={() => handleOpenCourseSystem(undefined, "admin")}
        />
      )}

      {appMode === "course-detail" && (
        <CourseDetailPage
          key={activeCourseSlug}
          courseSlug={activeCourseSlug}
          onNavigatePage={handleNavigateWebsitePage}
          onOpenCourseDetail={handleOpenCourseDetail}
          onEnterWorkspace={(moduleId, queryParams) =>
            handleOpenCourseSystem(moduleId, moduleId ? "module" : "catalog", { queryParams })
          }
          onEnterPersonalVault={() => handleOpenCourseSystem(undefined, "vault")}
          onEnterProjects={(templateSlug) =>
            handleOpenCourseSystem(undefined, "projects", { templateSlug })
          }
          onEnterCaseStudio={(caseId) => handleOpenCourseSystem(undefined, "cases", { caseId })}
          onOpenBilling={() => setBillingOpen(true)}
          onOpenInquiry={() => {
            handleNavigateWebsitePage("home");
            if (typeof window !== "undefined") {
              window.setTimeout(() => {
                document.getElementById("inquiry")?.scrollIntoView({ behavior: "smooth" });
              }, 90);
            }
          }}
          onOpenCohortPanel={() => handleOpenCourseSystem(undefined, "cohort")}
          onOpenInstructorCockpit={() => handleOpenCourseSystem(undefined, "instructor")}
          onOpenAdminConsole={() => handleOpenCourseSystem(undefined, "admin")}
        />
      )}

      {appMode === "blog" && (
        <BlogHubPage
          onNavigatePage={handleNavigateWebsitePage}
          onOpenBlogPost={(slug, preview) => handleOpenBlogPost(slug, preview)}
          onEnterWorkspace={(moduleId) => handleOpenCourseSystem(moduleId, moduleId ? "module" : "catalog")}
          onEnterPersonalVault={() => handleOpenCourseSystem(undefined, "vault")}
          onEnterProjects={() => handleOpenCourseSystem(undefined, "projects")}
          onStartCustomProject={handleStartCustomProjectFromWebsite}
          onOpenBilling={() => setBillingOpen(true)}
          onOpenCohortPanel={() => handleOpenCourseSystem(undefined, "cohort")}
          onOpenInstructorCockpit={() => handleOpenCourseSystem(undefined, "instructor")}
          onOpenAdminConsole={() => handleOpenCourseSystem(undefined, "admin")}
        />
      )}

      {appMode === "blog-detail" && (
        <BlogPostDetailPage
          slug={activeBlogSlug}
          preview={activeBlogPreview}
          onBackToBlog={() => handleNavigateWebsitePage("blog")}
          onNavigatePage={handleNavigateWebsitePage}
          onEnterWorkspace={(moduleId) => handleOpenCourseSystem(moduleId, moduleId ? "module" : "catalog")}
          onEnterPersonalVault={() => handleOpenCourseSystem(undefined, "vault")}
          onEnterProjects={() => handleOpenCourseSystem(undefined, "projects")}
          onStartCustomProject={handleStartCustomProjectFromWebsite}
          onOpenBilling={() => setBillingOpen(true)}
          onOpenCohortPanel={() => handleOpenCourseSystem(undefined, "cohort")}
          onOpenInstructorCockpit={() => handleOpenCourseSystem(undefined, "instructor")}
          onOpenAdminConsole={() => handleOpenCourseSystem(undefined, "admin")}
          onPostLoaded={(loaded) => setActiveBlogPostForSeo(loaded)}
          onOpenOtherBlogPost={(nextSlug, nextPreview) =>
            handleOpenBlogPost(nextSlug, Boolean(nextPreview))
          }
        />
      )}

      {appMode === "cases" && (
        <CaseLibraryPage
          onNavigatePage={handleNavigateWebsitePage}
          onEnterWorkspace={(moduleId) => handleOpenCourseSystem(moduleId, moduleId ? "module" : "catalog")}
          onEnterProjects={(templateSlug) =>
            handleOpenCourseSystem(undefined, "projects", { templateSlug })
          }
          onEnterCaseStudio={(caseId) => handleOpenCourseSystem(undefined, "cases", { caseId })}
          onEnterDiagnosis={() => handleOpenCourseSystem(undefined, "diagnosis")}
          onOpenBilling={() => setBillingOpen(true)}
          onOpenCohortPanel={() => handleOpenCourseSystem(undefined, "cohort")}
          onOpenInstructorCockpit={() => handleOpenCourseSystem(undefined, "instructor")}
          onOpenAdminConsole={() => handleOpenCourseSystem(undefined, "admin")}
        />
      )}

      {appMode === "teens" && (
        <TeensLandingPage
          onNavigatePage={handleNavigateWebsitePage}
          onEnterWorkspace={(moduleId) => handleOpenCourseSystem(moduleId, moduleId ? "module" : "catalog")}
          onEnterProjects={() => handleOpenCourseSystem(undefined, "projects")}
          onEnterSlides={(moduleId) => handleSwitchToReveal({ moduleId })}
          onOpenBilling={() => setBillingOpen(true)}
          onOpenCohortPanel={() => handleOpenCourseSystem(undefined, "cohort")}
          onOpenInstructorCockpit={() => handleOpenCourseSystem(undefined, "instructor")}
          onOpenAdminConsole={() => handleOpenCourseSystem(undefined, "admin")}
        />
      )}

      {appMode === "teams" && (
        <TeamsLandingPage
          onNavigatePage={handleNavigateWebsitePage}
          onEnterWorkspace={(moduleId) => handleOpenCourseSystem(moduleId, moduleId ? "module" : "catalog")}
          onEnterProjects={() => handleOpenCourseSystem(undefined, "projects")}
          onEnterSlides={(moduleId) => handleSwitchToReveal({ moduleId })}
          onOpenBilling={() => setBillingOpen(true)}
          onOpenCohortPanel={() => handleOpenCourseSystem(undefined, "cohort")}
          onOpenInstructorCockpit={() => handleOpenCourseSystem(undefined, "instructor")}
          onOpenAdminConsole={() => handleOpenCourseSystem(undefined, "admin")}
        />
      )}

      {appMode === "workspace" && (
        <CourseSystemApp
          initialModuleId={workspaceModuleId}
          initialSubView={workspaceSubView}
          initialTemplateSlug={workspaceTemplateSlug}
          initialCaseId={workspaceCaseId}
          initialOrganContext={workspaceOrganContext}
          onGoOfficialHome={handleGoOfficialHome}
          onOpenBilling={() => setBillingOpen(true)}
          onSwitchToReveal={handleSwitchToReveal}
        />
      )}

      {appMode === "slides" && (
        <Presentation
          modules={modules}
          labs={labs}
          initialJumpTarget={pendingRevealTarget}
          onOpenCourseSystem={(modId) => handleOpenCourseSystem(modId)}
        >
          {allSlides.map((SlideComponent, index) => (
            <SlideComponent key={index} />
          ))}
        </Presentation>
      )}

      <BillingModal
        open={billingOpen}
        onClose={() => setBillingOpen(false)}
      />

      <EmailLoginModal
        open={emailLoginOpen}
        initialMode={emailLoginMode}
        onClose={() => setEmailLoginOpen(false)}
      />
    </main>
  );
}

export default App;
