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
  type CollaborationPreferenceKey,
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
  /** When opened from blog detail NativeDialog, pass prefill directly (skip home jump). */
  initialPrefill?: {
    projectGoal?: string;
    expectedOutcome?: string;
    sourceArticleSlug?: string;
    sourceArticleTitle?: string;
    suggestedModuleIds?: string[];
  } | null;
}

type EpistemicPreferenceChoice = CollaborationPreferenceKey;

const EPISTEMIC_PREFERENCE_LABELS: Record<EpistemicPreferenceChoice, { label: string; tag: string }> = {
  strict_debug: {
    label: "步步严格防错（先写边界与测试）",
    tag: "协作偏好：步步严格防错（E_u r=0.85）",
  },
  balanced: {
    label: "边做边学讲透原理（稳健推进）",
    tag: "协作偏好：边做边学讲透原理（E_u r=0.55）",
  },
  exploratory: {
    label: "先帮我拓宽方案思路（多方案对比）",
    tag: "协作偏好：先帮我拓宽方案思路（E_u r=0.25）",
  },
};

export default function ProjectIntakeWidget({
  onOpenCustomWorkspace,
  onEnterWorkspace,
  compact = false,
  initialPrefill = null,
}: ProjectIntakeWidgetProps) {
  const { session } = useAuth();
  const isSignedIn = Boolean(session?.user?.id);

  const [projectGoal, setProjectGoal] = useState(initialPrefill?.projectGoal || "");
  const [backgroundLevel, setBackgroundLevel] = useState<ProjectBackgroundLevel>("beginner");
  const [expectedOutcome, setExpectedOutcome] = useState(initialPrefill?.expectedOutcome || "");
  const [epistemicPreference, setEpistemicPreference] =
    useState<EpistemicPreferenceChoice>("balanced");
  const [sourceArticleSlug, setSourceArticleSlug] = useState<string | undefined>(
    initialPrefill?.sourceArticleSlug
  );
  const [sourceArticleTitle, setSourceArticleTitle] = useState<string | undefined>(
    initialPrefill?.sourceArticleTitle
  );
  const [suggestedModuleIds, setSuggestedModuleIds] = useState<string[]>(
    initialPrefill?.suggestedModuleIds || []
  );

  const [localPreview, setLocalPreview] = useState<ProjectKnowledgePackagePayload | null>(null);
  const [serverDraft, setServerDraft] = useState<StudentProjectProposalRecord | null>(null);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialPrefill) {
      if (initialPrefill.projectGoal) setProjectGoal(initialPrefill.projectGoal);
      if (initialPrefill.expectedOutcome) setExpectedOutcome(initialPrefill.expectedOutcome);
      if (initialPrefill.sourceArticleSlug) setSourceArticleSlug(initialPrefill.sourceArticleSlug);
      if (initialPrefill.sourceArticleTitle) setSourceArticleTitle(initialPrefill.sourceArticleTitle);
      if (initialPrefill.suggestedModuleIds?.length) {
        setSuggestedModuleIds(initialPrefill.suggestedModuleIds);
      }
      return;
    }
    const prefill = consumeProjectIntakePrefill();
    if (prefill) {
      setProjectGoal(prefill.projectGoal || "");
      if (prefill.expectedOutcome) setExpectedOutcome(prefill.expectedOutcome);
      if (prefill.sourceArticleSlug) setSourceArticleSlug(prefill.sourceArticleSlug);
      if (prefill.sourceArticleTitle) setSourceArticleTitle(prefill.sourceArticleTitle);
      if (prefill.suggestedModuleIds?.length) setSuggestedModuleIds(prefill.suggestedModuleIds);
    }
  }, [initialPrefill]);

  const buildOutcomeWithEpistemicHint = () => {
    const base = expectedOutcome.trim();
    const prefTag = EPISTEMIC_PREFERENCE_LABELS[epistemicPreference].tag;
    if (!base) return prefTag;
    if (base.includes("协作偏好：") || base.includes("认知偏好 E_u")) return base;
    return `${base}（${prefTag}）`;
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusNotice(null);

    const trimmedGoal = projectGoal.trim();
    if (trimmedGoal.length < 6) {
      setErrorMsg("请至少输入 6 个字描述你想做的项目或需要解决的问题。");
      return;
    }

    const enrichedOutcome = buildOutcomeWithEpistemicHint();

    if (!isSignedIn) {
      const previewPkg = analyzeProjectDeterministic({
        projectGoal: trimmedGoal,
        backgroundLevel,
        expectedOutcome: enrichedOutcome,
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
        expectedOutcome: enrichedOutcome,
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
    const enrichedOutcome = buildOutcomeWithEpistemicHint();
    const previewPkg =
      localPreview ||
      analyzeProjectDeterministic({
        projectGoal: trimmedGoal,
        backgroundLevel,
        expectedOutcome: enrichedOutcome,
        analysisSource: "rule_preview",
      });

    savePendingProjectDraft({
      title: trimmedGoal.slice(0, 48),
      projectGoal: trimmedGoal,
      backgroundLevel,
      expectedOutcome: enrichedOutcome,
      sourceArticleSlug,
      previewPackage: previewPkg,
      createdAt: new Date().toISOString(),
    });
    window.dispatchEvent(
      new CustomEvent("app:open-login", {
        detail: {
          returnTo:
            typeof window !== "undefined"
              ? `${window.location.pathname}${window.location.search}`
              : "/",
          resume: sourceArticleSlug
            ? { type: "openBlogPost", slug: sourceArticleSlug }
            : { type: "navigatePage", page: "home", anchorId: "custom-project" },
        },
      })
    );
  };

  const handleConfirmSubmitToTeacher = async () => {
    if (!serverDraft) return;
    setSubmittingReview(true);
    setErrorMsg(null);
    try {
      const res = await submitProposalReviewApi(serverDraft.id, {
        projectGoal: projectGoal.trim(),
        expectedOutcome: buildOutcomeWithEpistemicHint(),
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
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${
        compact ? "p-5" : "p-6 sm:p-8"
      } space-y-5`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-mono font-semibold text-sky-700 tracking-wide">
            PROJECT-DRIVEN CUSTOMIZATION · 项目驱动路径定制
          </div>
          <h3 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">
            输入你想做的项目，获取「系统初筛建议 + 老师审校确认」路径
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-mono text-slate-600 shrink-0">
          <Lock className="h-3.5 w-3.5 text-emerald-700" />
          草案仅自己可见 · 确认后推送
        </span>
      </div>

      {sourceArticleTitle && (
        <div className="rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs text-sky-900 flex items-center justify-between gap-2">
          <span>已带入专栏来源：《{sourceArticleTitle}》</span>
          <button
            type="button"
            onClick={() => {
              setSourceArticleSlug(undefined);
              setSourceArticleTitle(undefined);
            }}
            className="text-[11px] text-slate-600 hover:text-slate-950 cursor-pointer"
          >
            清除来源标签
          </button>
        </div>
      )}

      {suggestedModuleIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono text-slate-500">推荐模块</span>
          {suggestedModuleIds.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onEnterWorkspace?.(id)}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-sky-400 cursor-pointer"
            >
              {id.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-[1.6] text-amber-900 flex items-start gap-2">
        <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <span>{PRIVACY_AND_AI_DISCLOSURE}</span>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-4 text-xs">
        <div className="space-y-1.5">
          <label className="block font-semibold text-slate-800">
            1. 你想实现什么项目或解决什么真实问题？ *
          </label>
          <textarea
            rows={3}
            required
            maxLength={1500}
            value={projectGoal}
            onChange={(e) => setProjectGoal(e.target.value)}
            placeholder="例如：我想做一个小型训练馆的预约与复盘系统，区分教练与学员权限。系统要支持提交训练视频并生成点评表，但之前用 AI 写总是越改越乱..."
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block font-semibold text-slate-800">
              2. 你当前的研发 / AI Coding 基础
            </label>
            <select
              value={backgroundLevel}
              onChange={(e) => setBackgroundLevel(e.target.value as ProjectBackgroundLevel)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
            >
              {(Object.keys(PROJECT_BACKGROUND_LABELS) as ProjectBackgroundLevel[]).map((key) => (
                <option key={key} value={key}>
                  {PROJECT_BACKGROUND_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold text-slate-800">
              3. 希望 AI 与老师怎么配合（选填）
            </label>
            <select
              value={epistemicPreference}
              onChange={(e) => setEpistemicPreference(e.target.value as EpistemicPreferenceChoice)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
            >
              {(Object.keys(EPISTEMIC_PREFERENCE_LABELS) as EpistemicPreferenceChoice[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {EPISTEMIC_PREFERENCE_LABELS[key].label}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold text-slate-800">
              4. 期望交付形式或最卡环节（选填）
            </label>
            <input
              type="text"
              maxLength={600}
              value={expectedOutcome}
              onChange={(e) => setExpectedOutcome(e.target.value)}
              placeholder="例如：能上线的 Web MVP / 先跑通 M1 蓝图"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-slate-600">
            {isSignedIn
              ? "已登录：将调用受限流保护的服务端结构化分析生成 AI 草案，再由你确认是否送审老师。"
              : "未登录可先免费跑本地规则预览，登录后保留草稿并进入教师审校流程。"}
          </div>
          <button
            type="submit"
            disabled={loadingDraft}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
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
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>{statusNotice}</span>
        </div>
      )}

      {activePackage && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-700" />
              <span className="text-sm font-bold text-slate-900">
                {serverDraft
                  ? `你的项目初步草案（${ANALYSIS_SOURCE_LABELS[serverDraft.analysisSource]}）`
                  : "本地规则初步路径预览（未写库 · 尚未经老师确认）"}
              </span>
            </div>
            <span className="text-[11px] font-mono text-amber-700 font-semibold">
              AI 草案 ≠ 正式路径 · 不解锁付费模块
            </span>
          </div>

          {activePackage.insufficientDetail && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{activePackage.confidenceNotice}</span>
            </div>
          )}

          <p className="text-[13.5px] sm:text-sm text-slate-800 leading-[1.7]">{activePackage.summary}</p>
          <p className="text-xs text-slate-600 leading-[1.65]">
            <strong className="text-slate-900">Coding 控制面建议：</strong>
            {activePackage.controlPlaneThesis}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activePackage.recommendedModules.map((mod) => (
              <div
                key={mod.moduleId}
                className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-sky-700 font-semibold">
                    {mod.moduleCode} · {mod.title}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {mod.priority === "core" ? "核心前置" : mod.priority === "recommended" ? "建议" : "可选"}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-[1.6]">{mod.reason}</p>
                {mod.moduleId === "m1" && onEnterWorkspace && (
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace("m1")}
                    className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    <span>直接先免费体验 M1 样板</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {!isSignedIn ? (
              <>
                <span className="text-xs text-slate-600">
                  登录后将为你保存草稿并调用服务端分析，由你复核后再正式送交老师审校。
                </span>
                <button
                  type="button"
                  onClick={handleSaveAndPromptLogin}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer shadow-sm"
                >
                  <span>登录保存草稿并生成 AI 草案</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            ) : serverDraft?.status === "ai_draft_ready" ? (
              <>
                <span className="text-xs text-slate-600">
                  确认目标与约束无误后，再正式提交到教师审校队列。
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {onOpenCustomWorkspace && (
                    <button
                      type="button"
                      onClick={onOpenCustomWorkspace}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      去工作台微调草稿
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleConfirmSubmitToTeacher()}
                    disabled={submittingReview}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer shadow-sm"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{submittingReview ? "提交中..." : "确认提交给老师审校"}</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between w-full gap-3">
                <span className="text-xs text-emerald-700 font-medium">
                  状态：已进入教师审校队列，可在工作台追踪状态并随时补充/撤回。
                </span>
                {onOpenCustomWorkspace && (
                  <button
                    type="button"
                    onClick={onOpenCustomWorkspace}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer"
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
