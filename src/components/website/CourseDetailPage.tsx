import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Cpu,
  ExternalLink,
  FolderGit2,
  HelpCircle,
  Lock,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { CASE_STUDY_RECORDS } from "@/data/caseStudies";
import { COURSE_LABS, COURSE_MODULES } from "@/data/courseCurriculum";
import {
  getCategoryById,
  getCourseBySlug,
  type CategoryAccentColor,
  type CourseMaturity,
} from "@/data/coursesCatalogData";
import WebsiteNavbar, { type WebsitePageRoute } from "./WebsiteNavbar";

interface CourseDetailPageProps {
  courseSlug: string;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onOpenCourseDetail: (slug: string) => void;
  onEnterWorkspace: (moduleId?: string, queryParams?: string) => void;
  onEnterPersonalVault?: () => void;
  onEnterProjects?: (templateSlug?: string) => void;
  onEnterCaseStudio?: (caseId?: string) => void;
  onOpenBilling: () => void;
  onOpenInquiry: () => void;
  onOpenCohortPanel?: () => void;
  onOpenInstructorCockpit?: () => void;
  onOpenAdminConsole?: () => void;
}

const ACCENT_BADGE: Record<CategoryAccentColor, string> = {
  sky: "bg-sky-50 text-sky-700 border-sky-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cyan: "bg-cyan-50 text-cyan-800 border-cyan-200",
  slate: "bg-slate-100 text-slate-700 border-slate-300",
};

const MATURITY_META: Record<
  CourseMaturity,
  { badgeClass: string; summary: string }
> = {
  live: {
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    summary: "对应工程模块与互动沙盘已在工作台上线，可立即进入实操。",
  },
  partial: {
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    summary: "已有真实案例剖析与关联沙盘，可先看案例再进工作台演练。",
  },
  planned: {
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
    summary: "完整教学大纲已定型，支持预约开班或企业/个人定制咨询。",
  },
};

