import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FolderGit2,
} from "lucide-react";
import heroImgJpg from "@/assets/images/hero_blueprint_plane_1796288961934.jpg";
import heroImgWebp from "@/assets/images/hero_blueprint_plane_1796288961934.webp";
import heroImgAvif from "@/assets/images/hero_blueprint_plane_1796288961934.avif";
import CollabProcessShowcase from "@/website/shared/visuals/CollabProcessShowcase";
import { useAuth } from "@/context/authContextCore";
import { getPublicCourseMetrics } from "@/data/courseMetrics";
import { M13_GOV_SIMULATION_DISCLAIMER } from "@/data/courseWorkspaceStore";
import { EIGHT_CONTROL_LEVERS } from "@/lib/contracts/trackSyllabus";
import {
  fetchCatalog,
  type CatalogResponse,
} from "@/lib/apiClient";
import HomeCredibilityAndFaqSection from "@/website/features/home/HomeCredibilityAndFaqSection";
import HomePhilosophyAndBenchmarksSection from "@/website/features/home/HomePhilosophyAndBenchmarksSection";
import HomePricingSection from "@/website/features/home/HomePricingSection";
import ProjectIntakeWidget from "@/website/shared/widgets/ProjectIntakeWidget";
import { useWebsiteActions } from "@/website/shell/websiteActionsCore";

