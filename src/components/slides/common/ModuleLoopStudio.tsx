import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Compass,
  FileCode2,
  GraduationCap,
  HelpCircle,
  Layers,
  Sparkles,
  Wrench,
} from "lucide-react";
import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";
import { CopySnippetButton } from "@/components/sandboxes/SandboxFrame";
import { stopRevealKey, stopRevealWheel } from "@/components/sandboxes/revealEvents";
import { useAuth } from "@/context/authContextCore";
import {
  getModuleTeachingPackage,
  type PublicModuleTeachingPackage,
} from "@/data/moduleTeachingPackages";
import {
  getKnowledgeEntriesForModule,
  KNOWLEDGE_CATEGORY_LABELS,
  type KnowledgeModuleCode,
} from "@/data/teamKnowledgeBase";
import {
  getRuntimeKnowledgeEntriesForModule,
  RUNTIME_WORKSHOP_MODULE_CODES,
} from "@/data/runtimeKnowledgeBase";
import { fetchAuthorizedModuleDetail } from "@/lib/apiClient";
import {
  getSourceKbHighlights,
  sourceKbLinksPath,
} from "@/data/moduleSourceKbHighlights";

export interface LoopCaseBlock {
  title: string;
  scenario: string;
  steps: string[];
  /** Extra teaching bullets shown under steps to densify the card (no inner scroll). */
  checkpoints?: string[];
  snippetLabel?: string;
  snippet?: string;
  verdict: string;
}

export interface LoopDodItem {
  id: string;
  label: string;
  verifyHint: string;
}

export interface ModuleLoopStudioProps {
  moduleCode: string;
  eyebrow: string;
  title: string;
  notes: string;
  backgroundColor?: string;
  objective: string;
  boundary: string;
  positiveCase: LoopCaseBlock;
  failureCase: LoopCaseBlock;
  dodItems: LoopDodItem[];
  artifactTitle: string;
  artifactFilename: string;
  artifactContent: string;
  reflectionQuestion: string;
  reflectionHint: string;
  practiceTitle: string;
  practicePassedCount: number;
  practiceTotalCount: number;
  renderPractice: (helpers: {
    checkedDodIds: string[];
    toggleDod: (id: string) => void;
  }) => React.ReactNode;
}

type StudioTab = "cases" | "practice" | "artifact" | "transfer";
type CasesSubView = "examples" | "compare";
type PracticeSideView = "dod" | "rubric";
type TransferSubView = "homework" | "instructor";

