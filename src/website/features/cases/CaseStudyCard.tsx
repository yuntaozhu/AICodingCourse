import { ArrowRight, ExternalLink, FolderGit2 } from "lucide-react";
import { MATURITY_BADGE_MAP, type CaseStudyRecord } from "@/data/caseStudies";

interface CaseStudyCardProps {
  cs: CaseStudyRecord;
  onEnterCaseStudio: (caseId?: string) => void;
  onEnterProjects: (templateSlug?: string) => void;
  onEnterDiagnosis: () => void;
}

export default function CaseStudyCard({
  cs,
  onEnterCaseStudio,
  onEnterProjects,
  onEnterDiagnosis,
}: CaseStudyCardProps) {
  const maturity = MATURITY_BADGE_MAP[cs.maturityStatus];
  const lightMaturityColor =
    cs.maturityStatus === "implemented"
      ? "text-emerald-700"
      : cs.maturityStatus === "demo_simulated"
      ? "text-amber-700"
      : "text-slate-600";

  return (
    <article className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <div className="flex flex-wrap items-center gap-2 text-slate-500">
            <span className="text-sky-700 font-semibold">{cs.code}</span>
            <span aria-hidden="true">·</span>
            <span>{cs.domainLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={`${lightMaturityColor} font-medium`}>{maturity.label}</span>
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 leading-snug">{cs.title}</h2>
          <p className="text-[13px] text-slate-600 leading-relaxed">{cs.subtitle}</p>
        </div>

        {/* 6-Part Standardized Case Template */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 pt-3 border-t border-slate-200 text-xs">
          <div>
            <dt className="font-mono text-slate-500">01. 遇到什么问题</dt>
            <dd className="text-slate-800 mt-1 leading-relaxed">{cs.template.problem}</dd>
          </div>
          <div>
            <dt className="font-mono text-slate-500">02. 做了什么</dt>
            <dd className="text-slate-800 mt-1 leading-relaxed">
              {cs.template.whatWasBuilt}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-slate-500">03. 学员本人负责什么</dt>
            <dd className="text-slate-800 mt-1 leading-relaxed">
              {cs.template.learnerRoleAndContribution}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-slate-500">04. 交付了什么</dt>
            <dd className="text-slate-800 mt-1 leading-relaxed">
              {cs.template.deliverables}
            </dd>
          </div>
          <div>
            <dt className="font-mono font-semibold text-emerald-700">05. 如何验证</dt>
            <dd className="text-slate-800 mt-1 leading-relaxed">
              {cs.template.verificationMethod}
            </dd>
          </div>
          <div>
            <dt className="font-mono font-semibold text-amber-700">06. 当前阶段与限制</dt>
            <dd className="text-slate-700 mt-1 leading-relaxed">
              {cs.template.currentStageAndLimits}
            </dd>
          </div>
        </dl>

        {/* Paper Reference & Authentic Visual Debugging Strip */}
        {(cs.paperReference || (cs.evidenceSnapshots && cs.evidenceSnapshots.length > 0)) && (
          <div className="p-3.5 rounded-xl border border-sky-200 bg-sky-50/70 space-y-3 text-[11px]">
            {cs.paperReference && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-slate-800">
                  <span className="font-mono font-semibold text-sky-700">论文对照：</span>
                  <span>{cs.paperReference.title}</span>
                </div>
                <a
                  href={cs.paperReference.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono font-semibold text-sky-700 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>查看论文 PDF</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            {cs.evidenceSnapshots && cs.evidenceSnapshots.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  cs.evidenceSnapshots[1],
                  cs.evidenceSnapshots[3],
                  cs.evidenceSnapshots[6],
                  cs.evidenceSnapshots[7],
                ]
                  .filter((s): s is NonNullable<typeof s> => Boolean(s))
                  .map((snap) => (
                    <button
                      key={snap.step}
                      type="button"
                      onClick={() => onEnterCaseStudio(cs.id)}
                      className="text-left rounded-lg overflow-hidden border border-slate-200 bg-white hover:border-sky-400 transition-colors cursor-pointer"
                    >
                      <div className="h-20 bg-slate-100 overflow-hidden flex items-center justify-center">
                        <img
                          src={snap.imageUrl}
                          alt={snap.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="px-2 py-1.5 font-mono text-[10px] text-slate-700 truncate">
                        {snap.step}. {snap.stageLabel}
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Boundary / Simulation vs Real / Consent Disclosure */}
        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5 text-[11.5px] leading-relaxed">
          <div className="text-slate-700">
            <span className="font-mono font-semibold text-sky-700">边界与实证口径：</span>
            {cs.simulationVsRealNote}
          </div>
          <div className="text-slate-600">
            <span className="font-mono font-semibold text-slate-700">隐私与授权边界：</span>
            {cs.consentBoundary}
          </div>
          <div className="text-slate-500 font-mono">
            关联模式：{cs.patternTags.join(" · ")} / 对应路径：{cs.coursePathLabel}
          </div>
        </div>
      </div>

      {/* Working Action Controls */}
      <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEnterCaseStudio(cs.id)}
            className="px-3.5 py-2 rounded-lg bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>进入 Case Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {cs.starterTemplateSlug && (
            <button
              type="button"
              onClick={() => onEnterProjects(cs.starterTemplateSlug || undefined)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-800 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <FolderGit2 className="w-3.5 h-3.5 text-sky-700" />
              <span>启动项目模板</span>
            </button>
          )}

          {cs.id === "keymaster" && (
            <button
              type="button"
              onClick={onEnterDiagnosis}
              className="px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-xs text-emerald-800 font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              体验学习诊断档案
            </button>
          )}
        </div>

        {cs.publicUrl && (
          <a
            href={cs.publicUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-mono text-slate-600 hover:text-sky-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>{cs.publicUrlLabel || "公开原型 / 仓库"}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </article>
  );
}