export default function OfficialHomePage() {
  const {
    navigatePage: onNavigatePage,
    openBlogPost: onOpenBlogPost,
    enterWorkspace: onEnterWorkspace,
    enterProjects: onEnterProjects,
    enterCaseStudio: onEnterCaseStudio,
    enterSlides: onEnterSlides,
    openBilling: onOpenBilling,
  } = useWebsiteActions();
  const { session } = useAuth();
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);

  useEffect(() => {
    let active = true;
    fetchCatalog()
      .then((res) => {
        if (active) setCatalog(res);
      })
      .catch(() => {
        // Offline static fallback
      });
    return () => {
      active = false;
    };
  }, [session?.hasPaidAccess]);

  // Home-only LCP preload for Hero WebP (avoid injecting on other routes).
  useEffect(() => {
    const existing = document.head.querySelector('link[data-home-hero-preload="1"]');
    if (existing) return;
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = heroImgWebp;
    link.type = "image/webp";
    link.setAttribute("data-home-hero-preload", "1");
    document.head.appendChild(link);
    return () => {
      link.remove();
    };
  }, []);

  const metrics = getPublicCourseMetrics();
  const hasPaidAccess = Boolean(session?.hasPaidAccess || catalog?.hasPaidAccess);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-sky-100 selection:text-sky-900">
      {/* SECTION 1: Hero — Dual-Bayesian Cognitive Resonance + Coding Everything */}
      <section id="hero" className="relative overflow-hidden border-b border-slate-200 bg-[#F8FAFC] cyber-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center gap-6">
              <div className="space-y-5">
                <div className="text-xs font-mono font-semibold text-sky-700 tracking-wide">
                  CODING EVERYTHING · 用 AI CODING 从底层驾驭 AI
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-slate-900 tracking-tight leading-[1.18] [text-wrap:balance]">
                  <span className="block">Coding Everything：用 AI Coding</span>
                  <span className="block text-sky-700 mt-1">
                    从底层驾驭 AI，守住判断主权
                  </span>
                </h1>
                <p className="text-[15.5px] sm:text-base text-slate-700 leading-[1.7] max-w-xl">
                  学 Coding 不是为了转行写软件，而是用轻量代码搭出你的{" "}
                  <strong className="text-slate-950 font-semibold">AI 控制台</strong>
                  ——锁住输出契约、校验脚本与个人外脑。模型怎么换代，你的边界与验真标准始终稳固。
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace("m1")}
                    className="px-5 py-3 rounded-xl bg-sky-700 text-white font-semibold text-sm hover:bg-sky-800 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <span>免费试学第 1 课（活体沙盒）</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#custom-project"
                    className="px-5 py-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold text-sm hover:bg-emerald-100 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Compass className="w-4 h-4" />
                    <span>定制你的深入实践路径</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigatePage("courses")}
                    className="text-slate-700 hover:text-sky-700 underline underline-offset-4 cursor-pointer whitespace-nowrap font-medium"
                  >
                    查看 6 大功能区课程体系 →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePage("cases")}
                    className="text-slate-700 hover:text-sky-700 underline underline-offset-4 cursor-pointer whitespace-nowrap font-medium"
                  >
                    真实案例库 →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePage("blog")}
                    className="text-slate-700 hover:text-sky-700 underline underline-offset-4 cursor-pointer whitespace-nowrap font-medium"
                  >
                    公开专栏 →
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-lg flex flex-col">
                <div className="relative flex-1 min-h-[220px] sm:min-h-[260px] w-full overflow-hidden bg-slate-100">
                  <picture>
                    <source srcSet={heroImgAvif} type="image/avif" />
                    <source srcSet={heroImgWebp} type="image/webp" />
                    <img
                      src={heroImgJpg}
                      alt="Coding Everything：用 AI Coding 从底层驾驭 AI 八项控制台示意图"
                      width={1344}
                      height={756}
                      fetchPriority="high"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </picture>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white via-white/50 to-transparent"
                  />
                </div>
                <div className="p-5 space-y-3 border-t border-slate-200 bg-white">
                  <div className="text-[11px] font-mono font-semibold text-sky-700">
                    SINGLE-CALL 3 + CONTINUOUS 5 · 八项轻量控制台（只锁边界，不锁思考路径）
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {EIGHT_CONTROL_LEVERS.map((lever) => (
                      <div
                        key={lever.code}
                        className={`rounded-lg border p-2 ${lever.group === "single"
                          ? "border-sky-200 bg-sky-50/60"
                          : "border-slate-200 bg-slate-50"
                          }`}
                      >
                        <div className="font-mono text-[10px] text-slate-500">
                          {lever.index} · {lever.target}
                        </div>
                        <div className="font-semibold text-slate-900 mt-0.5 leading-snug">
                          {lever.title}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-stat bar below hero split to avoid mid-line wrapping */}
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 mt-10 border-t border-slate-200">
            <div>
              <dt className="text-[11px] font-mono text-slate-500">活体认知课程</dt>
              <dd className="text-lg font-bold font-mono text-sky-700 tabular-nums mt-0.5 whitespace-nowrap">
                {metrics.moduleCount} 门实战系统课
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                {metrics.unitCount} 单元 × {metrics.quizQuestionCount} 题核验
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">防思维欠账节律</dt>
              <dd className="text-lg font-bold font-mono text-slate-900 mt-0.5 whitespace-nowrap">
                先猜后验 × 踩坑才纠偏
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                冷却几天后撤提示独立过关
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">核心产出</dt>
              <dd className="text-lg font-bold font-mono text-emerald-700 mt-0.5 whitespace-nowrap">
                可持续协同的知识库
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                本地仓库留痕，模型换代直接继承
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">深入陪伴</dt>
              <dd className="text-lg font-bold font-mono text-violet-700 mt-0.5 whitespace-nowrap">
                真实项目 × 老师审校
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                先系统初筛，再人工确认路线
              </div>
            </div>
          </dl>
        </div>
      </section>

      {/* SECTION 2: Coding Everything -> AI Coding + Second Brain (One-screen compact layout) */}
      <section id="method-demo" className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10 space-y-5">
          <div className="space-y-1.5">
            <div className="text-xs font-mono font-semibold text-sky-700 tracking-wide">
              CODING EVERYTHING · 从驾驭工具，到构建你的第二外脑
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-[1.7rem] font-bold text-slate-900 tracking-tight leading-snug">
              聊天窗口关掉就归零。通过 AI Coding 驾驭 AI，才能长出属于你的「第二外脑」
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-[1.6] max-w-3xl">
              首屏控制台管住当下输出。把判断标准与一手资料编进第二外脑，模型每次升级，资产跟着增值。
            </p>
          </div>

          <CollabProcessShowcase onEnterWorkspace={onEnterWorkspace} />
        </div>
      </section>

      {/* SECTION 3 & 3B: Course Philosophy + 4 Real-World Benchmarks */}
      <HomePhilosophyAndBenchmarksSection
        moduleCount={metrics.moduleCount}
        onNavigatePage={onNavigatePage}
        onEnterCaseStudio={onEnterCaseStudio}
      />

      {/* SECTION 4: From Philosophy to Your Own Path (One-screen story-driven routing) */}
      <section id="pricing" className="deferred-section border-b border-slate-200 bg-[#F8FAFC]">
        <HomePricingSection
          moduleCount={metrics.moduleCount}
          hasPaidAccess={hasPaidAccess}
          isLoggedIn={Boolean(session?.user?.id)}
          onNavigatePage={onNavigatePage}
          onEnterWorkspace={onEnterWorkspace}
          onOpenBilling={onOpenBilling}
        />
      </section>

      {/* SECTION 5: Student Project Intake (moved after philosophy, benchmarks & tracks) */}
      <section id="custom-project" className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <ProjectIntakeWidget
            onOpenCustomWorkspace={onEnterProjects}
            onEnterWorkspace={onEnterWorkspace}
          />
        </div>
      </section>

      {/* SECTION 6: Instructor Bio + 4 FAQs + Separate B2B Lead Form */}
      <HomeCredibilityAndFaqSection
        onNavigatePage={onNavigatePage}
        onOpenBlogPost={onOpenBlogPost}
      />

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-slate-900 font-semibold">
              Coding Everything：用 AI Coding 从底层驾驭 AI
            </div>
            <div>{M13_GOV_SIMULATION_DISCLAIMER}</div>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-mono">
            <button
              type="button"
              onClick={() => onNavigatePage("courses")}
              className="hover:text-sky-700 cursor-pointer inline-flex items-center gap-1"
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>课程体系 (/courses)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("cases")}
              className="hover:text-sky-700 cursor-pointer inline-flex items-center gap-1"
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>真实案例库 (/cases)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("teens")}
              className="hover:text-sky-700 cursor-pointer"
            >
              青少年营 (/teens)
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("teams")}
              className="hover:text-sky-700 cursor-pointer"
            >
              团队内训 (/teams)
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace("m1")}
              className="hover:text-sky-700 cursor-pointer inline-flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>学习工作台</span>
            </button>
            <button
              type="button"
              onClick={() => onEnterSlides("m1")}
              className="hover:text-sky-700 cursor-pointer inline-flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Reveal 课件</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
