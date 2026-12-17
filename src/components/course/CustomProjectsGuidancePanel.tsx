import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  Clock,
  Compass,
  FolderGit2,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  XCircle,
} from "lucide-react";
import ProjectIntakeWidget from "@/website/shared/widgets/ProjectIntakeWidget";
import { useAuth } from "@/context/authContextCore";
import { AccessPolicy } from "@/lib/accessPolicy";
import NativeDialog from "@/shared/ui/NativeDialog";
import { saveVaultReference } from "@/lib/vaultClipClient";
import {
  ANALYSIS_SOURCE_LABELS,
  GUIDANCE_MODE_LABELS,
  GUIDANCE_STATUS_LABELS,
  PROPOSAL_STATUS_LABELS,
  type PracticeGuidanceMode,
} from "@/data/projectCustomStore";
import {
  ackWorkspaceProposalVersionApi,
  analyzeProposalDraftApi,
  createGuidanceRequestApi,
  deleteProposalApi,
  fetchMyGuidanceRequestsApi,
  fetchMyProposalsApi,
  launchWorkspaceFromProposalApi,
  markCustomAlertsReadApi,
  patchGuidanceRequestApi,
  submitProposalReviewApi,
  withdrawProposalApi,
  type PracticeGuidanceRequestRecord,
  type StudentProjectProposalRecord,
} from "@/lib/apiClient";

interface CustomProjectsGuidancePanelProps {
  onOpenModule: (moduleId: string) => void;
  onWorkspaceLaunched: (workspaceId: number) => void;
  onRefreshWorkspaces: () => Promise<void>;
}