export default function CourseDetailPage({
  courseSlug,
  onNavigatePage,
  onOpenCourseDetail,
  onEnterWorkspace,
  onEnterPersonalVault,
  onEnterProjects,
  onEnterCaseStudio,
  onOpenBilling,
  onOpenInquiry,
  onOpenCohortPanel,
  onOpenInstructorCockpit,
  onOpenAdminConsole,
}: CourseDetailPageProps) {
  const { session } = useAuth();
  const hasPaidAccess = Boolean(session?.hasPaidAccess);
  const course = useMemo(() => getCourseBySlug(courseSlug), [courseSlug]);
  const category = useMemo(
    () => (course ? getCategoryById(course.categoryId) : undefined),
    [course],
  );

  const [expandedModules, setExpandedModules] = useState<string[]>(() =>
    course && course.modules.length > 0 ? [course.modules[0].code] : []
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [selectedMode, setSelectedMode] = useState<"coding" | "nocode">(
    "coding",
  );

  if (!course || !category) {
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
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            未找到对应的课程页面
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            课程路径可能已调整，请返回课程总览查看全部 6 大功能区与 16 门专题课。
          </p>
          <button
            type="button"
            onClick={() => onNavigatePage("courses")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回课程总览 (/courses)</span>
          </button>
        </main>
      </div>
    );
  }

  const maturityMeta = MATURITY_META[course.maturity];
  const allModuleIds = Array.from(
    new Set(course.modules.flatMap((m) => m.platformModuleIds)),
  );
  const allLabIds = Array.from(
    new Set(course.modules.flatMap((m) => m.platformLabIds)),
  );
  const allCaseIds = Array.from(
    new Set(course.modules.flatMap((m) => m.caseIds)),
  );
  const primaryModuleId = allModuleIds[0];

  const linkedModules = COURSE_MODULES.filter((m) =>
    allModuleIds.includes(m.id),
  );
  const linkedLabs = COURSE_LABS.filter((l) => allLabIds.includes(l.id));
  const linkedCases = CASE_STUDY_RECORDS.filter((c) =>
    allCaseIds.includes(c.id),
  );
  const nextCourses = course.nextCourseSlugs
    .map((slug) => getCourseBySlug(slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const allExpanded = expandedModules.length === course.modules.length;
  const toggleAllModules = () => {
    if (allExpanded) {
      setExpandedModules([]);
    } else {
      setExpandedModules(course.modules.map((m) => m.code));
    }
  };

  const toggleModule = (code: string) => {
    setExpandedModules((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };

  const buildWorkspaceQuery = () =>
    `organ=${course.categoryId}&course=${course.slug}&mode=${selectedMode}`;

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

      {/* Breadcrumb & Course Hero */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
          >
            <button
              type="button"
              onClick={() => onNavigatePage("home")}
              className="hover:text-slate-900"
            >
              首页
            </button>
            <ChevronRight className="h-3.5 w-3.5" />
            <button
              type="button"
              onClick={() => onNavigatePage("courses")}
              className="hover:text-slate-900"
            >
              课程体系 (/courses)
            </button>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-slate-700">
              {category.code} {category.name}
            </span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-slate-900">{course.title}</span>
          </nav>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${ACCENT_BADGE[category.accent]}`}
            >
              {category.code} · {category.name}
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-500">
              COURSE {String(course.order).padStart(2, "0")}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${maturityMeta.badgeClass}`}
            >
              {course.maturityLabel}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            {course.title}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-500">
            {course.tagline}
          </p>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-700">
            {course.intro}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <span>适合人群：{course.audienceLabel}</span>
            <span>·</span>
            <span>节奏：{course.cadence}</span>
            <span>·</span>
            <span className="font-mono tabular-nums">
              {course.modules.length} 个实操模块
            </span>
          </div>
        </div>
      </header>

      {/* Main 65% / 35% Dual-Column Layout */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 65% Content Column */}
          <div className="space-y-8 lg:col-span-8">
            {/* Outcomes Grid */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">
                学完本课你能直接拿到什么
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {course.outcomes.map((outcome) => (
                  <div
                    key={outcome}
                    className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3.5"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="text-xs leading-relaxed text-slate-800">
                      {outcome}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Prerequisites & Not For */}
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-sm font-bold text-slate-900">
                  先修基础与本地环境准备
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-slate-700">
                  {course.prerequisites}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-sm font-bold text-slate-900">
                  这门课不适合谁
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-slate-700">
                  {course.notFor}
                </p>
              </div>
            </section>

            {/* Dual-Track Support */}
            {(course.dualTrack.coding || course.dualTrack.nocode) && (
              <section className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    双轨支持：零代码专家 vs 工程实操视角
                  </h2>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedMode("coding")}
                      className={`rounded-md px-3 py-1 font-medium transition-colors ${
                        selectedMode === "coding"
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-600"
                      }`}
                    >
                      代码实操轨
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedMode("nocode")}
                      className={`rounded-md px-3 py-1 font-medium transition-colors ${
                        selectedMode === "nocode"
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-600"
                      }`}
                    >
                      零代码规范轨
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {course.dualTrack.coding ? (
                    <div className="rounded-lg bg-slate-50 p-4">
                      <div className="font-mono text-[11px] font-semibold text-sky-700">
                        CODING TRACK · 代码实操轨
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-700">
                        {course.dualTrack.coding}
                      </p>
                    </div>
                  ) : null}
                  {course.dualTrack.nocode ? (
                    <div className="rounded-lg bg-slate-50 p-4">
                      <div className="font-mono text-[11px] font-semibold text-emerald-700">
                        NO-CODE TRACK · 零代码规范轨
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-700">
                        {course.dualTrack.nocode}
                      </p>
                    </div>
                  ) : null}
                </div>
              </section>
            )}

            {/* Module-by-Module Syllabus */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    课程大纲与逐模块说明（{course.modules.length} 个模块）
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    点击模块展开“必抓故障 + 带走产出 + 验收标准”。所有模块均在你本机 AI Coding 环境中落地。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleAllModules}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  {allExpanded ? "全部收起" : "全部展开"}
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {course.modules.map((mod, idx) => {
                  const isOpen = expandedModules.includes(mod.code);
                  return (
                    <div key={mod.code} className="py-4">
                      <button
                        type="button"
                        onClick={() => toggleModule(mod.code)}
                        className="flex w-full items-start justify-between gap-3 text-left"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold tabular-nums text-sky-700">
                              {mod.code}
                            </span>
                            <span className="text-sm font-semibold text-slate-900">
                              {mod.title}
                            </span>
                            {idx === 0 ? (
                              <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                试学模块
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {mod.summary}
                          </p>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                        ) : (
                          <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                        )}
                      </button>

                      {isOpen ? (
                        <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                            <span>
                              <strong className="text-slate-900">必抓故障：</strong>
                              {mod.failureToCatch}
                            </span>
                          </div>
                          <div className="flex items-start gap-2">
                            <FolderGit2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700" />
                            <span>
                              <strong className="text-slate-900">带走产出：</strong>
                              {mod.deliverable}
                            </span>
                          </div>
                          <div className="flex items-start gap-2">
                            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                            <span>
                              <strong className="text-slate-900">验收标准：</strong>
                              {mod.acceptance}
                            </span>
                          </div>
                          {mod.platformModuleIds.length > 0 ? (
                            <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-slate-800">
                                关联《AI Coding》底座：
                              </span>
                              {mod.platformModuleIds.map((pmId) => {
                                const pm = COURSE_MODULES.find((m) => m.id === pmId);
                                return (
                                  <button
                                    key={pmId}
                                    type="button"
                                    onClick={() =>
                                      onEnterWorkspace(pmId, buildWorkspaceQuery())
                                    }
                                    className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-medium text-sky-700 hover:bg-sky-50"
                                  >
                                    <span className="font-mono font-semibold">
                                      {pm?.code ?? pmId.toUpperCase()}
                                    </span>
                                    <span>{pm?.title ?? "进入工作台"}</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </button>
                                );
                              })}
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Module 1 Sample Preview */}
            <section
              id="sample-preview"
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-sky-700">
                <Terminal className="h-4 w-4" />
                <span>FREE PREVIEW · {course.samplePreview.label}</span>
              </div>
              <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                {course.samplePreview.snippet}
              </pre>
            </section>

            {/* Deliverable Summary */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">
                整课核心交付资产
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {course.deliverableSummary}
              </p>
            </section>

            {/* Linked Platform Modules, Labs & Cases */}
            {(linkedModules.length > 0 ||
              linkedLabs.length > 0 ||
              linkedCases.length > 0) && (
              <section className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-slate-900">
                  站内关联工作台、沙盘与真实案例
                </h2>

                {linkedModules.length > 0 ? (
                  <div className="mt-4">
                    <div className="text-xs font-semibold text-slate-500">
                      关联工程模块
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {linkedModules.map((mod) => (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() =>
                            onEnterWorkspace(mod.id, buildWorkspaceQuery())
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-sky-300 hover:text-sky-700"
                        >
                          <span className="font-mono text-sky-700">
                            {mod.code}
                          </span>
                          <span>{mod.title}</span>
                          <ExternalLink className="h-3 w-3 text-slate-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {linkedLabs.length > 0 ? (
                  <div className="mt-4">
                    <div className="text-xs font-semibold text-slate-500">
                      关联交互沙盘
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {linkedLabs.map((lab) => (
                        <button
                          key={lab.id}
                          type="button"
                          onClick={() =>
                            onEnterWorkspace(
                              primaryModuleId ?? "m1",
                              buildWorkspaceQuery(),
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-700 hover:border-sky-300 hover:text-sky-700"
                        >
                          <Cpu className="h-3.5 w-3.5 text-sky-700" />
                          <span>
                            {lab.id} · {lab.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {linkedCases.length > 0 ? (
                  <div className="mt-4">
                    <div className="text-xs font-semibold text-slate-500">
                      关联真实案例实证
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {linkedCases.map((cs) => (
                        <button
                          key={cs.id}
                          type="button"
                          onClick={() => {
                            if (onEnterCaseStudio) {
                              onEnterCaseStudio(cs.id);
                            } else {
                              onNavigatePage("cases");
                            }
                          }}
                          className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 p-3.5 text-left transition-colors hover:bg-slate-100"
                        >
                          <div>
                            <div className="text-xs font-semibold text-slate-900">
                              {cs.title}
                            </div>
                            <div className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                              {cs.subtitle}
                            </div>
                          </div>
                          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>
            )}

            {/* FAQs */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-slate-500" />
                <h2 className="text-lg font-bold text-slate-900">常见问题</h2>
              </div>
              <div className="mt-4 divide-y divide-slate-100">
                {course.faqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={faq.q} className="py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFaqIndex((prev) => (prev === idx ? null : idx))
                        }
                        className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-slate-900"
                      >
                        <span>{faq.q}</span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                      </button>
                      {isOpen ? (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          {faq.a}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Next Courses */}
            {nextCourses.length > 0 ? (
              <section className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-slate-900">
                  下一步建议衔接的课程
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {nextCourses.map((next) => (
                    <button
                      key={next.slug}
                      type="button"
                      onClick={() => onOpenCourseDetail(next.slug)}
                      className="flex flex-col justify-between rounded-lg bg-slate-50 p-4 text-left transition-colors hover:bg-slate-100"
                    >
                      <div>
                        <div className="font-mono text-[11px] font-semibold text-sky-700">
                          COURSE {String(next.order).padStart(2, "0")}
                        </div>
                        <div className="mt-1 text-sm font-semibold text-slate-900">
                          {next.title}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          {next.intro}
                        </p>
                      </div>
                      <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-slate-800">
                        <span>查看详情</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          {/* Right 35% Sticky Action Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-6 space-y-5 rounded-xl border border-slate-200 bg-white p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    课程交付状态
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${maturityMeta.badgeClass}`}
                  >
                    {course.maturityLabel}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {maturityMeta.summary}
                </p>
              </div>

              {/* Primary Action CTA based on maturity */}
              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                {course.maturity === "live" && primaryModuleId ? (
                  <button
                    type="button"
                    onClick={() =>
                      onEnterWorkspace(primaryModuleId, buildWorkspaceQuery())
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    <span>进工作台实操</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : course.maturity === "partial" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        if (linkedCases[0] && onEnterCaseStudio) {
                          onEnterCaseStudio(linkedCases[0].id);
                        } else {
                          onNavigatePage("cases");
                        }
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                    >
                      <span>查看真实案例</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    {primaryModuleId ? (
                      <button
                        type="button"
                        onClick={() =>
                          onEnterWorkspace(
                            primaryModuleId,
                            buildWorkspaceQuery(),
                          )
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                      >
                        <span>进相关沙盘演练</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenInquiry}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-800"
                  >
                    <span>预约 / 咨询</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("sample-preview");
                    el?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>免费试学模块 1</span>
                </button>
              </div>

              {/* Local Execution & Commercial Scope Notice */}
              <div className="space-y-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div className="rounded-lg bg-slate-50 p-3.5">
                  <div className="font-semibold text-slate-900">
                    本地执行说明
                  </div>
                  <p className="mt-1 leading-relaxed">
                    本课在你的本地 AI Coding 工具中部署完成，站内提供方法大纲、验真标准与持续更新的前沿研究知识包。
                  </p>
                </div>

                {course.slug === "alphaos-quant-architect" ? (
                  <div className="rounded-lg bg-amber-50 p-3.5 text-amber-900">
                    <div className="font-semibold">独立实战营说明</div>
                    <p className="mt-1 leading-relaxed">
                      本课程包含站外 QuantGen 平台与硬件盒子交付，不计入站内全库畅学卡，需单独预约报名。
                    </p>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 p-3.5">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {hasPaidAccess ? "已开通全库畅学卡" : "全库畅学卡包含本课"}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        订阅全库畅学卡即可解锁站内 6 大功能区专题与 20 个交互沙盘。
                      </p>
                    </div>
                    {!hasPaidAccess ? (
                      <button
                        type="button"
                        onClick={onOpenBilling}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md bg-sky-700 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-sky-800"
                      >
                        <Lock className="h-3 w-3" />
                        <span>解锁</span>
                      </button>
                    ) : null}
                  </div>
                )}

                {course.externalRefs && course.externalRefs.length > 0 ? (
                  <div className="pt-1">
                    <div className="font-semibold text-slate-700">
                      参考仓与开源基座
                    </div>
                    <ul className="mt-1.5 space-y-1 text-[11px] text-slate-600">
                      {course.externalRefs.map((ref) => (
                        <li key={ref} className="break-all">
                          {ref}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
