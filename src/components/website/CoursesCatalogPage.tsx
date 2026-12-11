import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Cpu,
  ExternalLink,
  Filter,
  Layers,
  Lock,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { CASE_STUDY_RECORDS } from "@/data/caseStudies";
import { COURSE_LABS, COURSE_MODULES } from "@/data/courseCurriculum";
import {
  AUDIENCE_OPTIONS,
  CATALOG_COURSES,
  COMMERCIAL_BUNDLES,
  FRONTIER_KNOWLEDGE_UPDATES,
  SECOND_BRAIN_CATEGORIES,
  type AudienceSegment,
  type CatalogCourse,
  type CategoryAccentColor,
  type CourseMaturity,
  type SecondBrainCategoryId,
} from "@/data/coursesCatalogData";
import WebsiteNavbar, { type WebsitePageRoute } from "./WebsiteNavbar";

interface CoursesCatalogPageProps {
  onNavigatePage: (page: WebsitePageRoute) => void;
  onOpenCourseDetail: (slug: string) => void;
  onEnterWorkspace: (moduleId?: string, queryParams?: string) => void;
  onEnterPersonalVault?: () => void;
  onEnterProjects?: (templateSlug?: string) => void;
  onOpenBilling: () => void;
  onOpenInquiry: () => void;
  onOpenCohortPanel?: () => void;
  onOpenInstructorCockpit?: () => void;
  onOpenAdminConsole?: () => void;
}

const ACCENT_STYLES: Record<
  CategoryAccentColor,
  {
    badge: string;
    pillActive: string;
    dot: string;
    cardHover: string;
    labelText: string;
  }
> = {
  sky: {
    badge: "bg-sky-50 text-sky-700 border-sky-200",
    pillActive: "bg-sky-700 text-white border-sky-700",
    dot: "bg-sky-600",
    cardHover: "hover:border-sky-300",
    labelText: "text-sky-700",
  },
  indigo: {
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    pillActive: "bg-indigo-700 text-white border-indigo-700",
    dot: "bg-indigo-600",
    cardHover: "hover:border-indigo-300",
    labelText: "text-indigo-700",
  },
  amber: {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    pillActive: "bg-amber-700 text-white border-amber-700",
    dot: "bg-amber-600",
    cardHover: "hover:border-amber-300",
    labelText: "text-amber-700",
  },
  emerald: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pillActive: "bg-emerald-700 text-white border-emerald-700",
    dot: "bg-emerald-600",
    cardHover: "hover:border-emerald-300",
    labelText: "text-emerald-700",
  },
  cyan: {
    badge: "bg-cyan-50 text-cyan-800 border-cyan-200",
    pillActive: "bg-cyan-700 text-white border-cyan-700",
    dot: "bg-cyan-600",
    cardHover: "hover:border-cyan-300",
    labelText: "text-cyan-700",
  },
  slate: {
    badge: "bg-slate-100 text-slate-700 border-slate-300",
    pillActive: "bg-slate-800 text-white border-slate-800",
    dot: "bg-slate-600",
    cardHover: "hover:border-slate-400",
    labelText: "text-slate-700",
  },
};

const MATURITY_BADGE_STYLES: Record<CourseMaturity, string> = {
  live: "bg-emerald-50 text-emerald-700 border-emerald-200",
  partial: "bg-amber-50 text-amber-800 border-amber-200",
  planned: "bg-slate-100 text-slate-700 border-slate-300",
};

function parseAudienceFromUrl(): AudienceSegment | "all" {
  if (typeof window === "undefined") return "all";
  const param = new URLSearchParams(window.location.search).get("audience");
  if (
    param === "youth-stem" ||
    param === "expert-creator" ||
    param === "pro-team"
  ) {
    return param;
  }
  return "all";
}

