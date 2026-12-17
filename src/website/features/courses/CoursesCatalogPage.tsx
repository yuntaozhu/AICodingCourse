import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Sparkles, Terminal } from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import {
  CATALOG_COURSES,
  MICRO_LOOPS,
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
  const [activeMicroLoopId, setActiveMicroLoopId] = useState<string | null>(null);
  const highlightedHubs = useMemo(() => {
    if (!activeMicroLoopId) return undefined;
    return MICRO_LOOPS.find((l) => l.id === activeMicroLoopId)?.hubs;
  }, [activeMicroLoopId]);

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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero + Honeycomb Second Brain Topology */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 font-mono text-xs font-medium text-sky-700">
                <span>CODING EVERYTHING × 6 FUNCTIONAL ZONES × 12 COURSES</span>
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                用 Coding Everything，重塑你的第二外脑
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Coding Everything 是方法与控制底座，第二外脑是你亲手搭起来的六个功能区。所有课程均由你在本地部署 AI Coding 工具完成，站内提供大纲、验真标准与持续更新的前沿研究知识包。
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace("m1")}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  <Terminal className="h-3.5 w-3.5 text-sky-300" />
                  <span>《AI Coding 工程全栈课》独立底座（14 模块 · PPT · 20 沙盘）</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {selectedAudience !== "all" ? (
                  (() => {
                    const loop = MVP_USER_LOOPS.find((l) => l.id === selectedAudience);
                    return loop ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs text-sky-800">
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span>最小学习环：{loop.label}</span>
                      </span>
                    ) : null;
                  })()
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-center sm:shrink-0">
              <div>
                <div className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                  6
                </div>
                <div className="mt-0.5 text-xs text-slate-500">外脑功能区</div>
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

          {/* Interactive CSS + SVG Honeycomb Brain */}
          <SecondBrainHoneycomb
            onSelectCategoryScroll={scrollToOrgan}
            onOpenCourseDetail={onOpenCourseDetail}
            onEnterBaseWorkspace={() => onEnterWorkspace("m1")}
            highlightedHubs={highlightedHubs}
          />

          {/* Three High-Frequency Micro-Loops */}
          <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3">
            {MICRO_LOOPS.map((loop) => {
              const isSelected = activeMicroLoopId === loop.id;
              return (
                <button
                  key={loop.id}
                  type="button"
                  onClick={() =>
                    setActiveMicroLoopId((prev) =>
                      prev === loop.id ? null : loop.id,
                    )
                  }
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? "border-sky-400 bg-sky-50/70"
                      : "border-slate-200 bg-slate-50/70 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900">
                    <span>{loop.name}</span>
                    <span className="font-mono text-[10px] font-medium text-sky-700">
                      {isSelected ? "已高亮中枢" : "点击高亮"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {loop.summary}
                  </p>
                </button>
              );
            })}
          </div>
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
