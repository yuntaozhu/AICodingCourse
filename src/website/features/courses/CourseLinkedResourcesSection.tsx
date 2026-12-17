import { ArrowRight, Cpu, ExternalLink } from "lucide-react";
import type { CaseStudyRecord } from "@/data/caseStudies";
import type { CourseModule, LabDefinition } from "@/data/courseCurriculum";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";

interface CourseLinkedResourcesSectionProps {
  linkedModules: CourseModule[];
  linkedLabs: LabDefinition[];
  linkedCases: CaseStudyRecord[];
  primaryModuleId?: string;
  buildWorkspaceQuery: () => string;
  onEnterWorkspace: (moduleId?: string, queryParams?: string) => void;
  onEnterCaseStudio?: (caseId: string) => void;
  onNavigatePage: (page: WebsitePageRoute) => void;
}

/** Linked platform modules, interactive labs, and verified case studies for a course. */
export default function CourseLinkedResourcesSection({
  linkedModules,
  linkedLabs,
  linkedCases,
  primaryModuleId,
  buildWorkspaceQuery,
  onEnterWorkspace,
  onEnterCaseStudio,
  onNavigatePage,
}: CourseLinkedResourcesSectionProps) {
  if (
    linkedModules.length === 0 &&
    linkedLabs.length === 0 &&
    linkedCases.length === 0
  ) {
    return null;
  }

  return (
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
                onClick={() => onEnterWorkspace(mod.id, buildWorkspaceQuery())}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-sky-300 hover:text-sky-700"
              >
                <span className="font-mono text-sky-700">{mod.code}</span>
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
                  onEnterWorkspace(primaryModuleId ?? "m1", buildWorkspaceQuery())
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
  );
}
