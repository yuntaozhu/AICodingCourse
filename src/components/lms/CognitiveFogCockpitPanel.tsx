import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  BookOpenCheck,
  Radio,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  fetchInstructorCognitiveFogApi,
  updateStaffClassroomSessionApi,
  type InstructorCognitiveFogOverview,
} from "@/lib/apiClient";
import type { SandboxParams } from "@/data/livingCourseware";
import { COGNITIVE_DEBT_HIGH_RISK_THRESHOLD } from "@/lib/cognitiveDebt";

interface CognitiveFogCockpitPanelProps {
  cohorts: Array<{ id: number; code: string; title: string; learnerCount: number }>;
  onJumpToClassroom?: () => void;
}

type FogSortKey = "klDivergence" | "cognitiveDebtRiskScore" | "pKnow" | "pForget";

const MASTERY_TIER_BADGE: Record<
  "none" | "instant_pass" | "steady_internalized",
  { label: string; cls: string }
> = {
  steady_internalized: {
    label: "稳态内化",
    cls: "bg-emerald-50 border-emerald-200 text-emerald-700",
  },
  instant_pass: {
    label: "瞬时通过",
    cls: "bg-amber-50 border-amber-200 text-amber-700",
  },
  none: {
    label: "建立中",
    cls: "bg-slate-100 border-slate-200 text-slate-600",
  },
};

