import { Filter, Search } from "lucide-react";
import {
  AUDIENCE_OPTIONS,
  CATALOG_COURSES,
  SECOND_BRAIN_CATEGORIES,
  type AudienceSegment,
  type SecondBrainCategoryId,
} from "@/data/coursesCatalogData";
import { COURSE_ACCENT_STYLES } from "@/website/shared/ui/coursePresentation";

interface CoursesFilterBarProps {
  selectedCategory: SecondBrainCategoryId | "all";
  selectedAudience: AudienceSegment | "all";
  liveOnly: boolean;
  searchQuery: string;
  onSelectCategory: (category: SecondBrainCategoryId | "all") => void;
  onSelectAudience: (audience: AudienceSegment | "all") => void;
  onToggleLiveOnly: (liveOnly: boolean) => void;
  onSearchChange: (query: string) => void;
}

/** Sticky category, audience, live-status, and keyword filter bar for CoursesCatalogPage. */
export default function CoursesFilterBar({
  selectedCategory,
  selectedAudience,
  liveOnly,
  searchQuery,
  onSelectCategory,
  onSelectAudience,
  onToggleLiveOnly,
  onSearchChange,
}: CoursesFilterBarProps) {
  return (
    <div className="sticky top-16 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            <span>外脑功能区</span>
          </span>
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              selectedCategory === "all"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            全部 ({CATALOG_COURSES.length})
          </button>
          {SECOND_BRAIN_CATEGORIES.map((cat) => {
            const style = COURSE_ACCENT_STYLES[cat.accent];
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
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
                  onClick={() => onSelectAudience(opt.id)}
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
                id="courses-live-only"
                name="liveOnly"
                type="checkbox"
                checked={liveOnly}
                onChange={(e) => onToggleLiveOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
              />
              <span>仅看已上线工作台</span>
            </label>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                id="courses-search-input"
                name="coursesSearch"
                type="search"
                aria-label="搜索课程、故障或产出"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="搜索课程、故障或产出..."
                className="w-52 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
