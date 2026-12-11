import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Layers,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import {
  CASE_STUDY_RECORDS,
  CORE_TEACHING_FLOW_STEPS,
  DESIGN_PATTERN_LINES,
  MATURITY_BADGE_MAP,
  PATTERN_REFLECTION_QUESTIONS,
  type CaseDomainKey,
  type CaseMaturityStatus,
} from "@/data/caseStudies";
import { COURSE_MODULES, COURSE_TRACKS } from "@/data/courseCurriculum";
import { getPublicCourseMetrics } from "@/data/courseMetrics";
import {
  FIRST_HOUR_DEFAULT_CHECKLIST,
  STANDARD_STARTER_KIT_TREE,
} from "@/data/projectTemplatesPublic";
import { fetchPublicCasesApi, type PublicPortfolioHighlight } from "@/lib/apiClient";
import WebsiteNavbar, { type WebsitePageRoute } from "./WebsiteNavbar";

interface CaseLibraryPageProps {
  onNavigatePage: (page: WebsitePageRoute) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onEnterProjects: (templateSlug?: string) => void;
  onEnterCaseStudio: (caseId?: string) => void;
  onEnterDiagnosis: () => void;
  onOpenBilling: () => void;
  onOpenCohortPanel: () => void;
  onOpenInstructorCockpit: () => void;
  onOpenAdminConsole: () => void;
}

const DOMAIN_FILTERS: Array<{ id: "all" | CaseDomainKey; label: string }> = [
  { id: "all", label: "全部案例领域" },
  { id: "personal-learning", label: "个人学习与考试诊断" },
  { id: "personal-coach", label: "AI 教练与个人日常工具" },
  { id: "research-modeling", label: "研究与计算建模" },
  { id: "enterprise-product", label: "企业 AI 产品项目" },
  { id: "enterprise-growth", label: "企业增长与营销技术" },
];

const MATURITY_FILTERS: Array<{ id: "all" | CaseMaturityStatus; label: string }> = [
  { id: "all", label: "全部实现阶段" },
  { id: "implemented", label: "已实现" },
  { id: "demo_simulated", label: "演示 / 模拟" },
];