export default function ModuleLoopStudio({
  moduleCode,
  eyebrow,
  title,
  notes,
  backgroundColor = "#040711",
  objective,
  boundary,
  positiveCase,
  failureCase,
  dodItems,
  artifactTitle,
  artifactFilename,
  artifactContent,
  reflectionQuestion,
  reflectionHint,
  practiceTitle,
  practicePassedCount,
  practiceTotalCount,
  renderPractice,
}: ModuleLoopStudioProps) {
  const { session } = useAuth();
  const isInstructor = Boolean(session?.isAdmin || session?.isInstructorOrTa);
  const [activeTab, setActiveTab] = useState<StudioTab>("cases");
  const [casesSubView, setCasesSubView] = useState<CasesSubView>("examples");
  const [practiceSideView, setPracticeSideView] = useState<PracticeSideView>("dod");
  const [transferSubView, setTransferSubView] = useState<TransferSubView>("homework");
  const [checkedDodIds, setCheckedDodIds] = useState<string[]>([]);
  const [showReflectionHint, setShowReflectionHint] = useState(false);
  const [instructorFetchResult, setInstructorFetchResult] = useState<{
    moduleCode: string;
    pkg: PublicModuleTeachingPackage | null;
    failed: boolean;
  } | null>(null);

  const teachingPkg = getModuleTeachingPackage(moduleCode);
  const sourceKbHighlights = getSourceKbHighlights(moduleCode);
  const sourceKbPath = sourceKbLinksPath(moduleCode);
  const resolvedTransferSubView: TransferSubView =
    isInstructor && transferSubView === "instructor" ? "instructor" : "homework";
  const authorizedPkg =
    isInstructor && instructorFetchResult?.moduleCode === moduleCode
      ? instructorFetchResult.pkg
      : null;
  const loadingInstructorPkg =
    isInstructor &&
    activeTab === "transfer" &&
    resolvedTransferSubView === "instructor" &&
    instructorFetchResult?.moduleCode !== moduleCode;

  useEffect(() => {
    if (!isInstructor || activeTab !== "transfer" || resolvedTransferSubView !== "instructor") {
      return;
    }
    if (instructorFetchResult?.moduleCode === moduleCode) {
      return;
    }
    let active = true;
    fetchAuthorizedModuleDetail(moduleCode.toLowerCase())
      .then((res) => {
        if (!active) return;
        if (res.instructorAuthorized && res.teachingPackage) {
          setInstructorFetchResult({
            moduleCode,
            pkg: res.teachingPackage as unknown as PublicModuleTeachingPackage,
            failed: false,
          });
        } else {
          setInstructorFetchResult({ moduleCode, pkg: null, failed: true });
        }
      })
      .catch(() => {
        if (active) {
          setInstructorFetchResult({ moduleCode, pkg: null, failed: true });
        }
      });
    return () => {
      active = false;
    };
  }, [activeTab, instructorFetchResult?.moduleCode, isInstructor, moduleCode, resolvedTransferSubView]);
  const matchedRuntimeCode = RUNTIME_WORKSHOP_MODULE_CODES.find(
    (code) => code.toLowerCase() === moduleCode.toLowerCase()
  );
  const isRuntimeModule = Boolean(matchedRuntimeCode);
  const resolvedModCode = (matchedRuntimeCode || moduleCode.toUpperCase()) as KnowledgeModuleCode;
  const moduleKbEntries = isRuntimeModule
    ? getRuntimeKnowledgeEntriesForModule(resolvedModCode)
    : getKnowledgeEntriesForModule(resolvedModCode);

  const toggleDod = (id: string) => {
    setCheckedDodIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenTeamKb = () => {
    window.dispatchEvent(
      new CustomEvent("course:open-team-kb", {
        detail: { moduleCode: resolvedModCode },
      })
    );
  };

  const dodDoneCount = checkedDodIds.length;
  const allDodDone = dodDoneCount === dodItems.length && practicePassedCount >= practiceTotalCount;

  return (
    <Slide backgroundColor={backgroundColor} notes={notes}>
      <SlideShell
        className="w-full max-w-6xl mx-auto justify-start gap-2"
        onKeyDown={stopRevealKey}
        onWheel={stopRevealWheel}
      >
        {/* Top Header + Tabs */}
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
              {moduleCode} · {eyebrow}
            </div>
            <h2 className={`${slideType.title} mt-0.5`}>
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div
              className="flex items-center gap-1 p-0.5 rounded-lg bg-white/5 border border-white/10"
              role="tablist"
              aria-label={`${moduleCode} 学习闭环导航`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "cases"}
                onClick={() => setActiveTab("cases")}
                className={`px-2.5 py-1 rounded slide-meta font-medium cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === "cases"
                    ? "bg-white text-slate-950 font-semibold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Compass className="w-3 h-3" />
                <span>01 案例与对比</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "practice"}
                onClick={() => setActiveTab("practice")}
                className={`px-2.5 py-1 rounded slide-meta font-medium cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === "practice"
                    ? "bg-gemini-cyan text-slate-950 font-semibold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Wrench className="w-3 h-3" />
                <span>
                  02 演练与 Rubric ({practicePassedCount}/{practiceTotalCount})
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "artifact"}
                onClick={() => setActiveTab("artifact")}
                className={`px-2.5 py-1 rounded slide-meta font-medium cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === "artifact"
                    ? "bg-gemini-purple text-white font-semibold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <FileCode2 className="w-3 h-3" />
                <span>03 产物与知识库</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "transfer"}
                onClick={() => setActiveTab("transfer")}
                className={`px-2.5 py-1 rounded slide-meta font-medium cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === "transfer"
                    ? "bg-emerald-400 text-slate-950 font-semibold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <GraduationCap className="w-3 h-3" />
                <span>04 迁移与备课</span>
              </button>
            </div>

            <div
              className={`px-2.5 py-1 rounded-lg border slide-meta font-mono tabular-nums whitespace-nowrap flex items-center gap-1.5 ${
                allDodDone
                  ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                  : "bg-white/5 border-white/10 text-slate-300"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                DoD {dodDoneCount}/{dodItems.length}
              </span>
            </div>
          </div>
        </div>

        {/* Compact objective / boundary — shrink-to-content, never flex-steal height */}
        <div className={`${slideLayout.compare} shrink-0`}>
          <div className={`${slideLayout.callout} !py-2 !px-3 space-y-1`}>
            <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
              可观察目标
            </div>
            <p className={`${slideType.meta} text-slate-200 leading-snug mb-0`}>{objective}</p>
          </div>
          <div className={`${slideLayout.calloutWarn} !py-2 !px-3 space-y-1`}>
            <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-wider`}>
              适用边界
            </div>
            <p className={`${slideType.meta} text-slate-200 leading-snug mb-0`}>{boundary}</p>
          </div>
        </div>

        {/* Main Stage：案例区吃满剩余高度；禁止内层滚动条 */}
        <div className="flex-1 min-h-0 flex flex-col">
          {activeTab === "cases" && (
            <div className="flex flex-col gap-2 h-full min-h-0">
              {teachingPkg && (
                <div className={`flex items-center justify-between gap-2 ${slideType.meta} shrink-0`}>
                  <span className="font-mono text-slate-400 truncate">
                    核心问题：{teachingPkg.coreQuestion}
                  </span>
                  <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/5 border border-white/10 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCasesSubView("examples")}
                      className={`px-2 py-0.5 rounded cursor-pointer whitespace-nowrap ${
                        casesSubView === "examples"
                          ? "bg-white text-slate-950 font-semibold"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      正反案例与根因
                    </button>
                    <button
                      type="button"
                      onClick={() => setCasesSubView("compare")}
                      className={`px-2 py-0.5 rounded cursor-pointer whitespace-nowrap ${
                        casesSubView === "compare"
                          ? "bg-gemini-cyan text-slate-950 font-semibold"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      传统 vs AI 与人机分工
                    </button>
                  </div>
                </div>
              )}

              {casesSubView === "examples" || !teachingPkg ? (
                <div className={`${slideLayout.compareFill}`}>
                  {/* Positive Case */}
                  <div className={`${slideLayout.card} border-emerald-400/35 flex flex-col gap-2 !p-3.5 overflow-hidden`}>
                    <div className="flex items-center justify-between gap-2 shrink-0">
                      <span className={`${slideType.meta} font-mono text-emerald-300 flex items-center gap-1.5`}>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        正向案例 · {positiveCase.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("practice")}
                        className="slide-meta font-mono text-gemini-cyan hover:underline cursor-pointer whitespace-nowrap"
                      >
                        去课堂演练 →
                      </button>
                    </div>
                    <p className={`${slideType.meta} text-slate-200 leading-snug mb-0`}>
                      {positiveCase.scenario}
                    </p>
                    <ol className={`space-y-1 ${slideType.meta} text-slate-200 leading-snug`}>
                      {positiveCase.steps.map((step, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="font-mono text-emerald-400 shrink-0 tabular-nums">
                            {String(idx + 1).padStart(2, "0")}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                    {positiveCase.checkpoints && positiveCase.checkpoints.length > 0 ? (
                      <div className="rounded-xl bg-emerald-500/[0.07] border border-emerald-400/25 px-2.5 py-2 space-y-1">
                        <div className={`${slideType.meta} font-mono text-emerald-300`}>课堂核对点</div>
                        {positiveCase.checkpoints.map((item, idx) => (
                          <div key={idx} className={`${slideType.meta} text-slate-200 leading-snug`}>
                            · {item}
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {positiveCase.snippet ? (
                      <div className="min-h-0">
                        {positiveCase.snippetLabel ? (
                          <div className="slide-meta font-mono text-slate-400 mb-1">
                            {positiveCase.snippetLabel}
                          </div>
                        ) : null}
                        <pre className="p-2 rounded-xl bg-black/55 border border-white/10 font-mono slide-meta text-emerald-200 whitespace-pre-wrap leading-snug mb-0">
                          {positiveCase.snippet}
                        </pre>
                      </div>
                    ) : null}
                    <div className={`mt-auto pt-2 border-t border-white/10 ${slideType.meta} text-emerald-300 font-mono leading-snug`}>
                      结论：{positiveCase.verdict}
                    </div>
                  </div>

                  {/* Failure Case + Root Cause */}
                  <div className={`${slideLayout.card} border-rose-400/35 flex flex-col gap-2 !p-3.5 overflow-hidden`}>
                    <div className="flex items-center justify-between gap-2 shrink-0">
                      <span className={`${slideType.meta} font-mono text-rose-300 flex items-center gap-1.5`}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        失败案例 · {failureCase.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("artifact")}
                        className="slide-meta font-mono text-gemini-purple hover:underline cursor-pointer whitespace-nowrap"
                      >
                        拿带走产物 →
                      </button>
                    </div>
                    <p className={`${slideType.meta} text-slate-200 leading-snug mb-0`}>
                      {failureCase.scenario}
                    </p>
                    <ul className={`space-y-1 ${slideType.meta} text-slate-200 leading-snug`}>
                      {failureCase.steps.map((step, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="font-mono text-rose-400 shrink-0">×</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                    {failureCase.checkpoints && failureCase.checkpoints.length > 0 ? (
                      <div className="rounded-xl bg-rose-500/[0.07] border border-rose-400/25 px-2.5 py-2 space-y-1">
                        <div className={`${slideType.meta} font-mono text-rose-300`}>翻车信号</div>
                        {failureCase.checkpoints.map((item, idx) => (
                          <div key={idx} className={`${slideType.meta} text-slate-200 leading-snug`}>
                            · {item}
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {failureCase.snippet ? (
                      <div className="min-h-0">
                        {failureCase.snippetLabel ? (
                          <div className="slide-meta font-mono text-slate-400 mb-1">
                            {failureCase.snippetLabel}
                          </div>
                        ) : null}
                        <pre className="p-2 rounded-xl bg-black/55 border border-rose-400/20 font-mono slide-meta text-rose-200 whitespace-pre-wrap leading-snug mb-0">
                          {failureCase.snippet}
                        </pre>
                      </div>
                    ) : null}
                    <div className={`mt-auto pt-2 border-t border-white/10 ${slideType.meta} text-rose-300 font-mono leading-snug`}>
                      根因：{failureCase.verdict}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-12 gap-3 flex-1 min-h-0">
                  {/* Left: Traditional vs AI Coding Comparison */}
                  <div className="col-span-7 p-3.5 rounded-2xl bg-[#0b0f19] border border-white/15 flex flex-col gap-2 overflow-hidden space-y-0">
                    <div className="slide-meta font-mono text-gemini-cyan flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>传统编程 vs AI Coding 工程对照</span>
                    </div>
                    <div className="space-y-1.5 min-h-0 flex-1 overflow-hidden">
                      {teachingPkg.traditionalVsAi.rows.map((row, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded-xl bg-white/[0.03] border border-white/10 slide-meta space-y-0.5"
                        >
                          <div className="font-semibold text-white">{row.dimension}</div>
                          <div className="text-slate-400 leading-snug">
                            <span className="font-mono text-slate-300">传统：</span>
                            {row.traditionalWay}
                          </div>
                          <div className="text-slate-200 leading-snug">
                            <span className="font-mono text-gemini-cyan">AI 时代：</span>
                            {row.aiCodingWay}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-auto pt-2 border-t border-white/10 slide-meta text-amber-300 leading-snug">
                      瓶颈转移：{teachingPkg.traditionalVsAi.bottleneckShift}
                    </div>
                  </div>

                  {/* Right: Human vs AI Split & Subtle Failure */}
                  <div className="col-span-5 p-3.5 rounded-2xl bg-[#0b0f19] border border-gemini-purple/35 flex flex-col gap-2 overflow-hidden">
                    <div className="slide-meta font-mono text-gemini-purple shrink-0">
                      人机协同分工与不可委托决策
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-500/[0.07] border border-emerald-400/25 slide-meta space-y-0.5">
                      <div className="font-semibold text-emerald-300">必须由人把关决策</div>
                      {teachingPkg.humanAiSplit.humanMustDecide.map((item, i) => (
                        <div key={i} className="text-slate-200 leading-snug">
                          · {item}
                        </div>
                      ))}
                    </div>
                    <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10 slide-meta space-y-0.5">
                      <div className="font-semibold text-gemini-cyan">AI 适合接手起草</div>
                      {teachingPkg.humanAiSplit.aiCanDraft.map((item, i) => (
                        <div key={i} className="text-slate-300 leading-snug">
                          · {item}
                        </div>
                      ))}
                    </div>
                    <div className="p-2 rounded-xl bg-rose-500/[0.07] border border-rose-400/25 slide-meta space-y-0.5">
                      <div className="font-semibold text-rose-300">“看起来对但实际错”隐蔽坑</div>
                      <div className="text-slate-200 leading-snug">
                        {teachingPkg.failureModesPublic.looksRightButWrong}
                      </div>
                    </div>
                    <div className="slide-meta font-mono text-slate-300 mt-auto pt-2 border-t border-white/10 leading-snug">
                      协作闭环：{teachingPkg.humanAiSplit.collaborativeLoop}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "practice" && (
            <div className="grid grid-cols-12 gap-3 h-full min-h-0">
              {/* Interactive Drill Area */}
              <div className="col-span-8 p-3.5 rounded-2xl bg-[#0b0f19] border border-gemini-cyan/30 flex flex-col gap-2 min-h-0 overflow-hidden">
                <div className="flex items-center justify-between gap-2 shrink-0">
                  <div className="slide-meta font-mono text-gemini-cyan flex items-center gap-1.5 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{practiceTitle}</span>
                  </div>
                  <span className="slide-meta font-mono text-slate-400 tabular-nums shrink-0">
                    {practicePassedCount}/{practiceTotalCount}
                  </span>
                </div>
                <div className="flex-1 min-h-0 overflow-hidden">
                  {renderPractice({ checkedDodIds, toggleDod })}
                </div>
                {teachingPkg ? (
                  <div className="shrink-0 pt-2 border-t border-white/10 slide-meta text-slate-300 space-y-0.5">
                    <div className="leading-snug">
                      <span className="font-mono text-emerald-300">课堂最小版：</span>
                      {teachingPkg.exerciseVariants.minimalClassroom}
                    </div>
                    <div className="text-slate-400 leading-snug">
                      <span className="font-mono text-amber-300">无 Key 离线：</span>
                      {teachingPkg.exerciseVariants.offlineSafeFallback}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Verifiable DoD Checklist / Rubric Toggle */}
              <div className="col-span-4 p-3.5 rounded-2xl bg-[#0b0f19] border border-white/15 flex flex-col gap-2 min-h-0 overflow-hidden">
                <div className="flex items-center justify-between gap-1 shrink-0">
                  <span className="slide-meta font-mono text-emerald-400">
                    {practiceSideView === "dod" ? "DoD 验收清单" : "多维评价 Rubric"}
                  </span>
                  {teachingPkg ? (
                    <div className="flex items-center gap-1 p-0.5 rounded bg-white/5 border border-white/10 slide-meta">
                      <button
                        type="button"
                        onClick={() => setPracticeSideView("dod")}
                        className={`px-1.5 py-0.5 rounded cursor-pointer whitespace-nowrap ${
                          practiceSideView === "dod"
                            ? "bg-white text-slate-950 font-semibold"
                            : "text-slate-300"
                        }`}
                      >
                        DoD
                      </button>
                      <button
                        type="button"
                        onClick={() => setPracticeSideView("rubric")}
                        className={`px-1.5 py-0.5 rounded cursor-pointer whitespace-nowrap ${
                          practiceSideView === "rubric"
                            ? "bg-emerald-400 text-slate-950 font-semibold"
                            : "text-slate-300"
                        }`}
                      >
                        Rubric
                      </button>
                    </div>
                  ) : null}
                </div>

                <div className="flex-1 min-h-0 overflow-hidden space-y-1.5">
                  {practiceSideView === "dod" || !teachingPkg ? (
                    dodItems.map((item) => {
                      const checked = checkedDodIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleDod(item.id)}
                          className={`w-full text-left p-2 rounded-xl border transition-colors cursor-pointer ${
                            checked
                              ? "bg-emerald-500/15 border-emerald-400/45"
                              : "bg-white/[0.03] border-white/10 hover:border-white/25"
                          }`}
                        >
                          <div className="flex items-start gap-2 slide-meta">
                            <span
                              className={`font-mono mt-0.5 shrink-0 ${
                                checked ? "text-emerald-300" : "text-slate-400"
                              }`}
                            >
                              {checked ? "[✓]" : "[ ]"}
                            </span>
                            <div className="min-w-0">
                              <div className="font-semibold text-white leading-snug">
                                {item.label}
                              </div>
                              <div className="text-slate-400 mt-0.5 leading-snug">
                                验证：{item.verifyHint}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    teachingPkg.rubric.map((r, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-xl bg-white/[0.03] border border-white/10 slide-meta space-y-0.5"
                      >
                        <div className="font-semibold text-white">{r.dimension}</div>
                        <div className="text-emerald-300 leading-snug">通过：{r.passCriteria}</div>
                        <div className="text-slate-400 leading-snug">证据：{r.evidence}</div>
                        <div className="text-rose-300 leading-snug">红线：{r.redFlag}</div>
                      </div>
                    ))
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("artifact")}
                  className="shrink-0 w-full py-2 rounded-xl bg-gemini-purple/20 border border-gemini-purple/40 slide-meta font-mono text-gemini-purple hover:bg-gemini-purple/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  下一步：带走产物与知识库 →
                </button>
              </div>
            </div>
          )}

          {activeTab === "artifact" && (
            <div className="grid grid-cols-12 gap-3 h-full min-h-0">
              {/* Reusable Artifact — only the template body may scroll */}
              <div className="col-span-7 p-3.5 rounded-2xl bg-[#0b0f19] border border-gemini-purple/35 flex flex-col gap-2 min-h-0 overflow-hidden">
                <div className="flex items-center justify-between gap-2 shrink-0">
                  <div className="min-w-0">
                    <div className="slide-meta font-mono text-gemini-purple truncate">
                      可带走复用产物 · {artifactFilename}
                    </div>
                    <div className="slide-card-title text-white truncate">{artifactTitle}</div>
                  </div>
                  <CopySnippetButton text={artifactContent} label="复制完整模板" />
                </div>
                <pre
                  onWheel={stopRevealWheel}
                  className="flex-1 min-h-0 p-2.5 rounded-xl bg-black/55 border border-white/10 font-mono slide-meta text-slate-200 whitespace-pre-wrap overflow-y-auto custom-scrollbar leading-snug mb-0"
                >
                  {artifactContent}
                </pre>
              </div>

              {/* Reflection + Team KB Mapping */}
              <div className="col-span-5 flex flex-col gap-2 min-h-0 overflow-hidden">
                <div className="p-3 rounded-2xl bg-white/[0.04] border border-gemini-cyan/30 space-y-1.5 shrink-0">
                  <div className="slide-meta font-mono text-gemini-cyan flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>课后复盘与迁移问题</span>
                  </div>
                  <p className="slide-meta font-semibold text-white leading-snug mb-0">
                    {reflectionQuestion}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowReflectionHint((v) => !v)}
                    className="slide-meta font-mono text-gemini-cyan hover:underline cursor-pointer"
                  >
                    {showReflectionHint ? "收起参考迁移思路" : "查看参考迁移思路 →"}
                  </button>
                  {showReflectionHint ? (
                    <div className="p-2 rounded-xl bg-black/50 border border-white/10 slide-meta text-slate-200 leading-snug">
                      {reflectionHint}
                    </div>
                  ) : null}
                </div>

                <div className="p-3 rounded-2xl bg-[#0b0f19] border border-gemini-purple/35 flex-1 min-h-0 flex flex-col gap-1.5 overflow-hidden">
                  <div className="flex items-center justify-between gap-2 shrink-0">
                    <span className="slide-meta font-mono text-purple-200 flex items-center gap-1.5 min-w-0">
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {isRuntimeModule ? "运行时工作坊" : "工程知识库"}（
                        {moduleKbEntries.length}）
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleOpenTeamKb}
                      className="slide-meta font-mono text-gemini-cyan hover:underline cursor-pointer whitespace-nowrap shrink-0"
                    >
                      打开侧栏 →
                    </button>
                  </div>
                  {moduleKbEntries.slice(0, 2).map((entry) => (
                    <div
                      key={entry.id}
                      className="p-2 rounded-lg bg-white/[0.03] border border-white/10 slide-meta space-y-0.5"
                    >
                      <div className="font-semibold text-white leading-snug">{entry.title}</div>
                      <div className="font-mono text-slate-400 truncate">
                        {KNOWLEDGE_CATEGORY_LABELS[entry.category]} · {entry.repoPath}
                      </div>
                    </div>
                  ))}
                  <div className="pt-1.5 border-t border-white/10 space-y-1 min-h-0 overflow-hidden">
                    <div className="slide-meta font-mono text-emerald-300 truncate">
                      源知识库 · {sourceKbPath}
                    </div>
                    {sourceKbHighlights.slice(0, 2).map((h) => (
                      <div
                        key={h.id}
                        className="p-1.5 rounded-lg bg-emerald-500/5 border border-emerald-400/20 slide-meta text-slate-200 leading-snug"
                      >
                        <span className="font-mono text-emerald-200/90">{h.kind}</span>
                        {" · "}
                        <span className="truncate inline">{h.title}</span>
                        {h.localPath ? (
                          <div className="font-mono text-slate-500 truncate">{h.localPath}</div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  <div className="mt-auto pt-1.5 border-t border-white/10 flex items-center justify-between slide-meta font-mono text-slate-300 tabular-nums shrink-0">
                    <span>
                      判定 {practicePassedCount}/{practiceTotalCount}
                    </span>
                    <span className="text-emerald-400">
                      DoD {dodDoneCount}/{dodItems.length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "transfer" && teachingPkg && (
            <div className="flex flex-col gap-2.5 h-full">
              <div className="flex items-center justify-between gap-2 slide-meta shrink-0">
                <div className="font-mono text-slate-400 truncate">
                  灵活授课：{teachingPkg.deliveryModes.map((dm) => dm.label).join(" · ")}
                </div>
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/5 border border-white/10 shrink-0">
                  <button
                    type="button"
                    onClick={() => setTransferSubView("homework")}
                    className={`px-2.5 py-0.5 rounded cursor-pointer whitespace-nowrap ${
                      resolvedTransferSubView === "homework"
                        ? "bg-emerald-400 text-slate-950 font-semibold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    三档迁移任务
                  </button>
                  {isInstructor && (
                    <button
                      type="button"
                      onClick={() => setTransferSubView("instructor")}
                      className={`px-2.5 py-0.5 rounded cursor-pointer whitespace-nowrap ${
                        resolvedTransferSubView === "instructor"
                          ? "bg-gemini-cyan text-slate-950 font-semibold"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      教师演示与排课脚本
                    </button>
                  )}
                </div>
              </div>

              {resolvedTransferSubView === "homework" || !isInstructor ? (
                <div className="grid grid-cols-12 gap-3 flex-1 min-h-0">
                  {teachingPkg.homeworkTiers.map((hw) => (
                    <div
                      key={hw.tier}
                      className="col-span-4 p-3 rounded-2xl bg-[#0b0f19] border border-white/15 flex flex-col gap-1.5 min-h-0 overflow-hidden"
                    >
                      <div className="font-mono slide-meta text-emerald-300 shrink-0">{hw.label}</div>
                      <div className="slide-card-title text-white leading-snug shrink-0">{hw.title}</div>
                      <div className="space-y-1 slide-meta min-h-0 overflow-hidden">
                        <p className="text-slate-300 leading-snug mb-0">
                          <span className="font-mono text-slate-400">目标：</span>
                          {hw.goal}
                        </p>
                        <p className="text-slate-300 leading-snug mb-0">
                          <span className="font-mono text-slate-400">约束：</span>
                          {hw.inputsAndLimits}
                        </p>
                        <p className="text-slate-200 leading-snug mb-0">
                          <span className="font-mono text-gemini-cyan">交付：</span>
                          {hw.deliverable}
                        </p>
                        <p className="text-slate-300 leading-snug mb-0">
                          <span className="font-mono text-emerald-300">验证：</span>
                          {hw.verifyMethod}
                        </p>
                        <p className="text-slate-400 leading-snug mb-0">
                          <span className="font-mono text-purple-200">沉淀：</span>
                          {hw.kbContribution}
                        </p>
                      </div>
                      <div className="mt-auto pt-2 border-t border-white/10 slide-meta text-amber-300 leading-snug shrink-0">
                        人工审查卡点：{hw.humanReviewGate}
                      </div>
                    </div>
                  ))}
                </div>
              ) : authorizedPkg?.instructorDemo ? (
                <div className="grid grid-cols-12 gap-3 flex-1 min-h-0">
                  <div className="col-span-7 p-3 rounded-2xl bg-[#0b0f19] border border-gemini-cyan/30 flex flex-col gap-1.5 min-h-0 overflow-hidden">
                    <div className="slide-meta font-mono text-gemini-cyan shrink-0">
                      讲师演示闭环（暴露缺陷 → 加约束 → 命令验真）
                    </div>
                    <div className="slide-meta text-slate-300 leading-snug shrink-0">
                      <span className="font-mono text-slate-400">课前：</span>
                      {authorizedPkg.instructorDemo.prepAndEnv}
                    </div>
                    <div className="space-y-1.5 min-h-0 overflow-hidden">
                      {authorizedPkg.instructorDemo.steps.map((st, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded-xl bg-white/[0.03] border border-white/10 slide-meta space-y-0.5"
                        >
                          <div className="font-semibold text-white">{st.phase}</div>
                          <div className="text-slate-300 leading-snug">动作：{st.action}</div>
                          <div className="text-amber-200 leading-snug">
                            AI：{st.aiBehaviorOrEvidence}
                          </div>
                          <div className="text-emerald-300 leading-snug">人：{st.humanControl}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-5 p-3 rounded-2xl bg-[#0b0f19] border border-white/15 flex flex-col gap-2 min-h-0 overflow-hidden slide-meta">
                    <div className="space-y-0.5 shrink-0">
                      <div className="font-mono text-gemini-purple">课型排课与裁剪</div>
                      {teachingPkg.deliveryModes.map((dm) => (
                        <div key={dm.mode} className="text-slate-300 leading-snug">
                          <span className="font-mono text-white">{dm.label}：</span>
                          {dm.focusPlan}
                        </div>
                      ))}
                    </div>
                    <div className="pt-1.5 border-t border-white/10 space-y-0.5 min-h-0 overflow-hidden">
                      <div className="font-semibold text-amber-300">卡住引导 &amp; 离线降级</div>
                      {authorizedPkg.instructorDemo.stuckStudentPrompts.map((p, idx) => (
                        <div key={idx} className="text-slate-300 leading-snug">
                          {p}
                        </div>
                      ))}
                      <div className="text-slate-400 leading-snug">
                        无 Key：{authorizedPkg.instructorDemo.noKeyOfflineFallback}
                      </div>
                    </div>
                    <div className="mt-auto pt-1.5 border-t border-white/10 space-y-0.5 shrink-0">
                      <div className="font-semibold text-emerald-300">可接受多元解法</div>
                      {authorizedPkg.instructorDemo.acceptableAlternatives.map((alt, idx) => (
                        <div key={idx} className="text-slate-300 leading-snug">
                          · {alt}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 rounded-2xl bg-[#0b0f19] border border-white/15 flex items-center justify-center slide-meta text-slate-300 font-mono">
                  {loadingInstructorPkg
                    ? "正在从服务端加载授权教师演示与排课脚本..."
                    : "未能读取教师演示脚本，请确认当前账号具备讲师/管理员角色权限。"}
                </div>
              )}
            </div>
          )}
        </div>
      </SlideShell>
    </Slide>
  );
}
