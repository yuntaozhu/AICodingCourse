import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Lock,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import {
  ANALYSIS_SOURCE_LABELS,
  PROJECT_BACKGROUND_LABELS,
  PRIVACY_AND_AI_DISCLOSURE,
  analyzeProjectDeterministic,
  consumeProjectIntakePrefill,
  savePendingProjectDraft,
  type ProjectBackgroundLevel,
  type ProjectKnowledgePackagePayload,
} from "@/data/projectCustomStore";
import {
  analyzeProposalDraftApi,
  submitProposalReviewApi,
  type StudentProjectProposalRecord,
} from "@/lib/apiClient";

interface ProjectIntakeWidgetProps {
  onOpenCustomWorkspace?: () => void;
  onEnterWorkspace?: (moduleId?: string) => void;
  compact?: boolean;
}

export default function ProjectIntakeWidget({
  onOpenCustomWorkspace,
  onEnterWorkspace,
  compact = false,
}: ProjectIntakeWidgetProps) {
  const { session } = useAuth();
  const isSignedIn = Boolean(session?.user?.id);

  const [projectGoal, setProjectGoal] = useState("");
  const [backgroundLevel, setBackgroundLevel] = useState<ProjectBackgroundLevel>("beginner");
  const [expectedOutcome, setExpectedOutcome] = useState("");
  const [sourceArticleSlug, setSourceArticleSlug] = useState<string | undefined>(undefined);
  const [sourceArticleTitle, setSourceArticleTitle] = useState<string | undefined>(undefined);

  const [localPreview, setLocalPreview] = useState<ProjectKnowledgePackagePayload | null>(null);
  const [serverDraft, setServerDraft] = useState<StudentProjectProposalRecord | null>(null);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    const prefill = consumeProjectIntakePrefill();
    if (prefill) {
      setProjectGoal(prefill.projectGoal || "");
      if (prefill.expectedOutcome) setExpectedOutcome(prefill.expectedOutcome);
      if (prefill.sourceArticleSlug) setSourceArticleSlug(prefill.sourceArticleSlug);
      if (prefill.sourceArticleTitle) setSourceArticleTitle(prefill.sourceArticleTitle);
    }
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusNotice(null);

    const trimmedGoal = projectGoal.trim();
    if (trimmedGoal.length < 6) {
      setErrorMsg("请至少输入 6 个字描述你想做的项目或需要解决的问题。");
      return;
    }

    if (!isSignedIn) {
      const previewPkg = analyzeProjectDeterministic({
        projectGoal: trimmedGoal,
        backgroundLevel,
        expectedOutcome: expectedOutcome.trim(),
        analysisSource: "rule_preview",
      });
      setLocalPreview(previewPkg);
      setServerDraft(null);
      return;
    }

    setLoadingDraft(true);
    try {
      const res = await analyzeProposalDraftApi({
        proposalId:
          serverDraft && serverDraft.status === "ai_draft_ready" ? serverDraft.id : undefined,
        projectGoal: trimmedGoal,
        backgroundLevel,
        expectedOutcome: expectedOutcome.trim(),
        sourceArticleSlug,
      });
      setServerDraft(res.proposal);
      setLocalPreview(null);
      setStatusNotice(
        "已生成个人 AI 初步草案（仅你本人可见，尚未进入老师队列，也不解锁付费课程）。核对描述无误后，可点击下方按钮正式提交给老师审校。"
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "生成定制草案失败，请稍后重试。");
    } finally {
      setLoadingDraft(false);
    }
  };

  const handleSaveAndPromptLogin = () => {
    const trimmedGoal = projectGoal.trim();
    const previewPkg =
      localPreview ||
      analyzeProjectDeterministic({
        projectGoal: trimmedGoal,
        backgroundLevel,
        expectedOutcome: expectedOutcome.trim(),
        analysisSource: "rule_preview",
      });

    savePendingProjectDraft({
      title: trimmedGoal.slice(0, 48),
      projectGoal: trimmedGoal,
      backgroundLevel,
      expectedOutcome: expectedOutcome.trim(),
      sourceArticleSlug,
      previewPackage: previewPkg,
      createdAt: new Date().toISOString(),
    });
    window.dispatchEvent(new CustomEvent("app:open-login"));
  };

  const handleConfirmSubmitToTeacher = async () => {
    if (!serverDraft) return;
    setSubmittingReview(true);
    setErrorMsg(null);
    try {
      const res = await submitProposalReviewApi(serverDraft.id, {
        projectGoal: projectGoal.trim(),
        expectedOutcome: expectedOutcome.trim(),
      });
      setServerDraft(res.proposal);
      setStatusNotice(
        "已提交至教师审校队列！老师确认并定制知识包后，将推送到你的账号工作区（不会自动覆盖你的个人笔记）。"
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "提交老师审校失败，请重试。");
    } finally {
      setSubmittingReview(false);
    }
  };

  const activePackage = serverDraft?.draftPackageJson ?? localPreview;

  return (
    <div
      className={`rounded-2xl border border-white/12 bg-[#090d16] ${
        compact ? "p-5" : "p-6 sm:p-8"
      } space-y-5`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-mono text-gemini-cyan tracking-wide">
            PROJECT-DRIVEN CUSTOMIZATION · 项目驱动路径定制
          </div>
          <h3 className="mt-1 text-xl sm:text-2xl font-bold text-white">
            输入你想做的项目，获取「系统初步拆解 + 老师审校确认」路径
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-400 shrink-0">
          <Lock className="h-3.5 w-3.5 text-emerald-400" />
          草案仅自己可见 · 确认后推送
        </span>
      </div>

      {sourceArticleTitle && (
        <div className="rounded-lg border border-gemini-cyan/30 bg-gemini-cyan/5 px-3.5 py-2 text-xs text-cyan-200 flex items-center justify-between gap-2">
          <span>已带入专栏来源：《{sourceArticleTitle}》</span>
          <button
            type="button"
            onClick={() => {
              setSourceArticleSlug(undefined);
              setSourceArticleTitle(undefined);
            }}
            className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
          >
            清除来源标签
          </button>
        </div>
      )}

      <div className="rounded-lg border border-amber-400/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-100/90 flex items-start gap-2">
        <ShieldAlert className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
        <span>{PRIVACY_AND_AI_DISCLOSURE}</span>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-4 text-xs">
        <div className="space-y-1.5">
          <label className="block font-medium text-slate-200">
            1. 你想实现什么项目或解决什么真实问题？ *
          </label>
          <textarea
            rows={3}
            required
            maxLength={1500}
            value={projectGoal}
            onChange={(e) => setProjectGoal(e.target.value)}
            placeholder="例如：我想做一个面向小型训练馆的学员预约与复盘系统，需要区分教练与学员权限，支持提交训练视频记录并生成结构化点评表，但之前用 AI 写总是越改越乱..."
            className="w-full rounded-lg border border-white/15 bg-black/45 p-3 text-sm text-white placeholder:text-slate-500 focus:border-gemini-cyan focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block font-medium text-slate-200">
              2. 你当前的研发 / AI Coding 基础
            </label>
            <select
              value={backgroundLevel}
              onChange={(e) => setBackgroundLevel(e.target.value as ProjectBackgroundLevel)}
              className="w-full rounded-lg border border-white/15 bg-black/55 px-3 py-2.5 text-xs text-white focus:border-gemini-cyan focus:outline-none"
            >
              {(Object.keys(PROJECT_BACKGROUND_LABELS) as ProjectBackgroundLevel[]).map((key) => (
                <option key={key} value={key}>
                  {PROJECT_BACKGROUND_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-slate-200">
              3. 期望交付形式或目前最卡的环节（选填）
            </label>
            <input
              type="text"
              maxLength={600}
              value={expectedOutcome}
              onChange={(e) => setExpectedOutcome(e.target.value)}
              placeholder="例如：能上线的 Web MVP / 先跑通 M1 规格蓝图与静态门禁"
              className="w-full rounded-lg border border-white/15 bg-black/45 px-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-gemini-cyan focus:outline-none"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-[11px] text-slate-400">
            {isSignedIn
              ? "已登录：将调用受限流保护的服务端结构化分析生成 AI 草案，再由你确认是否送审老师。"
              : "未登录可先免费跑本地规则预览；登录后保留草稿并进入教师确认闭环。"}
          </div>
          <button
            type="submit"
            disabled={loadingDraft}
            className="inline-flex items-center gap-2 rounded-xl bg-gemini-cyan px-5 py-2.5 text-xs font-semibold text-slate-950 hover:opacity-90 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Compass className="h-4 w-4" />
            <span>
              {loadingDraft
                ? "正在生成初步草案..."
                : isSignedIn
                ? "生成 AI 定制初步草案"
                : "先生成免费初步路径预览"}
            </span>
          </button>
        </div>
      </form>

      {statusNotice && (
        <div className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
          <span>{statusNotice}</span>
        </div>
      )}

      {activePackage && (
        <div className="rounded-xl border border-white/12 bg-[#060912] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4 w-4 text-gemini-cyan" />
              <span className="text-sm font-bold text-white">
                {serverDraft
                  ? `你的项目初步草案（${ANALYSIS_SOURCE_LABELS[serverDraft.analysisSource]}）`
                  : "本地规则初步路径预览（未写库 · 尚未经老师确认）"}
              </span>
            </div>
            <span className="text-[11px] font-mono text-amber-300">
              AI 草案 ≠ 正式路径 · 不解锁付费模块
            </span>
          </div>

          {activePackage.insufficientDetail && (
            <div className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{activePackage.confidenceNotice}</span>
            </div>
          )}

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{activePackage.summary}</p>
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-200">Coding 控制面建议：</strong>
            {activePackage.controlPlaneThesis}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activePackage.recommendedModules.map((mod) => (
              <div
                key={mod.moduleId}
                className="rounded-lg border border-white/10 bg-[#0b0f19] p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-gemini-cyan font-semibold">
                    {mod.moduleCode} · {mod.title}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {mod.priority === "core" ? "核心前置" : mod.priority === "recommended" ? "建议" : "可选"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{mod.reason}</p>
                {mod.moduleId === "m1" && onEnterWorkspace && (
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace("m1")}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 hover:underline cursor-pointer"
                  >
                    <span>直接先免费体验 M1 样板</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            {!isSignedIn ? (
              <>
                <span className="text-[11px] text-slate-400">
                  登录后将为你保存草稿并调用服务端分析，由你复核后再正式送交老师审校。
                </span>
                <button
                  type="button"
                  onClick={handleSaveAndPromptLogin}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-300 cursor-pointer"
                >
                  <span>登录保存草稿并生成 AI 草案</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            ) : serverDraft?.status === "ai_draft_ready" ? (
              <>
                <span className="text-[11px] text-slate-400">
                  确认目标与约束无误后，再正式提交到教师审校队列。
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {onOpenCustomWorkspace && (
                    <button
                      type="button"
                      onClick={onOpenCustomWorkspace}
                      className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-slate-200 hover:bg-white/10 cursor-pointer"
                    >
                      去工作台微调草稿
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleConfirmSubmitToTeacher()}
                    disabled={submittingReview}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{submittingReview ? "提交中..." : "确认提交给老师审校"}</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between w-full gap-3">
                <span className="text-xs text-emerald-300">
                  状态：已进入教师审校队列，可在工作台追踪状态并随时补充/撤回。
                </span>
                {onOpenCustomWorkspace && (
                  <button
                    type="button"
                    onClick={onOpenCustomWorkspace}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gemini-cyan px-4 py-2 text-xs font-semibold text-slate-950 cursor-pointer"
                  >
                    <span>进入工作台查看定制项目</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