export default function CustomProjectsGuidancePanel({
  onOpenModule,
  onWorkspaceLaunched,
  onRefreshWorkspaces,
}: CustomProjectsGuidancePanelProps) {
  const { session } = useAuth();
  const hasPaidAccess = Boolean(session?.hasPaidAccess);
  const accessTier = session?.accessTier || "free";
  const isCohortOrStaff =
    accessTier === "cohort_mentored" ||
    accessTier === "enterprise_training" ||
    accessTier === "staff";
  const accessPolicy = AccessPolicy.from({
    hasPaidAccess,
    unlockedModuleIds: session?.unlockedModuleIds,
    accessTier,
    isStaff: accessTier === "staff",
  });

  const [proposals, setProposals] = useState<StudentProjectProposalRecord[]>([]);
  const [guidanceList, setGuidanceList] = useState<PracticeGuidanceRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewIntake, setShowNewIntake] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Proposal clarification / re-draft inputs keyed by proposalId
  const [clarifyInputs, setClarifyInputs] = useState<Record<number, string>>({});
  const [goalInputs, setGoalInputs] = useState<Record<number, string>>({});
  const [busyProposalId, setBusyProposalId] = useState<number | null>(null);
  const [diffModalProposal, setDiffModalProposal] = useState<StudentProjectProposalRecord | null>(
    null
  );

  // Guidance request form state
  const [guidanceMode, setGuidanceMode] = useState<PracticeGuidanceMode>("async_review");
  const [selectedProposalId, setSelectedProposalId] = useState<string>("");
  const [selectedModuleId, setSelectedModuleId] = useState<string>("m1");
  const [parentRequestId, setParentRequestId] = useState<number | null>(null);
  const [guidanceTitle, setGuidanceTitle] = useState("");
  const [blockerQuestion, setBlockerQuestion] = useState("");
  const [learnerAttempt, setLearnerAttempt] = useState("");
  const [contextSnapshot, setContextSnapshot] = useState("");
  const [submittingGuidance, setSubmittingGuidance] = useState(false);
  const [appendAttemptMap, setAppendAttemptMap] = useState<Record<number, string>>({});
  const [busyGuidanceId, setBusyGuidanceId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [pRes, gRes] = await Promise.all([
        fetchMyProposalsApi(),
        fetchMyGuidanceRequestsApi(),
      ]);
      setProposals(pRes.proposals);
      setGuidanceList(gRes.requests);
      if (pRes.proposals.length === 0) {
        setShowNewIntake(true);
      }
      if (pRes.proposals[0]) {
        const firstProposalId = String(pRes.proposals[0].id);
        setSelectedProposalId((prev) => prev || firstProposalId);
      }
      void markCustomAlertsReadApi().catch(() => null);
    } catch (err) {
      setNotice({
        ok: false,
        text: err instanceof Error ? err.message : "加载定制项目与异步指导失败。",
      });
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRefreshAiDraft = async (p: StudentProjectProposalRecord) => {
    setBusyProposalId(p.id);
    setNotice(null);
    try {
      const updatedGoal = (goalInputs[p.id] ?? p.projectGoal).trim();
      await analyzeProposalDraftApi({
        proposalId: p.id,
        title: p.title,
        projectGoal: updatedGoal,
        backgroundLevel: p.backgroundLevel,
        expectedOutcome: p.expectedOutcome,
        sourceArticleSlug: p.sourceArticleSlug || undefined,
      });
      setNotice({ ok: true, text: "已根据最新描述刷新 AI 初步草案（尚未提交给老师）。" });
      await loadData();
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "刷新草案失败。" });
    } finally {
      setBusyProposalId(null);
    }
  };

  const handleSubmitForTeacherReview = async (p: StudentProjectProposalRecord) => {
    setBusyProposalId(p.id);
    setNotice(null);
    try {
      await submitProposalReviewApi(p.id, {
        projectGoal: (goalInputs[p.id] ?? p.projectGoal).trim(),
        clarificationNote: (clarifyInputs[p.id] || "").trim() || undefined,
      });
      setClarifyInputs((prev) => ({ ...prev, [p.id]: "" }));
      setNotice({
        ok: true,
        text: "已确认并提交至教师审校队列！老师确认后将推送定制知识包到你的账户。",
      });
      await loadData();
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "提交老师审校失败。" });
    } finally {
      setBusyProposalId(null);
    }
  };

  const handleLaunchWorkspace = async (p: StudentProjectProposalRecord) => {
    setBusyProposalId(p.id);
    setNotice(null);
    try {
      const res = await launchWorkspaceFromProposalApi(p.id);
      await onRefreshWorkspaces();
      setNotice({
        ok: true,
        text: res.alreadyExisted
          ? "已打开你此前关联的实操工作区（未覆盖你的任何已有修改）。"
          : "已把老师确认的初始 SPEC 与 Rules 注入新工作区，后续仅你自己可控修改。",
      });
      onWorkspaceLaunched(res.workspace.id);
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "工作区立项失败。" });
    } finally {
      setBusyProposalId(null);
    }
  };

  const handleAckNewVersion = async (p: StudentProjectProposalRecord) => {
    if (!p.linkedWorkspace) return;
    setBusyProposalId(p.id);
    try {
      await ackWorkspaceProposalVersionApi(p.linkedWorkspace.id);
      setDiffModalProposal(null);
      await onRefreshWorkspaces();
      await loadData();
      setNotice({
        ok: true,
        text: `已标记已阅老师方案 v${p.confirmedVersion}，你的工作区笔记与代码保持原样未被覆写。`,
      });
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "标记已阅失败。" });
    } finally {
      setBusyProposalId(null);
    }
  };

  const handleSaveProposalToVault = async (p: StudentProjectProposalRecord) => {
    const pkg = p.confirmedPackageJson || p.draftPackageJson;
    const firstMod = pkg.recommendedModules[0]?.moduleCode || "M1";
    const snapshot = [
      `教师确认版本号：v${p.confirmedVersion}`,
      p.teacherGuidanceNote ? `教师指导备注：${p.teacherGuidanceNote}` : "",
      `推荐路径：${pkg.recommendedModules.map((m) => `${m.moduleCode}(${m.reason})`).join("；")}`,
      `初始 SPEC 大纲：\n${pkg.starterSpecOutline}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const res = await saveVaultReference(
      {
        idPrefix: "proposal",
        title: `定制项目指导 · ${p.title}`,
        entryKind: "clip",
        moduleCode: firstMod,
        tags: ["教师推送方案", firstMod],
        personalNotes: "",
        personalQuestions: "",
        sourceType: "teacher_pushed_proposal",
        sourceId: `proposal:${p.id}`,
        sourceTitle: p.title,
        sourceUrl: "/app?view=projects&tab=custom",
        sourceVersion: `v${p.confirmedVersion}`,
        sourceSnapshot: snapshot,
      },
      { isSignedIn: Boolean(session) }
    );
    setNotice({
      ok: true,
      text:
        res.status === "already_exists"
          ? "该定制项目指导已在「我的知识库」中，可随时前往补充笔记。"
          : "已保存到「我的知识库」（标记为教师资料只读快照，可随时写个人笔记或独立删除）。",
    });
  };

  const handleWithdrawProposal = async (p: StudentProjectProposalRecord) => {
    setBusyProposalId(p.id);
    try {
      await withdrawProposalApi(p.id);
      setNotice({ ok: true, text: "已撤回该定制项目提案。" });
      await loadData();
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "撤回失败。" });
    } finally {
      setBusyProposalId(null);
    }
  };

  const handleDeleteProposal = async (p: StudentProjectProposalRecord) => {
    setBusyProposalId(p.id);
    try {
      await deleteProposalApi(p.id);
      setNotice({ ok: true, text: "已从你的账号删除该提案记录。" });
      await loadData();
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "删除失败。" });
    } finally {
      setBusyProposalId(null);
    }
  };

  const handleCreateGuidance = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (guidanceMode === "milestone_gate" && !hasPaidAccess) {
      setNotice({
        ok: false,
        text: "「关键里程碑审校」需先开通单课、自主学习卡或实战营。免费体验账号请先使用「异步文字点评」。",
      });
      return;
    }
    if (guidanceMode === "live_1on1" && !isCohortOrStaff) {
      setNotice({
        ok: false,
        text: "「1 对 1 连线预约」仅向小班实战营或企业内训学员开放。当前账号请先使用异步文字点评或升级实战营。",
      });
      return;
    }
    if (guidanceMode === "milestone_gate" && contextSnapshot.trim().length < 8) {
      setNotice({
        ok: false,
        text: "申请关键里程碑审校时，请填写验收产物、仓库地址或测试输出摘要（至少 8 字）。",
      });
      return;
    }
    if (guidanceMode === "live_1on1" && contextSnapshot.trim().length < 8) {
      setNotice({
        ok: false,
        text: "预约 1 对 1 连线时，请填写至少 2 个备选北京时间时段与连线说明（至少 8 字）。",
      });
      return;
    }

    setSubmittingGuidance(true);
    try {
      await createGuidanceRequestApi({
        proposalId: selectedProposalId ? Number(selectedProposalId) : null,
        moduleId: selectedModuleId,
        guidanceMode,
        parentRequestId,
        title: guidanceTitle.trim(),
        blockerQuestion: blockerQuestion.trim(),
        learnerAttempt: learnerAttempt.trim(),
        contextSnapshot: contextSnapshot.trim(),
      });
      setGuidanceTitle("");
      setBlockerQuestion("");
      setLearnerAttempt("");
      setContextSnapshot("");
      setParentRequestId(null);
      const okMsg =
        guidanceMode === "milestone_gate"
          ? "已提交关键里程碑审校请求。老师核验交付物后将在此返回审校结论与下一步建议。"
          : guidanceMode === "live_1on1"
          ? "已提交 1 对 1 连线预约申请。老师确认具体时段与会议链接后会同步更新。"
          : "已提交异步指导请求（单轮一问一答）。不承诺实时 SLA，老师回复后将在此显示通知。";
      setNotice({ ok: true, text: okMsg });
      await loadData();
    } catch (err) {
      setNotice({
        ok: false,
        text: err instanceof Error ? err.message : "提交指导请求失败。",
      });
    } finally {
      setSubmittingGuidance(false);
    }
  };

  const handleAppendGuidanceAttempt = async (reqId: number) => {
    const extra = (appendAttemptMap[reqId] || "").trim();
    if (!extra) return;
    setBusyGuidanceId(reqId);
    try {
      await patchGuidanceRequestApi(reqId, { action: "append", extraAttempt: extra });
      setAppendAttemptMap((prev) => ({ ...prev, [reqId]: "" }));
      setNotice({ ok: true, text: "已补充你的最新尝试记录。" });
      await loadData();
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "补充失败。" });
    } finally {
      setBusyGuidanceId(null);
    }
  };

  const handleCancelGuidance = async (reqId: number) => {
    setBusyGuidanceId(reqId);
    try {
      await patchGuidanceRequestApi(reqId, { action: "cancel" });
      setNotice({ ok: true, text: "已取消该条异步指导请求。" });
      await loadData();
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "取消失败。" });
    } finally {
      setBusyGuidanceId(null);
    }
  };

  const handleSaveGuidanceReplyToVault = async (req: PracticeGuidanceRequestRecord) => {
    const modCode = (req.moduleId || "M1").toUpperCase();
    const res = await saveVaultReference(
      {
        idPrefix: "guidance",
        title: `老师异步点评 · ${req.title}`,
        entryKind: "qa",
        moduleCode: modCode,
        tags: ["异步指导点评", modCode],
        personalNotes: "",
        personalQuestions: req.blockerQuestion,
        sourceType: "guidance_review",
        sourceId: `guidance:${req.id}`,
        sourceTitle: req.title,
        sourceUrl: "/app?view=projects&tab=custom",
        sourceVersion: req.firstRespondedAt ? req.firstRespondedAt.slice(0, 10) : "v1",
        sourceSnapshot: `我的卡点：${req.blockerQuestion}\n\n老师点评：\n${req.teacherReplyMarkdown}`,
      },
      { isSignedIn: Boolean(session) }
    );
    setNotice({
      ok: true,
      text:
        res.status === "already_exists"
          ? "该条老师点评已在「我的知识库」中。"
          : "已将本次老师点评保存到「我的知识库」（标记为教师点评快照，不影响个人笔记）。",
    });
  };

  if (!session) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6 space-y-5">
        <div className="space-y-2">
          <div className="text-xs font-mono text-sky-700 font-semibold">
            PROJECT-DRIVEN LEARNING · 登录同步定制方案
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            登录后可将你的项目草案提交给老师确认，并在工作区获取一期异步指导
          </h3>
          <p className="text-xs text-slate-600">
            未登录也可先在下方输入项目跑本地规则预览，点击登录保存草稿后将自动生成服务端 AI 草案。
          </p>
        </div>
        <ProjectIntakeWidget compact />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3 ${
            notice.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[11px] underline cursor-pointer shrink-0"
          >
            关闭
          </button>
        </div>
      )}

      {/* SECTION A: My Custom Project Proposals */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <div className="text-xs font-mono text-sky-700 font-semibold">
              1. MY CUSTOM PROJECT PROPOSALS · 定制项目与教师确认路径
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              系统分析草案 → 本人确认送审 → 老师审核推送工作区
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowNewIntake((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showNewIntake ? "收起新建表单" : "新建定制项目"}</span>
          </button>
        </div>

        {showNewIntake && (
          <ProjectIntakeWidget
            compact
            onOpenCustomWorkspace={() => {
              setShowNewIntake(false);
              void loadData();
            }}
            onEnterWorkspace={onOpenModule}
          />
        )}

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-500">正在加载你的定制项目...</div>
        ) : proposals.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-600">
            暂无定制项目记录。使用上方表单输入你想做的项目，系统先出 AI 草案，再由你确认提交给老师审校。
          </div>
        ) : (
          <div className="space-y-4">
            {proposals.map((p) => {
              const pkg = p.confirmedPackageJson || p.draftPackageJson;
              const isConfirmed =
                p.status === "confirmed_pushed" ||
                p.status === "in_progress" ||
                p.status === "completed";
              const isBusy = busyProposalId === p.id;

              return (
                <article
                  key={p.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span
                          className={
                            isConfirmed
                              ? "text-emerald-700 font-semibold"
                              : p.status === "needs_clarification"
                              ? "text-amber-700 font-semibold"
                              : "text-sky-700 font-semibold"
                          }
                        >
                          {PROPOSAL_STATUS_LABELS[p.status]}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500">
                          {ANALYSIS_SOURCE_LABELS[p.analysisSource]}
                        </span>
                        {p.confirmedVersion > 0 && (
                          <>
                            <span className="text-slate-400">·</span>
                            <span className="text-emerald-700">
                              教师确认版 v{p.confirmedVersion}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{p.title}</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {p.status !== "withdrawn_or_closed" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleWithdrawProposal(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] text-slate-600 hover:text-amber-700 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>撤回</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDeleteProposal(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] text-slate-500 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>删除</span>
                      </button>
                    </div>
                  </div>

                  {/* Draft-only vs Teacher-confirmed honesty banners */}
                  {p.status === "ai_draft_ready" && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 space-y-2.5">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <span>
                          此方案目前处于 <strong>AI 初步草案（仅你本人可见）</strong>
                          ，尚未占老师队列，也不会解锁付费课程。你可以补充或修改下方目标后重新分析，确认清晰后再送审老师。
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={goalInputs[p.id] ?? p.projectGoal}
                        onChange={(e) =>
                          setGoalInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRefreshAiDraft(p)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>按最新描述刷新 AI 草案</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSubmitForTeacherReview(p)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>确认提交给老师审校</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {p.status === "needs_clarification" && (
                    <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs space-y-3">
                      <div className="font-semibold text-amber-900">
                        老师退回补充说明（请按以下建议补齐信息后重提）
                      </div>
                      {p.clarificationHistoryJson.length > 0 && (
                        <div className="space-y-1.5 border-t border-amber-200 pt-2">
                          {p.clarificationHistoryJson.map((entry, idx) => (
                            <div key={idx} className="text-slate-700 leading-relaxed">
                              <span className="font-mono text-[11px] text-amber-800 mr-2">
                                [{entry.actor === "teacher" ? "老师" : "学员"} · {entry.authorName}]
                              </span>
                              <span>{entry.note}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="space-y-2 pt-1">
                        <label className="block text-slate-700">更新项目目标（选改）：</label>
                        <textarea
                          rows={2}
                          value={goalInputs[p.id] ?? p.projectGoal}
                          onChange={(e) =>
                            setGoalInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900"
                        />
                        <label className="block text-slate-700">回复老师的补充说明：</label>
                        <input
                          type="text"
                          value={clarifyInputs[p.id] || ""}
                          onChange={(e) =>
                            setClarifyInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          placeholder="例如：只给内部 3 名教练用，不对外公开，需要登录权限校验..."
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSubmitForTeacherReview(p)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>重新提交给老师审校</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {isConfirmed && p.teacherGuidanceNote && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 space-y-1.5 text-xs">
                      <div className="font-mono text-[11px] text-emerald-800">
                        老师确认指导意见 · {p.confirmedByName || p.sourceTeacherName || "主讲人"}（v
                        {p.confirmedVersion}）
                      </div>
                      <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">
                        {p.teacherGuidanceNote}
                      </p>
                    </div>
                  )}

                  {/* Non-overwrite v2 update notification */}
                  {p.hasNewerTeacherVersion && p.linkedWorkspace && (
                    <div className="rounded-lg border border-sky-200 bg-sky-50 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="text-sky-900">
                        老师更新了指导方案至 <strong>v{p.confirmedVersion}</strong>（你当前工作区沿用{" "}
                        v{p.linkedWorkspace.appliedProposalVersion}
                        ）。系统严禁覆写你正在编辑的工作区文件，请对比新版参考后再决定是否手动合并。
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDiffModalProposal(p)}
                          className="rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-sky-700 font-semibold cursor-pointer"
                        >
                          查看新版方案对照
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleAckNewVersion(p)}
                          className="rounded-lg bg-sky-700 px-3 py-1.5 text-white font-semibold cursor-pointer"
                        >
                          标记已阅
                        </button>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-slate-700 leading-relaxed">{pkg.summary}</p>

                  {/* Recommended Modules */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {pkg.recommendedModules.map((mod) => {
                      const unlocked = accessPolicy.canAccessModule(mod.moduleId);
                      return (
                        <div
                          key={mod.moduleId}
                          className="rounded-lg border border-slate-200 bg-white p-3 flex flex-col justify-between gap-2"
                        >
                          <div>
                            <div className="flex items-center justify-between text-[11px] font-mono">
                              <span className="text-sky-700 font-semibold">
                                {mod.moduleCode}
                              </span>
                              <span className={unlocked ? "text-emerald-700" : "text-slate-500 inline-flex items-center gap-1"}>
                                {!unlocked && <Lock className="w-3 h-3" />}
                                {mod.moduleId === "m1" ? "免费试学" : unlocked ? "已解锁" : "需开通权限"}
                              </span>
                            </div>
                            <div className="text-xs font-semibold text-slate-900 mt-0.5">
                              {mod.title}
                            </div>
                            <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                              {mod.reason}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (unlocked) {
                                onOpenModule(mod.moduleId);
                                return;
                              }
                              window.dispatchEvent(new CustomEvent("app:open-billing"));
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline cursor-pointer self-start"
                          >
                            <span>{unlocked ? "前往学习" : "开通权益后学习"}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Confirmed Actions: Launch Workspace + Opt-in Save to Vault */}
                  {isConfirmed && (
                    <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleLaunchWorkspace(p)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          <FolderGit2 className="w-3.5 h-3.5" />
                          <span>
                            {p.linkedWorkspace
                              ? "打开关联实操工作区"
                              : "在实操工作区立项（注入初始 SPEC）"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleSaveProposalToVault(p)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5" />
                          <span>主动保存到我的知识库</span>
                        </button>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        教师推送仅在首次立项时注入工作区，绝不混杂个人笔记
                      </span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION B: Practice Guidance (Async Review / Milestone Gate / Live 1-on-1) */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6 space-y-5">
        <div className="space-y-1 border-b border-slate-200 pb-4">
          <div className="text-xs font-mono text-emerald-700 font-semibold">
            2. PRACTICE GUIDANCE · 实操指导、里程碑审校与 1 对 1 预约
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            按当前阶段选择对应的老师指导方式
          </h2>
          <p className="text-xs text-slate-600">
            同项目最多保留 2 个进行中请求。异步文字点评面向全员开放（免费账号含 2 次试用），里程碑审校面向付费学员，1 对 1 连线按实战营与企业内训容量开放。
          </p>
        </div>

        {/* 3-Mode Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setGuidanceMode("async_review")}
            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1 ${
              guidanceMode === "async_review"
                ? "border-emerald-300 bg-emerald-50"
                : "border-slate-200 bg-slate-50 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-emerald-700 font-semibold">模式 A · 异步文字点评</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            </div>
            <div className="text-sm font-bold text-slate-900">异步文字点评</div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              单轮一问一答结单：提交卡点与你的尝试，老师批复后结单。免费账号共 2 次，付费会员每 30 天 12 次。
            </p>
          </button>

          <button
            type="button"
            onClick={() => setGuidanceMode("milestone_gate")}
            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1 ${
              guidanceMode === "milestone_gate"
                ? "border-sky-300 bg-sky-50"
                : "border-slate-200 bg-slate-50 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className={hasPaidAccess ? "text-sky-700 font-semibold" : "text-slate-500"}>
                {hasPaidAccess ? "模式 B · 付费学员已解锁" : "模式 B · 需正式课程"}
              </span>
              {hasPaidAccess ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-700" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-slate-400" />
              )}
            </div>
            <div className="text-sm font-bold text-slate-900">关键里程碑审校</div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              提交 Spec 定稿、原型测试日志或仓库地址由老师审签（每 30 天 4 至 12 次），结论不替代实战营正式评分。
            </p>
          </button>

          <button
            type="button"
            onClick={() => setGuidanceMode("live_1on1")}
            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1 ${
              guidanceMode === "live_1on1"
                ? "border-violet-300 bg-violet-50"
                : "border-slate-200 bg-slate-50 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className={isCohortOrStaff ? "text-violet-700 font-semibold" : "text-slate-500"}>
                {isCohortOrStaff ? "模式 C · 实战营可预约" : "模式 C · 限实战营/内训"}
              </span>
              {isCohortOrStaff ? (
                <Clock className="w-3.5 h-3.5 text-violet-700" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-slate-400" />
              )}
            </div>
            <div className="text-sm font-bold text-slate-900">预约 1 对 1 连线</div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              面向小班实战营与企业内训学员（每 30 天最多 2 次），填写 2 个备选时段与议题后由老师确认档期。
            </p>
          </button>
        </div>

        {/* Guidance Composer */}
        <form
          onSubmit={handleCreateGuidance}
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-sky-700" />
              <span>
                {guidanceMode === "milestone_gate"
                  ? "提交关键里程碑审校请求"
                  : guidanceMode === "live_1on1"
                  ? "提交 1 对 1 连线预约申请"
                  : "提交异步文字点评请求"}
              </span>
            </div>
            {parentRequestId && (
              <span className="text-[11px] text-sky-700 flex items-center gap-2">
                <span>正基于前序点评 #{parentRequestId} 发起追问</span>
                <button
                  type="button"
                  onClick={() => setParentRequestId(null)}
                  className="underline text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  取消关联
                </button>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-slate-700">关联定制项目（可选）</label>
              <select
                value={selectedProposalId}
                onChange={(e) => setSelectedProposalId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="">通用模块练习 / 未绑定项目</option>
                {proposals.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    #{p.id} · {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-slate-700">当前卡在哪个模块</label>
              <input
                type="text"
                value={selectedModuleId}
                onChange={(e) => setSelectedModuleId(e.target.value)}
                placeholder="例如：m1 / m5 / m12"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-slate-700">问题标题 *</label>
              <input
                type="text"
                required
                value={guidanceTitle}
                onChange={(e) => setGuidanceTitle(e.target.value)}
                placeholder="一句话概括当前卡点"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-slate-700">具体卡住的问题与背景 *</label>
              <textarea
                rows={3}
                required
                value={blockerQuestion}
                onChange={(e) => setBlockerQuestion(e.target.value)}
                placeholder="说明预期行为、实际报错或权限边界困惑（请勿粘贴真实 API Key 或客户敏感信息）..."
                className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-slate-700">
                {guidanceMode === "milestone_gate"
                  ? "你已完成的自检项（必填，≥4字）*"
                  : guidanceMode === "live_1on1"
                  ? "连线前已完成的排查（必填，≥4字）*"
                  : "你已经尝试过哪些思路或排查？（必填，≥4字）*"}
              </label>
              <textarea
                rows={3}
                required
                value={learnerAttempt}
                onChange={(e) => setLearnerAttempt(e.target.value)}
                placeholder={
                  guidanceMode === "milestone_gate"
                    ? "例如：已完成 M1 SPEC、权限边界自检并跑通核心测试..."
                    : "例如：我已写好 SPEC 的禁止改写清单并跑了 tsc，但静态门禁仍提示角色校验缺失..."
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900"
              />
            </div>
          </div>

          {(guidanceMode === "milestone_gate" || guidanceMode === "live_1on1") && (
            <div className="space-y-1">
              <label className="block text-slate-700 font-medium">
                {guidanceMode === "milestone_gate"
                  ? "验收产物、仓库 Commit 或测试输出摘要（至少 8 字）*"
                  : "期望连线时段（至少 2 个北京时间备选窗口）与会议说明（至少 8 字）*"}
              </label>
              <textarea
                rows={2}
                required
                value={contextSnapshot}
                onChange={(e) => setContextSnapshot(e.target.value)}
                placeholder={
                  guidanceMode === "milestone_gate"
                    ? "例如：里程碑阶段 M3 全栈原型｜仓库 branch main @ 8f2a1c｜npm test 12/12 通过，请重点核验鉴权隔离..."
                    : "例如：备选窗口 1：周四 20:00-20:30；备选窗口 2：周六 10:30-11:00（北京时间），希望共享屏幕看架构边界..."
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-500">
              {guidanceMode === "milestone_gate"
                ? "审校结论仅记录当前项目里程碑确认状态，不替代实战营正式结业评分。"
                : guidanceMode === "live_1on1"
                ? "限小班实战营与企业内训学员（每 30 天最多预约 2 次）。"
                : "配额说明：同一项目同时最多 2 条进行中请求；免费体验账号共含 2 次提交额度。"}
            </span>
            <button
              type="submit"
              disabled={submittingGuidance}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {submittingGuidance
                  ? "提交中..."
                  : guidanceMode === "milestone_gate"
                  ? "提交里程碑审校请求"
                  : guidanceMode === "live_1on1"
                  ? "提交 1 对 1 预约申请"
                  : "提交异步指导请求"}
              </span>
            </button>
          </div>
        </form>

        {/* Guidance Requests History */}
        {guidanceList.length > 0 && (
          <div className="space-y-3">
            {guidanceList.map((req) => {
              const isBusy = busyGuidanceId === req.id;
              return (
                <article
                  key={req.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold">
                        {GUIDANCE_MODE_LABELS[req.guidanceMode] || "异步文字点评"}
                      </span>
                      <span
                        className={
                          req.status === "completed"
                            ? "text-emerald-700 font-semibold"
                            : req.status === "in_review"
                            ? "text-sky-700 font-semibold"
                            : "text-amber-700 font-semibold"
                        }
                      >
                        {GUIDANCE_STATUS_LABELS[req.status]}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-600">{req.moduleId.toUpperCase()}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500 tabular-nums">
                        提交于 {new Date(req.createdAt).toLocaleString("zh-CN")}
                      </span>
                    </div>

                    {(req.status === "pending" || req.status === "in_review") && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleCancelGuidance(req.id)}
                        className="text-[11px] text-slate-500 hover:text-rose-700 cursor-pointer"
                      >
                        取消请求
                      </button>
                    )}
                  </div>

                  <div className="font-bold text-sm text-slate-900">{req.title}</div>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {req.blockerQuestion}
                  </p>
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-700 whitespace-pre-wrap">
                    <span className="font-mono text-slate-500 block mb-1">我的尝试记录：</span>
                    {req.learnerAttempt}
                  </div>
                  {req.contextSnapshot && (
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-700 whitespace-pre-wrap">
                      <span className="font-mono text-slate-500 block mb-1">
                        {req.guidanceMode === "live_1on1"
                          ? "期望时段与连线说明："
                          : "验收产物与上下文摘要："}
                      </span>
                      {req.contextSnapshot}
                    </div>
                  )}

                  {(req.status === "pending" || req.status === "in_review") && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <input
                        type="text"
                        value={appendAttemptMap[req.id] || ""}
                        onChange={(e) =>
                          setAppendAttemptMap((prev) => ({ ...prev, [req.id]: e.target.value }))
                        }
                        placeholder="补充新的排查结果或修改说明..."
                        className="flex-1 min-w-[200px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                      />
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleAppendGuidanceAttempt(req.id)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        追加说明
                      </button>
                    </div>
                  )}

                  {req.status === "completed" && req.teacherReplyMarkdown && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-emerald-800">
                        <span>
                          老师异步点评 · {req.responderName || "主讲人"}（已结单）
                        </span>
                        {req.firstRespondedAt && (
                          <span className="tabular-nums">
                            回复于 {new Date(req.firstRespondedAt).toLocaleString("zh-CN")}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">
                        {req.teacherReplyMarkdown}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleSaveGuidanceReplyToVault(req)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5" />
                          <span>保存点评到我的知识库</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setParentRequestId(req.id);
                            setSelectedProposalId(req.proposalId ? String(req.proposalId) : "");
                            setSelectedModuleId(req.moduleId || "m1");
                            setGuidanceTitle(`追问：${req.title}`);
                            setContextSnapshot(
                              `延续前序指导 #${req.id} 结论摘要：${req.teacherReplyMarkdown.slice(0, 180)}`
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-[11px] font-semibold text-sky-700 hover:bg-sky-100 cursor-pointer"
                        >
                          <Compass className="w-3.5 h-3.5" />
                          <span>基于此回复发起新指导请求</span>
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Non-overwrite Version Diff Modal */}
      <NativeDialog
        open={Boolean(diffModalProposal?.confirmedPackageJson)}
        onClose={() => setDiffModalProposal(null)}
        ariaLabel="老师方案版本差异对照"
        className="max-w-2xl overflow-y-auto"
      >
        {diffModalProposal?.confirmedPackageJson && (
          <div className="p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="font-mono text-[11px] text-sky-700 font-semibold">
                  TEACHER PACKAGE VERSION DIFF · 只读对照参考（绝不覆盖你的工作区）
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {diffModalProposal.title} · 老师方案 v{diffModalProposal.confirmedVersion}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDiffModalProposal(null)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-slate-700 hover:text-slate-900 cursor-pointer"
              >
                关闭
              </button>
            </div>

            <div className="space-y-3">
              {diffModalProposal.teacherGuidanceNote && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                  <div className="font-mono text-[11px] text-emerald-800 mb-1">
                    新版教师指导意见：
                  </div>
                  <p className="text-slate-800 whitespace-pre-wrap">
                    {diffModalProposal.teacherGuidanceNote}
                  </p>
                </div>
              )}
              <div>
                <div className="font-mono text-[11px] text-slate-500 mb-1">
                  新版初始 SPEC 参考大纲：
                </div>
                <pre className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-800 whitespace-pre-wrap font-mono">
                  {diffModalProposal.confirmedPackageJson.starterSpecOutline}
                </pre>
              </div>
              <div>
                <div className="font-mono text-[11px] text-slate-500 mb-1">
                  新版工程 Rules 提示：
                </div>
                <pre className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-800 whitespace-pre-wrap font-mono">
                  {diffModalProposal.confirmedPackageJson.starterRulesHint}
                </pre>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => void handleAckNewVersion(diffModalProposal)}
                className="rounded-xl bg-sky-700 hover:bg-sky-800 px-4 py-2 font-semibold text-white cursor-pointer"
              >
                确认已阅（保持工作区现有内容不变）
              </button>
            </div>
          </div>
        )}
      </NativeDialog>
    </div>
  );
}
