import { ArrowRight, ExternalLink } from "lucide-react";
import type { CatalogCourse, CategoryAccentColor } from "@/data/coursesCatalogData";
import { COURSE_ACCENT_STYLES, COURSE_MATURITY_META } from "@/website/shared/ui/coursePresentation";

interface CourseCatalogCardProps {
  course: CatalogCourse;
  accent: CategoryAccentColor;
  onOpenCourseDetail: (slug: string) => void;
  onEnterWorkspace: (moduleId?: string, queryParams?: string) => void;
}

export default function CourseCatalogCard({
  course,
  accent,
  onOpenCourseDetail,
  onEnterWorkspace,
}: CourseCatalogCardProps) {
  const style = COURSE_ACCENT_STYLES[accent];
  const maturityMeta = COURSE_MATURITY_META[course.maturity];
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
      className={`flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors ${style.cardHover}`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`font-mono text-xs font-semibold tabular-nums ${style.labelText}`}
          >
            COURSE {courseNumber}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${maturityMeta.badgeClass}`}
            >
              {course.maturityLabel}
            </span>
            {course.level ? (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                {course.level}
              </span>
            ) : null}
          </div>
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
}
