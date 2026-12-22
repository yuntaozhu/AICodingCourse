import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
  Bot,
  Calendar,
  Clock,
  Download,
  FileCheck2,
  RefreshCw,
  Send,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { COURSE_MODULES } from "@/data/courseCurriculum";
import { COURSE_SKILLS } from "@/data/courseSkills";
import type {
  EvidenceTraceabilityChain,
  TraceableEvalSummary,
} from "@/data/projectTemplatesPublic";
import {
  ApiError,
  fetchMyCohorts,
  fetchProjectWorkspacesApi,
  fetchStageProgressReportApi,
  fetchThreeStateProgressApi,
  submitCohortWork,
  uploadSubmissionAttachment,
  type LearnerCohortItem,
  type ProjectWorkspaceRecord,
  type StaticAuditResultPayload,
  type StaticAuditRunRecord,
  type SubmissionEvidenceRecord,
  type SubmissionRecord,
  type SubmissionReviewRecord,
} from "@/lib/apiClient";
import type { ThreeStateModuleProgress } from "@/data/lessonBlueprints";
import ThreeStateProgressStrip from "@/components/course/ThreeStateProgressStrip";
import { useModuleAccessGate } from "@/lib/useModuleAccessGate";
import { useNativeConfirm } from "@/shared/ui/useNativeConfirm";

interface CohortLearnerPanelProps {
  onOpenBilling: () => void;
  onJumpToModule: (moduleId: string) => void;
}

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  submitted: { label: "待老师批改", cls: "text-sky-700" },
  changes_requested: { label: "已退回待重交", cls: "text-amber-700" },
  approved: { label: "已审核通过", cls: "text-emerald-700" },
};

const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp"];
const DOC_EXTENSIONS = ["md", "txt", "pdf", "json", "zip"];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_DOC_BYTES = 3 * 1024 * 1024;

function getFileExtension(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(idx + 1).toLowerCase() : "";
}

/** 返回 null 表示通过；否则返回面向用户的错误文案。图片 ≤2MB，文档 ≤3MB。 */
function validateAttachment(file: File): string | null {
  const ext = getFileExtension(file.name);
  const isImage = IMAGE_EXTENSIONS.includes(ext) || file.type.startsWith("image/");
  const isDoc = DOC_EXTENSIONS.includes(ext);
  if (!isImage && !isDoc) {
    return `不支持的附件类型 .${ext || "?"}，仅支持图片（${IMAGE_EXTENSIONS.join("/")}）与文档（${DOC_EXTENSIONS.join("/")}）。`;
  }
  if (file.size === 0) return "附件为空文件，请重新选择。";
  if (isImage && file.size > MAX_IMAGE_BYTES) {
    return `图片 ${(file.size / 1024 / 1024).toFixed(2)}MB 超过 2MB 上限，请压缩后再试。`;
  }
  if (!isImage && file.size > MAX_DOC_BYTES) {
    return `文档 ${(file.size / 1024 / 1024).toFixed(2)}MB 超过 3MB 上限，请压缩后再试或改填 GitHub 链接。`;
  }
  return null;
}

/** FileReader.readAsDataURL → 纯 base64（去掉 data:*;base64, 前缀）。 */
function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("读取附件失败，请重新选择文件。"));
    reader.onabort = () => reject(new Error("附件读取已取消。"));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = result.indexOf(",");
      if (commaIdx < 0) {
        reject(new Error("附件编码失败，请重新选择文件。"));
        return;
      }
      resolve(result.slice(commaIdx + 1));
    };
    reader.readAsDataURL(file);
  });
}