export default function CoursesCatalogPage({
  onNavigatePage,
  onOpenCourseDetail,
  onEnterWorkspace,
  onEnterPersonalVault,
  onEnterProjects,
  onOpenBilling,
  onOpenInquiry,
  onOpenCohortPanel,
  onOpenInstructorCockpit,
  onOpenAdminConsole,
}: CoursesCatalogPageProps) {
  const { session } = useAuth();
  const hasPaidAccess = Boolean(session?.hasPaidAccess);

  const [selectedCategory, setSelectedCategory] = useState<
    SecondBrainCategoryId | "all"
  >("all");
  const [selectedAudience, setSelectedAudience] = useState<
    AudienceSegment | "all"
  >(() => parseAudienceFromUrl());
  const [liveOnly, setLiveOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showEngineeringIndex, setShowEngineeringIndex] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (selectedAudience === "all") {
      url.searchParams.delete("audience");
    } else {
      url.searchParams.set("audience", selectedAudience);
    }
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }, [selectedAudience]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_COURSES.filter((course) => {
      if (selectedCategory !== "all" && course.categoryId !== selectedCategory) {
        return false;
      }
      if (
        selectedAudience !== "all" &&
        !course.audience.includes(selectedAudience)
      ) {
        return false;
      }
      if (liveOnly && course.maturity !== "live") {
        return false;
      }
      if (!q) return true;
      const haystack = [
        course.title,
        course.tagline,
        course.intro,
        course.deliverableSummary,
        course.modules
          .map((m) => `${m.title} ${m.summary} ${m.failureToCatch}`)
          .join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedCategory, selectedAudience, liveOnly, searchQuery]);

  const groupedCategories = useMemo(() => {
    return SECOND_BRAIN_CATEGORIES.map((category) => ({
      category,
      courses: filteredCourses.filter((c) => c.categoryId === category.id),
    })).filter((group) => group.courses.length > 0);
  }, [filteredCourses]);

  const totalLiveCount = useMemo(
    () => CATALOG_COURSES.filter((c) => c.maturity === "live").length,
    [],
  );

  const scrollToOrgan = (organId: SecondBrainCategoryId) => {
    setSelectedCategory("all");
    requestAnimationFrame(() => {
      const el = document.getElementById(`organ-${organId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  };

  const renderCourseCard = (
    course: CatalogCourse,
    accent: CategoryAccentColor,
  ) => {
    const style = ACCENT_STYLES[accent];
    const courseNumber = String(course.order).padStart(2, "0");
    const primaryModuleId = course.modules.find(
      (m) => m.platformModuleIds.length > 0,
    )?.platformModuleIds[0];
    const failures = course.modules
      .map((m) => m.failureToCatch)
      .filter(Boolean)
      .slice(0, 2);

    return (
      <article
        key={course.slug}
        className={`flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors ${style.cardHover}`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`font-mono text-xs font-semibold tabular-nums ${style.labelText}`}
            >
              COURSE {courseNumber}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${MATURITY_BADGE_STYLES[course.maturity]}`}
            >
              {course.maturityLabel}
            </span>
          </div>

          <h3 className="mt-3 text-lg font-semibold leading-snug text-slate-900">
            {course.title}
          </h3>
          <p className="mt-1 text-xs text-slate-500">{course.tagline}</p>

          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {course.intro}
          </p>

          <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 text-xs">
            <div className="py-2.5">
              <div className="font-medium text-slate-500">必抓故障</div>
              <ul className="mt-1.5 space-y-1 text-slate-700">
                {failures.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="py-2.5">
              <div className="font-medium text-slate-500">带走产出</div>
              <p className="mt-1 text-slate-800">{course.deliverableSummary}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 text-slate-500">
              <span>{course.cadence}</span>
              <span className="font-mono tabular-nums">
                {course.modules.length} 个模块
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onOpenCourseDetail(course.slug)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800"
          >
            <span>查看课程介绍与大纲</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          {course.maturity === "live" && primaryModuleId ? (
            <button
              type="button"
              onClick={() =>
                onEnterWorkspace(
                  primaryModuleId,
                  `organ=${course.categoryId}&course=${course.slug}&mode=coding`,
                )
              }
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-700"
            >
              <span>进工作台</span>
              <ExternalLink className="h-3 w-3" />
            </button>
          ) : null}
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <WebsiteNavbar
        currentPage="courses"
        activePage="courses"
        hasPaidAccess={hasPaidAccess}
        onNavigatePage={onNavigatePage}
        onEnterWorkspace={(moduleId) => onEnterWorkspace(moduleId)}
        onEnterPersonalVault={onEnterPersonalVault}
        onEnterProjects={() => onEnterProjects?.()}
        onOpenBilling={onOpenBilling}
        onOpenCohortPanel={onOpenCohortPanel}
        onOpenInstructorCockpit={onOpenInstructorCockpit}
        onOpenAdminConsole={onOpenAdminConsole}
      />

      {/* Hero + 6-Organ Second Brain Topology */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 font-mono text-xs font-medium text-sky-700">
                <span>SECOND BRAIN CURRICULUM · 6 ORGANS × 16 COURSES</span>
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                用第二外脑六大器官，系统学习 Coding Everything
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                所有课程均由你在本地部署 AI Coding 工具与知识库亲自完成，站内提供完整大纲、故障验真标准、交互沙盘与持续更新的前沿研究知识包。
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-center sm:shrink-0">
              <div>
                <div className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                  6
                </div>
                <div className="mt-0.5 text-xs text-slate-500">外脑器官分类</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                  {CATALOG_COURSES.length}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">专题实战课程</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold tabular-nums text-emerald-700">
                  {totalLiveCount}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">已上线工作台</div>
              </div>
            </div>
          </div>

          {/* 6-Organ Topology Grid */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SECOND_BRAIN_CATEGORIES.map((cat) => {
              const style = ACCENT_STYLES[cat.accent];
              const count = CATALOG_COURSES.filter(
                (c) => c.categoryId === cat.id,
              ).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => scrollToOrgan(cat.id)}
                  className={`group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors ${style.cardHover}`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${style.badge}`}
                    >
                      {cat.code} · {cat.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      {count} 门课
                    </span>
                  </div>
                  <div className="mt-2.5 text-sm font-semibold text-slate-900">
                    {cat.organRole}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {cat.coreQuestion}
                  </p>
                  {cat.theoryAnchor ? (
                    <div className="mt-2.5 font-mono text-[11px] text-slate-500">
                      {cat.theoryAnchor}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sticky Filter Bar */}
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Filter className="h-3.5 w-3.5" />
              <span>器官分类</span>
            </span>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                selectedCategory === "all"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              全部 ({CATALOG_COURSES.length})
            </button>
            {SECOND_BRAIN_CATEGORIES.map((cat) => {
              const style = ACCENT_STYLES[cat.accent];
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    isActive
                      ? style.pillActive
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {cat.code} {cat.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-slate-500">
                适合人群
              </span>
              {AUDIENCE_OPTIONS.map((opt) => {
                const active = selectedAudience === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedAudience(opt.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-sky-700 bg-sky-50 text-sky-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={liveOnly}
                  onChange={(e) => setLiveOnly(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
                />
                <span>仅看已上线工作台</span>
              </label>

              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索课程、故障或产出..."
                  className="w-52 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Category Sections */}
      <main className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {groupedCategories.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              当前筛选条件下没有匹配的课程。
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedAudience("all");
                setLiveOnly(false);
                setSearchQuery("");
              }}
              className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              重置全部筛选条件
            </button>
          </div>
        ) : (
          groupedCategories.map(({ category, courses }) => {
            const style = ACCENT_STYLES[category.accent];
            return (
              <section
                key={category.id}
                id={`organ-${category.id}`}
                className="scroll-mt-28"
              >
                <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${style.badge}`}
                      >
                        {category.code} · {category.name}（{category.englishName}）
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {category.organRole}
                      </span>
                    </div>
                    <h2 className="mt-2 text-xl font-bold text-slate-900">
                      {category.coreQuestion}
                    </h2>
                  </div>
                  <div className="font-mono text-xs tabular-nums text-slate-500">
                    共 {courses.length} 门课程
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {courses.map((course) =>
                    renderCourseCard(course, category.accent),
                  )}
                </div>
              </section>
            );
          })
        )}

        {/* Local Execution + Frontier AI Knowledge Sync Banner */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                <Terminal className="h-3.5 w-3.5" />
                <span>本地 AI Coding 实操 · 站内前沿知识同步</span>
              </div>
              <h2 className="mt-3 text-xl font-bold text-slate-900">
                不在网页里看录像，在你的本机用代码建起第二外脑
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                所有课程的脚本、规则文件、知识库与个人 AI 教练均在你本机运行，不向云端托管敏感工作数据。本站持续把最新 AI 研究论文、模型能力边界与反作弊检验模板整理为知识更新包，供你同步到自己的外脑仓库。
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigatePage("blog")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-700" />
              <span>浏览专栏与技术更新</span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {FRONTIER_KNOWLEDGE_UPDATES.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-lg bg-slate-50 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-500">
                    <span>{item.tag}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.summary}
                  </p>
                </div>
                <div className="mt-3 border-t border-slate-200/70 pt-2.5 text-[11px] font-medium text-sky-700">
                  {item.syncTarget}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Commercial Bundles */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-mono text-xs font-medium text-slate-500">
                PRICING & ACCESS
              </div>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                解锁方式与教学支持范围
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                全库畅学卡覆盖站内 6 大器官专题课、14 个工程模块与 20 个沙盘。第 16 课《AlphaOS × QuantGen》含站外平台与硬件盒子交付，作为独立实战营单独报名。
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {COMMERCIAL_BUNDLES.map((bundle) => {
              const isHighlighted = bundle.id === "all-access-pass";
              return (
                <div
                  key={bundle.id}
                  className={`flex flex-col justify-between rounded-xl border p-6 ${
                    isHighlighted
                      ? "border-sky-300 bg-sky-50/40"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div>
                    <div className="font-mono text-[11px] font-medium text-sky-700">
                      {bundle.badge}
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {bundle.title}
                      </span>
                      <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-sky-700">
                        {bundle.priceLabel}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {bundle.description}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                      {bundle.includes.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (bundle.actionType === "app") {
                        onEnterWorkspace(
                          "m1",
                          "organ=logic&course=zero-cognitive-debt-stem&mode=coding",
                        );
                      } else if (bundle.actionType === "billing") {
                        onOpenBilling();
                      } else {
                        onOpenInquiry();
                      }
                    }}
                    className={`mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors ${
                      isHighlighted
                        ? "bg-sky-700 text-white hover:bg-sky-800"
                        : "border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    {bundle.actionType === "billing" && !hasPaidAccess ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : null}
                    <span>{bundle.ctaLabel}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Collapsible Engineering Module x Lab Index */}
        <section className="rounded-xl border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setShowEngineeringIndex((prev) => !prev)}
            className="flex w-full items-center justify-between px-6 py-4 text-left"
          >
            <div className="flex items-center gap-3">
              <Layers className="h-4 w-4 text-slate-500" />
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  底层工程模块与沙盘总索引（{COURSE_MODULES.length} 模块 ×{" "}
                  {COURSE_LABS.length} 核心沙盘 × {CASE_STUDY_RECORDS.length} 真实案例）
                </div>
                <div className="text-xs text-slate-500">
                  供技术人员直接按 M1–M13 模块号或交互沙盘 ID 检索入口
                </div>
              </div>
            </div>
            {showEngineeringIndex ? (
              <ChevronUp className="h-4 w-4 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500" />
            )}
          </button>

          {showEngineeringIndex ? (
            <div className="border-t border-slate-200 px-6 py-5">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="pb-2.5 pr-4 font-mono">模块</th>
                      <th className="pb-2.5 pr-4">工程主题</th>
                      <th className="pb-2.5 pr-4">所属轨道</th>
                      <th className="pb-2.5 text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {COURSE_MODULES.map((mod) => (
                      <tr key={mod.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-4 font-mono font-semibold text-slate-800">
                          {mod.code}
                        </td>
                        <td className="py-2.5 pr-4 font-medium text-slate-900">
                          {mod.title}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-600">
                          {mod.trackId}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => onEnterWorkspace(mod.id)}
                            className="inline-flex items-center gap-1 font-medium text-sky-700 hover:underline"
                          >
                            <span>打开模块</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Cpu className="h-3.5 w-3.5 text-sky-700" />
                  <span>{COURSE_LABS.length} 个互动沙盘速查</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {COURSE_LABS.map((lab) => (
                    <button
                      key={lab.id}
                      type="button"
                      onClick={() => onEnterWorkspace("m1")}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-700 hover:border-sky-300 hover:text-sky-700"
                    >
                      {lab.id} · {lab.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-slate-400" />
            <span>
              Coding Everything · 用代码立规矩、查对错、养外脑
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigatePage("home")}
              className="hover:text-slate-900"
            >
              返回首页
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("cases")}
              className="hover:text-slate-900"
            >
              真实案例库
            </button>
            <button
              type="button"
              onClick={onOpenInquiry}
              className="hover:text-slate-900"
            >
              项目与实训咨询
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
