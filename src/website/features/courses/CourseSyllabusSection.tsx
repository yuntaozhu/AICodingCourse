import { useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FolderGit2,
  ShieldCheck,
} from "lucide-react";
import { COURSE_MODULES } from "@/data/courseCurriculum";
import type { CatalogCourse } from "@/data/coursesCatalogData";
import { safeMarkdownUrlTransform } from "@/lib/safeMarkdownUrl";

interface CourseSyllabusSectionProps {
  course: CatalogCourse;
  buildWorkspaceQuery: () => string;
  onEnterWorkspace: (moduleId?: string, queryParams?: string) => void;
}

/** Expandable module-by-module syllabus list with failure, deliverable, and acceptance criteria. */
export default function CourseSyllabusSection({
  course,
  buildWorkspaceQuery,
  onEnterWorkspace,
}: CourseSyllabusSectionProps) {
  const [expandedModules, setExpandedModules] = useState<string[]>(() =>
    course.modules.length > 0 ? [course.modules[0].code] : [],
  );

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

  return (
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
                    {idx === 0 &&
                    mod.platformModuleIds.length > 0 &&
                    course.maturity !== "planned" ? (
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
                  {mod.detailMarkdown && !mod.detailMarkdown.includes("**必抓故障**") ? (
                    <div className="border-t border-slate-200/80 pt-2 text-xs leading-relaxed text-slate-600 [&_code]:rounded [&_code]:bg-slate-200/70 [&_code]:px-1 [&_h3]:mb-1 [&_h3]:font-semibold [&_h3]:text-slate-900 [&_ul]:list-disc [&_ul]:pl-4">
                      <ReactMarkdown urlTransform={safeMarkdownUrlTransform}>
                        {mod.detailMarkdown}
                      </ReactMarkdown>
                    </div>
                  ) : null}
                  {mod.platformModuleIds.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-2">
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
  );
}
