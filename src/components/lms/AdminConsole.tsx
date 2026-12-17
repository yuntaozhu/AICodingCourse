import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Ban,
  CalendarPlus,
  CheckCircle2,
  Clock,
  CreditCard,
  GitCompare,
  KeyRound,
  Layers,
  MessageSquare,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { COURSE_MODULES } from "@/data/courseCurriculum";
import { STAGE4_PILOT_MILESTONE_PRESETS } from "@/data/pilotMetrics";
import { parseInquiryAttribution } from "@/website/shared/hooks/useInquiryForm";
import {
  adminAssignInstructorApi,
  adminCancelOrderApi,
  adminConfirmOrderApi,
  adminCreateCohortApi,
  adminCreateMilestoneApi,
  adminCreateRedeemCodeApi,
  adminEnrollLearnerApi,
  adminGrantEntitlementApi,
  adminRevokeEntitlementApi,
  adminUpdateInquiryStatusApi,
  adminUpdateRole,
  fetchAdminOverview,
  fetchAdminPilotMetricsApi,
  type AdminOverviewResponse,
  type AdminPilotMetrics,
} from "@/lib/apiClient";
import { useNativeConfirm } from "@/shared/ui/useNativeConfirm";

export default function AdminConsole() {
  const { session, refreshSession } = useAuth();
  const { confirm, dialog: confirmDialog } = useNativeConfirm();
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [pilotMetrics, setPilotMetrics] = useState<AdminPilotMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // 用户检索（基于 overview.users，本地过滤）
  const [userQuery, setUserQuery] = useState("");

  // 官网线索筛选
  const [inqStatusFilter, setInqStatusFilter] = useState<"" | "new" | "contacted" | "closed">("");
  const [inqTypeFilter, setInqTypeFilter] = useState("");
  const [inqSourceFilter, setInqSourceFilter] = useState("");
  const [inqFromDate, setInqFromDate] = useState("");
  const [inqToDate, setInqToDate] = useState("");
  const [inqQuery, setInqQuery] = useState("");

  // Forms
  const [roleEmail, setRoleEmail] = useState("");
  const [roleName, setRoleName] = useState<"learner" | "ta" | "instructor" | "admin">(
    "instructor"
  );
  const [grantEmail, setGrantEmail] = useState("");
  const [grantProductId, setGrantProductId] = useState<number>(0);
  const [grantCohortId, setGrantCohortId] = useState<string>("");
  const [grantDays, setGrantDays] = useState<number>(365);

  const [codePriceId, setCodePriceId] = useState<number>(0);
  const [codeCohortId, setCodeCohortId] = useState<string>("");
  const [codeMaxUses, setCodeMaxUses] = useState<number>(5);

  const [cohortCode, setCohortCode] = useState("");
  const [cohortTitle, setCohortTitle] = useState("");
  const [cohortStart, setCohortStart] = useState("2026-12-01");
  const [cohortEnd, setCohortEnd] = useState("2027-01-15");

  const [assignCohortId, setAssignCohortId] = useState<number>(0);
  const [assignEmail, setAssignEmail] = useState("");
  const [assignRole, setAssignRole] = useState<"instructor" | "ta">("instructor");

  const [enrollCohortId, setEnrollCohortId] = useState<number>(0);
  const [enrollEmail, setEnrollEmail] = useState("");
  const [enrollPath, setEnrollPath] = useState<
    "non-tech" | "indie-dev" | "eng-team" | "cs-student"
  >("indie-dev");

  const [msCohortId, setMsCohortId] = useState<number>(0);
  const [msTitle, setMsTitle] = useState("");
  const [msModuleId, setMsModuleId] = useState("m3");
  const [msDueDate, setMsDueDate] = useState("2026-12-15");

  const loadOverview = async () => {
    setLoading(true);
    try {
      const [res, metricsRes] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminPilotMetricsApi().catch(() => null),
      ]);
      setData(res);
      if (metricsRes) {
        setPilotMetrics(metricsRes.metrics);
      }
      if (res.products[0] && grantProductId === 0) setGrantProductId(res.products[0].id);
      if (res.prices[0] && codePriceId === 0) setCodePriceId(res.prices[0].id);
      if (res.cohorts[0]) {
        if (assignCohortId === 0) setAssignCohortId(res.cohorts[0].id);
        if (enrollCohortId === 0) setEnrollCohortId(res.cohorts[0].id);
        if (msCohortId === 0) setMsCohortId(res.cohorts[0].id);
      }
    } catch (err) {
      setStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : "加载教务后台失败。",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.isAdmin) {
      void loadOverview();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.isAdmin]);

  if (!session?.isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center text-xs text-slate-700">
        当前账号不具备管理员（admin）权限。
      </div>
    );
  }

  const runAction = async (
    fn: () => Promise<unknown>,
    okText: string,
    options?: { preserveStatusMsg?: boolean; confirm?: string }
  ) => {
    // 忙碌守卫：任何写操作进行中，拒绝并发的第二次点击。
    if (busy) return;
    // 危险操作二次确认（NativeDialog，替代 window.confirm）。
    if (options?.confirm && !(await confirm(options.confirm, { title: "危险操作确认" }))) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      await fn();
      if (!options?.preserveStatusMsg) {
        setStatusMsg({ ok: true, text: okText });
      }
      await loadOverview();
      await refreshSession();
    } catch (err) {
      setStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : "操作失败。",
      });
    } finally {
      setBusy(false);
    }
  };

  // ---- 用户检索 ----
  const normalizedUserQuery = userQuery.trim().toLowerCase();
  const matchedUsers = (data?.users ?? [])
    .filter(
      (u) =>
        !normalizedUserQuery ||
        u.email.toLowerCase().includes(normalizedUserQuery) ||
        (u.displayName || "").toLowerCase().includes(normalizedUserQuery) ||
        String(u.id) === normalizedUserQuery
    )
    .slice(0, 8);
  const pickUser = (email: string) => {
    setRoleEmail(email);
    setGrantEmail(email);
    setAssignEmail(email);
    setEnrollEmail(email);
    setStatusMsg({ ok: true, text: `已将 ${email} 填入角色 / 权益 / 指派 / 分班表单。` });
  };
  const currentUserEmail = (session?.user?.email || "").toLowerCase();

  // ---- 线索筛选 ----
  const inquiryRows = (data?.inquiries ?? []).map((inq) => {
    const attr = parseInquiryAttribution(inq.message);
    let sourcePage = attr.sourcePage;
    let body = attr.body;
    if (!sourcePage) {
      // 兼容改造前的旧前缀。
      const legacy = /^\[(团队内训专页|青少年\/竞赛方向)\]\s*/.exec(inq.message);
      if (legacy) {
        sourcePage = legacy[1] === "团队内训专页" ? "teams-landing(旧)" : "teens-landing(旧)";
        body = inq.message.slice(legacy[0].length);
      }
    }
    return { inq, sourcePage: sourcePage || "unknown", trackTab: attr.trackTab, body };
  });
  const inquirySourceOptions = Array.from(new Set(inquiryRows.map((r) => r.sourcePage))).sort();
  const inquiryTypeOptions = Array.from(new Set(inquiryRows.map((r) => r.inq.inquiryType))).sort();
  const inqQ = inqQuery.trim().toLowerCase();
  const filteredInquiryRows = inquiryRows.filter(({ inq, sourcePage, body }) => {
    if (inqStatusFilter && inq.status !== inqStatusFilter) return false;
    if (inqTypeFilter && inq.inquiryType !== inqTypeFilter) return false;
    if (inqSourceFilter && sourcePage !== inqSourceFilter) return false;
    const day = inq.createdAt.slice(0, 10);
    if (inqFromDate && day < inqFromDate) return false;
    if (inqToDate && day > inqToDate) return false;
    if (inqQ) {
      const hay = `${inq.name} ${inq.contact} ${inq.organization} ${body}`.toLowerCase();
      if (!hay.includes(inqQ)) return false;
    }
    return true;
  });
  const inqFilterActive = Boolean(
    inqStatusFilter || inqTypeFilter || inqSourceFilter || inqFromDate || inqToDate || inqQ
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 text-xs">
      <div className="p-5 rounded-2xl border border-amber-300 bg-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-[11px] text-amber-700">
            ADMINISTRATION · ROLES · ENTITLEMENTS · COHORTS
          </div>
          <h1 className="text-xl font-bold text-slate-900">教务运营与账号权限后台</h1>
          <p className="text-slate-600">
            管理用户角色、人工开通/退款回收课程权益、生成兑换码、开班指派带班老师及处理官网咨询线索。
          </p>
        </div>
        {data && (
          <div className="flex flex-wrap gap-3 font-mono text-[11px] tabular-nums text-slate-700">
            <span>用户 {data.users.length}</span>
            <span>·</span>
            <span>订单 {data.orders.length}</span>
            <span>·</span>
            <span>权益 {data.entitlements.length}</span>
            <span>·</span>
            <span>班期 {data.cohorts.length}</span>
            <span>·</span>
            <span>咨询线索 {data.inquiries.length}</span>
          </div>
        )}
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-xl border ${
            statusMsg.ok
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border-rose-300 bg-rose-50 text-rose-800"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {loading && !data ? (
        <div className="p-8 text-center text-slate-600">正在加载教务数据...</div>
      ) : (
        data && (
          <div className="space-y-6">
            {pilotMetrics && (
              <section className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      小班试点量化指标与课程演进决策台
                    </h2>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      严格汇总自真实数据库记录（无数据样本时显示 —，不生成估算或模拟数值）
                    </p>
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-slate-600">
                    工作区 {pilotMetrics.totalWorkspaces} · 提交 {pilotMetrics.totalSubmissions} · 人工审校{" "}
                    {pilotMetrics.totalReviews}
                  </span>
                </div>

                {/* Top 6 Platform Baseline Metrics */}
                <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono tabular-nums">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[11px] text-slate-600">项目工作区 / 已交付</dt>
                    <dd className="text-base font-bold text-slate-900 mt-0.5">
                      {pilotMetrics.totalWorkspaces} / {pilotMetrics.completedProjects}
                    </dd>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[11px] text-slate-600">作业人工通过率</dt>
                    <dd className="text-base font-bold text-emerald-700 mt-0.5">
                      {pilotMetrics.submissionPassRatePct}% ({pilotMetrics.approvedSubmissions}/
                      {pilotMetrics.totalSubmissions})
                    </dd>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[11px] text-slate-600">静态门禁阻断率</dt>
                    <dd className="text-base font-bold text-amber-700 mt-0.5">
                      {pilotMetrics.staticBlockRatePct}% ({pilotMetrics.blockedAudits}/
                      {pilotMetrics.totalAudits})
                    </dd>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[11px] text-slate-600">标准化 Eval 通过</dt>
                    <dd className="text-base font-bold text-sky-700 mt-0.5">
                      {pilotMetrics.passedEvalRuns} / {pilotMetrics.totalEvalRuns}
                    </dd>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[11px] text-slate-600">认证 Exam 完考/通过</dt>
                    <dd className="text-base font-bold text-slate-900 mt-0.5">
                      {pilotMetrics.completedExams} / {pilotMetrics.passedExams}
                    </dd>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[11px] text-slate-600">Tutor / 预审调用</dt>
                    <dd className="text-base font-bold text-violet-800 mt-0.5">
                      {pilotMetrics.tutorCalls} / {pilotMetrics.prereviewCalls}
                    </dd>
                  </div>
                </dl>

                {/* Stage 4: 5 Core Pre-Pilot Metrics */}
                {pilotMetrics.stage4 && (
                  <div className="pt-4 border-t border-slate-200 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-semibold text-slate-900">
                        Stage 4 五项核心试点度量（首次产出、证据完整度、失败修复、判断迁移、导师反馈）
                      </h3>
                      <span className="text-[11px] text-slate-600 font-mono tabular-nums">
                        待导师人工复核 {pilotMetrics.stage4.reviewTurnaround.pendingReviewCount} 份
                      </span>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 tabular-nums">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <dt className="text-[11px] text-slate-600">1. 首次产出时间</dt>
                        <dd className="font-mono text-base font-bold text-slate-900">
                          {pilotMetrics.stage4.timeToFirstOutput.avgHours !== null
                            ? `${pilotMetrics.stage4.timeToFirstOutput.avgHours}h`
                            : "—"}
                        </dd>
                        <div className="text-[11px] text-slate-600 font-mono">
                          中位数{" "}
                          {pilotMetrics.stage4.timeToFirstOutput.medianHours !== null
                            ? `${pilotMetrics.stage4.timeToFirstOutput.medianHours}h`
                            : "—"}{" "}
                          · 样本 {pilotMetrics.stage4.timeToFirstOutput.sampleCount}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <dt className="text-[11px] text-slate-600">2. 证据完整度均值</dt>
                        <dd className="font-mono text-base font-bold text-emerald-700">
                          {pilotMetrics.stage4.evidenceCompleteness.avgScorePct !== null
                            ? `${pilotMetrics.stage4.evidenceCompleteness.avgScorePct}%`
                            : "—"}
                        </dd>
                        <div className="text-[11px] text-slate-600 font-mono">
                          全齐备 {pilotMetrics.stage4.evidenceCompleteness.fullComplianceCount}/
                          {pilotMetrics.stage4.evidenceCompleteness.sampleCount}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <dt className="text-[11px] text-slate-600">3. 测试/门禁失败修复率</dt>
                        <dd className="font-mono text-base font-bold text-sky-700">
                          {pilotMetrics.stage4.failureFixRate.fixRatePct !== null
                            ? `${pilotMetrics.stage4.failureFixRate.fixRatePct}%`
                            : "—"}
                        </dd>
                        <div className="text-[11px] text-slate-600 font-mono">
                          已修复 {pilotMetrics.stage4.failureFixRate.resolvedFailureEpisodes}/
                          {pilotMetrics.stage4.failureFixRate.totalFailureEpisodes} 次失败事件
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <dt className="text-[11px] text-slate-600">4. 设计判断迁移情况</dt>
                        <dd className="font-mono text-base font-bold text-violet-800">
                          {pilotMetrics.stage4.patternJudgmentTransfer.transferRatePct !== null
                            ? `${pilotMetrics.stage4.patternJudgmentTransfer.transferRatePct}%`
                            : "—"}
                        </dd>
                        <div className="text-[11px] text-slate-600 font-mono">
                          理由说明率{" "}
                          {pilotMetrics.stage4.patternJudgmentTransfer.rationaleDocumentedRatePct !==
                          null
                            ? `${pilotMetrics.stage4.patternJudgmentTransfer.rationaleDocumentedRatePct}%`
                            : "—"}{" "}
                          · 试点 {pilotMetrics.stage4.patternJudgmentTransfer.pilotLearnerCount} 人
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <dt className="text-[11px] text-slate-600">5. 导师反馈周期</dt>
                        <dd className="font-mono text-base font-bold text-amber-700">
                          {pilotMetrics.stage4.reviewTurnaround.avgHours !== null
                            ? `${pilotMetrics.stage4.reviewTurnaround.avgHours}h`
                            : "—"}
                        </dd>
                        <div className="text-[11px] text-slate-600 font-mono">
                          中位数{" "}
                          {pilotMetrics.stage4.reviewTurnaround.medianHours !== null
                            ? `${pilotMetrics.stage4.reviewTurnaround.medianHours}h`
                            : "—"}{" "}
                          · 已审 {pilotMetrics.stage4.reviewTurnaround.sampleCount}
                        </div>
                      </div>
                    </dl>

                    {/* Dual-Project Pilot Comparison + Expansion Gate */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
                      {[
                        pilotMetrics.stage4.pilotProjectTracks.realBusiness,
                        pilotMetrics.stage4.pilotProjectTracks.generalAgent,
                      ].map((track) => (
                        <div
                          key={track.slug}
                          className="lg:col-span-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
                            <span className="inline-flex items-center gap-1.5 text-slate-800 font-medium">
                              <Layers className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                              <span>{track.categoryLabel}</span>
                            </span>
                            <span className="font-mono uppercase">{track.targetModuleId}</span>
                          </div>
                          <div className="text-xs font-semibold text-slate-900">{track.label}</div>
                          <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1 font-mono text-[11px] tabular-nums text-slate-700">
                            <div>
                              工作区 / 交付：
                              <span className="text-slate-900 font-semibold">
                                {track.workspaceCount} / {track.completedCount}
                              </span>
                            </div>
                            <div>
                              提交 / 通过：
                              <span className="text-emerald-700 font-semibold">
                                {track.submissionCount} / {track.approvedCount}
                              </span>
                            </div>
                            <div>
                              Eval 通过率：
                              <span className="text-sky-700 font-semibold">
                                {track.evalPassRatePct !== null ? `${track.evalPassRatePct}%` : "—"}
                              </span>
                            </div>
                            <div>
                              证据完整度：
                              <span className="text-slate-900 font-semibold">
                                {track.avgCompletenessPct !== null
                                  ? `${track.avgCompletenessPct}%`
                                  : "—"}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}

                      <div className="lg:col-span-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-900">
                          {pilotMetrics.stage4.iterationDecision.curriculumExpansionStatus ===
                          "ready_to_expand" ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          ) : pilotMetrics.stage4.iterationDecision.curriculumExpansionStatus ===
                            "keep_piloting" ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                          )}
                          <span>
                            {pilotMetrics.stage4.iterationDecision.curriculumExpansionLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-700">
                          <GitCompare className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                          <span>
                            Runner 演进：
                            {pilotMetrics.stage4.iterationDecision.automationRunnerLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-700 leading-relaxed">
                          {pilotMetrics.stage4.iterationDecision.summaryRationale}
                        </p>
                        <ul className="space-y-1 pt-1 border-t border-slate-200 text-[11px] text-slate-600">
                          {pilotMetrics.stage4.iterationDecision.nextRecommendedActions
                            .slice(0, 2)
                            .map((act, idx) => (
                              <li key={idx}>· {act}</li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* User directory search: 避免手输邮箱出错，一键填入下方各表单 */}
            <datalist id="admin-user-emails">
              {data.users.slice(0, 300).map((u) => (
                <option key={u.id} value={u.email}>
                  {u.displayName}
                </option>
              ))}
            </datalist>
            <section className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-sky-700" />
                  <span>用户检索（共 {data.users.length} 个账号）</span>
                </div>
                <input
                  type="search"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="按邮箱 / 昵称 / 用户 ID 搜索"
                  className="w-full sm:w-72 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
              </div>
              {matchedUsers.length === 0 ? (
                <div className="text-slate-600">没有匹配的用户。</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {matchedUsers.map((u) => (
                    <div
                      key={u.id}
                      className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-slate-900 font-medium truncate">{u.email}</div>
                        <div className="font-mono text-[10px] text-slate-600">
                          #{u.id} · {u.displayName || "（无昵称）"} ·{" "}
                          {u.roles.length > 0 ? u.roles.join("/") : "learner"} ·{" "}
                          {u.createdAt.slice(0, 10)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => pickUser(u.email)}
                        className="px-2.5 py-1 rounded border border-sky-300 bg-sky-50 text-sky-700 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        选用此账号
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {data.users.length > matchedUsers.length && !normalizedUserQuery && (
                <div className="text-[11px] text-slate-600">仅显示前 8 个，输入关键字缩小范围。</div>
              )}
            </section>

            {/* Row 1: Role grant + Entitlement grant + Redeem code generator */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Role Assignment */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                <div className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-sky-700" />
                  <span>用户角色授权 / 回收</span>
                </div>
                <input
                  type="email"
                  value={roleEmail}
                  onChange={(e) => setRoleEmail(e.target.value)}
                  list="admin-user-emails"
                  placeholder="已登录用户的邮箱"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
                <select
                  value={roleName}
                  onChange={(e) =>
                    setRoleName(e.target.value as "learner" | "ta" | "instructor" | "admin")
                  }
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  <option value="instructor">instructor（带班讲师）</option>
                  <option value="ta">ta（助教）</option>
                  <option value="admin">admin（教务管理员）</option>
                  <option value="learner">learner（普通学员）</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy || !roleEmail.trim()}
                    onClick={() =>
                      void runAction(
                        () =>
                          adminUpdateRole({
                            email: roleEmail.trim(),
                            role: roleName,
                            action: "add",
                          }),
                        `已为用户授予 ${roleName} 角色。`,
                        roleName === "admin"
                          ? {
                              confirm: `将授予 ${roleEmail.trim()} 管理员（admin）权限，该账号可操作全部教务与权益数据。确认继续？`,
                            }
                          : undefined
                      )
                    }
                    className="py-2 rounded-lg bg-sky-700 text-white font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    授予角色
                  </button>
                  <button
                    type="button"
                    disabled={busy || !roleEmail.trim()}
                    onClick={() =>
                      void runAction(
                        () =>
                          adminUpdateRole({
                            email: roleEmail.trim(),
                            role: roleName,
                            action: "remove",
                          }),
                        `已移除 ${roleName} 角色。`,
                        {
                          confirm:
                            roleName === "admin" && roleEmail.trim().toLowerCase() === currentUserEmail
                              ? `你正在移除【自己】的管理员权限，操作后将无法再访问本后台。确认继续？`
                              : `将移除 ${roleEmail.trim()} 的 ${roleName} 角色。确认继续？`,
                        }
                      )
                    }
                    className="py-2 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    移除角色
                  </button>
                </div>
              </div>

              {/* Manual Entitlement Grant */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                <div className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>人工开通课程权益</span>
                </div>
                <input
                  type="email"
                  value={grantEmail}
                  onChange={(e) => setGrantEmail(e.target.value)}
                  list="admin-user-emails"
                  placeholder="学员邮箱"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
                <select
                  value={grantProductId}
                  onChange={(e) => setGrantProductId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  {data.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={grantCohortId}
                    onChange={(e) => setGrantCohortId(e.target.value)}
                    className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                  >
                    <option value="">不绑定班级</option>
                    {data.cohorts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={1095}
                    value={grantDays}
                    onChange={(e) => setGrantDays(Number(e.target.value))}
                    className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                    title="有效天数"
                  />
                </div>
                <button
                  type="button"
                  disabled={
                    busy ||
                    !grantEmail.trim() ||
                    !grantProductId ||
                    !Number.isInteger(grantDays) ||
                    grantDays < 1 ||
                    grantDays > 1095
                  }
                  onClick={() =>
                    void runAction(
                      () =>
                        adminGrantEntitlementApi({
                          email: grantEmail.trim(),
                          productId: grantProductId,
                          durationDays: grantDays,
                          cohortId: grantCohortId ? Number(grantCohortId) : undefined,
                        }),
                      "已成功开通账号权益。",
                      {
                        confirm: `确认为 ${grantEmail.trim()} 人工开通 ${grantDays} 天权益？该操作不经过支付流程。`,
                      }
                    )
                  }
                  className="w-full py-2 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  确认开通权益
                </button>
              </div>

              {/* Generate Redeem Code */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                <div className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-violet-700" />
                  <span>批量生成兑换码</span>
                </div>
                <select
                  value={codePriceId}
                  onChange={(e) => setCodePriceId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  {data.prices.map((pr) => {
                    const prod = data.products.find((p) => p.id === pr.productId);
                    return (
                      <option key={pr.id} value={pr.id}>
                        {prod?.title} · {pr.label} ({pr.durationDays}d)
                      </option>
                    );
                  })}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={codeCohortId}
                    onChange={(e) => setCodeCohortId(e.target.value)}
                    className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                  >
                    <option value="">纯自助权益</option>
                    {data.cohorts.map((c) => (
                      <option key={c.id} value={c.id}>
                        附带入班：{c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={codeMaxUses}
                    onChange={(e) => setCodeMaxUses(Number(e.target.value))}
                    className="px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                    title="最大可用次数"
                  />
                </div>
                <button
                  type="button"
                  disabled={
                    busy ||
                    !codePriceId ||
                    !Number.isInteger(codeMaxUses) ||
                    codeMaxUses < 1 ||
                    codeMaxUses > 500
                  }
                  onClick={() => {
                    const selectedPrice = data.prices.find((p) => p.id === codePriceId);
                    if (!selectedPrice) return;
                    void runAction(
                      async () => {
                        const res = await adminCreateRedeemCodeApi({
                          productId: selectedPrice.productId,
                          priceId: selectedPrice.id,
                          cohortId: codeCohortId ? Number(codeCohortId) : undefined,
                          maxUses: codeMaxUses,
                        });
                        const codeText = `新兑换码已生成：${res.redeemCode.code}（可用 ${res.redeemCode.maxUses} 次）`;
                        setStatusMsg({ ok: true, text: codeText });
                        try {
                          await navigator.clipboard.writeText(res.redeemCode.code);
                          setStatusMsg({
                            ok: true,
                            text: `${codeText} · 已复制到剪贴板`,
                          });
                        } catch {
                          // Clipboard may be unavailable; keep code visible in status.
                        }
                      },
                      "新兑换码已生成。",
                      { preserveStatusMsg: true }
                    );
                  }}
                  className="w-full py-2 rounded-lg bg-violet-700 text-white font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  生成兑换码
                </button>
              </div>
            </div>

            {/* Row 2: Cohort Management (Create, Assign Instructor, Enroll Learner) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-2.5">
                <div className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-sky-700" />
                  <span>开设新小班期次 (Cohort)</span>
                </div>
                <input
                  type="text"
                  value={cohortCode}
                  onChange={(e) => setCohortCode(e.target.value)}
                  placeholder="期次编号，如 COHORT-2026-12"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
                <input
                  type="text"
                  value={cohortTitle}
                  onChange={(e) => setCohortTitle(e.target.value)}
                  placeholder="期次名称"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={cohortStart}
                    onChange={(e) => setCohortStart(e.target.value)}
                    className="px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                  />
                  <input
                    type="date"
                    value={cohortEnd}
                    onChange={(e) => setCohortEnd(e.target.value)}
                    className="px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                  />
                </div>
                <button
                  type="button"
                  disabled={
                    busy ||
                    !cohortCode.trim() ||
                    !cohortTitle.trim() ||
                    !cohortStart ||
                    !cohortEnd ||
                    cohortEnd < cohortStart
                  }
                  onClick={() =>
                    void runAction(
                      () =>
                        adminCreateCohortApi({
                          code: cohortCode.trim(),
                          title: cohortTitle.trim(),
                          startDate: cohortStart,
                          endDate: cohortEnd,
                          maxSeats: 25,
                        }),
                      "新班期已创建。"
                    )
                  }
                  className="w-full py-2 rounded-lg bg-slate-800 text-white font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  创建班期
                </button>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-2.5">
                <div className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-violet-700" />
                  <span>指派班级带班老师 / 助教</span>
                </div>
                <select
                  value={assignCohortId}
                  onChange={(e) => setAssignCohortId(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  {data.cohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} · {c.title}
                    </option>
                  ))}
                </select>
                <input
                  type="email"
                  value={assignEmail}
                  onChange={(e) => setAssignEmail(e.target.value)}
                  list="admin-user-emails"
                  placeholder="老师 / 助教账号邮箱"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
                <select
                  value={assignRole}
                  onChange={(e) => setAssignRole(e.target.value as "instructor" | "ta")}
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  <option value="instructor">主讲/指导老师 (instructor)</option>
                  <option value="ta">助教 (ta)</option>
                </select>
                <button
                  type="button"
                  disabled={busy || !assignCohortId || !assignEmail.trim()}
                  onClick={() =>
                    void runAction(
                      () =>
                        adminAssignInstructorApi(assignCohortId, {
                          email: assignEmail.trim(),
                          staffRole: assignRole,
                        }),
                      "已指派带班老师（教师批改台仅对其负责班级可见）。",
                      {
                        confirm: `确认将 ${assignEmail.trim()} 指派为该班期的 ${assignRole}？`,
                      }
                    )
                  }
                  className="w-full py-2 rounded-lg bg-violet-700 text-white font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  确认指派
                </button>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-2.5">
                <div className="font-semibold text-slate-900">学员手动分班</div>
                <select
                  value={enrollCohortId}
                  onChange={(e) => setEnrollCohortId(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  {data.cohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} · {c.title}
                    </option>
                  ))}
                </select>
                <input
                  type="email"
                  value={enrollEmail}
                  onChange={(e) => setEnrollEmail(e.target.value)}
                  list="admin-user-emails"
                  placeholder="学员账号邮箱"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
                <select
                  value={enrollPath}
                  onChange={(e) =>
                    setEnrollPath(
                      e.target.value as "non-tech" | "indie-dev" | "eng-team" | "cs-student"
                    )
                  }
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  <option value="indie-dev">独立开发者 (M13-Eng)</option>
                  <option value="non-tech">产品经理/非技术 (M13-Gov)</option>
                  <option value="eng-team">研发团队 (M13-Eng)</option>
                  <option value="cs-student">高校计算机学生 (M13-Eng)</option>
                </select>
                <button
                  type="button"
                  disabled={busy || !enrollCohortId || !enrollEmail.trim()}
                  onClick={() =>
                    void runAction(
                      () =>
                        adminEnrollLearnerApi(enrollCohortId, {
                          email: enrollEmail.trim(),
                          targetPathId: enrollPath,
                        }),
                      "已完成学员分班。"
                    )
                  }
                  className="w-full py-2 rounded-lg bg-sky-700 text-white font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  加入班级
                </button>
              </div>
            </div>

            {/* Row 2.5: Cohort Milestones & Pending Order Fulfillment */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4 p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-2.5">
                <div className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                  <CalendarPlus className="w-4 h-4 text-emerald-700" />
                  <span>新增班级里程碑任务</span>
                </div>
                <select
                  value={msCohortId}
                  onChange={(e) => setMsCohortId(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  {data.cohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code}（{c.milestones.length} 个里程碑 / {c.enrollments.length} 人）
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={msTitle}
                  onChange={(e) => setMsTitle(e.target.value)}
                  placeholder="里程碑名称，如 Checkpoint 1 · M3 鉴权实战"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={msModuleId}
                    onChange={(e) => setMsModuleId(e.target.value)}
                    className="px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                  >
                    {COURSE_MODULES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={msDueDate}
                    onChange={(e) => setMsDueDate(e.target.value)}
                    className="px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy || (!msCohortId || msTitle.trim().length < 3)}
                    onClick={() =>
                      void runAction(
                        async () => {
                          await adminCreateMilestoneApi(msCohortId, {
                            title: msTitle.trim(),
                            moduleId: msModuleId,
                            dueDate: msDueDate,
                          });
                          setMsTitle("");
                        },
                        "已为该班期新增里程碑节点。"
                      )
                    }
                    className="w-full py-2 px-3 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    添加里程碑
                  </button>
                  <button
                    type="button"
                    disabled={busy || (!msCohortId)}
                    onClick={() =>
                      void runAction(
                        async () => {
                          const baseMs = Date.now();
                          for (const preset of STAGE4_PILOT_MILESTONE_PRESETS) {
                            const due = new Date(baseMs + preset.offsetDays * 86_400_000)
                              .toISOString()
                              .slice(0, 10);
                            await adminCreateMilestoneApi(msCohortId, {
                              title: preset.title,
                              moduleId: preset.moduleId,
                              dueDate: due,
                              sortOrder: preset.sortOrder,
                            });
                          }
                        },
                        "已批量导入 Stage 4 双项目试点（M9/M5/M11/M13-Eng）4 个检查点里程碑。",
                        {
                          confirm:
                            "将向所选班期一次性新增 4 个试点里程碑，重复导入会产生重复节点。确认继续？",
                        }
                      )
                    }
                    className="w-full py-2 px-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100 font-medium cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    导入双项目试点里程碑
                  </button>
                </div>
              </div>

              <div className="lg:col-span-8 p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-amber-700" />
                    <span>订单核销与收款流水 ({data.orders.length})</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-600">
                    待核销 {data.orders.filter((o) => o.status === "pending").length} 笔
                  </span>
                </div>
                {data.orders.length === 0 ? (
                  <div className="text-slate-500 py-4">暂无订单记录。</div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                    {data.orders.map((ord) => {
                      const buyer = data.users.find((u) => u.id === ord.userId);
                      const prod = data.products.find((p) => p.id === ord.productId);
                      return (
                        <div
                          key={ord.id}
                          className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-slate-900 font-semibold">
                                {ord.orderNo}
                              </span>
                              <span
                                className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                                  ord.status === "paid"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : ord.status === "pending"
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {ord.status}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-600">
                              {buyer?.email || `User #${ord.userId}`} ·{" "}
                              {prod?.title || `Product #${ord.productId}`} ·{" "}
                              <span className="font-mono text-slate-800">
                                ¥{(ord.amountCents / 100).toFixed(0)} ({ord.provider})
                              </span>
                            </div>
                          </div>
                          {ord.status === "pending" && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void runAction(
                                    () => adminConfirmOrderApi(ord.id),
                                    `订单 ${ord.orderNo} 已核销收款并自动开通对应课程/班级权益。`,
                                    {
                                      confirm: `确认订单 ${ord.orderNo} 已收到款项？核销后将自动开通对应权益。`,
                                    }
                                  )
                                }
                                className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <CheckCircle2 className="w-3 h-3 disabled:opacity-50 disabled:cursor-not-allowed" /> 核销开通
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void runAction(
                                    () => adminCancelOrderApi(ord.id),
                                    `订单 ${ord.orderNo} 已取消。`,
                                    { confirm: `确认取消订单 ${ord.orderNo}？此操作不可撤销。` }
                                  )
                                }
                                className="px-2 py-1 rounded border border-slate-300 bg-slate-50 text-slate-700 text-[11px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                取消
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Row 3: Redeem codes + Entitlements (with Revoke/Refund) + Inquiries */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                <div className="font-semibold text-slate-900">
                  已开通权益与退款/回收控制 ({data.entitlements.length})
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar">
                  {data.entitlements.map((ent) => {
                    const user = data.users.find((u) => u.id === ent.userId);
                    return (
                      <div
                        key={ent.id}
                        className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-slate-900 font-medium">
                            {user?.email || `User #${ent.userId}`}
                          </div>
                          <div className="font-mono text-[10px] text-slate-600">
                            {ent.scopeType} · {ent.scopeRef} · 状态：{ent.status}
                          </div>
                        </div>
                        {ent.status === "active" && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void runAction(
                                  () => adminRevokeEntitlementApi(ent.id, "refunded"),
                                  "已标记退款并回收权益。",
                                  {
                                    confirm: `确认对 ${user?.email || `User #${ent.userId}`} 的权益（${ent.scopeRef}）执行退款回收？学员将立即失去访问权限。`,
                                  }
                                )
                              }
                              className="px-2 py-1 rounded bg-rose-50 text-rose-800 font-mono text-[10px] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Ban className="w-3 h-3 disabled:opacity-50 disabled:cursor-not-allowed" /> 退款回收
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <div className="font-semibold text-slate-900 mb-2">
                    可用兑换码列表 ({data.redeemCodes.length})
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar">
                    {data.redeemCodes.map((rc) => (
                      <div
                        key={rc.id}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between font-mono text-[11px]"
                      >
                        <span className="text-sky-700">{rc.code}</span>
                        <span className="text-slate-600">
                          已用 {rc.usedCount}/{rc.maxUses}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                <div className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-sky-700" />
                  <span>
                    官网咨询与团队内训线索 ({filteredInquiryRows.length}/{data.inquiries.length})
                    {data.inquiries.some((i) => i.status === "new") && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-mono text-[10px]">
                        新线索 {data.inquiries.filter((i) => i.status === "new").length}
                      </span>
                    )}
                  </span>
                </div>

                {/* Inquiry filters: 状态 / 类型 / 来源页 / 创建时间 / 关键字 */}
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={inqStatusFilter}
                    onChange={(e) =>
                      setInqStatusFilter(e.target.value as "" | "new" | "contacted" | "closed")
                    }
                    aria-label="按状态筛选"
                    className="px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                  >
                    <option value="">全部状态</option>
                    <option value="new">new（未处理）</option>
                    <option value="contacted">contacted（已联系）</option>
                    <option value="closed">closed（已归档）</option>
                  </select>
                  <select
                    value={inqTypeFilter}
                    onChange={(e) => setInqTypeFilter(e.target.value)}
                    aria-label="按咨询类型筛选"
                    className="px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                  >
                    <option value="">全部类型</option>
                    {inquiryTypeOptions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    value={inqSourceFilter}
                    onChange={(e) => setInqSourceFilter(e.target.value)}
                    aria-label="按来源页面筛选"
                    className="px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                  >
                    <option value="">全部来源页</option>
                    {inquirySourceOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    type="search"
                    value={inqQuery}
                    onChange={(e) => setInqQuery(e.target.value)}
                    placeholder="姓名 / 联系方式 / 内容"
                    className="px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                  />
                  <label className="flex items-center gap-1.5 text-slate-600">
                    <span className="whitespace-nowrap shrink-0">自</span>
                    <input
                      type="date"
                      value={inqFromDate}
                      onChange={(e) => setInqFromDate(e.target.value)}
                      className="flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-600">
                    <span className="whitespace-nowrap shrink-0">至</span>
                    <input
                      type="date"
                      value={inqToDate}
                      onChange={(e) => setInqToDate(e.target.value)}
                      className="flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900"
                    />
                  </label>
                </div>
                {inqFilterActive && (
                  <button
                    type="button"
                    onClick={() => {
                      setInqStatusFilter("");
                      setInqTypeFilter("");
                      setInqSourceFilter("");
                      setInqFromDate("");
                      setInqToDate("");
                      setInqQuery("");
                    }}
                    className="px-2.5 py-1 rounded border border-slate-300 bg-white text-slate-700 text-[11px] cursor-pointer"
                  >
                    清除筛选
                  </button>
                )}

                {data.inquiries.length === 0 ? (
                  <div className="text-slate-500 py-4">暂无来自官网的咨询记录。</div>
                ) : filteredInquiryRows.length === 0 ? (
                  <div className="text-slate-500 py-4">没有符合筛选条件的线索。</div>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
                    {filteredInquiryRows.map(({ inq, sourcePage, trackTab, body }) => (
                      <div
                        key={inq.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">
                            {inq.name} · {inq.contact}
                          </span>
                          <div className="flex items-center gap-1.5 font-mono text-[10px]">
                            <span className="text-sky-700">{inq.inquiryType}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded ${
                                inq.status === "closed"
                                  ? "bg-slate-100 text-slate-600"
                                  : inq.status === "contacted"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {inq.status}
                            </span>
                          </div>
                        </div>
                        {inq.organization && (
                          <div className="text-[11px] text-slate-600">
                            机构：{inq.organization}
                          </div>
                        )}
                        <div className="font-mono text-[10px] text-slate-600">
                          来源 {sourcePage}
                          {trackTab ? ` · ${trackTab}` : ""} · {inq.createdAt.slice(0, 16).replace("T", " ")}
                        </div>
                        <div className="text-slate-700 leading-relaxed whitespace-pre-wrap">{body}</div>
                        <div className="flex items-center gap-2 pt-1 text-[10px] font-mono">
                          {inq.status !== "contacted" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void runAction(
                                  () => adminUpdateInquiryStatusApi(inq.id, "contacted"),
                                  "已标记该咨询线索为「已联系」。"
                                )
                              }
                              className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              标记已联系
                            </button>
                          )}
                          {inq.status !== "closed" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void runAction(
                                  () => adminUpdateInquiryStatusApi(inq.id, "closed"),
                                  "已标记该咨询线索为「已归档」。",
                                  { confirm: `确认将「${inq.name}」的咨询线索归档结单？` }
                                )
                              }
                              className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              归档结单
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      )}
      {confirmDialog}
    </div>
  );
}