export default function CaseLibraryPage({
  onNavigatePage,
  onEnterWorkspace,
  onEnterProjects,
  onEnterCaseStudio,
  onEnterDiagnosis,
  onOpenBilling,
  onOpenCohortPanel,
  onOpenInstructorCockpit,
  onOpenAdminConsole,
}: CaseLibraryPageProps) {
  const { session } = useAuth();
  const hasPaidAccess = Boolean(session?.hasPaidAccess);
  const metrics = getPublicCourseMetrics();
  const [selectedTrackId, setSelectedTrackId] = useState<string>(COURSE_TRACKS[0]?.id || "track-1");
  const [domainFilter, setDomainFilter] = useState<"all" | CaseDomainKey>("all");
  const [maturityFilter, setMaturityFilter] = useState<"all" | CaseMaturityStatus>("all");
  const [publicHighlights, setPublicHighlights] = useState<PublicPortfolioHighlight[]>([]);

  useEffect(() => {
    let active = true;
    void fetchPublicCasesApi()
      .then((res) => {
        if (active && Array.isArray(res.publicPortfolioHighlights)) {
          setPublicHighlights(res.publicPortfolioHighlights);
        }
      })
      .catch(() => {
        // Non-blocking fallback: static verified case records remain visible
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCases = useMemo(() => {
    return CASE_STUDY_RECORDS.filter((cs) => {
      if (domainFilter !== "all" && cs.domain !== domainFilter) return false;
      if (maturityFilter !== "all" && cs.maturityStatus !== maturityFilter) return false;
      return true;
    });
  }, [domainFilter, maturityFilter]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-sky-100 selection:text-sky-900">
      <WebsiteNavbar
        currentPage="cases"
        hasPaidAccess={hasPaidAccess}
        onNavigatePage={onNavigatePage}
        onEnterWorkspace={onEnterWorkspace}
        onEnterProjects={() => onEnterProjects()}
        onOpenBilling={onOpenBilling}
        onOpenCohortPanel={onOpenCohortPanel}
        onOpenInstructorCockpit={onOpenInstructorCockpit}
        onOpenAdminConsole={onOpenAdminConsole}
      />

      {/* Hero: Real Projects & Honest Product Positioning */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] cyber-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16 space-y-8">
          <div className="space-y-4 max-w-3xl">
            <div className="text-xs font-mono font-semibold text-sky-700 tracking-wide">
              CODING EVERYTHING · 真实项目案例库与工程实践路径
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15] [text-wrap:balance]">
              真实项目，不止学会使用 AI
            </h1>
            <p className="text-[15px] sm:text-base text-slate-700 leading-[1.75] max-w-2xl">
              我们将 <strong className="text-slate-950 font-semibold">KeyMaster 考试诊断</strong>、
              <strong className="text-slate-950 font-semibold">HiMCM #19243 数学建模</strong>、
              <strong className="text-slate-950 font-semibold">ECE-Brain AI 会议系统</strong>、
              <strong className="text-slate-950 font-semibold">GEO 企业事实工作台</strong> 与{" "}
              <strong className="text-slate-950 font-semibold">AI Squash Coach 个人运动教练分支</strong>{" "}
              整理为可进入课程、Project Studio 与教师评审的实证项目主线。每个案例都明确标出「已实现 / 演示模拟 / 规划中」，用可核验的交付物代替空泛宣传。
            </p>
          </div>

          {/* 7-Step Core Teaching Pipeline */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 pt-2">
            {CORE_TEACHING_FLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1.5 shadow-sm"
              >
                <div className="text-[11px] font-mono font-semibold text-sky-700 tabular-nums">
                  {item.step}. {item.title}
                </div>
                <p className="text-[11.5px] text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filter Toolbar & 6-Part Case Matrix */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="按案例领域筛选">
            {DOMAIN_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setDomainFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  domainFilter === f.id
                    ? "bg-sky-700 text-white font-semibold shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="按实现状态筛选">
            {MATURITY_FILTERS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMaturityFilter(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  maturityFilter === m.id
                    ? "bg-slate-900 text-white font-semibold"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredCases.map((cs) => {
            const maturity = MATURITY_BADGE_MAP[cs.maturityStatus];
            const lightMaturityColor =
              cs.maturityStatus === "implemented"
                ? "text-emerald-700"
                : cs.maturityStatus === "demo_simulated"
                ? "text-amber-700"
                : "text-slate-600";
            return (
              <article
                key={cs.id}
                className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between gap-5"
              >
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
          })}
        </div>

        {/* Consented Public Portfolio Highlights (if staff approved) */}
        {publicHighlights.length > 0 && (
          <div className="pt-4 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-emerald-700">
                AUTHORIZED PORTFOLIO
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                经学员授权与导师核验的脱敏作品集展示
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {publicHighlights.map((item) => (
                <article
                  key={item.id}
                  className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60 space-y-2"
                >
                  <div className="text-[11px] font-mono text-slate-500">
                    {item.creditName} · {item.hideSourceCode ? "已隐藏私有源码" : "公开可审阅"}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{item.publicTitle}</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">{item.publicSummary}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Complete 14-Module Curriculum Matrix & Starter Kit Contract */}
      <section id="curriculum-matrix" className="border-y border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono font-semibold text-sky-700 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>
                  FULL CURRICULUM MATRIX · {metrics.trackCount} 条主线 · {metrics.moduleCount} 个模块 · {metrics.labCount} 个沙盘
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                完整课程模块清单与 Starter Kit 目录契约
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                M1 全单元与人机双向校准活体沙盘向所有访客免费开放；点击任意模块可直接进入工作台查看学习路线，或在首页输入你的项目获取老师确认的定制模块组合。
              </p>
              <button
                type="button"
                onClick={() => onNavigatePage("courses")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline cursor-pointer pt-1"
              >
                <span>按第二外脑 6 大功能区查看 16 门专题课程与模块大纲 (/courses)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {COURSE_TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedTrackId(track.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    selectedTrackId === track.id
                      ? "bg-sky-700 text-white font-semibold"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-950"
                  }`}
                >
                  {track.title}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {COURSE_MODULES.filter((mod) => {
              const activeTrack = COURSE_TRACKS.find((t) => t.id === selectedTrackId);
              return !activeTrack || activeTrack.moduleIds.includes(mod.id);
            }).map((mod) => {
              const isFree = mod.id === "m1";
              const unlocked = isFree || hasPaidAccess;
              return (
                <article
                  key={mod.id}
                  className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-sky-700 font-semibold">{mod.code}</span>
                      <span
                        className={
                          unlocked
                            ? "text-emerald-700 font-medium"
                            : "text-slate-500 inline-flex items-center gap-1"
                        }
                      >
                        {!unlocked && <Lock className="w-3 h-3" />}
                        {isFree ? "免费样板" : unlocked ? "已解锁" : "付费模块"}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">{mod.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {mod.learningObjectives[0] || mod.boundaryNote}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-mono text-[11px] text-slate-500">
                      交付：{mod.deliverables[0] || "工程规格与验证"}
                    </span>
                    <button
                      type="button"
                      onClick={() => onEnterWorkspace(mod.id)}
                      className="inline-flex items-center gap-1 text-sky-700 font-semibold hover:underline cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>进入学习</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Starter Kit Standard Directory Contract */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
              <div className="text-xs font-mono font-semibold text-sky-700">
                STANDARD STARTER KIT CONTRACT · 工程目录白名单契约
              </div>
              <div className="space-y-2 text-xs">
                {STANDARD_STARTER_KIT_TREE.map((node) => (
                  <div
                    key={node.path}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    <div>
                      <code className="font-mono text-sky-700 font-semibold">{node.path}</code>
                      <p className="text-slate-600 mt-0.5">{node.purpose}</p>
                    </div>
                    <span
                      className={`font-mono text-[10px] shrink-0 font-semibold ${
                        node.writable ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      {node.writable ? "可编辑" : "只读护栏"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
              <div className="text-xs font-mono font-semibold text-emerald-700">
                FIRST HOUR CHECKLIST · 第一小时必做检查单
              </div>
              <ul className="space-y-2 text-xs text-slate-700">
                {FIRST_HOUR_DEFAULT_CHECKLIST.map((item, idx) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    <span className="font-mono text-emerald-700 font-semibold tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <div className="space-y-0.5">
                      <div className="font-semibold text-slate-900">{item.label}</div>
                      <div className="text-[11px] text-slate-600 leading-relaxed">{item.detail}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Design Patterns & AI Engineering Mainline */}
      <section className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-mono font-semibold text-violet-700">
              ARCHITECTURE &amp; PATTERN TRADE-OFFS
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              在真实案例变化点学习设计模式，拒绝过度设计
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              我们不另开“背诵 23 种设计模式”的孤立理论课，而是围绕项目中的真实变化点训练判断力：每次引入抽象都必须回答四个问题。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PATTERN_REFLECTION_QUESTIONS.map((q, idx) => (
              <div
                key={q}
                className="p-4 rounded-xl border border-slate-200 bg-white space-y-1.5 shadow-sm"
              >
                <div className="text-[11px] font-mono font-semibold text-sky-700 tabular-nums">
                  反思 0{idx + 1}
                </div>
                <div className="text-xs font-semibold text-slate-900 leading-relaxed">{q}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {DESIGN_PATTERN_LINES.map((pat) => (
              <article
                key={pat.id}
                className="p-5 rounded-xl border border-slate-200 bg-white space-y-3 text-xs shadow-sm"
              >
                <div>
                  <div className="font-mono text-[11px] text-violet-700 font-semibold">
                    {pat.englishName}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{pat.name}</h3>
                </div>
                <div className="space-y-2">
                  <div>
                    <span className="font-mono text-slate-500 block">案例变化点</span>
                    <span className="text-slate-800">{pat.caseChangePoint}</span>
                  </div>
                  <div>
                    <span className="font-mono font-semibold text-rose-700 block">不用模式会怎样</span>
                    <span className="text-slate-700">{pat.withoutPatternRisk}</span>
                  </div>
                  <div>
                    <span className="font-mono font-semibold text-amber-700 block">成本与更简单替代</span>
                    <span className="text-slate-700">
                      {pat.abstractionCost}。替代方案：{pat.simplerAlternative}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-slate-500">
                    模块：{pat.relatedModuleIds.map((m) => m.toUpperCase()).join(" · ")}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace(pat.relatedModuleIds[0] || "m1")}
                    className="text-sky-700 font-semibold hover:underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    进入模块 →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dual Separated Inquiry CTAs: Student/Parent vs Enterprise */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-sky-200 bg-sky-50/70 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="text-xs font-mono font-semibold text-sky-700 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                <span>学生 / 家长与个人自学路径</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                用 KeyMaster 与 HiMCM 培养自主诊断与研究工程能力
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                面向中学生、高校科研入门及个人学习者：先免费体验 M1 与学习诊断档案，再按需选择自学或教师小班带教。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigatePage("teens")}
                className="px-4 py-2.5 rounded-lg bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                前往青少年与家长专题 →
              </button>
              <button
                type="button"
                onClick={onEnterDiagnosis}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
              >
                打开 KeyMaster 学习诊断
              </button>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-violet-200 bg-violet-50/70 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="text-xs font-mono font-semibold text-violet-700 flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>企业团队 / 业务负责人服务入口</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                围绕 ECE-Brain 与 GEO 开展团队 AI 工程培训与陪跑
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                带着企业真实业务挑战与合规边界入营，共同定义可交付原型任务、静态审计与真实效果验收标准，不混同个人学生销售流。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigatePage("teams")}
                className="px-4 py-2.5 rounded-lg bg-violet-700 text-white font-semibold text-xs hover:bg-violet-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                前往企业培训与工作坊入口 →
              </button>
              <button
                type="button"
                onClick={() => onEnterProjects("geo-evidence-lab")}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 hover:bg-slate-100 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>启动 GEO Evidence Lab</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
