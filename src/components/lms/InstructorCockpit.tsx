import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Compass,
  Download,
  Edit3,
  ExternalLink,
  FileUp,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import BlogImportStudioModal from "@/website/features/blog/import-studio/BlogImportStudioModal";
import { useAuth } from "@/context/authContextCore";
import type { BlogPostRecord } from "@/data/blogPosts";
import { auditBlogSeoAndGeo } from "@/data/blogSeoAndImport";
import { COURSE_MODULES } from "@/data/courseCurriculum";
import {
  getPilotGroupForModule,
  STAGE1_PILOT_RUBRIC,
} from "@/data/designPatternPilots";
import {
  GUIDANCE_MODE_LABELS,
  GUIDANCE_STATUS_LABELS,
  PROPOSAL_STATUS_LABELS,
} from "@/data/projectCustomStore";
import {
  ISOLATED_RUNNER_CONTRACT,
  STATIC_AUDIT_RULE_VERSION,
  VERIFICATION_MODES,
} from "@/data/projectTemplatesPublic";
import {
  claimInstructorGuidanceApi,
  claimInstructorProposalApi,
  clarifyInstructorProposalApi,
  confirmPushInstructorProposalApi,
  fetchBlogPostsApi,
  fetchInstructorBlogCommentsApi,
  fetchInstructorBlogEventsApi,
  downloadBlogSubscribersCsvApi,
  fetchInstructorCockpit,
  fetchInstructorCustomCapacityApi,
  fetchInstructorGuidanceQueueApi,
  fetchInstructorKbCandidatesApi,
  fetchInstructorProposalsApi,
  fetchInstructorSharedDiagnosticsApi,
  fetchInternalInstructorDocsApi,
  fetchStaffLearnerStageReportApi,
  fetchStaffModuleEvidencePatchesApi,
  generateInstructorAiPrereviewApi,
  moderateInstructorBlogCommentApi,
  postBlogCommentApi,
  replyInstructorGuidanceApi,
  reviewKbCandidateApi,
  reviewSubmission,
  upgradeCohortLecturePinApi,
  upsertBlogPostApi,
  type BlogCommentItem,
  type BlogEventSlugAggregate,
  type InstructorCockpitResponse,
  type InstructorCockpitSubmission,
  type InternalInstructorDocPayload,
  type InstructorSharedDiagnosticRecord,
  type PracticeGuidanceRequestRecord,
  type StaffCustomCapacitySummary,
  type StudentProjectProposalRecord,
  type TeacherKbCandidateItem,
} from "@/lib/apiClient";
import type { EvidencePatchCardPayload } from "@/data/lectureTypes";
import BlueprintAuthoringWorkbench from "./BlueprintAuthoringWorkbench";
import ClassroomTimelineConsole from "./ClassroomTimelineConsole";
import CognitiveFogCockpitPanel from "./CognitiveFogCockpitPanel";

type CockpitMode =
  | "classroom"
  | "cognitive_fog"
  | "blueprints"
  | "grading"
  | "proposals"
  | "guidance"
  | "content"
  | "lecture-patches"
  | "internal-docs";
type QueueTab = "submitted" | "overdue" | "changes_requested" | "approved";

interface InstructorCockpitProps {
  onSwitchToReveal?: (target: { moduleId?: string; labId?: string; slideOffset?: number }) => void;
  onOpenModule?: (moduleId: string) => void;
  onOpenProjects?: (moduleId?: string) => void;
}