export default function CognitiveFogCockpitPanel({
  cohorts,
  onJumpToClassroom,
}: CognitiveFogCockpitPanelProps) {
  const [overview, setOverview] = useState<InstructorCognitiveFogOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<FogSortKey>("cognitiveDebtRiskScore");
  const [sortDesc, setSortDesc] = useState(true);
  const [pushingTitle, setPushingTitle] = useState<string | null>(null);
  const [pushNotice, setPushNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [selectedCohortId, setSelectedCohortId] = useState<number | "all">(
    () => cohorts[0]?.id ?? "all"
  );

  useEffect(() => {
    if (selectedCohortId === "all") return;
    if (!cohorts.some((c) => c.id === selectedCohortId)) {
      setSelectedCohortId(cohorts[0]?.id ?? "all");
    }
  }, [cohorts, selectedCohortId]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchInstructorCognitiveFogApi(
        selectedCohortId === "all" ? undefined : { cohortId: selectedCohortId }
      );
      setOverview(res.overview);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载认知迷雾全班热力面板失败。");
    } finally {
      setLoading(false);
    }
  }, [selectedCohortId]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const sortedRows = useMemo(() => {
    if (!overview) return [];
    return overview.learnerFogRows.toSorted((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortDesc ? -diff : diff;
    });
  }, [overview, sortKey, sortDesc]);

  const activePushCohortId =
    selectedCohortId === "all" ? cohorts[0]?.id ?? null : selectedCohortId;

  const toggleSort = (key: FogSortKey) => {
    if (sortKey === key) {
      setSortDesc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  };

  const handlePushCounterexampleToClassroom = async (misconception: {
    title: string;
    count: number;
    minimalCounterexample?: SandboxParams;
  }) => {
    setPushingTitle(misconception.title);
    setPushNotice(null);
    const ce = misconception.minimalCounterexample;
    const cePrompt = ce
      ? `【课堂反事实研讨 · 破解迷思】${misconception.title}（全班累计触发 ${misconception.count} 次）。请对比反例参数：Spec=${ce.specBoundaryStrictness}、锚点=${ce.priorEvidenceAnchoring}、认知阻尼=${ce.counterexampleFriction}、委派比=${ce.aiAutonomyDelegation}%，指出为什么看似稳妥却仍会触发漂移？`
      : `【课堂反事实研讨 · 破解迷思】${misconception.title}（全班累计触发 ${misconception.count} 次）。请结合人机双向校准先验与 M1 最小反例沙盒陈述判断依据。`;

    try {
      await updateStaffClassroomSessionApi({
        cohortId: activePushCohortId,
        moduleId: "m1",
        activePhaseId: "m1-counterfactual-lab",
        activeViewMode: "sandbox",
        promptQuestion: cePrompt,
        status: "live",
      });
      setPushNotice({
        ok: true,
        text: `已将「${misconception.title}」的最小反例研讨题实时推送至课堂中控（M1 · sandbox 投影视图）！`,
      });
    } catch (err) {
      setPushNotice({
        ok: false,
        text: err instanceof Error ? err.message : "推送课堂反事实研讨失败。",
      });
    } finally {
      setPushingTitle(null);
    }
  };

  if (loading && !overview) {
    return (
      <div className="p-8 rounded-2xl border border-slate-200 bg-white text-center text-sm text-slate-500">
        正在聚合全班人机双向校准认知迷雾与先验散度数据...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 rounded-2xl border border-rose-200 bg-rose-50 text-sm text-rose-700 flex items-center justify-between gap-3">
        <span>{error}</span>
        <button
          type="button"
          onClick={() => void loadOverview()}
          className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-semibold text-rose-700 cursor-pointer"
        >
          重试
        </button>
      </div>
    );
  }

  if (!overview) return null;

  return (
    <div className="space-y-5 text-sm">
      {/* Header & Refresh */}
      <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-xs text-sky-700 tracking-wide">
            DUAL-BAYESIAN COGNITIVE FOG TELEMETRY · 认知迷雾与双向共振雷达
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            {overview.conceptNode?.title || "M1 活体认知沙盒"} — 全班认知散度与迷思聚类
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            基于确定性 BKT 后验 + 双向 ToM KL 散度聚合：识别“瞬时靠套话蒙混”与“稳态真内化”的学员差异，并在课上一键调出高频迷思的最小反例。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {cohorts.length > 0 && (
            <label className="inline-flex items-center gap-2 text-xs text-slate-600">
              <span className="font-mono text-[11px] text-slate-500">班级</span>
              <select
                value={selectedCohortId === "all" ? "all" : String(selectedCohortId)}
                onChange={(e) => {
                  const v = e.target.value;
                  setSelectedCohortId(v === "all" ? "all" : Number(v));
                }}
                className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 cursor-pointer"
              >
                <option value="all">全部负责班级</option>
                {cohorts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {c.title}（{c.learnerCount} 人）
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={() => void loadOverview()}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>刷新全班热力数据</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-1">
          <div className="text-xs font-mono text-slate-500">受追踪学员数</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {overview.summary.totalTrackedLearners}
          </div>
          <div className="text-xs text-slate-500">已开启活体沙盒与 BKT 状态追踪</div>
        </div>

        <div className="p-4 rounded-2xl border border-sky-200 bg-sky-50/70 shadow-sm space-y-1">
          <div className="text-xs font-mono text-sky-700 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5" />
            <span>全班平均 KL 散度</span>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-sky-900">
            {overview.summary.avgKlDivergence.toFixed(3)}
          </div>
          <div className="text-xs text-sky-800/80">人机双边信念偏差（越低越共振）</div>
        </div>

        <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/70 shadow-sm space-y-1">
          <div className="text-xs font-mono text-amber-700 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>高认知债务预警</span>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-900">
            {overview.summary.highCognitiveDebtCount}
          </div>
          <div className="text-xs text-amber-800/80">
            风险分 ≥ {COGNITIVE_DEBT_HIGH_RISK_THRESHOLD}（盲目托管或低摩擦采样）
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 shadow-sm space-y-1">
          <div className="text-xs font-mono text-emerald-700 flex items-center gap-1.5">
            <BookOpenCheck className="w-3.5 h-3.5" />
            <span>瞬时通过 vs 稳态内化</span>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-900">
            {overview.summary.instantPassCount} / {overview.summary.steadyMasteryCount}
          </div>
          <div className="text-xs text-emerald-800/80">稳态内化需经概念抑制与 3/7 天回访</div>
        </div>
      </div>

      {pushNotice && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-3 ${
            pushNotice.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          <span>{pushNotice.text}</span>
          {pushNotice.ok && onJumpToClassroom && (
            <button
              type="button"
              onClick={onJumpToClassroom}
              className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
            >
              前往课堂中控查看
            </button>
          )}
        </div>
      )}

      {/* Top Misconceptions Cluster + 1-Click Classroom Push */}
      <section className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-xs text-amber-700 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>TOP MISCONCEPTIONS CLUSTER · 全班高频迷思反例推送台</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-0.5">
              高频触发的认知误区（可一键推入课堂反事实研讨）
            </h3>
          </div>
        </div>

        {overview.topMisconceptions.length === 0 ? (
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-600">
            暂无迷思触发聚类记录。当学员在 M1 沙盒触及边界反例或高 KL 散度探针时，系统会自动在此聚类，并附带最小破解反例参数。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {overview.topMisconceptions.map((mis) => (
              <div
                key={mis.title}
                className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-amber-800 font-semibold">迷思触发聚类</span>
                    <span className="px-2 py-0.5 rounded bg-white border border-amber-200 text-amber-900 tabular-nums">
                      命中 {mis.count} 次
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 leading-snug">
                    {mis.title}
                  </div>
                  {mis.minimalCounterexample && (
                    <div className="p-2.5 rounded-lg bg-white border border-amber-200/80 font-mono text-[11px] text-slate-700 tabular-nums space-y-0.5">
                      <div className="text-amber-700 font-semibold">最小破解反例参数：</div>
                      <div>
                        Spec {mis.minimalCounterexample.specBoundaryStrictness} · 锚点{" "}
                        {mis.minimalCounterexample.priorEvidenceAnchoring}
                      </div>
                      <div>
                        阻尼 {mis.minimalCounterexample.counterexampleFriction} · 委派{" "}
                        {mis.minimalCounterexample.aiAutonomyDelegation}%
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={pushingTitle === mis.title}
                  onClick={() => void handlePushCounterexampleToClassroom(mis)}
                  className="w-full py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>
                    {pushingTitle === mis.title
                      ? "推送中..."
                      : "一键推送至课堂反事实研讨"}
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sortable Learner Cognitive Fog Table */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-xs text-violet-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>INDIVIDUAL BAYESIAN TRAJECTORIES · 学员人机双向校准轨迹明细</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-0.5">
              个体认知债务、先验散度与采样修复率诊断表
            </h3>
          </div>
          <span className="text-xs text-slate-500">点击列头可按对应指标排序</span>
        </div>

        {sortedRows.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            暂无学员的 M1 人机双向校准交互记录。
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono">
                  <th className="py-3 px-4 font-semibold">学员</th>
                  <th className="py-3 px-3 font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort("pKnow")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>P(know)</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort("klDivergence")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>D_KL 散度</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort("cognitiveDebtRiskScore")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>认知债务风险</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort("pForget")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>遗忘率</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 font-semibold">修复率 / 分支数</th>
                  <th className="py-3 px-3 font-semibold">反教 AI</th>
                  <th className="py-3 px-4 font-semibold">掌握等级</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedRows.map((row) => {
                  const badge = MASTERY_TIER_BADGE[row.masteryTier] || MASTERY_TIER_BADGE.none;
                  const highDebt =
                    row.cognitiveDebtRiskScore >= COGNITIVE_DEBT_HIGH_RISK_THRESHOLD;
                  return (
                    <tr key={row.userId} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {row.displayName}
                        <span className="ml-1.5 font-mono text-[11px] text-slate-400 tabular-nums">
                          #{row.userId}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-sky-700 font-semibold">
                        {(row.pKnow * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-slate-700">
                        {row.klDivergence.toFixed(3)}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums">
                        <span
                          className={`px-2 py-0.5 rounded border font-semibold ${
                            highDebt
                              ? "bg-amber-50 border-amber-300 text-amber-800"
                              : "bg-slate-50 border-slate-200 text-slate-700"
                          }`}
                        >
                          {row.cognitiveDebtRiskScore.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-slate-600">
                        {(row.pForget * 100).toFixed(0)}%
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-slate-700">
                        {(row.repairRate * 100).toFixed(0)}% · {row.exploredBranchesCount} 支
                      </td>
                      <td className="py-3 px-3 font-mono text-xs">
                        {row.feynmanDebugPassed ? (
                          <span className="text-emerald-700 font-semibold">已通关</span>
                        ) : (
                          <span className="text-slate-400">待完成</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-md border text-[11px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
