import { lazy, Suspense, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Terminal,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { CASE_STUDY_RECORDS } from "@/data/caseStudies";
import { COURSE_LABS, COURSE_MODULES } from "@/data/courseCurriculum";
import {
  getCategoryById,
  getCourseBySlug,
} from "@/data/coursesCatalogData";
import {
  COURSE_ACCENT_STYLES,
  COURSE_MATURITY_META,
} from "@/website/shared/ui/coursePresentation";
import CourseDetailSidebar from "@/website/features/courses/CourseDetailSidebar";
import CourseLinkedResourcesSection from "@/website/features/courses/CourseLinkedResourcesSection";
import CourseOntologyCockpit from "@/components/ontology/CourseOntologyCockpit";
import CourseSyllabusSection from "@/website/features/courses/CourseSyllabusSection";
import FaqAccordion from "@/website/shared/ui/FaqAccordion";
import { useWebsiteActions } from "@/website/shell/websiteActionsCore";

// Only the youth-stem-maker course page needs this sandbox.
const StemBrakingSandbox = lazy(
  () => import("@/components/sandboxes/StemBrakingSandbox"),
);

interface CourseDetailPageProps {
  courseSlug: string;
}

export default function CourseDetailPage({ courseSlug }: CourseDetailPageProps) {
  const {
    navigatePage: onNavigatePage,
    openCourseDetail: onOpenCourseDetail,
    enterWorkspace,
    enterCaseStudio: onEnterCaseStudio,
    openBilling: onOpenBilling,
    openInquiry: onOpenInquiry,
  } = useWebsiteActions();
  const onEnterWorkspace = (moduleId?: string, queryParams?: string) =>
    enterWorkspace(moduleId, { queryParams });
  const { session } = useAuth();
  const hasPaidAccess = Boolean(session?.hasPaidAccess);
  const course = useMemo(() => getCourseBySlug(courseSlug), [courseSlug]);
  const category = useMemo(
    () => (course ? getCategoryById(course.categoryId) : undefined),
    [course],
  );

  const [selectedMode, setSelectedMode] = useState<"coding" | "nocode">(
    "coding",
  );

  if (!course || !category) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            未找到对应的课程页面
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            课程路径可能已调整，请返回课程总览查看全部 6 大功能区与 12 门专题课。
          </p>
          <button
            type="button"
            onClick={() => onNavigatePage("courses")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回课程总览</span>
          </button>
        </main>
      </div>
    );
  }

  const maturityMeta = COURSE_MATURITY_META[course.maturity];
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

  const buildWorkspaceQuery = () =>
    `organ=${course.categoryId}&course=${course.slug}&mode=${selectedMode}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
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
              课程体系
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
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${COURSE_ACCENT_STYLES[category.accent].badge}`}
            >
              {category.code} · {category.name}
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-500">
              COURSE {String(course.order).padStart(2, "0")}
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
                    <div
                      className={`rounded-lg p-4 transition-all ${
                        selectedMode === "coding"
                          ? "bg-sky-50/70 ring-2 ring-sky-500"
                          : "bg-slate-50 opacity-75"
                      }`}
                    >
                      <div className="font-mono text-[11px] font-semibold text-sky-700">
                        CODING TRACK · 代码实操轨
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-700">
                        {course.dualTrack.coding}
                      </p>
                    </div>
                  ) : null}
                  {course.dualTrack.nocode ? (
                    <div
                      className={`rounded-lg p-4 transition-all ${
                        selectedMode === "nocode"
                          ? "bg-emerald-50/70 ring-2 ring-emerald-500"
                          : "bg-slate-50 opacity-75"
                      }`}
                    >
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

            {/* 专题课本体能力拓扑 */}
            <CourseOntologyCockpit
              scope="course"
              targetId={course.slug}
              title={course.title}
              onOpenModule={(mId) => onEnterWorkspace(mId, buildWorkspaceQuery())}
              onOpenCourse={(cSlug) => onOpenCourseDetail(cSlug)}
              onOpenBlog={(bSlug) => {
                window.history.pushState({}, "", `/blog/${encodeURIComponent(bSlug)}`);
                window.dispatchEvent(new PopStateEvent("popstate"));
              }}
            />

            {/* Module-by-Module Syllabus */}
            <CourseSyllabusSection
              course={course}
              buildWorkspaceQuery={buildWorkspaceQuery}
              onEnterWorkspace={onEnterWorkspace}
            />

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

            {course.slug === "youth-stem-maker" ? (
              <Suspense
                fallback={
                  <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                    沙盒加载中…
                  </div>
                }
              >
                <StemBrakingSandbox />
              </Suspense>
            ) : null}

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
            <CourseLinkedResourcesSection
              linkedModules={linkedModules}
              linkedLabs={linkedLabs}
              linkedCases={linkedCases}
              primaryModuleId={primaryModuleId}
              buildWorkspaceQuery={buildWorkspaceQuery}
              onEnterWorkspace={onEnterWorkspace}
              onEnterCaseStudio={onEnterCaseStudio}
              onNavigatePage={onNavigatePage}
            />

            {/* FAQs */}
            <section className="deferred-section rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-slate-500" />
                <h2 className="text-lg font-bold text-slate-900">常见问题</h2>
              </div>
              <FaqAccordion items={course.faqs} groupName={`course-faq-${course.slug}`} />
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
          <CourseDetailSidebar
            course={course}
            maturityMeta={maturityMeta}
            primaryModuleId={primaryModuleId}
            linkedCases={linkedCases}
            hasPaidAccess={hasPaidAccess}
            buildWorkspaceQuery={buildWorkspaceQuery}
            onEnterWorkspace={onEnterWorkspace}
            onEnterCaseStudio={onEnterCaseStudio}
            onNavigatePage={onNavigatePage}
            onOpenInquiry={onOpenInquiry}
            onOpenBilling={onOpenBilling}
          />
        </div>
      </main>
    </div>
  );
}
