import { ArrowRight, BookOpen, ExternalLink, Lock } from "lucide-react";
import type { CaseStudyRecord } from "@/data/caseStudies";
import type { CatalogCourse } from "@/data/coursesCatalogData";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";

interface CourseDetailSidebarProps {
  course: CatalogCourse;
  maturityMeta: { badgeClass: string; summary: string };
  primaryModuleId?: string;
  linkedCases: CaseStudyRecord[];
  hasPaidAccess: boolean;
  buildWorkspaceQuery: () => string;
  onEnterWorkspace: (moduleId?: string, queryParams?: string) => void;
  onEnterCaseStudio?: (caseId?: string) => void;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onOpenInquiry: () => void;
  onOpenBilling: () => void;
}

export default function CourseDetailSidebar({
  course,
  maturityMeta,
  primaryModuleId,
  linkedCases,
  hasPaidAccess,
  buildWorkspaceQuery,
  onEnterWorkspace,
  onEnterCaseStudio,
  onNavigatePage,
  onOpenInquiry,
  onOpenBilling,
}: CourseDetailSidebarProps) {
  return (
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
                  订阅全库畅学卡即可解锁站内 6 大功能区专题与 22 个交互沙盘。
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
  );
}
