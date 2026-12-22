import { useCallback, useEffect, useMemo } from "react";
import { ArrowRight, BookOpen, CreditCard, Gift, Sparkles, Terminal, Video } from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { getPublicCourseMetrics } from "@/data/courseMetrics";
import { captureReferralAttributionFromUrl } from "@/lib/referralAttribution";
import {
  CATALOG_COURSES,
  MVP_USER_LOOPS,
  SECOND_BRAIN_CATEGORIES,
  type AudienceSegment,
  type CatalogCourse,
  type SecondBrainCategoryId,
} from "@/data/coursesCatalogData";
import { COURSE_ACCENT_STYLES } from "@/website/shared/ui/coursePresentation";
import CourseCatalogCard from "@/website/features/courses/CourseCatalogCard";
import CoursesCatalogExtras from "@/website/features/courses/CoursesCatalogExtras";
import CoursesFilterBar from "@/website/features/courses/CoursesFilterBar";
import HomePricingSection from "@/website/features/home/HomePricingSection";
import SecondBrainHoneycomb from "@/website/shared/visuals/SecondBrainHoneycomb";
import { useCatalogFilter } from "@/website/shared/hooks/useCatalogFilter";
import { useWebsiteActions } from "@/website/shell/websiteActionsCore";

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

export default function CoursesCatalogPage() {
  const {
    navigatePage: onNavigatePage,
    openCourseDetail: onOpenCourseDetail,
    enterWorkspace,
    openBilling: onOpenBilling,
    openInquiry: onOpenInquiry,
  } = useWebsiteActions();
  const onEnterWorkspace = (moduleId?: string, queryParams?: string) =>
    enterWorkspace(moduleId, { queryParams });
  const { session } = useAuth();
  const hasPaidAccess = Boolean(session?.hasPaidAccess);
  const metrics = getPublicCourseMetrics();

  useEffect(() => {
    captureReferralAttributionFromUrl();
  }, []);

  const initialFilters = useMemo(
    () => ({
      category: "all" as SecondBrainCategoryId | "all",
      audience: parseAudienceFromUrl(),
      liveOnly: "all" as "all" | "live",
    }),
    [],
  );

  const coursePredicate = useCallback(
    (
      course: CatalogCourse,
      filters: {
        category: SecondBrainCategoryId | "all";
        audience: AudienceSegment | "all";
        liveOnly: "all" | "live";
      },
      q: string,
    ) => {
      if (filters.category !== "all" && course.categoryId !== filters.category) {
        return false;
      }
      if (
        filters.audience !== "all" &&
        !course.audience.includes(filters.audience)
      ) {
        return false;
      }
      if (filters.liveOnly === "live" && course.maturity !== "live") {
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
    },
    [],
  );

  const {
    query: searchQuery,
    setQuery: setSearchQuery,
    filters,
    setFilter,
    resetAll: resetCatalogFilters,
    filteredItems: filteredCourses,
  } = useCatalogFilter({
    items: CATALOG_COURSES,
    initialFilters,
    queryParamKey: "",
    predicate: coursePredicate,
  });

  const selectedCategory = filters.category;
  const selectedAudience = filters.audience;
  const liveOnly = filters.liveOnly === "live";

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
    setFilter("category", "all");
    requestAnimationFrame(() => {
      const el = document.getElementById(`organ-${organId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 overflow-x-hidden">
      {/* Hero + Honeycomb Second Brain Topology (Phase 1 同源黑曜石视觉) */}
      <section className="border-b border-white/10 bg-[#050507] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-xs font-medium text-[#bef264]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b00]" />
                <span>CODING EVERYTHING × 6 FUNCTIONAL ZONES × 12 COURSES</span>
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                用 Coding Everything，搭建你的第二外脑与课程体系
              </h1>
              <p className="mt-3 text-base leading-relaxed text-white/70">
                采用「腾讯会议直播带练 + 站内活体沙盒 + 老师审校 + Karpathy 三层外脑」交付模式，所有核心实战均由你在本地 AI 工具中亲手完成。
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace("m1")}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black transition-colors hover:bg-[#bef264] cursor-pointer"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>《AI Coding 工程全栈课》独立底座（{metrics.moduleCount} 模块 · {metrics.unitCount} 讲）</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {selectedAudience !== "all" ? (
                  (() => {
                    const loop = MVP_USER_LOOPS.find((l) => l.id === selectedAudience);
                    return loop ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs text-[#bef264]">
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span>最小学习环：{loop.label}</span>
                      </span>
                    ) : null;
                  })()
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-white/12 bg-white/[0.04] px-5 py-4 text-center sm:shrink-0">
              <div>
                <div className="font-mono text-2xl font-bold tabular-nums text-white">
                  6
                </div>
                <div className="mt-0.5 text-xs text-white/55">外脑功能区</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold tabular-nums text-white">
                  {CATALOG_COURSES.length}
                </div>
                <div className="mt-0.5 text-xs text-white/55">专题实战课程</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold tabular-nums text-[#bef264]">
                  {totalLiveCount}
                </div>
                <div className="mt-0.5 text-xs text-white/55">已上线工作台</div>
              </div>
            </div>
          </div>

          {/* Interactive CSS + SVG Honeycomb Brain */}
          <SecondBrainHoneycomb
            onSelectCategoryScroll={scrollToOrgan}
            onOpenCourseDetail={onOpenCourseDetail}
            onEnterBaseWorkspace={() => onEnterWorkspace("m1")}
          />
        </div>
      </section>

      {/* Sticky Filter Bar */}
      <CoursesFilterBar
        selectedCategory={selectedCategory}
        selectedAudience={selectedAudience}
        liveOnly={liveOnly}
        searchQuery={searchQuery}
        onSelectCategory={(cat) => setFilter("category", cat)}
        onSelectAudience={(aud) => setFilter("audience", aud)}
        onToggleLiveOnly={(checked) => setFilter("liveOnly", checked ? "live" : "all")}
        onSearchChange={setSearchQuery}
      />

      {/* 6 Category Sections */}
      <main className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {groupedCategories.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              当前筛选条件下没有匹配的课程。
            </p>
            <button
              type="button"
              onClick={resetCatalogFilters}
              className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              重置全部筛选条件
            </button>
          </div>
        ) : (
          groupedCategories.map(({ category, courses }) => {
            const style = COURSE_ACCENT_STYLES[category.accent];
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

                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {courses.map((course) => (
                    <CourseCatalogCard
                      key={course.slug}
                      course={course}
                      accent={category.accent}
                      onOpenCourseDetail={onOpenCourseDetail}
                      onEnterWorkspace={onEnterWorkspace}
                    />
                  ))}
                </div>
              </section>
            );
          })
        )}

        {/* 课程交付独特性与会员权益说明 */}
        <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="space-y-1.5 max-w-3xl">
              <div className="text-xs font-mono font-semibold text-sky-700">
                DELIVERY &amp; MEMBERSHIP · 直播交付与无套路权益
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                腾讯会议直播带练 × 一次性年付（无自动续费）
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                每期核心模块通过腾讯会议直播完成「先猜后验」实战带练，配合站内交互沙盒、作业审校与 Karpathy 三层个人外脑导出。
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenBilling}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer shrink-0"
            >
              <span>查看解锁方案与权益</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <Video className="w-4 h-4 text-sky-700" />
                <span>腾讯会议直播带练</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                不只发录播视频，定期在腾讯会议直接剖析报错现场、演示 Spec 边界与验收门禁。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <CreditCard className="w-4 h-4 text-emerald-700" />
                <span>支付宝 / 微信一次性年付</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                明确标注一次性买断周期，绝不绑定静默自动续费，支持前 100 名创始会员编号 VIP 卡记录。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <Gift className="w-4 h-4 text-violet-700" />
                <span>好友赠课与渠道归因</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                支持通过专属兑换码为团队同事或朋友赠课；所有合作渠道参数自动随报名记录透传核对。
              </p>
            </div>
          </div>
        </section>

        {/* 承接从首页迁出的定价梯度与三类人群起步路径 */}
        <section id="courses-pricing" className="mt-10 scroll-mt-20 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <HomePricingSection
            moduleCount={metrics.moduleCount}
            hasPaidAccess={hasPaidAccess}
            isLoggedIn={Boolean(session)}
            onNavigatePage={onNavigatePage}
            onEnterWorkspace={onEnterWorkspace}
            onOpenBilling={onOpenBilling}
          />
        </section>

        <CoursesCatalogExtras
          hasPaidAccess={hasPaidAccess}
          onNavigatePage={onNavigatePage}
          onEnterWorkspace={onEnterWorkspace}
          onOpenBilling={onOpenBilling}
          onOpenInquiry={onOpenInquiry}
        />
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
