import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { safeMarkdownUrlTransform } from "@/lib/safeMarkdownUrl";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Download,
  Eye,
  FileCode2,
  FlaskConical,
  KeyRound,
  Lock,
  Presentation as PresentationIcon,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  commitLecturePriorApi,
  downloadLectureMdExportApi,
  fetchModuleLectureMdApi,
  saveLearnerLectureNoteApi,
  submitLocalIdeTraceApi,
  verifyLectureParsonsApi,
  type LectureMdResponse,
} from "@/lib/apiClient";
import type { CompiledLectureBlock } from "@/data/lectureTypes";
import GlassBoxWidgets from "./GlassBoxWidgets";

interface LectureMdReaderStageProps {
  moduleId: string;
  isSignedIn?: boolean;
  isInstructorView?: boolean;
  audienceFilter?: "all" | "eng" | "pm" | "teens" | "ai-coach";
  onSwitchToReveal?: (target: {
    moduleId?: string;
    labId?: string;
    slideId?: string;
    slideOffset?: number;
  }) => void;
  onOpenBilling?: () => void;
}

function stopLeakEvents(e: React.SyntheticEvent) {
  e.stopPropagation();
}

export default function LectureMdReaderStage({
  moduleId,
  isSignedIn = false,
  isInstructorView = false,
  audienceFilter = "all",
  onSwitchToReveal,
  onOpenBilling,
}: LectureMdReaderStageProps) {
  const [data, setData] = useState<LectureMdResponse | null>(null);
  const [loading, setLoading] = useState(true);
  // loadError: only for lecture fetch failures (replaces the whole stage).
  // actionError: transient action failures (prior submit / parsons / export) — never unmounts content.
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reviewBypassGate, setReviewBypassGate] = useState(false);

  // Prior Gate choices & server comparison feedback keyed by hookBlockId
  const [selectedHookChoices, setSelectedHookChoices] = useState<Record<string, string>>({});
  const [hookHypothesisMap, setHookHypothesisMap] = useState<Record<string, string>>({});
  const [posteriorMap, setPosteriorMap] = useState<
    Record<string, { correctOption: string; isExactMatch: boolean; explanationMarkdown: string } | null>
  >({});
  const [submittingHookId, setSubmittingHookId] = useState<string | null>(null);

  // Interactive Scrollycode active step & file tab keyed by blockId
  const [scrollyStepMap, setScrollyStepMap] = useState<Record<string, number>>({});

  // Interactive Parsons ordering keyed by blockId (main flow + sidelined pool)
  const [parsonsOrderMap, setParsonsOrderMap] = useState<Record<string, string[]>>({});
  const [parsonsSidelinedMap, setParsonsSidelinedMap] = useState<Record<string, string[]>>({});
  const [parsonsResultMap, setParsonsResultMap] = useState<
    Record<
      string,
      {
        passed: boolean;
        scorePct: number;
        distractorHits: Array<{ id: string; reason: string }>;
        lineDiagnostics: Array<{ id: string; ok: boolean; message: string }>;
      }
    >
  >({});
  const [actionError, setActionError] = useState<string | null>(null);

  // Collapsible Layer 2 Drawers (primer / extension)
  const [openDrawers, setOpenDrawers] = useState<Record<string, boolean>>({});

  // Local IDE trace verification form
  const [diffStatInput, setDiffStatInput] = useState("");
  const [testOutputInput, setTestOutputInput] = useState("");
  const [traceReceiptMsg, setTraceReceiptMsg] = useState<string | null>(null);

  // Three-column epistemological notes
  const [hypothesisNote, setHypothesisNote] = useState("");
  const [noteStatusMsg, setNoteStatusMsg] = useState<string | null>(null);
  const [activeChapterFile, setActiveChapterFile] = useState<string>("all");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    setActionError(null);
    setActiveChapterFile("all");
    fetchModuleLectureMdApi(moduleId, {
      mode: isInstructorView ? "instructor" : "student",
    })
      .then((res) => {
        if (!active) return;
        setData(res);
        setHypothesisNote(res.learnerNote?.hypothesisMarkdown || "");
        const initialOrders: Record<string, string[]> = {};
        for (const blk of res.studentAst.blocks) {
          if (blk.kind === "parsons" && blk.parsonsPromptItems) {
            initialOrders[blk.blockId] = blk.parsonsPromptItems.map((i) => i.id);
          }
        }
        setParsonsOrderMap(initialOrders);
      })
      .catch((err) => {
        if (!active) return;
        setData(null);
        setLoadError(err instanceof Error ? err.message : "加载详讲讲义失败。");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [moduleId, isInstructorView]);

  const handleJumpSlide = (slideOffset?: number, slideId?: string) => {
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        const ch = new BroadcastChannel("ce-presenter-sync");
        ch.postMessage({ type: "JUMP_SLIDE_ID", moduleId, slideId, slideOffset });
        ch.close();
      } catch {
        // ignore BroadcastChannel failures
      }
    }
    onSwitchToReveal?.({
      moduleId,
      slideId,
      slideOffset: slideOffset ?? 0,
    });
  };

  const handleSubmitPrior = async (hookBlockId: string) => {
    const choice = selectedHookChoices[hookBlockId] || hookHypothesisMap[hookBlockId] || "";
    if (!choice.trim()) return;
    if (!isSignedIn) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    setSubmittingHookId(hookBlockId);
    setActionError(null);
    try {
      const res = await commitLecturePriorApi(moduleId, {
        hookBlockId,
        choiceOrHypothesis: choice.trim(),
        confidenceScore: 3,
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              priorCommitments: {
                ...prev.priorCommitments,
                [hookBlockId]: {
                  choiceOrHypothesis: res.choiceOrHypothesis,
                  confidenceScore: res.confidenceScore,
                  committedAt: new Date().toISOString(),
                },
              },
            }
          : prev
      );
      if (res.posteriorComparison) {
        setPosteriorMap((prev) => ({ ...prev, [hookBlockId]: res.posteriorComparison }));
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "提交预测失败。");
    } finally {
      setSubmittingHookId(null);
    }
  };

  const handleMoveParsonsItem = (blockId: string, idx: number, delta: -1 | 1) => {
    setParsonsOrderMap((prev) => {
      const cur = [...(prev[blockId] || [])];
      const nextIdx = idx + delta;
      if (nextIdx < 0 || nextIdx >= cur.length) return prev;
      const tmp = cur[idx];
      cur[idx] = cur[nextIdx];
      cur[nextIdx] = tmp;
      return { ...prev, [blockId]: cur };
    });
  };

  const handleSidelineParsonsItem = (blockId: string, idx: number) => {
    setParsonsOrderMap((prev) => {
      const cur = [...(prev[blockId] || [])];
      if (idx < 0 || idx >= cur.length) return prev;
      const [removed] = cur.splice(idx, 1);
      setParsonsSidelinedMap((sidePrev) => ({
        ...sidePrev,
        [blockId]: [...(sidePrev[blockId] || []), removed],
      }));
      return { ...prev, [blockId]: cur };
    });
  };

  const handleRestoreParsonsItem = (blockId: string, idx: number) => {
    setParsonsSidelinedMap((prev) => {
      const cur = [...(prev[blockId] || [])];
      if (idx < 0 || idx >= cur.length) return prev;
      const [restored] = cur.splice(idx, 1);
      setParsonsOrderMap((mainPrev) => ({
        ...mainPrev,
        [blockId]: [...(mainPrev[blockId] || []), restored],
      }));
      return { ...prev, [blockId]: cur };
    });
  };

  const handleVerifyParsons = async (blockId: string) => {
    const ids = parsonsOrderMap[blockId] || [];
    if (ids.length === 0) return;
    try {
      setActionError(null);
      const res = await verifyLectureParsonsApi(moduleId, { blockId, submittedIds: ids });
      setParsonsResultMap((prev) => ({ ...prev, [blockId]: res }));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "重排检验失败。");
    }
  };

  const handleSaveNotes = async (extraEvidence?: string) => {
    if (!isSignedIn) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    const merged = extraEvidence
      ? [hypothesisNote.trim(), extraEvidence].filter(Boolean).join("\n\n")
      : hypothesisNote;
    if (extraEvidence) setHypothesisNote(merged);
    try {
      await saveLearnerLectureNoteApi(moduleId, { hypothesisMarkdown: merged });
      setNoteStatusMsg("三层讲义笔记已同步到云端账号。");
    } catch (err) {
      setNoteStatusMsg(err instanceof Error ? err.message : "保存失败。");
    }
  };

  const handleSubmitLocalTrace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    try {
      const res = await submitLocalIdeTraceApi(moduleId, {
        diffStat: diffStatInput,
        testOutput: testOutputInput,
      });
      setTraceReceiptMsg(`已登记本地验证留痕（摘要指纹：${res.traceDigest.slice(0, 12)}）`);
      setDiffStatInput("");
      setTestOutputInput("");
    } catch (err) {
      setTraceReceiptMsg(err instanceof Error ? err.message : "留痕提交失败。");
    }
  };

  const triggerDownload = (format: "md" | "typst" | "socratic-pack" | "promptfoo") => {
    void downloadLectureMdExportApi(moduleId, format).catch((err) => {
      setActionError(err instanceof Error ? err.message : "导出讲义工程资产失败。");
    });
  };

  if (loading) {
    return (
      <div className="p-6 rounded-2xl border border-slate-200 bg-white text-xs text-slate-600">
        正在编译并加载模块化详讲讲义（MD）...
      </div>
    );
  }

  if (loadError || !data) {
    return (
      <div className="p-6 rounded-2xl border border-rose-200 bg-rose-50 text-xs text-rose-800 space-y-2">
        <div>{loadError || "暂未找到该模块的详细 MD 讲义。"}</div>
      </div>
    );
  }

  const ast = data.studentAst;
  const visibleBlocks =
    activeChapterFile === "all" || !ast.sourceFiles?.length
      ? ast.blocks
      : ast.blocks.filter((blk) => blk.chapterFile === activeChapterFile);

  const isConceptUnlocked = (blk: CompiledLectureBlock) => {
    if (reviewBypassGate || isInstructorView || !blk.requiresPriorHookId) return true;
    return Boolean(data.priorCommitments[blk.requiresPriorHookId]);
  };

  return (
    <div
      onKeyDown={stopLeakEvents}
      onWheel={stopLeakEvents}
      className="space-y-6 text-slate-900"
    >
      {/* Top Meta & Bundle Integrity Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-sky-700">
              <span>{ast.moduleCode} · 一源五态详讲讲义</span>
              <span className="text-slate-300">|</span>
              <span>版本 {ast.version}</span>
              <span className="text-slate-300">|</span>
              <span>指纹 {ast.bundleHash.slice(0, 12)}</span>
              <span className="text-slate-300">|</span>
              <span>主线仓库 {ast.frontmatter.spineRepo}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-950">{ast.frontmatter.title}</h2>
            <p className="text-xs text-slate-600">
              预计精读 {ast.frontmatter.estimatedReadingMinutes} 分钟 · 课堂深讲{" "}
              {ast.frontmatter.estimatedTeachingMinutes} 分钟 · 先猜后看门控已启用
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setReviewBypassGate((v) => !v)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
            >
              {reviewBypassGate ? "切回先猜后看模式" : "复习模式（展开全讲义）"}
            </button>
            <button
              type="button"
              onClick={() => handleJumpSlide(0, ast.frontmatter.anchors[0]?.slideId)}
              className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PresentationIcon className="w-3.5 h-3.5" />
              <span>联动 PPT 幻灯片</span>
            </button>
          </div>
        </div>

        {/* Frontmatter Authoritative Citations */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-[11px]">
          <span className="font-mono text-slate-500 inline-flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-sky-700" />
            <span>原典引证：</span>
          </span>
          {ast.frontmatter.bookRefs.map((ref) => (
            <span
              key={ref.bookId}
              className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 font-mono text-slate-700"
            >
              [{ref.bookId}
              {ref.pages.length > 0 ? ` P.${ref.pages.join("-")}` : ""}]
            </span>
          ))}
        </div>
      </div>

      {/* Preview Paywall Banner if non-M1 unpaid */}
      {ast.previewOnly && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="font-bold text-amber-900 inline-flex items-center gap-1.5">
              <Lock className="w-4 h-4" />
              <span>当前仅展示本模块导读预览</span>
            </div>
            <p className="text-amber-800">
              免费账号可完整体验 M1 全部讲义与沙盒；开通自主学习或实战营方案后可解锁本模块代码对比、重排练习、本地伴学包与 Typst 手册导出。
            </p>
          </div>
          {onOpenBilling && (
            <button
              type="button"
              onClick={onOpenBilling}
              className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold cursor-pointer"
            >
              查看开通方案
            </button>
          )}
        </div>
      )}

      {/* Multi-file Chapter Switcher */}
      {ast.sourceFiles && ast.sourceFiles.length > 1 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="font-mono font-semibold text-slate-700">
              模块化讲义分册目录（共 {ast.sourceFiles.length} 份 MD 课件）
            </span>
            <span>可按学习阶段分册精读，或保持全部展开浏览</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveChapterFile("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeChapterFile === "all"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              全部分册 ({ast.blocks.length} 个交互节点)
            </button>
            {ast.sourceFiles.map((sf) => (
              <button
                key={sf.filename}
                type="button"
                onClick={() => setActiveChapterFile(sf.filename)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                  activeChapterFile === sf.filename
                    ? "bg-sky-700 text-white font-semibold"
                    : "bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{sf.title}</span>
                <span className="font-mono text-[10px] opacity-80">({sf.blockCount})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800 flex items-start justify-between gap-3"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="shrink-0 font-semibold text-rose-700 hover:underline cursor-pointer"
          >
            关闭
          </button>
        </div>
      )}

      {/* Main Lecture Blocks (Layer 1 Spine + Prior Gate + Layer 2 Onion Drawers) */}
      <div className="space-y-5">
        {visibleBlocks.map((blk) => {
          if (blk.kind === "hook") {
            const committed = data.priorCommitments[blk.blockId];
            const posterior = posteriorMap[blk.blockId];
            return (
              <section
                key={blk.blockId}
                className="rounded-2xl border-2 border-sky-200 bg-sky-50/40 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-semibold text-sky-800 bg-white px-2.5 py-0.5 rounded-full border border-sky-200">
                    PRIOR GATE · 先猜后看门控
                  </span>
                  {blk.resolvedSlideIndex !== undefined && (
                    <button
                      type="button"
                      onClick={() => handleJumpSlide(blk.resolvedSlideIndex, blk.slideId)}
                      className="text-[11px] font-mono text-sky-700 hover:underline cursor-pointer"
                    >
                      PPT P{blk.resolvedSlideIndex + 1} →
                    </button>
                  )}
                </div>

                <div className="prose prose-sm max-w-none text-slate-800">
                  <ReactMarkdown urlTransform={safeMarkdownUrlTransform}>{blk.bodyMarkdown || ""}</ReactMarkdown>
                </div>

                {blk.hookOptions && blk.hookOptions.length > 0 && (
                  <div className="space-y-2">
                    {blk.hookOptions.map((opt) => {
                      const active =
                        (selectedHookChoices[blk.blockId] || committed?.choiceOrHypothesis) === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setSelectedHookChoices((prev) => ({ ...prev, [blk.blockId]: opt.id }))
                          }
                          className={`w-full text-left px-4 py-2.5 rounded-xl border text-xs transition-colors cursor-pointer flex items-start gap-2.5 ${
                            active
                              ? "bg-white border-sky-600 text-slate-950 font-semibold shadow-sm"
                              : "bg-white/80 border-slate-200 text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          <span className="font-mono text-sky-700 shrink-0">{opt.id}.</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {(!blk.hookOptions || blk.hookOptions.length === 0) && (
                  <input
                    type="text"
                    value={hookHypothesisMap[blk.blockId] || committed?.choiceOrHypothesis || ""}
                    onChange={(e) =>
                      setHookHypothesisMap((prev) => ({ ...prev, [blk.blockId]: e.target.value }))
                    }
                    placeholder="先写下 1 句你的预测判断，再解锁下方精讲..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={submittingHookId === blk.blockId}
                    onClick={() => void handleSubmitPrior(blk.blockId)}
                    className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>
                      {committed ? "更新我的先验预测" : "提交先验预测并解锁下文"}
                    </span>
                  </button>
                  {committed && (
                    <span className="text-[11px] font-mono text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>已锁存先验：{committed.choiceOrHypothesis}</span>
                    </span>
                  )}
                </div>

                {posterior && (
                  <div className="rounded-xl border border-emerald-200 bg-white p-4 space-y-1.5 text-xs">
                    <div className="font-semibold text-emerald-800">
                      课前先验 vs 实证后验对照（参考选项：{posterior.correctOption}）
                    </div>
                    <p className="text-slate-700 leading-relaxed">{posterior.explanationMarkdown}</p>
                  </div>
                )}
              </section>
            );
          }

          if (blk.kind === "concept") {
            const unlocked = isConceptUnlocked(blk);
            if (!unlocked) {
              return (
                <section
                  key={blk.blockId}
                  className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-2"
                >
                  <Lock className="w-5 h-5 text-slate-400 mx-auto" />
                  <div className="text-sm font-semibold text-slate-800">{blk.title}</div>
                  <p className="text-xs text-slate-600">
                    请先完成先验预测题目提交直觉判断，提交后本节核心机制与实证卡片将自动展开。
                  </p>
                  {activeChapterFile !== "all" && ast.sourceFiles?.[0] && (
                    <button
                      type="button"
                      onClick={() => setActiveChapterFile(ast.sourceFiles![0].filename)}
                      className="px-3.5 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      前往「{ast.sourceFiles[0].title}」提交预测
                    </button>
                  )}
                </section>
              );
            }

            const narrativeSlots = blk.slots?.filter((s) => s.type === "narrative") || [];
            const factSlots = blk.slots?.filter((s) => s.type === "fact") || [];
            const drawerSlots =
              blk.slots?.filter((s) => s.type === "primer" || s.type === "extension") || [];

            return (
              <section
                key={blk.blockId}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="text-xs font-mono text-sky-700 font-semibold">
                    CORE SPINE · 核心主干精讲
                  </div>
                  {blk.resolvedSlideIndex !== undefined && (
                    <button
                      type="button"
                      onClick={() => handleJumpSlide(blk.resolvedSlideIndex, blk.slideId)}
                      className="text-[11px] font-mono text-sky-700 hover:underline cursor-pointer"
                    >
                      PPT P{blk.resolvedSlideIndex + 1} →
                    </button>
                  )}
                </div>

                {narrativeSlots.map((slot, idx) => (
                  <div key={idx} className="prose prose-sm max-w-none text-slate-800 leading-relaxed">
                    <ReactMarkdown urlTransform={safeMarkdownUrlTransform}>{slot.bodyMarkdown}</ReactMarkdown>
                  </div>
                ))}

                {factSlots.map((slot, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600">
                      <span>FACT SLOT · 权威实证与标准边界</span>
                      {slot.ttlDays && <span>复核周期 TTL: {slot.ttlDays} 天</span>}
                    </div>
                    <div className="prose prose-xs max-w-none text-slate-700">
                      <ReactMarkdown urlTransform={safeMarkdownUrlTransform}>{slot.bodyMarkdown}</ReactMarkdown>
                    </div>
                  </div>
                ))}

                {/* Layer 2 Onion Drawers (primer / extension) */}
                {drawerSlots.map((slot, idx) => {
                  const drawerKey = `${blk.blockId}-${slot.type}-${idx}`;
                  const defaultOpen =
                    (slot.type === "primer" &&
                      (audienceFilter === "pm" || audienceFilter === "teens")) ||
                    (slot.type === "extension" && audienceFilter === "ai-coach");
                  const isOpen = openDrawers[drawerKey] ?? defaultOpen;
                  return (
                    <div
                      key={drawerKey}
                      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDrawers((prev) => ({ ...prev, [drawerKey]: !isOpen }))
                        }
                        className="w-full px-4 py-2.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        <span>
                          {slot.type === "primer"
                            ? "向下筑基 · 底层原理与桥接抽屉（按需展开）"
                            : "向上拔高 · 工程进阶与平行分支（按需展开）"}
                        </span>
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-slate-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-500" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="p-4 text-xs text-slate-700 prose prose-xs max-w-none border-t border-slate-100">
                          <ReactMarkdown urlTransform={safeMarkdownUrlTransform}>{slot.bodyMarkdown}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            );
          }

          if (blk.kind === "sandbox") {
            return (
              <section
                key={blk.blockId}
                className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono font-semibold text-emerald-800 inline-flex items-center gap-1.5">
                    <FlaskConical className="w-4 h-4" />
                    <span>
                      SANDBOX ({blk.engine?.toUpperCase()}) · {blk.sandboxId}
                    </span>
                  </div>
                  {blk.resolvedSlideIndex !== undefined && (
                    <button
                      type="button"
                      onClick={() => handleJumpSlide(blk.resolvedSlideIndex, blk.slideId)}
                      className="text-[11px] font-mono text-emerald-800 hover:underline cursor-pointer"
                    >
                      PPT P{blk.resolvedSlideIndex + 1} →
                    </button>
                  )}
                </div>

                {blk.bodyMarkdown && (
                  <p className="text-xs text-slate-700 leading-relaxed">{blk.bodyMarkdown}</p>
                )}

                {blk.widgetId && (
                  <GlassBoxWidgets
                    widgetId={blk.widgetId}
                    onSaveSnapshot={(summary) => void handleSaveNotes(summary)}
                  />
                )}

                {blk.pgliteConfig?.seedSql && (
                  <pre className="rounded-xl bg-slate-900 text-slate-100 p-3.5 text-[11px] font-mono overflow-x-auto">
                    {blk.pgliteConfig.seedSql}
                  </pre>
                )}

                {blk.engine === "local-ide" && (
                  <form
                    onSubmit={handleSubmitLocalTrace}
                    className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 text-xs"
                  >
                    <div className="font-semibold text-slate-900">
                      本地 IDE 实践留痕提交（支持 `git diff --stat` 与测试退出输出）
                    </div>
                    <input
                      type="text"
                      value={diffStatInput}
                      onChange={(e) => setDiffStatInput(e.target.value)}
                      placeholder="粘贴 git diff --stat 摘要（如：2 files changed, 28 insertions(+)）"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-[11px]"
                    />
                    <textarea
                      rows={2}
                      value={testOutputInput}
                      onChange={(e) => setTestOutputInput(e.target.value)}
                      placeholder="粘贴 npx tsc --noEmit / npm test 退出输出..."
                      className="w-full rounded-lg border border-slate-300 p-2 font-mono text-[11px]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {traceReceiptMsg && (
                        <span className="text-[11px] text-emerald-700 font-mono">
                          {traceReceiptMsg}
                        </span>
                      )}
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>登记本地实证留痕</span>
                      </button>
                    </div>
                  </form>
                )}
              </section>
            );
          }

          if (blk.kind === "scrollycode" && blk.scrollyFiles && blk.scrollyFiles.length > 0) {
            const activeStepIdx = scrollyStepMap[blk.blockId] ?? 0;
            const steps = blk.scrollySteps || [];
            const activeStep = steps[activeStepIdx];
            const activeFile =
              blk.scrollyFiles.find((f) => f.filename === activeStep?.file) ||
              blk.scrollyFiles[activeStepIdx] ||
              blk.scrollyFiles[0];

            return (
              <section
                key={blk.blockId}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="text-xs font-mono font-semibold text-sky-700 inline-flex items-center gap-1.5">
                    <Code2 className="w-4 h-4" />
                    <span>SCROLLYCODE · 独立双文件对比演进（{blk.title}）</span>
                  </div>
                  {blk.exportableRuleSlug && (
                    <span className="text-[11px] font-mono text-slate-500">
                      可导出规则：{blk.exportableRuleSlug}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-5 space-y-2.5">
                    {steps.map((st, idx) => {
                      const isActive = idx === activeStepIdx;
                      return (
                        <button
                          key={st.stepId}
                          type="button"
                          onClick={() =>
                            setScrollyStepMap((prev) => ({ ...prev, [blk.blockId]: idx }))
                          }
                          className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1 text-xs ${
                            isActive
                              ? "border-sky-500 bg-sky-50 text-slate-950"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          <div className="font-mono text-[10px] text-sky-700 font-semibold">
                            STEP {idx + 1} · {st.file} (L{st.focusLines})
                          </div>
                          <p className="leading-relaxed">{st.narrativeMarkdown}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-slate-900 text-[11px] font-mono">
                      <div className="flex items-center gap-2">
                        {blk.scrollyFiles.map((sf, fIdx) => (
                          <button
                            key={sf.filename}
                            type="button"
                            onClick={() =>
                              setScrollyStepMap((prev) => ({ ...prev, [blk.blockId]: fIdx }))
                            }
                            className={`px-2 py-0.5 rounded cursor-pointer ${
                              activeFile?.filename === sf.filename
                                ? "bg-sky-600 text-white"
                                : "text-slate-400 hover:text-white"
                            }`}
                          >
                            {sf.filename}
                          </button>
                        ))}
                      </div>
                      <span className="text-emerald-400">独立编译无冲突</span>
                    </div>
                    <pre className="p-4 text-[11.5px] font-mono overflow-x-auto leading-relaxed">
                      {activeFile?.code}
                    </pre>
                  </div>
                </div>
              </section>
            );
          }

          if (blk.kind === "misconception") {
            return (
              <section
                key={blk.blockId}
                className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 sm:p-6 space-y-3"
              >
                <div className="text-xs font-mono font-semibold text-rose-800 inline-flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  <span>OOD MISCONCEPTION · 反例剖析与防注入边界</span>
                </div>
                <div className="prose prose-sm max-w-none text-slate-800">
                  <ReactMarkdown urlTransform={safeMarkdownUrlTransform}>{blk.bodyMarkdown || ""}</ReactMarkdown>
                </div>
                {blk.scrollyFiles?.map((sf) => (
                  <pre
                    key={sf.filename}
                    className="rounded-xl bg-slate-900 text-rose-100 p-3.5 text-[11px] font-mono overflow-x-auto"
                  >
                    {sf.code}
                  </pre>
                ))}
                {blk.mcpSanitizedGuardrail && (
                  <div className="rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-[11px] text-slate-700">
                    <span className="font-mono font-semibold text-rose-800">MCP 只读防御规则：</span>
                    {blk.mcpSanitizedGuardrail.constraint}
                  </div>
                )}
              </section>
            );
          }

          if (blk.kind === "parsons" && blk.parsonsPromptItems) {
            const orderedIds = parsonsOrderMap[blk.blockId] || [];
            const itemLookup = new Map(blk.parsonsPromptItems.map((it) => [it.id, it]));
            const result = parsonsResultMap[blk.blockId];

            return (
              <section
                key={blk.blockId}
                className="rounded-2xl border border-violet-200 bg-violet-50/30 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono font-semibold text-violet-800 inline-flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>PARSONS REORDER · 语义因果重排（服务端验真）</span>
                  </div>
                  {result && (
                    <span
                      className={`font-mono text-xs font-bold ${
                        result.passed ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      得分 {result.scorePct}% {result.passed ? "· 因果序完全正确" : "· 请调整红框行"}
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-slate-900">{blk.title}</p>

                <div className="space-y-2">
                  <div className="text-[10.5px] font-mono text-violet-700">主流程（提交判题范围）</div>
                  {orderedIds.map((id, idx) => {
                    const item = itemLookup.get(id);
                    if (!item) return null;
                    const diag = result?.lineDiagnostics.find((d) => d.id === id);
                    return (
                      <div
                        key={id}
                        className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-3 text-xs ${
                          diag
                            ? diag.ok
                              ? "border-emerald-300 bg-emerald-50/70"
                              : "border-rose-300 bg-rose-50/70"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-mono text-[11.5px] text-slate-900 break-all">
                            <span className="text-slate-400 mr-2">{idx + 1}.</span>
                            {item.text}
                          </div>
                          {diag && (
                            <div
                              className={`text-[10.5px] ${
                                diag.ok ? "text-emerald-700" : "text-rose-700"
                              }`}
                            >
                              {diag.message}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveParsonsItem(blk.blockId, idx, -1)}
                            disabled={idx === 0}
                            aria-label="上移一行"
                            className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveParsonsItem(blk.blockId, idx, 1)}
                            disabled={idx === orderedIds.length - 1}
                            aria-label="下移一行"
                            className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSidelineParsonsItem(blk.blockId, idx)}
                            aria-label="移出主流程"
                            className="px-1.5 py-1 rounded border border-rose-200 bg-rose-50 text-[10px] text-rose-700 hover:bg-rose-100 cursor-pointer"
                          >
                            移出
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {(parsonsSidelinedMap[blk.blockId] || []).length > 0 && (
                  <div className="space-y-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-3">
                    <div className="text-[10.5px] font-mono text-slate-600">
                      候选池（已移出主流程，不参与判题）
                    </div>
                    {(parsonsSidelinedMap[blk.blockId] || []).map((id, idx) => {
                      const item = itemLookup.get(id);
                      if (!item) return null;
                      return (
                        <div
                          key={`side-${id}`}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="font-mono text-[11.5px] text-slate-700 break-all">
                            {item.text}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRestoreParsonsItem(blk.blockId, idx)}
                            className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[10px] text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                          >
                            放回主流程
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => void handleVerifyParsons(blk.blockId)}
                    className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    提交服务端因果判题
                  </button>
                  {result && result.distractorHits.length > 0 && (
                    <span className="text-[11px] text-rose-700 inline-flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>包含 {result.distractorHits.length} 项高危干扰动作，请移出主流程</span>
                    </span>
                  )}
                </div>
              </section>
            );
          }

          if (blk.kind === "reverse-teach") {
            return (
              <section
                key={blk.blockId}
                className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono font-semibold text-amber-900">
                    REVERSE-TEACH · 故障轨迹尸检与规则反教
                  </div>
                  {blk.resolvedSlideIndex !== undefined && (
                    <button
                      type="button"
                      onClick={() => handleJumpSlide(blk.resolvedSlideIndex, blk.slideId)}
                      className="text-[11px] font-mono text-amber-800 hover:underline cursor-pointer"
                    >
                      PPT P{blk.resolvedSlideIndex + 1} →
                    </button>
                  )}
                </div>
                <div className="prose prose-sm max-w-none text-slate-800">
                  <ReactMarkdown urlTransform={safeMarkdownUrlTransform}>{blk.bodyMarkdown || ""}</ReactMarkdown>
                </div>
              </section>
            );
          }

          return null;
        })}
      </div>

      {/* Instructor Deep-Dive Teaching Scripts (Strictly isolated when effectiveRole === instructor) */}
      {isInstructorView && data.instructorSnapshot && data.instructorSnapshot.teacherBlocks.length > 0 && (
        <section className="rounded-2xl border-2 border-violet-300 bg-violet-50 p-5 sm:p-6 space-y-4">
          <div className="text-xs font-mono font-bold text-violet-900 inline-flex items-center gap-1.5">
            <Eye className="w-4 h-4" />
            <span>INSTRUCTOR SNAPSHOT · 教师现场口播与故意翻车台本（学员端不可见）</span>
          </div>
          {data.instructorSnapshot.teacherBlocks.map((tb) => (
            <div key={tb.blockId} className="prose prose-sm max-w-none text-violet-950 bg-white p-4 rounded-xl border border-violet-200">
              <ReactMarkdown urlTransform={safeMarkdownUrlTransform}>{tb.bodyMarkdown}</ReactMarkdown>
            </div>
          ))}
        </section>
      )}

      {/* Layer 3: Three-Column Epistemological Notes + Take-Home Engineering Kit */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <div className="text-xs font-mono text-sky-700 font-semibold">
              TAKE-HOME KIT · 三层认识论笔记与工程资产导出
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-0.5">
              记下个人假设、绑定实证快照并一键导出工作资产
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => triggerDownload("md")}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-sky-700" />
              <span>三栏笔记 (.md)</span>
            </button>
            <button
              type="button"
              onClick={() => triggerDownload("typst")}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5 text-sky-700" />
              <span>Typst 手册 (.typ)</span>
            </button>
            <button
              type="button"
              onClick={() => triggerDownload("socratic-pack")}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-700" />
              <span>Socratic 伴学包 (.json)</span>
            </button>
            <button
              type="button"
              onClick={() => triggerDownload("promptfoo")}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-violet-700" />
              <span>Promptfoo 红队配置</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            第 2 栏 · 个人随堂推演与反事实笔记（第 1 栏权威引证与第 3 栏沙盒/留痕证据自动附随导出）
          </label>
          <textarea
            rows={4}
            value={hypothesisNote}
            onChange={(e) => setHypothesisNote(e.target.value)}
            placeholder="记录你的课前预测偏差、核心边界启发或本地验证结果..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs text-slate-900"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            {noteStatusMsg ? (
              <span className="text-[11px] text-emerald-700">{noteStatusMsg}</span>
            ) : (
              <span className="text-[11px] text-slate-500">
                支持保存至账号并在课程版本更新时独立归档旧版笔记。
              </span>
            )}
            <button
              type="button"
              onClick={() => void handleSaveNotes()}
              className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold cursor-pointer"
            >
              保存三栏讲义笔记
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