export default function InstructorCockpit({
  onSwitchToReveal,
  onOpenModule,
  onOpenProjects,
}: InstructorCockpitProps = {}) {
  const { session } = useAuth();
  const [data, setData] = useState<InstructorCockpitResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cockpitMode, setCockpitMode] = useState<CockpitMode>("classroom");
  const [activeTab, setActiveTab] = useState<QueueTab>("submitted");
  const [selectedSub, setSelectedSub] = useState<InstructorCockpitSubmission | null>(null);
  // 刷新（loadCockpit）期间读取最新的选中 id，避免闭包里拿到过期值。
  const selectedSubIdRef = useRef<number | null>(null);
  useEffect(() => {
    selectedSubIdRef.current = selectedSub?.id ?? null;
  }, [selectedSub]);

  // Queue filters
  const [filterQuery, setFilterQuery] = useState("");
  const [filterCohortId, setFilterCohortId] = useState<number | "">("");
  const [filterModuleId, setFilterModuleId] = useState("");

  // Review composer
  const [feedbackMarkdown, setFeedbackMarkdown] = useState("");
  const [grantSkillId, setGrantSkillId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [generatingPrereview, setGeneratingPrereview] = useState(false);
  const [reviewMsg, setReviewMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sharedDiagnostics, setSharedDiagnostics] = useState<
    InstructorSharedDiagnosticRecord[]
  >([]);
  const [blogComments, setBlogComments] = useState<BlogCommentItem[]>([]);
  const [blogEventAggregates, setBlogEventAggregates] = useState<BlogEventSlugAggregate[]>([]);
  const [ontologyMisconceptions, setOntologyMisconceptions] = useState<
    Array<{ slug: string; totalGuesses: number; topNodes: Array<{ nodeId: string; count: number }> }>
  >([]);
  const [cockpitBlogPosts, setCockpitBlogPosts] = useState<BlogPostRecord[]>([]);
  const [kbCandidates, setKbCandidates] = useState<TeacherKbCandidateItem[]>([]);
  const [replyDraftById, setReplyDraftById] = useState<Record<number, string>>({});
  const [contentMsg, setContentMsg] = useState<string | null>(null);
  const [blogStudioOpen, setBlogStudioOpen] = useState(false);
  const [editingBlogPost, setEditingBlogPost] = useState<BlogPostRecord | null>(null);
  const [internalDocs, setInternalDocs] = useState<InternalInstructorDocPayload[]>([]);
  const [internalDocsLoading, setInternalDocsLoading] = useState(false);
  const [internalDocsError, setInternalDocsError] = useState<string | null>(null);
  const [selectedInternalDocId, setSelectedInternalDocId] = useState<
    "control-architecture" | "curriculum-index"
  >("control-architecture");

  useEffect(() => {
    if (cockpitMode !== "internal-docs" || internalDocs.length > 0) return;
    let cancelled = false;
    setInternalDocsLoading(true);
    setInternalDocsError(null);
    void fetchInternalInstructorDocsApi()
      .then((res) => {
        if (!cancelled) setInternalDocs(res.docs || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setInternalDocsError(
            err instanceof Error ? err.message : "加载内部教研手册失败。"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setInternalDocsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cockpitMode, internalDocs.length]);

  // Student Custom Proposals & Async Guidance state
  const [staffProposals, setStaffProposals] = useState<StudentProjectProposalRecord[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<StudentProjectProposalRecord | null>(
    null
  );
  const [propSelectedModuleIds, setPropSelectedModuleIds] = useState<string[]>(["m1"]);
  const [propSummaryDraft, setPropSummaryDraft] = useState("");
  const [propGuidanceNoteDraft, setPropGuidanceNoteDraft] = useState("");
  const [propSpecDraft, setPropSpecDraft] = useState("");
  const [propRulesDraft, setPropRulesDraft] = useState("");
  const [propClarifyNote, setPropClarifyNote] = useState("");
  const [propBusy, setPropBusy] = useState(false);
  const [propMsg, setPropMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [staffGuidanceQueue, setStaffGuidanceQueue] = useState<PracticeGuidanceRequestRecord[]>([]);
  const [selectedGuidance, setSelectedGuidance] = useState<PracticeGuidanceRequestRecord | null>(
    null
  );
  const [guidanceReplyDraft, setGuidanceReplyDraft] = useState("");
  const [guidanceBusy, setGuidanceBusy] = useState(false);
  const [guidanceMsg, setGuidanceMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [customCapacity, setCustomCapacity] = useState<StaffCustomCapacitySummary | null>(null);

  // v2.2 Modular LectureMD Evidence Patches & Cohort Pin state
  const [lecturePatchModuleId, setLecturePatchModuleId] = useState<string>("m1");
  const [lecturePatchBundleHash, setLecturePatchBundleHash] = useState<string | null>(null);
  const [lectureComplianceGates, setLectureComplianceGates] = useState<
    Array<{ id: string; label: string; passed: boolean; details: string[] }>
  >([]);
  const [lectureEvidencePatches, setLectureEvidencePatches] = useState<
    EvidencePatchCardPayload[]
  >([]);
  const [lecturePatchLoading, setLecturePatchLoading] = useState(false);
  const [lecturePinMsg, setLecturePinMsg] = useState<string | null>(null);

  const loadLecturePatchBundle = async (targetModuleId: string) => {
    setLecturePatchLoading(true);
    setLecturePinMsg(null);
    try {
      const res = await fetchStaffModuleEvidencePatchesApi(targetModuleId);
      setLecturePatchBundleHash(res.bundleHash);
      setLectureComplianceGates(res.complianceGates);
      setLectureEvidencePatches(res.patches);
    } catch (err) {
      setLecturePinMsg(err instanceof Error ? err.message : "讲义证据补丁加载失败");
    } finally {
      setLecturePatchLoading(false);
    }
  };

  useEffect(() => {
    if (cockpitMode === "lecture-patches") {
      void loadLecturePatchBundle(lecturePatchModuleId);
    }
  }, [cockpitMode, lecturePatchModuleId]);

  const hydrateProposalEditor = (prop: StudentProjectProposalRecord | null) => {
    setSelectedProposal(prop);
    if (!prop) return;
    const basePkg = prop.confirmedPackageJson || prop.draftPackageJson;
    setPropSelectedModuleIds(basePkg.recommendedModules.map((m) => m.moduleId));
    setPropSummaryDraft(basePkg.summary || "");
    setPropGuidanceNoteDraft(prop.teacherGuidanceNote || "");
    setPropSpecDraft(basePkg.starterSpecOutline || "");
    setPropRulesDraft(basePkg.starterRulesHint || "");
    setPropClarifyNote("");
  };

  const loadCockpit = async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, diagRes, commentsRes, eventsRes, candidatesRes, blogRes, propRes, guidRes, capRes, ontTelemetryRes] =
        await Promise.all([
          fetchInstructorCockpit(),
          fetchInstructorSharedDiagnosticsApi().catch(() => ({ ok: true as const, records: [] })),
          fetchInstructorBlogCommentsApi().catch(() => ({ ok: true as const, comments: [] })),
          fetchInstructorBlogEventsApi({ sinceDays: 90 }).catch(() => ({
            ok: true as const,
            sinceDays: 90,
            aggregates: [],
          })),
          fetchInstructorKbCandidatesApi().catch(() => ({ ok: true as const, items: [] })),
          fetchBlogPostsApi({ includeDrafts: true }).catch(() => ({ ok: true as const, posts: [] })),
          fetchInstructorProposalsApi().catch(() => ({ ok: true as const, proposals: [] })),
          fetchInstructorGuidanceQueueApi().catch(() => ({ ok: true as const, requests: [] })),
          fetchInstructorCustomCapacityApi().catch(() => ({ ok: true as const, summary: null })),
          fetch("/api/instructor/blog-ontology-telemetry", { credentials: "include" })
            .then((r) => (r.ok ? r.json() : { items: [] }))
            .catch(() => ({ items: [] })),
        ]);
      setData(res);
      setSharedDiagnostics(diagRes.records);
      setBlogComments(commentsRes.comments);
      setBlogEventAggregates(eventsRes.aggregates);
      setOntologyMisconceptions(
        Array.isArray((ontTelemetryRes as { items?: unknown }).items)
          ? ((ontTelemetryRes as { items: Array<{ slug: string; totalGuesses: number; topNodes: Array<{ nodeId: string; count: number }> }> }).items)
          : []
      );
      setKbCandidates(candidatesRes.items);
      setCockpitBlogPosts(blogRes.posts);
      setStaffProposals(propRes.proposals);
      setStaffGuidanceQueue(guidRes.requests);
      if (capRes.summary) setCustomCapacity(capRes.summary);

      if (propRes.proposals.length > 0) {
        const nextProp =
          (selectedProposal && propRes.proposals.find((p) => p.id === selectedProposal.id)) ||
          propRes.proposals[0];
        hydrateProposalEditor(nextProp);
      } else {
        hydrateProposalEditor(null);
      }

      if (guidRes.requests.length > 0) {
        const nextGuid =
          (selectedGuidance && guidRes.requests.find((g) => g.id === selectedGuidance.id)) ||
          guidRes.requests[0];
        setSelectedGuidance(nextGuid);
        setGuidanceReplyDraft(nextGuid.teacherReplyMarkdown || "");
      } else {
        setSelectedGuidance(null);
      }

      // 刷新后保留当前选中的作业（按 id 在最新队列中重新定位），避免打断批改中的评语草稿。
      const refreshedQueue = activeTab === "overdue" ? [] : res.queues[activeTab];
      if (Array.isArray(refreshedQueue) && refreshedQueue.length > 0) {
        const keepId = selectedSubIdRef.current;
        const kept = keepId
          ? (refreshedQueue as InstructorCockpitSubmission[]).find((s) => s.id === keepId)
          : undefined;
        if (kept) {
          setSelectedSub(kept);
        } else {
          // 原选中项已离开该队列（如已批改）：回退到第一条并清掉针对旧作业的草稿。
          setSelectedSub(refreshedQueue[0] as InstructorCockpitSubmission);
          setFeedbackMarkdown("");
          setGrantSkillId("");
        }
      } else {
        setSelectedSub(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "无法加载教师批改台。");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCockpit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  const handleClaimProposal = async (proposalId: number) => {
    setPropBusy(true);
    setPropMsg(null);
    try {
      const res = await claimInstructorProposalApi(proposalId);
      hydrateProposalEditor(res.proposal);
      setPropMsg({ ok: true, text: "已认领该定制项目提案。" });
      await loadCockpit();
    } catch (err) {
      setPropMsg({ ok: false, text: err instanceof Error ? err.message : "认领失败。" });
    } finally {
      setPropBusy(false);
    }
  };

  const handleClarifyProposal = async (proposalId: number) => {
    if (!propClarifyNote.trim()) {
      setPropMsg({ ok: false, text: "请先输入需要学员补充的具体问题说明。" });
      return;
    }
    setPropBusy(true);
    setPropMsg(null);
    try {
      await clarifyInstructorProposalApi(proposalId, propClarifyNote.trim());
      setPropClarifyNote("");
      setPropMsg({ ok: true, text: "已退回给学员补充说明（保留历史记录）。" });
      await loadCockpit();
    } catch (err) {
      setPropMsg({ ok: false, text: err instanceof Error ? err.message : "退回失败。" });
    } finally {
      setPropBusy(false);
    }
  };

  const handleConfirmPushProposal = async (proposalId: number) => {
    if (propSelectedModuleIds.length === 0) {
      setPropMsg({ ok: false, text: "请至少保留 1 个推荐学习模块。" });
      return;
    }
    setPropBusy(true);
    setPropMsg(null);
    try {
      const res = await confirmPushInstructorProposalApi(proposalId, {
        summary: propSummaryDraft.trim() || undefined,
        recommendedModuleIds: propSelectedModuleIds,
        teacherGuidanceNote: propGuidanceNoteDraft.trim(),
        starterSpecOutline: propSpecDraft.trim() || undefined,
        starterRulesHint: propRulesDraft.trim() || undefined,
      });
      setPropMsg({
        ok: true,
        text: `已确认并推送到学员工作区（版本号 v${res.proposal.confirmedVersion}，不覆盖学员已有文件与个人笔记）。`,
      });
      await loadCockpit();
    } catch (err) {
      setPropMsg({ ok: false, text: err instanceof Error ? err.message : "推送失败。" });
    } finally {
      setPropBusy(false);
    }
  };

  const handleClaimGuidance = async (requestId: number) => {
    setGuidanceBusy(true);
    setGuidanceMsg(null);
    try {
      await claimInstructorGuidanceApi(requestId);
      setGuidanceMsg({ ok: true, text: "已认领该异步指导请求。" });
      await loadCockpit();
    } catch (err) {
      setGuidanceMsg({ ok: false, text: err instanceof Error ? err.message : "认领失败。" });
    } finally {
      setGuidanceBusy(false);
    }
  };

  const handleReplyGuidance = async (requestId: number) => {
    if (guidanceReplyDraft.trim().length < 6) {
      setGuidanceMsg({ ok: false, text: "请填写至少 6 个字的具体分析与指导意见。" });
      return;
    }
    setGuidanceBusy(true);
    setGuidanceMsg(null);
    try {
      await replyInstructorGuidanceApi(requestId, guidanceReplyDraft.trim());
      setGuidanceMsg({ ok: true, text: "已提交异步点评并完成本轮结单（learnerUnreadReply 已标记通知）。" });
      await loadCockpit();
    } catch (err) {
      setGuidanceMsg({ ok: false, text: err instanceof Error ? err.message : "提交回复失败。" });
    } finally {
      setGuidanceBusy(false);
    }
  };

  const handleAuthorReplyComment = async (comment: BlogCommentItem) => {
    const text = (replyDraftById[comment.id] || "").trim();
    if (!text) return;
    setContentMsg(null);
    try {
      const res = await postBlogCommentApi(comment.postSlug, {
        content: text,
        parentId: comment.id,
      });
      setBlogComments((prev) => [res.comment, ...prev]);
      setReplyDraftById((prev) => ({ ...prev, [comment.id]: "" }));
      setContentMsg("已发布作者回复。");
    } catch (err) {
      setContentMsg(err instanceof Error ? err.message : "回复失败。");
    }
  };

  const handleModerateComment = async (commentId: number, status: "visible" | "hidden") => {
    try {
      const res = await moderateInstructorBlogCommentApi(commentId, status);
      setBlogComments((prev) => prev.map((c) => (c.id === commentId ? res.comment : c)));
    } catch (err) {
      setContentMsg(err instanceof Error ? err.message : "操作失败。");
    }
  };

  const handleReviewKbCandidate = async (
    candidateId: number,
    reviewStatus: "approved" | "rejected"
  ) => {
    try {
      const res = await reviewKbCandidateApi(candidateId, { reviewStatus });
      setKbCandidates((prev) => prev.map((c) => (c.id === candidateId ? res.candidate : c)));
    } catch (err) {
      setContentMsg(err instanceof Error ? err.message : "审校失败。");
    }
  };

  const handleReview = async (decision: "changes_requested" | "approved") => {
    if (!selectedSub) return;
    setReviewMsg(null);
    setSubmitting(true);
    try {
      await reviewSubmission(selectedSub.id, {
        decision,
        feedbackMarkdown,
        // 锁 1 静态门禁未过时前端不发送认证技能（服务端同样会拒绝）。
        grantSkillId:
          decision === "approved" &&
          grantSkillId &&
          !(
            selectedSub.latestAudit?.passed === false ||
            (!selectedSub.latestAudit && selectedSub.staticAuditJson?.passed === false)
          )
            ? grantSkillId
            : null,
      });
      setFeedbackMarkdown("");
      setGrantSkillId("");
      setReviewMsg({
        ok: true,
        text:
          decision === "approved"
            ? "已审核通过并记录评语！"
            : "已退回学员修改，学员端将立即看到修改建议。",
      });
      await loadCockpit();
    } catch (err) {
      setReviewMsg({
        ok: false,
        text: err instanceof Error ? err.message : "提交批改失败。",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateAiPrereview = async () => {
    if (!selectedSub) return;
    setGeneratingPrereview(true);
    setReviewMsg(null);
    try {
      await generateInstructorAiPrereviewApi(selectedSub.id, `pre-${selectedSub.id}-${Date.now()}`);
      setReviewMsg({
        ok: true,
        text: "已生成 AI 预审初筛草稿（仅供参考，最终通过与技能授予须由您人工确认）。",
      });
      await loadCockpit();
    } catch (err) {
      setReviewMsg({
        ok: false,
        text: err instanceof Error ? err.message : "生成 AI 预审草稿失败。",
      });
    } finally {
      setGeneratingPrereview(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
        正在加载带班队列...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="p-5 rounded-2xl border border-rose-200 bg-rose-50 text-sm text-rose-700">
          {error}
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: QueueTab; label: string; count: number }> = [
    { id: "submitted", label: "待批改", count: data?.queues.submitted.length ?? 0 },
    { id: "overdue", label: "已逾期未交", count: data?.queues.overdue.length ?? 0 },
    {
      id: "changes_requested",
      label: "已退回待重交",
      count: data?.queues.changes_requested.length ?? 0,
    },
    { id: "approved", label: "已完成", count: data?.queues.approved.length ?? 0 },
  ];

  const baseActiveList =
    activeTab === "overdue" ? [] : data?.queues[activeTab] || [];

  // 队列筛选：关键字（学员/邮箱/作业/里程碑）、班期、模块。
  const normalizedQuery = filterQuery.trim().toLowerCase();
  const filterActive = Boolean(normalizedQuery || filterCohortId !== "" || filterModuleId);
  const activeList = baseActiveList.filter((sub) => {
    if (filterCohortId !== "" && sub.cohortId !== filterCohortId) return false;
    if (filterModuleId && sub.moduleId !== filterModuleId) return false;
    if (normalizedQuery) {
      const hay = `${sub.learnerName} ${sub.learnerEmail} ${sub.artifactTitle} ${sub.milestoneTitle}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  });
  const filteredOverdue = (data?.queues.overdue ?? []).filter((item) => {
    if (filterCohortId !== "" && item.cohortId !== filterCohortId) return false;
    if (filterModuleId && item.moduleId !== filterModuleId) return false;
    if (normalizedQuery) {
      const hay = `${item.learnerName} ${item.learnerEmail} ${item.milestoneTitle}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  });
  const filterModuleOptions = Array.from(
    new Set(
      [
        ...(data?.queues.submitted ?? []),
        ...(data?.queues.changes_requested ?? []),
        ...(data?.queues.approved ?? []),
        ...(data?.queues.overdue ?? []),
      ].map((x) => x.moduleId),
    ),
  ).sort();

  // 内容待办只统计：尚无作者回复的可见顶层评论 + 待审 KB 候选；已回复/作者自己的回复/已隐藏的不算。
  const repliedParentIds = new Set(
    blogComments.filter((c) => c.isAuthorReply && c.parentId !== null).map((c) => c.parentId),
  );
  const unrepliedCommentCount = blogComments.filter(
    (c) => !c.isAuthorReply && c.parentId === null && c.status === "visible" && !repliedParentIds.has(c.id),
  ).length;
  const pendingKbCount = kbCandidates.filter((c) => c.reviewStatus === "pending").length;
  const contentTodoCount = unrepliedCommentCount + pendingKbCount;

  const selectedSubLockBlocked =
    selectedSub?.latestAudit?.passed === false ||
    (!selectedSub?.latestAudit && selectedSub?.staticAuditJson?.passed === false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5 text-xs">
      {/* Header */}
      <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-[11px] text-violet-700 font-semibold">
            COHORT-SCOPED INSTRUCTOR COCKPIT
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            教师带班、认知迷雾监测与作业审校工作台
          </h1>
          <p className="text-slate-600">
            {session?.isAdmin
              ? `管理员全局视角：可审校全部 ${data?.scopedCohortCount ?? 0} 个班级作业。`
              : `分班隔离视角：仅显示已指派给您的 ${data?.scopedCohortCount ?? 0} 个班级。`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {data?.cohorts.map((c) => (
            <div
              key={c.id}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-[11px] text-slate-700 inline-flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5 text-violet-600 shrink-0" />
              <span className="whitespace-nowrap">
                {c.code} · {c.learnerCount} 人
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Top-Level Cockpit Workbench Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setCockpitMode("classroom")}
          className={`px-3.5 py-2 rounded-xl font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            cockpitMode === "classroom"
              ? "bg-sky-600 text-white font-semibold shadow-sm"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          课堂时间线中控
        </button>
        <button
          type="button"
          onClick={() => setCockpitMode("cognitive_fog")}
          className={`px-3.5 py-2 rounded-xl font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            cockpitMode === "cognitive_fog"
              ? "bg-violet-700 text-white font-semibold shadow-sm"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>认知迷雾与共振</span>
        </button>
        <button
          type="button"
          onClick={() => setCockpitMode("blueprints")}
          className={`px-3.5 py-2 rounded-xl font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            cockpitMode === "blueprints"
              ? "bg-violet-600 text-white font-semibold shadow-sm"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          课件蓝图工坊
        </button>
        <button
          type="button"
          onClick={() => setCockpitMode("grading")}
          className={`px-3.5 py-2 rounded-xl font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            cockpitMode === "grading"
              ? "bg-emerald-600 text-white font-semibold shadow-sm"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <span>作业审校与诊断档案</span>
          <span className="font-mono tabular-nums text-[11px] opacity-85">
            ({data?.queues.submitted.length ?? 0})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setCockpitMode("proposals")}
          className={`px-3.5 py-2 rounded-xl font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            cockpitMode === "proposals"
              ? "bg-sky-600 text-white font-semibold shadow-sm"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>定制项目审校与推送</span>
          <span className="font-mono tabular-nums text-[11px] opacity-85">
            ({staffProposals.filter((p) => p.status === "submitted_pending_review").length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setCockpitMode("guidance")}
          className={`px-3.5 py-2 rounded-xl font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            cockpitMode === "guidance"
              ? "bg-emerald-600 text-white font-semibold shadow-sm"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>一期异步指导队列</span>
          <span className="font-mono tabular-nums text-[11px] opacity-85">
            ({staffGuidanceQueue.filter((g) => g.status === "pending" || g.status === "in_review").length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setCockpitMode("content")}
          className={`px-3.5 py-2 rounded-xl font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            cockpitMode === "content"
              ? "bg-amber-600 text-white font-semibold shadow-sm"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>专栏评论回复 & 教师库采集审校</span>
          <span className="font-mono tabular-nums text-[11px] opacity-85">
            ({contentTodoCount})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setCockpitMode("lecture-patches")}
          className={`px-3.5 py-2 rounded-xl font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            cockpitMode === "lecture-patches"
              ? "bg-sky-700 text-white font-semibold shadow-sm"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>讲义证据补丁 &amp; 版本锁定</span>
        </button>

        <button
          type="button"
          onClick={() => setCockpitMode("internal-docs")}
          className={`px-3.5 py-2 rounded-xl font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            cockpitMode === "internal-docs"
              ? "bg-slate-900 text-white font-semibold shadow-sm"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>内部控制面手册 &amp; 母库索引</span>
        </button>
      </div>

      {cockpitMode === "classroom" && (
        <ClassroomTimelineConsole
          cohorts={data?.cohorts ?? []}
          onSwitchToReveal={onSwitchToReveal}
          onOpenModule={onOpenModule}
          onOpenProjects={onOpenProjects}
        />
      )}

      {cockpitMode === "cognitive_fog" && (
        <CognitiveFogCockpitPanel
          cohorts={data?.cohorts ?? []}
          onJumpToClassroom={() => setCockpitMode("classroom")}
        />
      )}

      {cockpitMode === "blueprints" && <BlueprintAuthoringWorkbench />}

      {cockpitMode === "content" && (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl border border-gemini-cyan/30 bg-[#0b0f19] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[11px] text-gemini-cyan">
                BLOG IMPORTER &amp; GEO/SEO STUDIO
              </div>
              <div className="text-sm font-semibold text-white mt-0.5">
                专栏文章批量导入、URL 抓取转换与 GEO / SEO 结构化发布
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingBlogPost(null);
                setBlogStudioOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-gemini-cyan text-slate-950 font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileUp className="w-3.5 h-3.5" />
              打开专栏导入与发布台
            </button>
          </div>

          {cockpitBlogPosts.length > 0 && (
            <section className="p-5 rounded-2xl border border-white/12 bg-[#0b0f19] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-mono text-[11px] text-gemini-cyan">
                    BLOG ARTICLES &amp; DRAFTS · SEO/GEO AUDIT
                  </div>
                  <h2 className="text-base font-bold text-white">
                    专栏文章与草稿管理（共 {cockpitBlogPosts.length} 篇）
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  仅 published 状态对公众、/sitemap.xml 与 /llms.txt 开放
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cockpitBlogPosts.map((post) => {
                  const audit = auditBlogSeoAndGeo(post);
                  return (
                    <div
                      key={post.slug}
                      className="p-3.5 rounded-xl border border-white/10 bg-black/35 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                          <span
                            className={
                              post.status === "published"
                                ? "text-emerald-300"
                                : "text-amber-300"
                            }
                          >
                            {post.status === "published" ? "已公开发布" : "草稿 / 未公开"} · {post.version}
                          </span>
                          <span className="text-gemini-cyan tabular-nums">
                            SEO/GEO {audit.passedCount}/{audit.totalCount}
                          </span>
                        </div>
                        <div className="mt-1.5 font-semibold text-white text-sm line-clamp-1">
                          {post.title}
                        </div>
                        <div className="mt-0.5 text-[11px] font-mono text-slate-400 truncate">
                          /{post.slug} {post.series ? `· ${post.series}` : ""}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBlogPost(post);
                            setBlogStudioOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/15 text-xs text-slate-200 hover:border-gemini-cyan/50 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          编辑 / SEO
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const nextStatus = post.status === "published" ? "draft" : "published";
                            void upsertBlogPostApi({ ...post, status: nextStatus })
                              .then((res) => {
                                setCockpitBlogPosts((prev) =>
                                  prev.map((p) => (p.slug === res.post.slug ? res.post : p))
                                );
                                setContentMsg(
                                  `文章《${res.post.title}》已切换为 ${res.post.status}。`
                                );
                              })
                              .catch((err) =>
                                setContentMsg(err instanceof Error ? err.message : "状态更新失败。")
                              );
                          }}
                          className="px-2.5 py-1 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white cursor-pointer"
                        >
                          {post.status === "published" ? "转为草稿" : "公开发布"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            window.dispatchEvent(
                              new CustomEvent("app:open-blog-post", {
                                detail: { slug: post.slug, preview: post.status !== "published" },
                              })
                            )
                          }
                          className="ml-auto inline-flex items-center gap-1 text-[11px] text-gemini-cyan hover:underline cursor-pointer"
                        >
                          查看全文
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="p-5 rounded-2xl border border-white/12 bg-[#0b0f19] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] text-violet-300">
                  BLOG ATTRIBUTION · LAST 90 DAYS
                </div>
                <h2 className="text-base font-bold text-white">专栏 slug 归因事件（轻量自托管）</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  void downloadBlogSubscribersCsvApi().catch((err) =>
                    setContentMsg(err instanceof Error ? err.message : "导出订阅 CSV 失败。")
                  )
                }
                className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-200 hover:text-white cursor-pointer"
              >
                导出邮件订阅 CSV
              </button>
            </div>
            {blogEventAggregates.length === 0 ? (
              <p className="text-sm text-slate-400">暂无归因事件；读者浏览、分享、存库与订阅会在此汇总。</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] font-mono text-slate-300">
                  <thead>
                    <tr className="text-slate-500 border-b border-white/10">
                      <th className="py-2 pr-3">slug</th>
                      <th className="py-2 px-1">view</th>
                      <th className="py-2 px-1">share</th>
                      <th className="py-2 px-1">vault</th>
                      <th className="py-2 px-1">project</th>
                      <th className="py-2 px-1">sub</th>
                      <th className="py-2 px-1">unsub</th>
                      <th className="py-2 px-1">mod</th>
                      <th className="py-2 px-1" title="Agent .md / ?ax=1 钻取">ax</th>
                      <th className="py-2 px-1" title="经验包挂载复制">pack</th>
                      <th className="py-2 pl-1">Σ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blogEventAggregates.slice(0, 24).map((row) => (
                      <tr key={row.slug} className="border-b border-white/5">
                        <td className="py-1.5 pr-3 text-white max-w-[12rem] truncate">{row.slug}</td>
                        <td className="py-1.5 px-1 tabular-nums">{row.counts.view}</td>
                        <td
                          className="py-1.5 px-1 tabular-nums"
                          title={
                            row.shareByUtm && Object.keys(row.shareByUtm).length > 0
                              ? Object.entries(row.shareByUtm)
                                  .map(([k, v]) => `${k}:${v}`)
                                  .join(" · ")
                              : undefined
                          }
                        >
                          {row.counts.share_copy}
                          {row.shareByUtm &&
                            (row.shareByUtm.share ||
                              row.shareByUtm.quote ||
                              row.shareByUtm.citation) ? (
                            <span className="ml-1 text-[10px] text-slate-500">
                              (
                              {[
                                row.shareByUtm.share
                                  ? `链${row.shareByUtm.share}`
                                  : null,
                                row.shareByUtm.quote
                                  ? `句${row.shareByUtm.quote}`
                                  : null,
                                row.shareByUtm.citation
                                  ? `引${row.shareByUtm.citation}`
                                  : null,
                              ]
                                .filter(Boolean)
                                .join("/")}
                              )
                            </span>
                          ) : null}
                        </td>
                        <td className="py-1.5 px-1 tabular-nums">{row.counts.vault_save}</td>
                        <td className="py-1.5 px-1 tabular-nums">{row.counts.project_start}</td>
                        <td className="py-1.5 px-1 tabular-nums">{row.counts.subscribe}</td>
                        <td className="py-1.5 px-1 tabular-nums">{row.counts.unsubscribe}</td>
                        <td className="py-1.5 px-1 tabular-nums">{row.counts.module_click}</td>
                        <td className="py-1.5 px-1 tabular-nums">{row.counts.ax_fetch ?? 0}</td>
                        <td className="py-1.5 px-1 tabular-nums">{row.counts.pack_mount ?? 0}</td>
                        <td className="py-1.5 pl-1 tabular-nums text-gemini-cyan">{row.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* P4-3: 读者迷思热力表（先猜后看高频预判节点） */}
          <section className="p-5 rounded-2xl border border-white/10 bg-[#0b0f19] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  读者迷思热力表（先猜后看高频预判节点）
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  汇总读者在「3 秒先猜后看」中最常误判的节点，用于反哺文章反例与课程迷思库
                </p>
              </div>
            </div>
            {ontologyMisconceptions.length === 0 ? (
              <p className="text-xs text-slate-400">
                当前尚无足够的「先猜后看」样本；读者在博客推演中点击节点预判后将自动汇聚于此。
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ontologyMisconceptions.map((item) => (
                  <div
                    key={item.slug}
                    className="rounded-xl border border-white/10 bg-black/35 p-3.5 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-white font-semibold truncate">
                        {item.slug}
                      </span>
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                        共 {item.totalGuesses} 次预判
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.topNodes.map((n) => (
                        <span
                          key={n.nodeId}
                          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                        >
                          {n.nodeId}: {n.count}次 (
                          {item.totalGuesses > 0
                            ? Math.round((n.count / item.totalGuesses) * 100)
                            : 0}
                          %)
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {contentMsg && (
            <div className="p-3 rounded-xl border border-gemini-cyan/35 bg-gemini-cyan/10 text-gemini-cyan">
              {contentMsg}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {/* Column 1: Blog Reader Comments & Author Reply */}
            <section className="p-5 rounded-2xl border border-white/12 bg-[#0b0f19] space-y-3">
              <div className="space-y-1">
                <div className="font-mono text-[11px] text-amber-300">
                  BLOG READER COMMENTS & AUTHOR REPLIES
                </div>
                <h2 className="text-base font-bold text-white">
                  专栏读者互动回复与管理（{blogComments.length} 条）
                </h2>
              </div>

              {blogComments.length === 0 ? (
                <div className="p-6 text-center text-slate-400">暂无专栏留言记录。</div>
              ) : (
                <div className="space-y-3 max-h-[34rem] overflow-y-auto custom-scrollbar pr-1">
                  {blogComments.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl border border-white/10 bg-black/35 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-white font-semibold">
                          {c.authorName}
                          {c.isAuthorReply ? " [作者回复]" : ""}
                        </span>
                        <span className="text-slate-400">
                          {c.postSlug} · {c.createdAt.slice(0, 10)} ·{" "}
                          {c.status === "hidden"
                            ? "已隐藏"
                            : c.status === "pending_federation"
                              ? "联邦待审"
                              : "公开可见"}
                        </span>
                      </div>
                      <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {c.content}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={replyDraftById[c.id] || ""}
                          onChange={(e) =>
                            setReplyDraftById((prev) => ({ ...prev, [c.id]: e.target.value }))
                          }
                          placeholder="输入作者回复..."
                          className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/15 text-white placeholder:text-slate-500"
                        />
                        <button
                          type="button"
                          onClick={() => void handleAuthorReplyComment(c)}
                          className="px-3 py-1.5 rounded-lg bg-gemini-cyan text-slate-950 font-semibold cursor-pointer whitespace-nowrap"
                        >
                          作者回复
                        </button>
                        {c.status === "pending_federation" && (
                          <button
                            type="button"
                            onClick={() => void handleModerateComment(c.id, "visible")}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 cursor-pointer whitespace-nowrap"
                          >
                            通过联邦回复
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            void handleModerateComment(
                              c.id,
                              c.status === "hidden" || c.status === "pending_federation"
                                ? "visible"
                                : "hidden"
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 cursor-pointer whitespace-nowrap"
                        >
                          {c.status === "hidden"
                            ? "恢复展示"
                            : c.status === "pending_federation"
                              ? "拒绝联邦"
                              : "隐藏"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Column 2: Teacher KB Crawler Candidate Queue */}
            <section className="p-5 rounded-2xl border border-white/12 bg-[#0b0f19] space-y-3">
              <div className="space-y-1">
                <div className="font-mono text-[11px] text-gemini-cyan">
                  TEACHER KB CRAWLER REVIEW QUEUE
                </div>
                <h2 className="text-base font-bold text-white">
                  外部技术文档采集待审队列（{kbCandidates.length} 条）
                </h2>
              </div>

              {kbCandidates.length === 0 ? (
                <div className="p-6 text-center text-slate-400">
                  暂无待审采集条目；可在「教师课程知识库 → 知识采集与审校」添加外链 URL。
                </div>
              ) : (
                <div className="space-y-3 max-h-[34rem] overflow-y-auto custom-scrollbar pr-1">
                  {kbCandidates.map((cand) => (
                    <div
                      key={cand.id}
                      className="p-3.5 rounded-xl border border-white/10 bg-black/35 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-gemini-cyan">
                          {cand.targetTrack} · {cand.proposedModulesJson.join("/")} ·{" "}
                          {cand.versionTag}
                        </span>
                        <span
                          className={
                            cand.reviewStatus === "approved"
                              ? "text-emerald-300"
                              : cand.reviewStatus === "rejected"
                              ? "text-rose-300"
                              : "text-amber-300"
                          }
                        >
                          {cand.reviewStatus}
                        </span>
                      </div>
                      <div className="font-semibold text-white">{cand.title}</div>
                      <div className="text-[11px] text-slate-400 truncate">{cand.sourceUrl}</div>
                      <p className="text-slate-300 leading-relaxed line-clamp-3">
                        {cand.extractedSummary}
                      </p>
                      {cand.reviewStatus === "pending" && (
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => void handleReviewKbCandidate(cand.id, "rejected")}
                            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-rose-500/20 text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>拒绝</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleReviewKbCandidate(cand.id, "approved")}
                            className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>批准发布</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {cockpitMode === "grading" && (
        data && data.scopedCohortCount === 0 ? (
          <div className="p-8 rounded-2xl border border-white/10 bg-[#0b0f19] text-center text-slate-400">
            您当前尚未被分配到任何具体班期（cohort_instructors），请联系教务管理员分配负责班级；教研期间仍可使用上方的「课堂时间线中控」与「课件蓝图工坊」。
          </div>
        ) : (
          <>
          {/* 4-Queue Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id !== "overdue" && data) {
                    const nextList = data.queues[tab.id];
                    setSelectedSub(nextList[0] ?? null);
                  } else {
                    setSelectedSub(null);
                  }
                  setReviewMsg(null);
                }}
                className={`px-3.5 py-2 rounded-xl font-medium inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? "bg-gemini-purple text-white font-semibold"
                    : "bg-[#0b0f19] border border-white/10 text-slate-300 hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono tabular-nums text-[11px] opacity-85">
                  ({tab.count})
                </span>
              </button>
            ))}
          </div>

          {/* Queue filters */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="搜索学员 / 邮箱 / 作业标题 / 里程碑"
              className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-500"
            />
            <select
              value={filterCohortId}
              onChange={(e) => setFilterCohortId(e.target.value ? Number(e.target.value) : "")}
              className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
              aria-label="按班期筛选"
            >
              <option value="">全部班期</option>
              {data?.cohorts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code}
                </option>
              ))}
            </select>
            <select
              value={filterModuleId}
              onChange={(e) => setFilterModuleId(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
              aria-label="按模块筛选"
            >
              <option value="">全部模块</option>
              {filterModuleOptions.map((m) => (
                <option key={m} value={m}>
                  {m.toUpperCase()}
                </option>
              ))}
            </select>
            {filterActive && (
              <button
                type="button"
                onClick={() => {
                  setFilterQuery("");
                  setFilterCohortId("");
                  setFilterModuleId("");
                }}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                清除筛选
              </button>
            )}
            <span className="font-mono text-[11px] text-slate-600 tabular-nums">
              {activeTab === "overdue" ? filteredOverdue.length : activeList.length}/
              {activeTab === "overdue" ? data?.queues.overdue.length ?? 0 : baseActiveList.length}
            </span>
          </div>

          {activeTab === "overdue" ? (
            <div className="rounded-2xl border border-white/12 bg-[#0b0f19] overflow-hidden">
              {filteredOverdue.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  {filterActive ? "没有符合筛选条件的逾期记录。" : "当前无已逾期未提交里程碑。"}
                </div>
              ) : (
                <div className="divide-y divide-white/10">
                  {filteredOverdue.map((item) => (
                    <div
                      key={`${item.cohortId}-${item.milestoneId}-${item.userId}`}
                      className="p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="font-semibold text-white">
                          {item.learnerName}{" "}
                          <span className="font-mono text-slate-400 font-normal">
                            ({item.learnerEmail})
                          </span>
                        </div>
                        <div className="text-slate-300">
                          {item.cohortTitle} · {item.milestoneTitle} (
                          {item.moduleId.toUpperCase()})
                        </div>
                      </div>
                      <span className="font-mono text-rose-300 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> 截止日期 {item.dueDate}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Queue List */}
              <div className="lg:col-span-5 space-y-2">
                {activeList.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-white/10 bg-[#0b0f19] text-center text-slate-400">
                    {filterActive ? "没有符合筛选条件的作业记录。" : "当前队列暂无作业记录。"}
                  </div>
                ) : (
                  activeList.map((sub) => {
                    const active = selectedSub?.id === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setSelectedSub(sub);
                          setFeedbackMarkdown("");
                          setGrantSkillId("");
                          setReviewMsg(null);
                        }}
                        className={`w-full text-left p-4 rounded-xl border space-y-1.5 cursor-pointer transition-colors ${
                          active
                            ? "border-gemini-purple bg-gemini-purple/15"
                            : "border-white/10 bg-[#0b0f19] hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white truncate">
                            {sub.artifactTitle}
                          </span>
                          <span className="font-mono text-[10px] text-gemini-cyan shrink-0">
                            {sub.moduleId.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-slate-300">
                          {sub.learnerName} · {sub.milestoneTitle}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between tabular-nums">
                          <span>
                            {sub.cohortTitle} · 课程 {sub.curriculumVersion || "2026.11"}
                          </span>
                          <span>{sub.updatedAt.slice(0, 10)}</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Right Review Inspector */}
              <div className="lg:col-span-7">
                {!selectedSub ? (
                  <div className="p-8 rounded-2xl border border-white/10 bg-[#0b0f19] text-center text-slate-400">
                    请从左侧队列选择一份学员作业查看详情并批改。
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl border border-white/12 bg-[#0b0f19] space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
                      <div className="space-y-1">
                        <div className="font-mono text-[11px] text-gemini-cyan tabular-nums">
                          #{selectedSub.id} · {selectedSub.moduleId.toUpperCase()} · 课程版本{" "}
                          {selectedSub.curriculumVersion || "2026.11"} · {selectedSub.cohortTitle}
                        </div>
                        <h2 className="text-lg font-bold text-white">
                          {selectedSub.artifactTitle}
                        </h2>
                        <div className="text-slate-400">
                          提交人：{selectedSub.learnerName} ({selectedSub.learnerEmail})
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await fetchStaffLearnerStageReportApi(selectedSub.userId);
                              const blob = new Blob([res.markdown], {
                                type: "text/markdown;charset=utf-8",
                              });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement("a");
                              a.href = url;
                              a.download = `learner-${selectedSub.userId}-stage-report.md`;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              URL.revokeObjectURL(url);
                              setReviewMsg({
                                ok: true,
                                text: `已导出「${selectedSub.learnerName}」的三态阶段实证报告（含参与度、实证掌握度与教师评定）。`,
                              });
                            } catch (err) {
                              setReviewMsg({
                                ok: false,
                                text:
                                  err instanceof Error ? err.message : "导出学员阶段实证报告失败。",
                              });
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg border border-gemini-cyan/40 bg-gemini-cyan/10 hover:bg-gemini-cyan/20 text-gemini-cyan inline-flex items-center gap-1.5 font-mono cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>导出三态实证报告</span>
                        </button>
                        {selectedSub.artifactUrl && (
                          <a
                            href={selectedSub.artifactUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-gemini-cyan inline-flex items-center gap-1 font-mono"
                          >
                            <span>查看外链</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    {selectedSub.simulationDisclaimer && (
                      <div className="p-3 rounded-xl border border-amber-400/40 bg-amber-500/10 text-amber-100">
                        {selectedSub.simulationDisclaimer}
                      </div>
                    )}

                    {/* Stage 3 End-to-End Evidence Traceability Chain */}
                    {selectedSub.traceabilityChain && (
                      <div className="p-3.5 rounded-xl border border-gemini-cyan/30 bg-black/45 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-semibold text-white">
                            Stage 3 证据可追溯链（任务 → 静态检查 → 模拟 Eval → 人工复核）
                          </div>
                          <div className="font-mono text-[11px] text-gemini-cyan tabular-nums">
                            证据完整度 {selectedSub.traceabilityChain.completeness.passedCount}/
                            {selectedSub.traceabilityChain.completeness.totalCount} (
                            {selectedSub.traceabilityChain.completeness.scorePct}%)
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono tabular-nums">
                          <div className="p-2 rounded-lg border border-white/10 bg-white/[0.02] space-y-0.5">
                            <div className="text-slate-400">1. 任务与课程版本</div>
                            <div className="text-white">
                              {selectedSub.traceabilityChain.task.moduleId.toUpperCase()} · 课程{" "}
                              {selectedSub.traceabilityChain.curriculumVersion}
                              {selectedSub.traceabilityChain.task.workspaceTitle
                                ? ` · ${selectedSub.traceabilityChain.task.workspaceTitle}`
                                : ""}
                            </div>
                          </div>

                          <div className="p-2 rounded-lg border border-white/10 bg-white/[0.02] space-y-0.5">
                            <div className="text-slate-400">2. 静态材料检查</div>
                            <div
                              className={
                                selectedSub.traceabilityChain.staticAudit.passed
                                  ? "text-emerald-300"
                                  : "text-rose-300"
                              }
                            >
                              {selectedSub.traceabilityChain.staticAudit.auditRunId
                                ? `Run #${selectedSub.traceabilityChain.staticAudit.auditRunId} · `
                                : ""}
                              {selectedSub.traceabilityChain.staticAudit.ruleVersion} ·{" "}
                              {selectedSub.traceabilityChain.staticAudit.passed ? "PASSED" : "BLOCKED"}
                            </div>
                          </div>

                          <div className="p-2 rounded-lg border border-white/10 bg-white/[0.02] space-y-0.5">
                            <div className="text-slate-400">3. 关联模拟 Eval 评测</div>
                            {selectedSub.linkedEvalRun ? (
                              <div
                                className={
                                  selectedSub.linkedEvalRun.passed
                                    ? "text-emerald-300"
                                    : "text-rose-300"
                                }
                              >
                                Eval #{selectedSub.linkedEvalRun.evalRunId} ·{" "}
                                {selectedSub.linkedEvalRun.datasetSlug}@
                                {selectedSub.linkedEvalRun.datasetVersion} ·{" "}
                                {selectedSub.linkedEvalRun.passed ? "PASS" : "FAIL"} (Recall{" "}
                                {selectedSub.linkedEvalRun.recallAtK}% / ACL漏{" "}
                                {selectedSub.linkedEvalRun.aclLeakCount} / 过期{" "}
                                {selectedSub.linkedEvalRun.staleRecallCount})
                              </div>
                            ) : (
                              <div className="text-slate-400">未关联 Eval 运行记录</div>
                            )}
                          </div>

                          <div className="p-2 rounded-lg border border-white/10 bg-white/[0.02] space-y-0.5">
                            <div className="text-slate-400">4. 代码执行隔离口径</div>
                            <div className="text-amber-200">
                              {ISOLATED_RUNNER_CONTRACT.executionStatus} · 公网{" "}
                              {ISOLATED_RUNNER_CONTRACT.networkEgress} / 密钥{" "}
                              {ISOLATED_RUNNER_CONTRACT.secretAccess}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 text-[11px]">
                          {selectedSub.traceabilityChain.completeness.checks.map((chk) => (
                            <div
                              key={chk.key}
                              className={`inline-flex items-center gap-1.5 font-mono ${
                                chk.passed ? "text-emerald-300" : "text-slate-400"
                              }`}
                            >
                              {chk.passed ? (
                                <CheckCircle2 className="w-3 h-3 shrink-0" />
                              ) : (
                                <AlertTriangle className="w-3 h-3 shrink-0 text-amber-300" />
                              )}
                              <span className="truncate">{chk.label}</span>
                            </div>
                          ))}
                        </div>

                        {(selectedSub.humanEvidenceNotes?.decisionRationale ||
                          selectedSub.humanEvidenceNotes?.knownLimitations) && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-white/10 text-[11px]">
                            <div className="space-y-0.5">
                              <div className="font-mono text-slate-400">
                                模式选择理由与备选方案：
                              </div>
                              <div className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                                {selectedSub.humanEvidenceNotes.decisionRationale || "（未填写）"}
                              </div>
                            </div>
                            <div className="space-y-0.5">
                              <div className="font-mono text-slate-400">
                                已知限制与人工接管边界：
                              </div>
                              <div className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                                {selectedSub.humanEvidenceNotes.knownLimitations || "（未填写）"}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Authoritative Server Audit + Evidence */}
                    {(selectedSub.latestAudit || selectedSub.staticAuditJson) && (
                      <div className="p-3 rounded-xl border border-white/10 bg-black/40 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                          <span
                            className={
                              selectedSub.latestAudit?.passed === false
                                ? "text-rose-300 font-semibold"
                                : "text-emerald-300 font-semibold"
                            }
                          >
                            {VERIFICATION_MODES.static_material_check.label}（{STATIC_AUDIT_RULE_VERSION}）：
                            {selectedSub.latestAudit
                              ? selectedSub.latestAudit.passed
                                ? `PASSED（警告 ${selectedSub.latestAudit.warningCount} · 不运行业务代码）`
                                : `BLOCKED（阻塞 ${selectedSub.latestAudit.blockingCount}）`
                              : "已记录审计快照"}
                          </span>
                          <button
                            type="button"
                            disabled={generatingPrereview}
                            onClick={() => void handleGenerateAiPrereview()}
                            className="px-2.5 py-1 rounded-lg bg-gemini-purple/20 border border-gemini-purple/45 text-purple-100 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                          >
                            <Bot className="w-3.5 h-3.5" />
                            <span>
                              {generatingPrereview
                                ? "生成预审草稿中..."
                                : "生成 AI 预审草稿 (仅供参考)"}
                            </span>
                          </button>
                        </div>
                        {selectedSub.evidence?.aiPrereviewJson && (
                          <div className="p-2.5 rounded-lg border border-gemini-purple/35 bg-gemini-purple/10 text-[11px] text-slate-100 whitespace-pre-wrap leading-relaxed">
                            <div className="font-mono text-[10px] text-purple-200 mb-1">
                              AI 预审初筛草稿（辅助参考 · 非最终人工批准）
                            </div>
                            {selectedSub.evidence.aiPrereviewJson.draftMarkdown}
                          </div>
                        )}
                        {selectedSub.evidence && (
                          <div className="space-y-2 text-[11px] font-mono text-slate-300 pt-1">
                            {selectedSub.evidence.changedFilesJson.length > 0 && (
                              <div>
                                变更文件：{selectedSub.evidence.changedFilesJson.join(", ")}
                                {selectedSub.evidence.evalRunId
                                  ? ` · 关联${VERIFICATION_MODES.simulated_eval.label} Run #${selectedSub.evidence.evalRunId}`
                                  : ""}
                              </div>
                            )}
                            {selectedSub.evidence.diffSummary && (
                              <details open className="rounded-lg border border-white/10 bg-black/50 p-2">
                                <summary className="cursor-pointer text-gemini-cyan font-semibold">
                                  Diff 变更摘要
                                </summary>
                                <pre className="mt-1.5 text-slate-200 whitespace-pre-wrap max-h-40 overflow-y-auto custom-scrollbar">
                                  {selectedSub.evidence.diffSummary}
                                </pre>
                              </details>
                            )}
                            {selectedSub.evidence.testCommandLog && (
                              <div className="space-y-1">
                                <div className="text-[10px] text-amber-200/90">
                                  {VERIFICATION_MODES.real_execution_pending_runner.label} — 学员自贴命令输出：
                                </div>
                                <pre className="p-2 rounded bg-black/50 border border-white/10 text-emerald-200 whitespace-pre-wrap">
                                  {selectedSub.evidence.testCommandLog}
                                </pre>
                              </div>
                            )}
                            {(selectedSub.evidence.specSnapshot ||
                              selectedSub.evidence.rulesSnapshot ||
                              selectedSub.evidence.handoffSummary) && (
                              <details className="rounded-lg border border-white/10 bg-black/50 p-2 space-y-2">
                                <summary className="cursor-pointer text-purple-200 font-semibold">
                                  展开查看 SPEC.md / .cursorrules / HANDOFF.md 提交快照
                                </summary>
                                {selectedSub.evidence.specSnapshot && (
                                  <div className="pt-1.5 space-y-1">
                                    <div className="text-slate-400">specs/SPEC.md</div>
                                    <pre className="p-2 rounded bg-black/60 border border-white/10 text-slate-200 whitespace-pre-wrap max-h-36 overflow-y-auto custom-scrollbar">
                                      {selectedSub.evidence.specSnapshot}
                                    </pre>
                                  </div>
                                )}
                                {selectedSub.evidence.rulesSnapshot && (
                                  <div className="space-y-1">
                                    <div className="text-slate-400">rules/.cursorrules</div>
                                    <pre className="p-2 rounded bg-black/60 border border-white/10 text-slate-200 whitespace-pre-wrap max-h-36 overflow-y-auto custom-scrollbar">
                                      {selectedSub.evidence.rulesSnapshot}
                                    </pre>
                                  </div>
                                )}
                                {selectedSub.evidence.handoffSummary && (
                                  <div className="space-y-1">
                                    <div className="text-slate-400">handoff/HANDOFF.md</div>
                                    <pre className="p-2 rounded bg-black/60 border border-white/10 text-slate-200 whitespace-pre-wrap max-h-36 overflow-y-auto custom-scrollbar">
                                      {selectedSub.evidence.handoffSummary}
                                    </pre>
                                  </div>
                                )}
                              </details>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="font-mono text-[11px] text-slate-400">学员提交内容：</div>
                      <pre className="p-3.5 rounded-xl bg-black/55 border border-white/10 font-mono text-slate-100 whitespace-pre-wrap max-h-72 overflow-y-auto custom-scrollbar leading-relaxed">
                        {selectedSub.artifactText}
                      </pre>
                    </div>

                    {/* Past reviews */}
                    {selectedSub.reviews.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="font-mono text-[11px] text-slate-400">历史批改记录：</div>
                        {selectedSub.reviews.map((r) => (
                          <div
                            key={r.id}
                            className="p-2.5 rounded-lg border border-white/10 bg-white/[0.02] text-slate-300"
                          >
                            <span className="font-mono text-purple-200 mr-2">
                              [{r.decision}]
                            </span>
                            {r.feedbackMarkdown}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Design Pattern & Architecture Boundary Grading Reference */}
                    {(() => {
                      const pilotGroup = getPilotGroupForModule(selectedSub.moduleId);
                      if (!pilotGroup) return null;
                      return (
                        <details className="rounded-xl border border-gemini-cyan/35 bg-gemini-cyan/[0.05] p-3 text-[11px]">
                          <summary className="cursor-pointer font-mono text-gemini-cyan font-semibold">
                            设计模式与架构边界四维验收参考 · {pilotGroup.title}（点击展开批改要点）
                          </summary>
                          <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2">
                            {STAGE1_PILOT_RUBRIC.map((item) => (
                              <div
                                key={item.id}
                                className="p-2.5 rounded-lg bg-[#070b14] border border-white/10 space-y-1"
                              >
                                <div className="font-mono text-white font-semibold">
                                  {item.dimension}
                                </div>
                                <div className="text-slate-300 leading-relaxed">
                                  {item.passCriteria}
                                </div>
                                <div className="text-rose-300/90">红旗：{item.redFlag}</div>
                              </div>
                            ))}
                          </div>
                        </details>
                      );
                    })()}

                    {/* Review Form */}
                    <div className="pt-3 border-t border-white/10 space-y-3">
                      <div className="space-y-1">
                        <label className="block text-slate-300 font-medium">
                          批改评语（支持 Markdown）*
                        </label>
                        <textarea
                          rows={4}
                          value={feedbackMarkdown}
                          onChange={(e) => setFeedbackMarkdown(e.target.value)}
                          placeholder="指出架构边界、可改进之处或验收通过理由..."
                          className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-white"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-slate-300 font-medium inline-flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>审核通过时可选授予认证技能 (SkillGrant · 三锁门禁)：</span>
                        </label>
                        <div className="p-2.5 rounded-lg border border-white/10 bg-black/35 font-mono text-[11px] text-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1">
                          <span
                            className={
                              selectedSub.latestAudit?.passed === false
                                ? "text-rose-300"
                                : "text-emerald-300"
                            }
                          >
                            锁 1 静态门禁：
                            {selectedSub.latestAudit?.passed === false ? "BLOCKED" : "PASSED"}
                          </span>
                          <span
                            className={
                              selectedSub.evidence?.testCommandLog?.trim() ||
                              selectedSub.evidence?.evalRunId ||
                              selectedSub.artifactText.trim().length >= 20
                                ? "text-emerald-300"
                                : "text-amber-300"
                            }
                          >
                            锁 2 实操证据：
                            {selectedSub.evidence?.testCommandLog?.trim() ||
                            selectedSub.evidence?.evalRunId
                              ? "已附命令日志/Eval"
                              : selectedSub.artifactText.trim().length >= 20
                              ? "已附交付正文"
                              : "待补充"}
                          </span>
                          <span className="text-gemini-cyan">锁 3 人工批复：当前导师决断</span>
                        </div>
                        {selectedSubLockBlocked && (
                          <div className="text-[11px] text-rose-300">
                            锁 1 静态门禁未通过，已禁用技能认证；仍可审核通过或打回，但不会授予认证技能。
                          </div>
                        )}
                        <select
                          value={selectedSubLockBlocked ? "" : grantSkillId}
                          onChange={(e) => setGrantSkillId(e.target.value)}
                          disabled={selectedSubLockBlocked}
                          className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <option value="">不额外授予新技能</option>
                          {data?.skills.map((sk) => (
                            <option key={sk.id} value={sk.id}>
                              {sk.shortLabel} — {sk.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      {reviewMsg && (
                        <div
                          className={`p-2.5 rounded-lg border ${
                            reviewMsg.ok
                              ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                              : "border-rose-400/40 bg-rose-500/10 text-rose-200"
                          }`}
                        >
                          {reviewMsg.text}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={submitting || feedbackMarkdown.trim().length < 3}
                          onClick={() => void handleReview("changes_requested")}
                          className="px-4 py-2 rounded-xl border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>打回修改 (Changes Requested)</span>
                        </button>
                        <button
                          type="button"
                          disabled={submitting || feedbackMarkdown.trim().length < 3}
                          onClick={() => void handleReview("approved")}
                          className="px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>审核通过 (Approve)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Consented KeyMaster Student Diagnostics (strictly filtered by consentSharedWithInstructor === true) */}
          <div className="p-5 rounded-2xl border border-emerald-400/25 bg-[#09121a] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] text-emerald-300">
                  KEYMASTER CONSENTED DIAGNOSTICS · 仅显示学员显式授权档案
                </div>
                <h2 className="text-base font-bold text-white mt-0.5">
                  已获学员授权的学习诊断与薄弱知识点档案（{sharedDiagnostics.length} 份）
                </h2>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                未勾选「授权老师查看」的学员私密错题档案不会出现在此列表
              </span>
            </div>

            {sharedDiagnostics.length === 0 ? (
              <p className="text-slate-400">
                当前暂无学员授权公开给带教老师查看的 KeyMaster 考试诊断档案。
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sharedDiagnostics.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 rounded-xl border border-white/10 bg-black/30 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-gemini-cyan">
                        {rec.learnerName || rec.learnerEmail}
                      </span>
                      <span className="text-slate-400">
                        {rec.subject}
                        {rec.totalScore !== null ? ` · 核对分 ${rec.totalScore}/100` : " · AI 诊断建议"}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-white">{rec.title}</div>
                    <div className="space-y-1 text-[11px] text-slate-300">
                      {rec.questions.slice(0, 3).map((q) => (
                        <div key={q.id} className="flex items-center justify-between gap-2">
                          <span className="truncate">
                            {q.questionNo} · {q.topicTag}
                          </span>
                          <span className="font-mono text-emerald-300 shrink-0">
                            {q.remediationStatus === "reassessed_passed"
                              ? "复测已过"
                              : q.isCorrect === true
                              ? "初次通过"
                              : "待补救"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          </>
        )
      )}

      {cockpitMode === "proposals" && (
        <div className="space-y-5">
          {customCapacity && (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 rounded-xl border border-white/10 bg-[#0b0f19] p-4 text-xs">
              <div>
                <div className="font-mono text-[10px] text-slate-400">草案 → 送审转化率</div>
                <div className="mt-1 text-base font-bold text-white tabular-nums">
                  {customCapacity.proposalMetrics.draftToSubmitRate}%
                </div>
                <div className="text-[10px] text-slate-400 tabular-nums">
                  送审 {customCapacity.proposalMetrics.submittedCount} / 草案{" "}
                  {customCapacity.proposalMetrics.totalDraftsAndProposals}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-slate-400">待老师审校</div>
                <div className="mt-1 text-base font-bold text-gemini-cyan tabular-nums">
                  {customCapacity.proposalMetrics.pendingReviewCount}
                </div>
                <div className="text-[10px] text-slate-400 tabular-nums">
                  退回补充 {customCapacity.proposalMetrics.needsClarificationCount}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-slate-400">已确认推进中</div>
                <div className="mt-1 text-base font-bold text-emerald-300 tabular-nums">
                  {customCapacity.proposalMetrics.confirmedOrInProgressCount}
                </div>
                <div className="text-[10px] text-slate-400 tabular-nums">
                  退回/撤回率 {customCapacity.proposalMetrics.clarificationOrWithdrawRate}%
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-slate-400">平均审校确认耗时</div>
                <div className="mt-1 text-base font-bold text-white tabular-nums">
                  {customCapacity.proposalMetrics.avgReviewLatencyMinutes !== null
                    ? `${customCapacity.proposalMetrics.avgReviewLatencyMinutes} 分钟`
                    : "暂无已确认样本"}
                </div>
              </div>
              <div className="col-span-2 lg:col-span-1">
                <div className="font-mono text-[10px] text-slate-400">阶段扩展评估</div>
                <div className="mt-1 text-[11px] leading-relaxed text-emerald-200">
                  {customCapacity.phaseReadiness.statusLabel}
                </div>
              </div>
            </div>
          )}

          {propMsg && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs ${
                propMsg.ok
                  ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                  : "border-rose-400/40 bg-rose-500/10 text-rose-200"
              }`}
            >
              {propMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 space-y-2.5">
              <div className="font-semibold text-white">
                定制项目审校队列 ({staffProposals.length})
              </div>
              <p className="text-[11px] text-slate-400">
                仅显示学员确认提交后的提案；「AI 草案未确认态」不会打扰老师队列。
              </p>
              {staffProposals.length === 0 ? (
                <div className="p-5 rounded-xl border border-white/10 bg-[#0b0f19] text-slate-400">
                  当前暂无待审校或已推送的定制项目。
                </div>
              ) : (
                staffProposals.map((prop) => {
                  const active = selectedProposal?.id === prop.id;
                  return (
                    <button
                      key={prop.id}
                      type="button"
                      onClick={() => {
                        hydrateProposalEditor(prop);
                        setPropMsg(null);
                      }}
                      className={`w-full text-left p-4 rounded-xl border cursor-pointer space-y-1.5 transition-colors ${
                        active
                          ? "border-gemini-cyan bg-gemini-cyan/10"
                          : "border-white/10 bg-[#0b0f19] hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-gemini-cyan font-semibold">
                          {PROPOSAL_STATUS_LABELS[prop.status]}
                        </span>
                        {prop.confirmedVersion > 0 && (
                          <span className="text-emerald-300">v{prop.confirmedVersion}</span>
                        )}
                      </div>
                      <div className="font-bold text-white text-sm">{prop.title}</div>
                      <div className="text-[11px] text-slate-400">
                        学员：{prop.learnerName || prop.learnerEmail || `#${prop.userId}`}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-8">
              {selectedProposal ? (
                <div className="p-6 rounded-2xl border border-white/12 bg-[#0b0f19] space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <div className="font-mono text-[11px] text-gemini-cyan">
                        PROPOSAL #{selectedProposal.id} · {selectedProposal.learnerName || selectedProposal.learnerEmail}
                      </div>
                      <h2 className="text-lg font-bold text-white mt-0.5">
                        {selectedProposal.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      disabled={propBusy}
                      onClick={() => void handleClaimProposal(selectedProposal.id)}
                      className="rounded-lg border border-gemini-cyan/40 bg-gemini-cyan/10 px-3 py-1.5 text-xs font-semibold text-gemini-cyan cursor-pointer"
                    >
                      {selectedProposal.claimedByName
                        ? `已认领（${selectedProposal.claimedByName}）`
                        : "认领审校"}
                    </button>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/35 p-4 space-y-2">
                    <div className="font-mono text-[11px] text-slate-400">学员提交目标与背景：</div>
                    <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {selectedProposal.projectGoal}
                    </p>
                    {selectedProposal.expectedOutcome && (
                      <p className="text-slate-400">
                        期望产出：{selectedProposal.expectedOutcome}
                      </p>
                    )}
                  </div>

                  {selectedProposal.clarificationHistoryJson.length > 0 && (
                    <div className="rounded-xl border border-amber-400/25 bg-amber-500/5 p-3.5 space-y-1">
                      <div className="font-mono text-[11px] text-amber-300">退回与补充历史：</div>
                      {selectedProposal.clarificationHistoryJson.map((entry, idx) => (
                        <div key={idx} className="text-[11px] text-slate-300">
                          [{entry.actor === "teacher" ? "老师" : "学员"} · {entry.authorName}]{" "}
                          {entry.note}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Clarify Return Composer */}
                  <div className="rounded-xl border border-white/10 bg-black/30 p-4 space-y-2">
                    <div className="font-semibold text-amber-200">
                      若描述不清：退回学员补充说明
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={propClarifyNote}
                        onChange={(e) => setPropClarifyNote(e.target.value)}
                        placeholder="写明需要学员补充的用户场景、数据边界或交付方式..."
                        className="flex-1 min-w-[220px] rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-white"
                      />
                      <button
                        type="button"
                        disabled={propBusy}
                        onClick={() => void handleClarifyProposal(selectedProposal.id)}
                        className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-3.5 py-2 font-semibold text-amber-200 cursor-pointer"
                      >
                        退回补充
                      </button>
                    </div>
                  </div>

                  {/* Teacher Confirmation & Push Form */}
                  <div className="space-y-4 border-t border-white/10 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-emerald-300">
                        确认并推送正式知识包到学员账户（v{selectedProposal.confirmedVersion + 1}）
                      </h3>
                      {selectedProposal.confirmedVersion >= 1 && (
                        <span className="text-[11px] text-cyan-200">
                          二次修订推送不会覆写学员已创建的工作区 SPEC/Rules
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="font-medium text-slate-300">
                        勾选确认推荐课程模块（数据源自 COURSE_MODULES）：
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {COURSE_MODULES.map((mod) => {
                          const checked = propSelectedModuleIds.includes(mod.id);
                          return (
                            <label
                              key={mod.id}
                              className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 cursor-pointer text-[11px] ${
                                checked
                                  ? "border-emerald-400/60 bg-emerald-500/10 text-emerald-200"
                                  : "border-white/10 bg-black/30 text-slate-400"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setPropSelectedModuleIds((prev) => [...prev, mod.id]);
                                  } else {
                                    setPropSelectedModuleIds((prev) =>
                                      prev.filter((id) => id !== mod.id)
                                    );
                                  }
                                }}
                              />
                              <span className="truncate font-mono">{mod.code}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block font-medium text-slate-300">路径总览摘要：</label>
                      <textarea
                        rows={2}
                        value={propSummaryDraft}
                        onChange={(e) => setPropSummaryDraft(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-black/45 p-2.5 text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block font-medium text-slate-300">
                        教师针对性指导意见（展示在学员定制卡片顶部）：
                      </label>
                      <textarea
                        rows={3}
                        value={propGuidanceNoteDraft}
                        onChange={(e) => setPropGuidanceNoteDraft(e.target.value)}
                        placeholder="写明先从哪一块下手、最需要守住哪条红线边界，以及何时建议来提异步指导..."
                        className="w-full rounded-lg border border-white/15 bg-black/45 p-2.5 text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block font-medium text-slate-300">
                          初始 SPEC 模板建议：
                        </label>
                        <textarea
                          rows={4}
                          value={propSpecDraft}
                          onChange={(e) => setPropSpecDraft(e.target.value)}
                          className="w-full rounded-lg border border-white/15 bg-black/45 p-2.5 font-mono text-[11px] text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block font-medium text-slate-300">
                          初始 Rules 红线提示：
                        </label>
                        <textarea
                          rows={4}
                          value={propRulesDraft}
                          onChange={(e) => setPropRulesDraft(e.target.value)}
                          className="w-full rounded-lg border border-white/15 bg-black/45 p-2.5 font-mono text-[11px] text-white"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={propBusy}
                        onClick={() => void handleConfirmPushProposal(selectedProposal.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-5 py-2.5 font-semibold text-slate-950 hover:bg-emerald-300 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>确认并推送到学员账户</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl border border-white/10 bg-[#0b0f19] text-center text-slate-400">
                  从左侧选择一个定制项目开始审校与推送。
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {cockpitMode === "guidance" && (
        <div className="space-y-5">
          {customCapacity && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-white/10 bg-[#0b0f19] p-4 text-xs">
              <div>
                <div className="font-mono text-[10px] text-slate-400">一期在途队列</div>
                <div className="mt-1 text-base font-bold text-gemini-cyan tabular-nums">
                  {customCapacity.guidanceMetrics.activeQueueCount}
                </div>
                <div className="text-[10px] text-slate-400 tabular-nums">
                  累计总请求 {customCapacity.guidanceMetrics.totalRequests}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-slate-400">已结单 / 取消率</div>
                <div className="mt-1 text-base font-bold text-emerald-300 tabular-nums">
                  {customCapacity.guidanceMetrics.completedCount} 条 · 取消{" "}
                  {customCapacity.guidanceMetrics.cancelRate}%
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-slate-400">平均批复耗时</div>
                <div className="mt-1 text-base font-bold text-white tabular-nums">
                  {customCapacity.guidanceMetrics.avgResponseLatencyMinutes !== null
                    ? `${customCapacity.guidanceMetrics.avgResponseLatencyMinutes} 分钟`
                    : "暂无结单样本"}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-slate-400">二/三期扩展门控</div>
                <div className="mt-1 text-[11px] leading-relaxed text-slate-200">
                  {customCapacity.phaseReadiness.phase2Ready
                    ? "容量健康（二期候选就绪）"
                    : "需先消化在途队列"}
                </div>
              </div>
            </div>
          )}

          {guidanceMsg && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs ${
                guidanceMsg.ok
                  ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                  : "border-rose-400/40 bg-rose-500/10 text-rose-200"
              }`}
            >
              {guidanceMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 space-y-2.5">
              <div className="font-semibold text-white">
                学员指导与预约队列 ({staffGuidanceQueue.length})
              </div>
              <p className="text-[11px] text-slate-400">
                支持异步文字点评、里程碑审校与 1 对 1 预约回复；提交后自动标为 completed 并通知学员。
              </p>
              {staffGuidanceQueue.length === 0 ? (
                <div className="p-5 rounded-xl border border-white/10 bg-[#0b0f19] text-slate-400">
                  当前暂无异步指导请求。
                </div>
              ) : (
                staffGuidanceQueue.map((req) => {
                  const active = selectedGuidance?.id === req.id;
                  return (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => {
                        setSelectedGuidance(req);
                        setGuidanceReplyDraft(req.teacherReplyMarkdown || "");
                        setGuidanceMsg(null);
                      }}
                      className={`w-full text-left p-4 rounded-xl border cursor-pointer space-y-1.5 transition-colors ${
                        active
                          ? "border-emerald-400 bg-emerald-500/10"
                          : "border-white/10 bg-[#0b0f19] hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-emerald-300 font-semibold">
                          {GUIDANCE_MODE_LABELS[req.guidanceMode] || "异步文字点评"} ·{" "}
                          {GUIDANCE_STATUS_LABELS[req.status]}
                        </span>
                        <span className="text-slate-400">{req.moduleId.toUpperCase()}</span>
                      </div>
                      <div className="font-bold text-white text-sm">{req.title}</div>
                      <div className="text-[11px] text-slate-400">
                        学员：{req.learnerName || req.learnerEmail || `#${req.userId}`}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-8">
              {selectedGuidance ? (
                <div className="p-6 rounded-2xl border border-white/12 bg-[#0b0f19] space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <div className="font-mono text-[11px] text-emerald-300">
                        {GUIDANCE_MODE_LABELS[selectedGuidance.guidanceMode] || "异步文字点评"} · #
                        {selectedGuidance.id} · {selectedGuidance.moduleId.toUpperCase()} ·{" "}
                        {selectedGuidance.learnerName || selectedGuidance.learnerEmail}
                      </div>
                      <h2 className="text-lg font-bold text-white mt-0.5">
                        {selectedGuidance.title}
                      </h2>
                      <div className="mt-1 flex flex-wrap gap-3 text-[11px] font-mono text-slate-400 tabular-nums">
                        <span>提交：{new Date(selectedGuidance.createdAt).toLocaleString("zh-CN")}</span>
                        {selectedGuidance.claimedAt && (
                          <span>认领：{new Date(selectedGuidance.claimedAt).toLocaleString("zh-CN")}</span>
                        )}
                        {selectedGuidance.firstRespondedAt && (
                          <span>
                            结单：{new Date(selectedGuidance.firstRespondedAt).toLocaleString("zh-CN")}
                          </span>
                        )}
                      </div>
                    </div>
                    {(selectedGuidance.status === "pending" ||
                      selectedGuidance.status === "in_review") && (
                      <button
                        type="button"
                        disabled={guidanceBusy}
                        onClick={() => void handleClaimGuidance(selectedGuidance.id)}
                        className="rounded-lg border border-gemini-cyan/40 bg-gemini-cyan/10 px-3 py-1.5 text-xs font-semibold text-gemini-cyan cursor-pointer"
                      >
                        {selectedGuidance.claimedByName
                          ? `已认领（${selectedGuidance.claimedByName}）`
                          : "认领处理"}
                      </button>
                    )}
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/35 p-4 space-y-2">
                    <div className="font-mono text-[11px] text-slate-400">学员卡点问题描述：</div>
                    <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {selectedGuidance.blockerQuestion}
                    </p>
                    <div className="font-mono text-[11px] text-slate-400 pt-2">学员已尝试思路：</div>
                    <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {selectedGuidance.learnerAttempt}
                    </p>
                    {selectedGuidance.contextSnapshot && (
                      <div className="pt-2 text-[11px] text-cyan-200">
                        上下文摘要：{selectedGuidance.contextSnapshot}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="block font-semibold text-white">
                        {selectedGuidance.guidanceMode === "milestone_gate"
                          ? "里程碑审校结论与整改要点（Markdown）："
                          : selectedGuidance.guidanceMode === "live_1on1"
                          ? "1 对 1 预约档期确认与会前准备（Markdown）："
                          : "老师单轮异步文字点评（Markdown）："}
                      </label>
                      {selectedGuidance.guidanceMode === "milestone_gate" && (
                        <button
                          type="button"
                          onClick={() =>
                            setGuidanceReplyDraft(
                              "【审校结论：通过 / 需补测后复审】\n\n1. 已核验达标项：\n2. 遗留风险与边界检查：\n3. 下一阶段建议："
                            )
                          }
                          className="text-[11px] text-sky-300 hover:underline cursor-pointer"
                        >
                          填入里程碑审校模板
                        </button>
                      )}
                      {selectedGuidance.guidanceMode === "live_1on1" && (
                        <button
                          type="button"
                          onClick={() =>
                            setGuidanceReplyDraft(
                              "【已确认连线时间（北京时间）】\n【会议方式 / 链接】\n【连线前请先准备】1. 可运行的最小复现仓库；2. 当前 SPEC 与卡点日志"
                            )
                          }
                          className="text-[11px] text-violet-300 hover:underline cursor-pointer"
                        >
                          填入连线预约确认模板
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={6}
                      value={guidanceReplyDraft}
                      onChange={(e) => setGuidanceReplyDraft(e.target.value)}
                      placeholder="1. 问题根因定位...\n2. 推荐对照模块与红线检查...\n3. 下一步最小可验证动作..."
                      className="w-full rounded-xl border border-white/15 bg-black/45 p-3 text-xs text-white"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={guidanceBusy || selectedGuidance.status === "cancelled"}
                        onClick={() => void handleReplyGuidance(selectedGuidance.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-5 py-2.5 font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>
                          {selectedGuidance.status === "completed"
                            ? "更新异步回复内容"
                            : "提交点评并完成结单"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl border border-white/10 bg-[#0b0f19] text-center text-slate-400">
                  从左侧选择一个异步指导请求查看详情并回复。
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {cockpitMode === "lecture-patches" && (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl border border-sky-200 bg-white space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] text-sky-700 font-semibold">
                  LECTUREMD v2.2 · EVIDENCE PATCH &amp; BUNDLE HASH LOCK
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mt-0.5">
                  模块化讲义六门禁校验、原书坐标证据补丁与班级版本锁
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  此处仅教研账号可见原书裁切坐标编号（bboxCropId）与证据差异补丁，不会泄漏给学生终端或 MCP 导出流。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="选择课程模块"
                  value={lecturePatchModuleId}
                  onChange={(e) => setLecturePatchModuleId(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 font-mono"
                >
                  {COURSE_MODULES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.code} · {m.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => void loadLecturePatchBundle(lecturePatchModuleId)}
                  disabled={lecturePatchLoading}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                >
                  {lecturePatchLoading ? "校验中..." : "重新校验六道门禁"}
                </button>
              </div>
            </div>

            {lecturePatchBundleHash && (
              <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-slate-700">
                  当前 Git 编译 BundleHash：<strong className="text-slate-900">{lecturePatchBundleHash}</strong>
                </span>
                <span className="text-[11px] text-slate-500">
                  共 {lectureComplianceGates.filter((g) => g.passed).length}/{lectureComplianceGates.length} 项门禁通过
                </span>
              </div>
            )}

            {lecturePinMsg && (
              <div className="px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                {lecturePinMsg}
              </div>
            )}
          </div>

          {/* 6 Compliance Gates */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {lectureComplianceGates.map((gate) => (
              <div
                key={gate.id}
                className={`p-3.5 rounded-2xl border space-y-1.5 ${
                  gate.passed
                    ? "bg-emerald-50/70 border-emerald-200"
                    : "bg-rose-50/80 border-rose-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">{gate.label}</span>
                  <span
                    className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      gate.passed
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {gate.passed ? "PASS" : "FAIL"}
                  </span>
                </div>
                {gate.details.length > 0 && (
                  <ul className="text-[11px] text-slate-700 space-y-0.5 list-disc pl-4">
                    {gate.details.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          {/* Evidence Patch Cards */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900">
                Co-Thinking 原书证据补丁卡 ({lectureEvidencePatches.length})
              </h4>
              <span className="text-[11px] text-slate-500 font-mono">
                Instructor-Only bboxCropId Provenance
              </span>
            </div>

            {lectureEvidencePatches.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 text-center">
                当前模块暂无待审证据补丁记录。
              </div>
            ) : (
              <div className="space-y-3">
                {lectureEvidencePatches.map((patch) => (
                  <div
                    key={patch.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-mono text-[11px] text-slate-700">
                        slot: <strong>{patch.slotBlockId}</strong> · book:{" "}
                        <strong>{patch.bookId}</strong> · p.{patch.pageNumbers.join(", ")} ·{" "}
                        <span className="text-amber-700">bbox: {patch.bboxCropId}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full font-mono text-[10px] bg-white border border-slate-200 text-slate-700">
                        {patch.status}
                      </span>
                    </div>
                    <div className="text-slate-800">
                      <span className="font-semibold">当前断言：</span>
                      {patch.currentFactAssertion}
                    </div>
                    <div className="text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                      <span className="font-semibold text-slate-700">原书摘录：</span>
                      {patch.bookExcerpt}
                    </div>
                    {patch.suggestedPatchDiff && (
                      <pre className="p-2.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto">
                        {patch.suggestedPatchDiff}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cohort Pin Upgrade Controls */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
            <h4 className="text-sm font-semibold text-slate-900">
              在读班级 BundleHash 版本锁管理
            </h4>
            <p className="text-xs text-slate-600">
              为保证学期内讲义结构稳定，已绑定版本的班级默认保持原快照；点击升级将把当前模块或全套模块更新至最新 Git 编译 Hash。
            </p>
            {(data?.cohorts ?? []).length === 0 ? (
              <div className="text-xs text-slate-500">当前账号名下暂无班级记录。</div>
            ) : (
              <div className="space-y-2">
                {(data?.cohorts ?? []).map((cohort) => (
                  <div
                    key={cohort.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">{cohort.title}</span>{" "}
                      <span className="font-mono text-[11px] text-slate-500">
                        ({cohort.code} · {cohort.learnerCount} 名学员)
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          void upgradeCohortLecturePinApi(cohort.id, lecturePatchModuleId)
                            .then((res) =>
                              setLecturePinMsg(
                                `班级 ${cohort.code} 的 ${lecturePatchModuleId.toUpperCase()} 版本锁已更新为 ${res.pinnedBundleHashMap[lecturePatchModuleId] || "最新 Hash"}。`
                              )
                            )
                            .catch((err) =>
                              setLecturePinMsg(
                                err instanceof Error ? err.message : "更新班级版本锁失败"
                              )
                            );
                        }}
                        className="px-3 py-1.5 rounded-lg bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 cursor-pointer"
                      >
                        升级 {lecturePatchModuleId.toUpperCase()} 至最新 Hash
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void upgradeCohortLecturePinApi(cohort.id)
                            .then((res) =>
                              setLecturePinMsg(
                                `班级 ${cohort.code} 的全套讲义 (${Object.keys(res.pinnedBundleHashMap).length} 个模块) 已锁定到当前 Git Hash。`
                              )
                            )
                            .catch((err) =>
                              setLecturePinMsg(
                                err instanceof Error ? err.message : "全量升级班级版本锁失败"
                              )
                            );
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold text-xs hover:bg-slate-100 cursor-pointer"
                      >
                        全量升级 14 模块 Hash
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {cockpitMode === "internal-docs" && (
        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div className="text-[11px] font-mono font-semibold text-rose-700">
                INSTRUCTOR &amp; ADMIN ONLY · 严禁对外分发
              </div>
              <h2 className="text-base font-bold text-slate-900">
                内部控制面架构手册与 U00–U10 教研母库索引
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {internalDocs.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedInternalDocId(doc.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    selectedInternalDocId === doc.id
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {doc.title}
                </button>
              ))}
            </div>
          </div>

          {internalDocsLoading && (
            <div className="text-xs text-slate-500 py-6 text-center">
              正在从受保护服务端端点加载内部教研文档...
            </div>
          )}
          {internalDocsError && (
            <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-700">
              {internalDocsError}
            </div>
          )}
          {!internalDocsLoading &&
            !internalDocsError &&
            internalDocs
              .filter((d) => d.id === selectedInternalDocId)
              .map((doc) => (
                <div key={doc.id} className="space-y-3">
                  <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-900">
                    {doc.audienceNotice}（来源：`{doc.filename}`）
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-4 leading-relaxed max-h-[620px] overflow-auto">
                    {doc.contentMarkdown}
                  </pre>
                </div>
              ))}
        </div>
      )}

      <BlogImportStudioModal
        open={blogStudioOpen}
        isStaff={Boolean(session?.isAdmin || session?.isInstructorOrTa)}
        initialPost={editingBlogPost}
        onClose={() => {
          setBlogStudioOpen(false);
          setEditingBlogPost(null);
        }}
        onImportedOrSaved={(savedPosts) => {
          setContentMsg(`已保存/导入 ${savedPosts.length} 篇专栏文章并同步 GEO/SEO 索引。`);
          setBlogStudioOpen(false);
          setEditingBlogPost(null);
          void fetchBlogPostsApi({ includeDrafts: true })
            .then((res) => setCockpitBlogPosts(res.posts))
            .catch(() => null);
        }}
      />
    </div>
  );
}