export default function CohortLearnerPanel({
  onOpenBilling,
  onJumpToModule,
}: CohortLearnerPanelProps) {
  const { session } = useAuth();
  const { confirm, dialog: confirmDialog } = useNativeConfirm();
  const { openModuleOrBilling } = useModuleAccessGate(onOpenBilling);
  const [loading, setLoading] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [blobUploadEnabled, setBlobUploadEnabled] = useState(false);
  const [cohorts, setCohorts] = useState<LearnerCohortItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [reviewsBySub, setReviewsBySub] = useState<Record<number, SubmissionReviewRecord[]>>({});
  const [evidenceBySub, setEvidenceBySub] = useState<Record<number, SubmissionEvidenceRecord>>({});
  const [auditBySub, setAuditBySub] = useState<Record<number, StaticAuditRunRecord>>({});
  const [evalBySub, setEvalBySub] = useState<Record<number, TraceableEvalSummary>>({});
  const [traceBySub, setTraceBySub] = useState<Record<number, EvidenceTraceabilityChain>>({});
  const [workspaces, setWorkspaces] = useState<ProjectWorkspaceRecord[]>([]);

  // Submission composer
  const [selectedCohortId, setSelectedCohortId] = useState<number | "">("");
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<number | "">("");
  const [selectedModuleId, setSelectedModuleId] = useState<string>("m3");
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>("");
  const [artifactTitle, setArtifactTitle] = useState("");
  const [artifactText, setArtifactText] = useState("");
  const [changedFilesText, setChangedFilesText] = useState("");
  const [diffSummary, setDiffSummary] = useState("");
  const [testCommandLog, setTestCommandLog] = useState("");
  const [decisionRationale, setDecisionRationale] = useState("");
  const [knownLimitations, setKnownLimitations] = useState("");
  const [artifactUrl, setArtifactUrl] = useState("");
  const [uploadingBlob, setUploadingBlob] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [blockedAudit, setBlockedAudit] = useState<StaticAuditResultPayload | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [threeStateProgress, setThreeStateProgress] = useState<ThreeStateModuleProgress | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [resubmitOfId, setResubmitOfId] = useState<number | null>(null);
  const [submitWarnings, setSubmitWarnings] = useState<StaticAuditRunRecord["findingsJson"]>([]);

  const loadCohorts = async () => {
    if (!session) return;
    setLoading(true);
    setLoadError(null);
    try {
      const [data, wsRes] = await Promise.all([
        fetchMyCohorts(),
        fetchProjectWorkspacesApi().catch(() => null),
      ]);
      setEnrolled(data.enrolled);
      setBlobUploadEnabled(Boolean(data.blobUploadEnabled));
      setCohorts(data.cohorts);
      setSubmissions(data.submissions);
      setReviewsBySub(data.reviewsBySubmissionId);
      setEvidenceBySub(data.evidenceBySubmissionId || {});
      setAuditBySub(data.auditBySubmissionId || {});
      setEvalBySub(data.evalBySubmissionId || {});
      setTraceBySub(data.traceabilityBySubmissionId || {});
      if (wsRes) {
        setWorkspaces(wsRes.workspaces);
      }
      // 保留用户当前选中的班期；若已不存在（退班/归档）则回退到第一个。
      const stillValid = data.cohorts.some((c) => c.id === selectedCohortId);
      if (data.cohorts[0] && !stillValid) {
        setSelectedCohortId(data.cohorts[0].id);
        const firstMs = data.cohorts[0].milestones[0];
        setSelectedMilestoneId(firstMs ? firstMs.id : "");
        if (firstMs) setSelectedModuleId(firstMs.moduleId);
      } else if (!data.cohorts[0]) {
        setSelectedCohortId("");
        setSelectedMilestoneId("");
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "加载直播带练与审校记录失败，请检查网络后重试。");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCohorts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session || !selectedModuleId) {
      setThreeStateProgress(null);
      return;
    }
    let cancelled = false;
    void fetchThreeStateProgressApi(selectedModuleId)
      .then((res) => {
        if (!cancelled) {
          setThreeStateProgress(res.progress[0] ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) setThreeStateProgress(null);
      });
    return () => {
      cancelled = true;
    };
  }, [session, selectedModuleId, submissions.length]);

  if (!session) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">登录后查看腾讯会议直播安排与项目审校记录</h2>
        <p className="text-xs text-slate-600">
          可在此查看直播带练日程、阶段里程碑审校反馈与实验提交记录。
        </p>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("app:open-login"))}
          className="px-4 py-2 rounded-xl bg-sky-700 text-white font-semibold text-xs cursor-pointer"
        >
          立即登录账号
        </button>
      </div>
    );
  }

  const activeCohort = cohorts.find((c) => c.id === selectedCohortId) || cohorts[0];

  // 认证技能墙数据：来自老师批改授予（reviews.grantedSkillId），同一技能取最早授予记录。
  const grantedSkills = new Map<string, { date: string; source: string }>();
  for (const sub of submissions) {
    for (const rev of reviewsBySub[sub.id] || []) {
      if (!rev.grantedSkillId || rev.decision !== "approved") continue;
      const prev = grantedSkills.get(rev.grantedSkillId);
      const date = rev.createdAt.slice(0, 10);
      if (!prev || date < prev.date) {
        grantedSkills.set(rev.grantedSkillId, { date, source: sub.artifactTitle });
      }
    }
  }

  const handleSwitchCohort = (cohortId: number) => {
    if (cohortId === selectedCohortId) return;
    const next = cohorts.find((c) => c.id === cohortId);
    setSelectedCohortId(cohortId);
    // 里程碑属于班期：切换班期时必须清掉旧绑定，避免把 A 班里程碑提交到 B 班。
    const firstMs = next?.milestones[0];
    setSelectedMilestoneId(firstMs ? firstMs.id : "");
    if (firstMs) setSelectedModuleId(firstMs.moduleId);
    setResubmitOfId(null);
    setNotice(null);
    setBlockedAudit(null);
  };

  const handleSelectMilestone = async (
    cohortId: number,
    msId: number,
    modId: string,
    msTitle: string,
  ) => {
    // 重交自动带入：取该里程碑最近一次提交 + 其证据快照，减少重复录入。
    const previous = submissions
      .filter((s) => s.milestoneId === msId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];

    if (previous) {
      const formDirty = Boolean(artifactText.trim() || artifactTitle.trim());
      const sameTarget = resubmitOfId === previous.id;
      if (formDirty && !sameTarget) {
        const ok = await confirm("表单中已有未提交内容，带入上次提交会覆盖它们，是否继续？", {
          title: "覆盖未提交内容",
          confirmLabel: "覆盖并带入",
        });
        if (!ok) return;
      }
    }

    setNotice(null);
    setBlockedAudit(null);
    setSelectedCohortId(cohortId);
    setSelectedMilestoneId(msId);
    setSelectedModuleId(modId);

    if (previous) {
      const ev = evidenceBySub[previous.id];
      setArtifactTitle(previous.artifactTitle);
      setArtifactText(previous.artifactText);
      setArtifactUrl(previous.artifactUrl ?? "");
      setChangedFilesText((ev?.changedFilesJson ?? []).join("\n"));
      setDiffSummary(ev?.diffSummary ?? "");
      setTestCommandLog(ev?.testCommandLog ?? "");
      setSelectedWorkspaceId(ev?.workspaceId ? String(ev.workspaceId) : "");
      setResubmitOfId(previous.id);
      setNotice({
        ok: true,
        text: "已带入上次提交内容，请根据老师反馈修改后重新提交。",
      });
      return;
    }

    setResubmitOfId(null);
    if (!artifactTitle.trim()) {
      setArtifactTitle(`${msTitle} · 作业交付`);
    }
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setNotice(null);
    const invalid = validateAttachment(file);
    if (invalid) {
      setNotice({ ok: false, text: invalid });
      return;
    }
    setUploadingBlob(true);
    try {
      const contentBase64 = await readFileAsBase64(file);
      const uploaded = await uploadSubmissionAttachment({
        filename: file.name,
        contentType: file.type || "application/octet-stream",
        contentBase64,
      });
      setArtifactUrl(uploaded.url);
      setNotice({ ok: true, text: `已上传附件 ${file.name} 并自动填入下方链接。` });
    } catch (err) {
      setNotice({
        ok: false,
        text: err instanceof Error ? err.message : "附件上传失败。",
      });
    } finally {
      setUploadingBlob(false);
    }
  };

  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || uploadingBlob) return;
    setNotice(null);
    setBlockedAudit(null);
    setSubmitWarnings([]);
    // 里程碑必须属于当前班期，否则忽略绑定，按自由作业提交。
    const milestoneInActive =
      selectedMilestoneId !== "" &&
      Boolean(activeCohort?.milestones.some((m) => m.id === Number(selectedMilestoneId)));
    setSubmitting(true);
    try {
      const wsIdNum = selectedWorkspaceId ? Number(selectedWorkspaceId) : null;
      const linkedWs = wsIdNum ? workspaces.find((w) => w.id === wsIdNum) : undefined;
      const changedFiles = changedFilesText
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await submitCohortWork({
        cohortId: activeCohort?.id ?? null,
        milestoneId: milestoneInActive ? Number(selectedMilestoneId) : null,
        moduleId: selectedModuleId,
        artifactTitle,
        artifactText,
        artifactUrl: artifactUrl.trim() || null,
        workspaceId: wsIdNum,
        specSnapshot: linkedWs?.specMarkdown,
        rulesSnapshot: linkedWs?.rulesMarkdown,
        changedFiles,
        diffSummary,
        testCommandLog,
        handoffSummary: linkedWs?.handoffMarkdown,
        decisionRationale,
        knownLimitations,
        evalRunId: linkedWs?.latestEval?.id ?? null,
      });

      setArtifactTitle("");
      setArtifactText("");
      setChangedFilesText("");
      setDiffSummary("");
      setTestCommandLog("");
      setDecisionRationale("");
      setKnownLimitations("");
      setArtifactUrl("");
      setResubmitOfId(null);
      setSubmitWarnings(
        (res.audit?.findingsJson ?? []).filter((f) => f.severity === "warning"),
      );
      setNotice({
        ok: true,
        text: `已通过服务端静态门禁并提交（阻塞 0 · 警告 ${res.audit?.warningCount ?? 0}），指导老师将在批改台查收。`,
      });
      await loadCohorts();
    } catch (err) {
      if (err instanceof ApiError && err.audit) {
        setBlockedAudit(err.audit);
      }
      setNotice({
        ok: false,
        text: err instanceof Error ? err.message : "提交失败，请检查权限或字段后重试。",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 text-xs">
      <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-[11px] text-sky-700">
            COHORT MILESTONES &amp; ARTIFACT SUBMISSIONS
          </div>
          <h1 className="text-xl font-bold text-slate-900">直播带练安排、里程碑与项目审校</h1>
          <p className="text-slate-600">
            {enrolled
              ? `当前已加入 ${cohorts.length} 个直播带练营期，可按里程碑提交或重交产物并查看主讲人审校反馈。`
              : "您当前暂未加入直播带练营期（自助账号可继续学习已解锁模块，或按需升级带练与审校服务）。"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              try {
                const res = await fetchStageProgressReportApi();
                const blob = new Blob([res.markdown], { type: "text/markdown;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `coding-everything-stage-report-${new Date().toISOString().slice(0, 10)}.md`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                setNotice({
                  ok: true,
                  text: "已导出三态阶段学习实证报告 (.md)，明确区分参与度、实证掌握与教师评定。",
                });
              } catch (err) {
                setNotice({
                  ok: false,
                  text: err instanceof Error ? err.message : "导出阶段实证报告失败。",
                });
              }
            }}
            className="px-3.5 py-2 rounded-xl border border-sky-300 bg-sky-50 text-sky-700 hover:bg-sky-100 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出三态阶段报告</span>
          </button>
          {!enrolled && (
            <button
              type="button"
              onClick={onOpenBilling}
              className="px-4 py-2 rounded-xl bg-violet-700 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              激活入班兑换码 / 升级带班
            </button>
          )}
        </div>
      </div>

      {/* Orthogonal 3-State Evidence Strip for Currently Selected Module */}
      {threeStateProgress && <ThreeStateProgressStrip progress={threeStateProgress} compact />}

      {loadError && (
        <div
          role="alert"
          className="p-4 rounded-2xl border border-rose-300 bg-rose-50 text-rose-800 flex flex-wrap items-center justify-between gap-3"
        >
          <span>
            {cohorts.length === 0 ? "加载失败：" : "刷新失败（以下为上次加载的数据）："}
            {loadError}
          </span>
          <button
            type="button"
            onClick={() => void loadCohorts()}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-rose-700 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "重试中..." : "重试"}</span>
          </button>
        </div>
      )}

      {loading && cohorts.length === 0 ? (
        <div className="p-8 text-center text-slate-600">正在加载直播带练与审校记录...</div>
      ) : loadError && cohorts.length === 0 && submissions.length === 0 ? null : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Enrolled Cohorts + Milestones */}
          <div className="lg:col-span-5 space-y-4">
            {cohorts.length > 1 && (
              <div
                role="tablist"
                aria-label="切换班期"
                className="flex flex-wrap items-center gap-2 p-2 rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {cohorts.map((c) => {
                  const active = c.id === activeCohort?.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSwitchCohort(c.id)}
                      className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                        active
                          ? "border-sky-500 bg-sky-50 text-sky-700"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {c.code}
                    </button>
                  );
                })}
              </div>
            )}
            {cohorts.filter((c) => c.id === activeCohort?.id).map((cohort) => (
              <div
                key={cohort.id}
                className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[11px] text-emerald-700">{cohort.code}</div>
                    <h2 className="text-base font-bold text-slate-900">{cohort.title}</h2>
                  </div>
                  <span className="font-mono text-[11px] text-slate-600 inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {cohort.startDate} ~ {cohort.endDate}
                  </span>
                </div>

                <div className="space-y-2">
                  {cohort.milestones.map((ms) => {
                    const statusInfo = ms.latestSubmissionStatus
                      ? STATUS_LABEL[ms.latestSubmissionStatus]
                      : null;
                    const picked = selectedMilestoneId === ms.id;
                    return (
                      <div
                        key={ms.id}
                        className={`p-3 rounded-xl border space-y-2 ${
                          picked
                            ? "border-sky-500 bg-sky-50"
                            : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">{ms.title}</span>
                          {statusInfo ? (
                            <span className={`font-mono text-[11px] ${statusInfo.cls}`}>
                              {statusInfo.label}
                            </span>
                          ) : ms.isOverdue ? (
                            <span className="font-mono text-[11px] text-rose-700 inline-flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> 已逾期
                            </span>
                          ) : (
                            <span className="font-mono text-[11px] text-slate-600 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" /> 待提交
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
                          <span>
                            模块 {ms.moduleId.toUpperCase()} · 截止 {ms.dueDate}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                openModuleOrBilling(ms.moduleId, onJumpToModule)
                              }
                              className="text-slate-700 hover:text-slate-900 cursor-pointer"
                            >
                              去学习
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleSelectMilestone(cohort.id, ms.id, ms.moduleId, ms.title)
                              }
                              className="text-sky-700 hover:underline cursor-pointer"
                            >
                              {ms.latestSubmissionStatus ? "重新提交" : "提交此作业"}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Submission & Review History */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
              <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-sky-700" />
                <span>我的提交与老师批改记录 ({submissions.length})</span>
              </div>
              {submissions.length === 0 ? (
                <div className="text-slate-500 py-3">尚未提交任何里程碑或模块产物。</div>
              ) : (
                <div className="space-y-2.5">
                  {submissions.map((sub) => {
                    const st = STATUS_LABEL[sub.status] || {
                      label: sub.status,
                      cls: "text-slate-700",
                    };
                    const reviews = reviewsBySub[sub.id] || [];
                    const audit = auditBySub[sub.id];
                    const ev = evidenceBySub[sub.id];
                    const evalSummary = evalBySub[sub.id];
                    const trace = traceBySub[sub.id];
                    return (
                      <div
                        key={sub.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">{sub.artifactTitle}</span>
                          <span className={`font-mono text-[11px] ${st.cls}`}>{st.label}</span>
                        </div>
                        <div className="font-mono text-[10px] text-slate-600 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                          <span>
                            {sub.moduleId.toUpperCase()} · 课程 {sub.curriculumVersion || "2026.11"} · 更新于{" "}
                            {sub.updatedAt.slice(0, 10)}
                          </span>
                          {audit && (
                            <span className={audit.passed ? "text-emerald-700" : "text-rose-700"}>
                              静态检查：{audit.passed ? "通过" : "阻断"} (警告 {audit.warningCount})
                            </span>
                          )}
                        </div>
                        {(evalSummary || trace) && (
                          <div className="font-mono text-[10px] text-slate-700 flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                            {trace && (
                              <span className="text-sky-700">
                                证据完整度 {trace.completeness.passedCount}/{trace.completeness.totalCount} (
                                {trace.completeness.scorePct}%)
                              </span>
                            )}
                            {evalSummary && (
                              <span
                                className={
                                  evalSummary.passed ? "text-emerald-700" : "text-amber-700"
                                }
                              >
                                Eval #{evalSummary.evalRunId} ({evalSummary.datasetSlug}@
                                {evalSummary.datasetVersion}) ·{" "}
                                {evalSummary.passed ? "PASS" : "FAIL"}
                              </span>
                            )}
                          </div>
                        )}
                        {audit && audit.findingsJson.length > 0 && (
                          <details
                            className="rounded-lg border border-amber-300 bg-amber-50 text-[11px] text-amber-900"
                            open={!audit.passed}
                          >
                            <summary className="px-2.5 py-1.5 cursor-pointer font-semibold">
                              静态门禁发现 {audit.findingsJson.length} 项（阻塞 {audit.blockingCount} · 警告{" "}
                              {audit.warningCount}），点击展开
                            </summary>
                            <ul className="px-2.5 pb-2 space-y-1">
                              {audit.findingsJson.map((f, i) => (
                                <li key={`${f.id}-${i}`}>
                                  <span
                                    className={`font-mono mr-1.5 ${
                                      f.severity === "blocking" ? "text-rose-700" : "text-amber-700"
                                    }`}
                                  >
                                    [{f.severity === "blocking" ? "阻塞" : "警告"} · {f.ruleId}]
                                  </span>
                                  <strong>{f.title}</strong>：{f.detail}
                                </li>
                              ))}
                            </ul>
                          </details>
                        )}
                        {ev?.aiPrereviewJson && (
                          <div className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-violet-300 bg-violet-50 text-violet-800 font-semibold">
                                <Bot className="w-3 h-3" />
                                AI 预审{ev.aiPrereviewJson.usedAiModel ? "" : "（规则草稿）"}
                              </span>
                              <span className="text-slate-600">
                                仅供参考，不代表老师评定 · 警告 {ev.aiPrereviewJson.warningCount} ·{" "}
                                {ev.aiPrereviewJson.generatedAt.slice(0, 10)}
                              </span>
                            </div>
                            <div className="whitespace-pre-wrap">{ev.aiPrereviewJson.draftMarkdown}</div>
                          </div>
                        )}
                        {reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="p-2.5 rounded-lg border border-violet-200 bg-violet-50 space-y-1"
                          >
                            <div className="flex items-center justify-between text-[10px] font-mono text-violet-800">
                              <span>
                                教师审校：{rev.decision === "approved" ? "审核通过" : "退回修改"}
                              </span>
                              <span>{rev.createdAt.slice(0, 10)}</span>
                            </div>
                            <div className="text-slate-800 whitespace-pre-wrap leading-relaxed">
                              {rev.feedbackMarkdown}
                            </div>
                            {rev.grantedSkillId && (
                              <div className="text-[11px] font-mono text-emerald-700 inline-flex items-center gap-1 pt-1">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                已授予认证技能：
                                {COURSE_SKILLS.find((s) => s.id === rev.grantedSkillId)?.title ??
                                  rev.grantedSkillId}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Certified Skill Wall：仅展示老师在批改中授予的认证技能 */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
              <div className="font-semibold text-slate-900 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-700" />
                  认证技能墙
                </span>
                <span className="font-mono text-[11px] text-slate-600">
                  {grantedSkills.size}/{COURSE_SKILLS.length}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {COURSE_SKILLS.map((skill) => {
                  const granted = grantedSkills.get(skill.id);
                  return (
                    <div
                      key={skill.id}
                      className={`p-2.5 rounded-xl border space-y-0.5 ${
                        granted
                          ? "border-emerald-300 bg-emerald-50"
                          : "border-slate-200 bg-slate-50 opacity-80"
                      }`}
                    >
                      <div
                        className={`font-semibold ${granted ? "text-emerald-800" : "text-slate-700"}`}
                      >
                        {granted ? "✓ " : ""}
                        {skill.shortLabel}
                      </div>
                      <div className="text-[11px] text-slate-600 leading-snug">{skill.title}</div>
                      <div className="font-mono text-[10px] text-slate-600">
                        {granted ? `${granted.date} · ${granted.source}` : "尚未获得"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Artifact Submission Composer */}
          <form
            onSubmit={handleSubmitWork}
            className="lg:col-span-7 p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <div className="font-mono text-[11px] text-violet-700">
                  ARTIFACT SUBMISSION · 含静态自检快照
                </div>
                <h2 className="text-base font-bold text-slate-900">提交 / 重交工程产物与验收证据</h2>
              </div>
              {selectedMilestoneId && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMilestoneId("");
                    setResubmitOfId(null);
                  }}
                  className="text-[11px] font-mono text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  取消绑定里程碑
                </button>
              )}
            </div>

            {activeCohort && (
              <div className="text-[11px] font-mono text-slate-600">
                提交至班期：<span className="text-slate-900 font-semibold">{activeCohort.code}</span>
                {selectedMilestoneId !== "" &&
                  activeCohort.milestones.find((m) => m.id === Number(selectedMilestoneId)) && (
                    <>
                      {" · 里程碑："}
                      <span className="text-slate-900 font-semibold">
                        {activeCohort.milestones.find((m) => m.id === Number(selectedMilestoneId))?.title}
                      </span>
                    </>
                  )}
                {resubmitOfId !== null && (
                  <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-800">
                    重交（基于提交 #{resubmitOfId}）
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-slate-700 font-medium">对应课程模块</label>
                <select
                  value={selectedModuleId}
                  onChange={(e) => setSelectedModuleId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  {COURSE_MODULES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.code} · {m.title.replace(/^Module\s+[\w-]+:\s*/i, "")}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-slate-700 font-medium">作业标题 *</label>
                <input
                  type="text"
                  required
                  value={artifactTitle}
                  onChange={(e) => setArtifactTitle(e.target.value)}
                  placeholder="例如：M3 Auth 路由鉴权与 Webhook 验签实现"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-medium">
                关键代码片段 / PRD 契约 / 测试与 DoD 命令输出 *
              </label>
              <textarea
                rows={8}
                required
                value={artifactText}
                onChange={(e) => setArtifactText(e.target.value)}
                placeholder="粘贴你的 Starter 核心代码片段、Plan Mode 契约摘要，或 npx tsc --noEmit / npm test 验证输出（至少 10 字）..."
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-slate-700 font-medium">
                  GitHub PR / 附件链接（选填，需以 https:// 开头）
                </label>
                {blobUploadEnabled && (
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-sky-300 bg-sky-50 text-sky-700 cursor-pointer hover:bg-sky-100">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingBlob ? "上传中..." : "上传附件（图片 ≤2MB · 文档 ≤3MB）"}</span>
                    <input
                      type="file"
                      className="hidden"
                      accept=".md,.txt,.pdf,.json,.zip,.png,.jpg,.jpeg,.webp"
                      disabled={uploadingBlob}
                      onChange={(e) => {
                        void handleFileUpload(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
              <input
                type="url"
                value={artifactUrl}
                onChange={(e) => setArtifactUrl(e.target.value)}
                placeholder="https://github.com/username/repo/pull/1"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono text-slate-900"
              />
            </div>

            {workspaces.length > 0 && (
              <div className="space-y-1">
                <label className="block text-slate-700 font-medium">
                  关联项目学院工作区（自动携带 SPEC、Rules 白名单校验与 Eval ID）
                </label>
                <select
                  value={selectedWorkspaceId}
                  onChange={(e) => setSelectedWorkspaceId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  <option value="">不绑定项目工作区（按通用模块门禁校验）</option>
                  {workspaces.map((ws) => (
                    <option key={ws.id} value={String(ws.id)}>
                      {ws.title} ({ws.lifecycleState})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-slate-700 font-medium">
                  变更文件清单 (changedFiles，逗号或换行分隔)
                </label>
                <input
                  type="text"
                  value={changedFilesText}
                  onChange={(e) => setChangedFilesText(e.target.value)}
                  placeholder="例如：src/auth.ts, tests/auth.test.ts"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono text-slate-900"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-slate-700 font-medium">
                  测试 / 构建命令日志摘要
                </label>
                <input
                  type="text"
                  value={testCommandLog}
                  onChange={(e) => setTestCommandLog(e.target.value)}
                  placeholder="例如：npx tsc --noEmit (0 err) && npm test (31 passed)"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-medium">
                Git Diff 摘要（选填，便于老师审查最小化修改范围）
              </label>
              <textarea
                rows={3}
                value={diffSummary}
                onChange={(e) => setDiffSummary(e.target.value)}
                placeholder="粘贴 git diff --stat 或核心改动说明..."
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-slate-700 font-medium">
                  模式选择理由与反过度设计说明（选填）
                </label>
                <textarea
                  rows={2}
                  value={decisionRationale}
                  onChange={(e) => setDecisionRationale(e.target.value)}
                  placeholder="说明模式选择、备选方案以及为何没有过度抽象..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-slate-700 font-medium">
                  已知限制与人工接管边界（选填）
                </label>
                <textarea
                  rows={2}
                  value={knownLimitations}
                  onChange={(e) => setKnownLimitations(e.target.value)}
                  placeholder="列出暂未覆盖的边界条件与人工复核接管点..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl border border-sky-200 bg-sky-50 text-[11px] text-slate-700">
              服务端静态门禁将在提交时强制执行：自动拦截明文密钥、SQL 字符串拼接、测试作弊 (.skip/expect(true))、越界路径改动及 GEO 违规排名承诺；不接受前端绕过。
            </div>

            {blockedAudit && !blockedAudit.passed && (
              <div className="p-3 rounded-xl border border-rose-300 bg-rose-50 space-y-1.5">
                <div className="font-mono font-semibold text-rose-700">
                  服务端门禁阻断（{blockedAudit.blockingCount} 项高危违规
                  {blockedAudit.warningCount > 0 ? ` · ${blockedAudit.warningCount} 项警告` : ""}）：
                </div>
                {blockedAudit.findings.map((f, i) => (
                  <div
                    key={`${f.id}-${i}`}
                    className={`text-[11px] ${
                      f.severity === "blocking" ? "text-rose-900" : "text-amber-900"
                    }`}
                  >
                    <span
                      className={`font-mono mr-1.5 ${
                        f.severity === "blocking" ? "text-rose-700" : "text-amber-700"
                      }`}
                    >
                      [{f.severity === "blocking" ? "阻塞" : "警告"} · {f.ruleId}]
                    </span>
                    <strong>{f.title}</strong>：{f.detail}
                  </div>
                ))}
              </div>
            )}

            {submitWarnings.length > 0 && (
              <details open className="p-3 rounded-xl border border-amber-300 bg-amber-50 text-[11px] text-amber-900">
                <summary className="cursor-pointer font-semibold">
                  已提交，但有 {submitWarnings.length} 项警告建议处理（点击展开/收起）
                </summary>
                <ul className="mt-1.5 space-y-1">
                  {submitWarnings.map((f, i) => (
                    <li key={`${f.id}-${i}`}>
                      <span className="font-mono text-amber-700 mr-1.5">[{f.ruleId}]</span>
                      <strong>{f.title}</strong>：{f.detail}
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {notice && (
              <div
                className={`p-3 rounded-xl border ${
                  notice.ok
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-rose-300 bg-rose-50 text-rose-800"
                }`}
              >
                {notice.text}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || uploadingBlob}
                className="px-5 py-2.5 rounded-xl bg-sky-700 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {submitting
                    ? "正在提交..."
                    : uploadingBlob
                      ? "附件上传中..."
                      : resubmitOfId !== null
                        ? "重新提交给指导老师"
                        : "提交作业给指导老师"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
      {confirmDialog}
    </div>
  );
}
