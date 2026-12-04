import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Compass,
  EyeOff,
  FlaskConical,
  GitBranch,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TimerReset,
} from "lucide-react";
import {
  DEFAULT_M1_SANDBOX_PARAMS,
  M1_LIVING_COURSEWARE_PUBLIC,
  evaluateIaifGuardrails,
  runM1KernelTddInvariants,
  simulateM1LivingKernel,
  type EpistemicProfile,
  type LivingCoursewareUnitPublic,
  type SandboxParams,
} from "@/data/livingCourseware";
import {
  fetchM1LivingCoursewareApi,
  submitComprehensionGateApi,
  submitDelayedRetrievalApi,
  submitFeynmanDebugApi,
  submitLivingSampleApi,
  submitPriorProbeApi,
  updateEpistemicProfileApi,
  type LearnerBayesianStateRecord,
  type SandboxMutationPatchRecord,
} from "@/lib/apiClient";

type LabFlowTab = "prior" | "sandbox" | "gate_feynman" | "delayed";

interface DualBayesianSandboxLabProps {
  isSignedIn: boolean;
  onProgressUpdated?: () => void;
  onSaveSnapshotToVault?: (summaryMarkdown: string, title: string) => void;
}

const CONFIDENCE_LABELS: Array<{ score: number; label: string }> = [
  { score: 1, label: "1 完全猜测" },
  { score: 2, label: "2 有些把握" },
  { score: 3, label: "3 半信半疑" },
  { score: 4, label: "4 比较确定" },
  { score: 5, label: "5 非常确信" },
];

export default function DualBayesianSandboxLab({
  isSignedIn,
  onProgressUpdated,
  onSaveSnapshotToVault,
}: DualBayesianSandboxLabProps) {
  const [courseware, setCourseware] = useState<LivingCoursewareUnitPublic>(
    M1_LIVING_COURSEWARE_PUBLIC
  );
  const [tddInvariants, setTddInvariants] = useState(() => runM1KernelTddInvariants());
  const [learnerState, setLearnerState] = useState<LearnerBayesianStateRecord | null>(null);
  const [recentPatches, setRecentPatches] = useState<SandboxMutationPatchRecord[]>([]);
  const [activeTab, setActiveTab] = useState<LabFlowTab>("sandbox");

  // Epistemic profile & Deliberately Unaware toggle (works offline/guest too)
  const [epistemicProfile, setEpistemicProfile] = useState<EpistemicProfile>({
    rPrecisionRecall: 0.7,
    presentationOrder: "evidence_first",
    scaffoldingBudget: 0.6,
    deliberatelyUnaware: false,
  });

  // Prior probe
  const [priorOption, setPriorOption] = useState<number | null>(null);
  const [priorConfidence, setPriorConfidence] = useState<number>(3);
  const [priorFeedback, setPriorFeedback] = useState<{
    isCorrect: boolean;
    text: string;
  } | null>(null);
  const [priorBusy, setPriorBusy] = useState(false);

  // Layer 1 <= 4 sliders + Difficulty Knobs
  const [params, setParams] = useState<SandboxParams>(DEFAULT_M1_SANDBOX_PARAMS);
  const [savedParamsBeforeCounterexample, setSavedParamsBeforeCounterexample] =
    useState<SandboxParams | null>(null);
  const [hideReferenceCurve, setHideReferenceCurve] = useState(false);
  const [injectAleatoricNoise, setInjectAleatoricNoise] = useState(false);
  const [conceptSuppression, setConceptSuppression] = useState(false);

  // IAIF state (server or local preview)
  const [guestFirstAt] = useState<number>(() => Date.now());
  const [guestActionCount, setGuestActionCount] = useState(0);
  const [guestRepairCount, setGuestRepairCount] = useState(0);
  const [iaifStatusNote, setIaifStatusNote] = useState<string>(
    "静默保护中：先自由拖拽 3 次以上并观察演化（冷启动防打扰窗口）。"
  );
  const [activeProbePatch, setActiveProbePatch] = useState<{
    triggerReason: string;
    misconceptionTitle: string;
    contrastiveExplanation: string;
    minimalCounterexample: SandboxParams;
    crvAdaptedHint: string;
  } | null>(null);
  const lastSampleTsRef = useRef<number>(Date.now());

  // 5-second Comprehension Gate + Feynman Debug
  const [gateOption, setGateOption] = useState<number | null>(null);
  const [gateConfidence, setGateConfidence] = useState<number>(4);
  const [gateResult, setGateResult] = useState<{
    isCorrect: boolean;
    explanation: string;
  } | null>(null);
  const [gateBusy, setGateBusy] = useState(false);

  const [feynmanText, setFeynmanText] = useState(
    "禁止在 src/components 与 src/data 中保存正确选项索引或密钥；只允许在 src/server 校验，并强制执行 npm run test 门禁后再提交。"
  );
  const [feynmanResult, setFeynmanResult] = useState<{
    passed: boolean;
    score: number;
    matchedSignals: string[];
    missingSignals: string[];
    feedback: string;
  } | null>(null);
  const [feynmanBusy, setFeynmanBusy] = useState(false);

  // Delayed de-scaffolded check
  const [delayedOption, setDelayedOption] = useState<number | null>(null);
  const [delayedConfidence, setDelayedConfidence] = useState<number>(4);
  const [delayedResult, setDelayedResult] = useState<{
    isCorrect: boolean;
    explanation: string;
  } | null>(null);
  const [delayedBusy, setDelayedBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchM1LivingCoursewareApi()
      .then((res) => {
        if (cancelled) return;
        setCourseware(res.courseware);
        setTddInvariants(res.tddInvariants);
        if (res.learnerBundle) {
          setLearnerState(res.learnerBundle.state);
          setEpistemicProfile(res.learnerBundle.state.epistemicProfileJson);
          setRecentPatches(res.learnerBundle.recentPatches);
        }
      })
      .catch(() => {
        // Offline / unauthenticated deterministic fallback already active
      });
    return () => {
      cancelled = true;
    };
  }, [isSignedIn]);

  const simOutput = useMemo(
    () => simulateM1LivingKernel(params, { injectAleatoricNoise }),
    [params, injectAleatoricNoise]
  );

  // Reference healthy zone (hidden when hideReferenceCurve difficulty knob is on)
  const healthyReference = useMemo(
    () =>
      simulateM1LivingKernel({
        specBoundaryStrictness: 84,
        priorEvidenceAnchoring: 82,
        counterexampleFriction: 72,
        aiAutonomyDelegation: 58,
      }),
    []
  );

  const handleToggleProfile = async (patch: Partial<EpistemicProfile>) => {
    const next = { ...epistemicProfile, ...patch };
    setEpistemicProfile(next);
    if (next.deliberatelyUnaware) {
      setActiveProbePatch(null);
      setIaifStatusNote("已开启「纯粹独立思考模式」：AI 保持绝对静默，不触发微探针与提示。");
    }
    if (isSignedIn) {
      try {
        const res = await updateEpistemicProfileApi(next);
        setLearnerState(res.state);
      } catch {
        // Keep optimistic UI
      }
    }
  };

  const handleSampleAction = async (
    nextParams: SandboxParams,
    options?: { branchLabel?: string; isRepairAction?: boolean }
  ) => {
    setParams(nextParams);
    const now = Date.now();
    const hesitationMs = Math.min(120000, Math.max(200, now - lastSampleTsRef.current));
    lastSampleTsRef.current = now;

    if (isSignedIn) {
      try {
        const res = await submitLivingSampleApi({
          params: nextParams,
          branchLabel: options?.branchLabel,
          isRepairAction: options?.isRepairAction,
          hesitationMs,
        });
        setLearnerState(res.state);
        setIaifStatusNote(res.iaifDecision.reason);
        if (res.emittedPatch) {
          setActiveProbePatch(res.emittedPatch);
        }
        onProgressUpdated?.();
      } catch {
        // Fall through smoothly
      }
      return;
    }

    // Guest / unauthenticated deterministic preview
    const nextCount = guestActionCount + 1;
    const nextRepairs = guestRepairCount + (options?.isRepairAction ? 1 : 0);
    setGuestActionCount(nextCount);
    setGuestRepairCount(nextRepairs);
    const localSim = simulateM1LivingKernel(nextParams);
    const hitMisconceptionId =
      nextParams.specBoundaryStrictness < 35 && nextParams.aiAutonomyDelegation >= 70
        ? "m1-misc-vibe-no-spec"
        : nextParams.counterexampleFriction < 25 && localSim.hallucinationFitTrapPct >= 50
        ? "m1-misc-smooth-illusion"
        : nextParams.aiAutonomyDelegation >= 88 && nextParams.priorEvidenceAnchoring < 40
        ? "m1-misc-cognitive-debt"
        : null;

    const guard = evaluateIaifGuardrails({
      deliberatelyUnaware: epistemicProfile.deliberatelyUnaware,
      interactionCountSinceColdStart: nextCount,
      elapsedSecondsSinceFirstInteraction: (now - guestFirstAt) / 1000,
      lastInterventionAt: null,
      actionsSinceLastIntervention: nextCount,
      klDivergence: hitMisconceptionId ? 0.62 : 0.2,
      repairRate: nextCount > 0 ? nextRepairs / nextCount : 0,
      hitMisconceptionId,
    });
    setIaifStatusNote(guard.reason);

    if (guard.decision === "TRIGGER_PROBE") {
      setActiveProbePatch({
        triggerReason: hitMisconceptionId ? "MISCONCEPTION_HIT" : "KL_SPIKE",
        misconceptionTitle:
          hitMisconceptionId === "m1-misc-cognitive-debt"
            ? "高自主全自动引发人类认知债务陡增"
            : hitMisconceptionId === "m1-misc-smooth-illusion"
            ? "过度顺滑生成掩盖了概念失配"
            : "无边界约束下把控制权全盘让渡给 AI",
        contrastiveExplanation:
          "当 Spec 边界清晰度不足 35% 且 AI 委派高于 70% 时，输出越流畅越容易形成“平滑的幻觉”。点击右侧按钮可对比“严密边界 + 高锚定”参数场的稳态差异。",
        minimalCounterexample: {
          specBoundaryStrictness: 84,
          priorEvidenceAnchoring: 82,
          counterexampleFriction: 74,
          aiAutonomyDelegation: 56,
        },
        crvAdaptedHint:
          "建议先锁定受保护文件路径并提升先验实证锚定，观察幻觉风险与认知债务如何同步收敛。",
      });
    }
  };

  const handleSubmitPrior = async () => {
    if (priorOption === null) return;
    setPriorBusy(true);
    try {
      if (isSignedIn) {
        const res = await submitPriorProbeApi({
          selectedOptionIndex: priorOption,
          confidenceRating: priorConfidence,
        });
        setLearnerState(res.state);
        setPriorFeedback({ isCorrect: res.isCorrect, text: res.maskedFeedback });
        onProgressUpdated?.();
      } else {
        const ok = priorOption === 1;
        setPriorFeedback({
          isCorrect: ok,
          text: ok
            ? "直觉判断准确：缺乏路径白名单与确定性验证门禁时，高自由度会直接放大隐蔽破坏面。"
            : "你的初始先验与真实系统演化存在偏差（已标记认知盲区，请在第二步沙盒自由采样对比）。",
        });
      }
    } finally {
      setPriorBusy(false);
    }
  };

  const handleSubmitGate = async () => {
    if (gateOption === null) return;
    setGateBusy(true);
    try {
      if (isSignedIn) {
        const res = await submitComprehensionGateApi({
          selectedOptionIndex: gateOption,
          confidenceRating: gateConfidence,
        });
        setLearnerState(res.state);
        setGateResult({ isCorrect: res.isCorrect, explanation: res.explanation });
        onProgressUpdated?.();
      } else {
        const ok = gateOption === 2;
        setGateResult({
          isCorrect: ok,
          explanation: ok
            ? "理解门控通过！同时提升边界约束与先验实证锚定，并保持人类自主决策比例，可在效率与稳态间达到高协同共振。"
            : "当前答案尚未击中本质——请回到第二步沙盒对比“仅拉高 AI 委派”与“边界+实证双锚定”两种状态。",
        });
      }
    } finally {
      setGateBusy(false);
    }
  };

  const handleSubmitFeynman = async () => {
    if (feynmanText.trim().length < 10) return;
    setFeynmanBusy(true);
    try {
      if (isSignedIn) {
        const res = await submitFeynmanDebugApi(feynmanText);
        setLearnerState(res.state);
        setFeynmanResult(res.evaluation);
        onProgressUpdated?.();
      } else {
        const hasScope = /src\/components|禁止|边界|白名单|protected/i.test(feynmanText);
        const hasVerify = /test|测试|门禁|校验|eval|dod/i.test(feynmanText);
        const passed = hasScope && hasVerify;
        setFeynmanResult({
          passed,
          score: (hasScope ? 50 : 0) + (hasVerify ? 50 : 0),
          matchedSignals: [hasScope ? "目录/权限边界约束" : "", hasVerify ? "确定性测试门禁" : ""].filter(Boolean),
          missingSignals: [!hasScope ? "目录边界约束" : "", !hasVerify ? "测试验收门禁" : ""].filter(Boolean),
          feedback: passed
            ? "反教 AI 规则校准成功！你的规则同时约束了物理目录边界与服务端/测试验收闭环。"
            : "规则尚缺少明确的文件边界或确定性测试要求，请补充后再重新教导 AI。",
        });
      }
    } finally {
      setFeynmanBusy(false);
    }
  };

  const handleSubmitDelayed = async () => {
    if (delayedOption === null) return;
    setDelayedBusy(true);
    try {
      if (isSignedIn) {
        const res = await submitDelayedRetrievalApi({
          selectedOptionIndex: delayedOption,
          confidenceRating: delayedConfidence,
        });
        setLearnerState(res.state);
        setDelayedResult({ isCorrect: res.isCorrect, explanation: res.explanation });
        onProgressUpdated?.();
      } else {
        const ok = delayedOption === 2;
        setDelayedResult({
          isCorrect: ok,
          explanation: ok
            ? "去脚手架独立迁移判定正确！说明你已真正内化物理边界与结构化状态校验。"
            : "建议重新审视“客户端不可信任 + 服务端独立持久化”的认知边界。",
        });
      }
    } finally {
      setDelayedBusy(false);
    }
  };

  const pKnowDisplay = learnerState ? learnerState.pKnow : 0.25;
  const klDisplay = learnerState ? learnerState.klDivergenceEgoAlter : 0.42;
  const debtDisplay = learnerState
    ? learnerState.cognitiveDebtRiskScore
    : Math.round((simOutput.projectedCognitiveDebt / 100) * 1000) / 1000;
  const masteryTier = learnerState?.masteryTier ?? "none";

  const verdictBadge =
    simOutput.stabilityVerdict === "healthy_resonance"
      ? {
          text: "健康双贝叶斯共振",
          classes: "bg-emerald-50 text-emerald-800 border-emerald-200",
        }
      : simOutput.stabilityVerdict === "fit_trap_drift"
      ? {
          text: "平滑拟合陷阱预警",
          classes: "bg-amber-50 text-amber-800 border-amber-200",
        }
      : {
          text: "高认知债务风险",
          classes: "bg-rose-50 text-rose-800 border-rose-200",
        };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Top Cognitive Resonance Telemetry & E_u Bar */}
      <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-semibold text-sky-700">
              <BrainCircuit className="w-4 h-4" />
              <span>活体认知课件 {courseware.versionLabel}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-500">双贝叶斯认知共振引擎</span>
            <span aria-hidden="true">·</span>
            <span
              className={`px-2 py-0.5 rounded-md border text-[11px] font-medium ${verdictBadge.classes}`}
            >
              {verdictBadge.text}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            {courseware.title}
          </h2>
        </div>

        {/* E_u Epistemic Profile + Deliberately Unaware Mode Toggle */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            <span className="px-2 text-slate-500 font-medium">偏好 E_u:</span>
            {[
              { label: "严谨排错", val: 0.85 },
              { label: "平衡共振", val: 0.55 },
              { label: "自由探索", val: 0.2 },
            ].map((opt) => {
              const active = Math.abs(epistemicProfile.rPrecisionRecall - opt.val) < 0.12;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => void handleToggleProfile({ rPrecisionRecall: opt.val })}
                  className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer transition-colors ${
                    active
                      ? "bg-sky-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              void handleToggleProfile({
                deliberatelyUnaware: !epistemicProfile.deliberatelyUnaware,
              })
            }
            className={`px-3 py-1.5 rounded-xl border font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              epistemicProfile.deliberatelyUnaware
                ? "bg-sky-700 text-white border-sky-700"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
            }`}
            title="开启后 AI 完全静默，保护纯粹自主探索心流"
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>
              {epistemicProfile.deliberatelyUnaware
                ? "纯粹独立思考模式：已开启"
                : "纯粹独立思考开关"}
            </span>
          </button>
        </div>
      </div>

      {/* Live White-Box Telemetry Strip (font-mono tabular-nums) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-5 py-3 bg-white border-b border-slate-200 text-xs">
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="text-slate-500">BKT 掌握先验 P(know)</div>
          <div className="text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5">
            {(pKnowDisplay * 100).toFixed(1)}%
          </div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="text-slate-500">双边认知散度 D_KL</div>
          <div className="text-base font-bold text-sky-700 font-mono tabular-nums mt-0.5">
            {klDisplay.toFixed(3)}
          </div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="text-slate-500">认知债务风险</div>
          <div
            className={`text-base font-bold font-mono tabular-nums mt-0.5 ${
              debtDisplay >= 0.4 ? "text-rose-600" : "text-emerald-700"
            }`}
          >
            {(debtDisplay * 100).toFixed(1)}%
          </div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="text-slate-500">正交掌握态层级</div>
          <div className="text-sm font-bold text-slate-900 mt-1">
            {masteryTier === "steady_internalized"
              ? "稳态内化（抗遗忘）"
              : masteryTier === "instant_pass"
              ? "瞬时通过（待延迟检验）"
              : "主动探索中"}
          </div>
        </div>
      </div>

      {/* 4-Step Flow Navigation */}
      <div className="px-5 pt-3 bg-slate-50/70 border-b border-slate-200 flex flex-wrap gap-2">
        {(
          [
            { id: "prior", label: "① 课前先验测绘" },
            { id: "sandbox", label: "② 三层可塑活体沙盒 (<=4滑杆)" },
            { id: "gate_feynman", label: "③ 5秒理解门控 & 反教 AI" },
            { id: "delayed", label: "④ 3/7天延迟去脚手架回访" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-t-xl text-sm font-semibold border border-b-0 cursor-pointer transition-colors ${
              activeTab === tab.id
                ? "bg-white text-sky-700 border-slate-200"
                : "bg-transparent text-slate-600 border-transparent hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-6 space-y-5 text-[15px] leading-[1.7] text-slate-700">
        {/* TAB 1: Prior Probe */}
        {activeTab === "prior" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2">
              <div className="text-xs font-mono text-sky-700 font-semibold">
                PRIOR COGNITIVE PROBE · 在接触答案前先亮出你的直觉假设
              </div>
              <h3 className="text-base font-bold text-slate-900">{courseware.priorProbe.title}</h3>
              <p className="text-slate-700 text-sm sm:text-[15px]">
                {courseware.priorProbe.scenarioPrompt}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {courseware.priorProbe.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPriorOption(idx)}
                  className={`p-3.5 rounded-xl border text-left text-sm sm:text-[15px] cursor-pointer transition-colors ${
                    priorOption === idx
                      ? "bg-sky-50 border-sky-500 text-slate-900 font-semibold"
                      : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <span className="font-mono text-sky-700 mr-2">{String.fromCharCode(65 + idx)}.</span>
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-slate-700">
                  序数信心评级（测量先验顽固度，非自信炫耀）：
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CONFIDENCE_LABELS.map((c) => (
                    <button
                      key={c.score}
                      type="button"
                      onClick={() => setPriorConfidence(c.score)}
                      className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                        priorConfidence === c.score
                          ? "bg-sky-700 text-white border-sky-700"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={priorOption === null || priorBusy}
                onClick={() => void handleSubmitPrior()}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-40"
              >
                {priorBusy ? "测绘中..." : "提交先验直觉假设"}
              </button>
            </div>

            {priorFeedback && (
              <div
                className={`p-4 rounded-xl border text-sm ${
                  priorFeedback.isCorrect
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}
              >
                {priorFeedback.text}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 3-Layer Malleable Living Sandbox + IAIF Contrastive Probe */}
        {activeTab === "sandbox" && (
          <div className="space-y-5">
            {/* Difficulty Knobs Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-sky-600" />
                <span>合意困难调节旋钮 (Difficulty Knobs · 控制脚手架撤除)：</span>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hideReferenceCurve}
                    onChange={(e) => setHideReferenceCurve(e.target.checked)}
                    className="accent-sky-600"
                  />
                  <span>隐藏健康参考基准线</span>
                </label>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={injectAleatoricNoise}
                    onChange={(e) => setInjectAleatoricNoise(e.target.checked)}
                    className="accent-slate-600"
                  />
                  <span>注入 Aleatoric 随机噪声</span>
                </label>
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={conceptSuppression}
                    onChange={(e) => setConceptSuppression(e.target.checked)}
                    className="accent-amber-600"
                  />
                  <span>概念抑制模式（先探索后显概念）</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left: Strictly <= 4 Sliders */}
              <div className="lg:col-span-6 space-y-3.5 p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    Layer 1 潜变量主动采样区（严格限定 4 个核心控制量）
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSavedParamsBeforeCounterexample(null);
                      void handleSampleAction(DEFAULT_M1_SANDBOX_PARAMS, {
                        branchLabel: "reset-default",
                        isRepairAction: true,
                      });
                    }}
                    className="text-sky-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>重置默认</span>
                  </button>
                </div>

                {courseware.layer1Sliders.map((slider) => {
                  const val = params[slider.id];
                  return (
                    <div
                      key={slider.id}
                      className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-semibold text-slate-900">
                          {conceptSuppression ? `潜在控制变量 ${slider.id.slice(0, 4).toUpperCase()}` : slider.label}
                        </span>
                        <span className="font-mono tabular-nums font-bold text-sky-700">
                          {val}
                          {slider.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={slider.min}
                        max={slider.max}
                        step={slider.step}
                        value={val}
                        onChange={(e) => {
                          const num = Number(e.target.value);
                          const next = { ...params, [slider.id]: num };
                          const wasRisky = simOutput.stabilityVerdict !== "healthy_resonance";
                          const nextSim = simulateM1LivingKernel(next);
                          const isRepair =
                            wasRisky && nextSim.stabilityVerdict === "healthy_resonance";
                          void handleSampleAction(next, {
                            branchLabel: `${slider.id}:${num}`,
                            isRepairAction: isRepair,
                          });
                        }}
                        className="w-full accent-sky-600 cursor-pointer"
                      />
                      <div className="text-xs text-slate-500">
                        {conceptSuppression
                          ? "概念词已抑制：请直接观察右侧物理稳态与噪声响应。"
                          : slider.hint}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right: Aleatoric vs Epistemic Visual Field + IAIF Probe */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-sky-600" />
                      <span>可验证工程物理场响应（区分固有噪声 vs 认知盲区）</span>
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      Aleatoric 噪声 ±{simOutput.aleatoricNoiseBand}%
                    </span>
                  </div>

                  {/* 4 Crisp Progress Gauges */}
                  {[
                    {
                      label: "系统可验证稳态率",
                      value: simOutput.systemReliabilityPct,
                      refValue: healthyReference.systemReliabilityPct,
                      barColor: "bg-emerald-600",
                    },
                    {
                      label: "平滑拟合与幻觉风险",
                      value: simOutput.hallucinationFitTrapPct,
                      refValue: healthyReference.hallucinationFitTrapPct,
                      barColor: "bg-amber-500",
                    },
                    {
                      label: "想法所有权与控制度",
                      value: simOutput.humanOwnershipScore,
                      refValue: healthyReference.humanOwnershipScore,
                      barColor: "bg-sky-600",
                    },
                    {
                      label: "Epistemic 模型与认知盲区",
                      value: simOutput.epistemicBlindspotPct,
                      refValue: healthyReference.epistemicBlindspotPct,
                      barColor: "bg-rose-500",
                    },
                  ].map((metric) => (
                    <div key={metric.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{metric.label}</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900">
                          {metric.value}%
                          {!hideReferenceCurve && (
                            <span className="text-slate-400 font-normal ml-1.5">
                              (健康参考 {metric.refValue}%)
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="relative h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-200 ${metric.barColor}`}
                          style={{ width: `${Math.min(100, Math.max(0, metric.value))}%` }}
                        />
                        {!hideReferenceCurve && (
                          <div
                            className="absolute top-0 bottom-0 w-0.5 bg-slate-900/70"
                            style={{ left: `${metric.refValue}%` }}
                            title={`健康参考值 ${metric.refValue}%`}
                          />
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Semantic Noise Distinction Legend */}
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-slate-400 inline-block" />
                      Aleatoric 客观随机噪声（无需惊慌）
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
                      Epistemic 知识盲区（需补 Spec 或校验）
                    </span>
                  </div>
                </div>

                {/* IAIF Status & Contrastive Counterexample Card */}
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-sky-600" />
                      <span>IAIF 间歇式主动推断引擎状态</span>
                    </span>
                    <span className="font-mono text-slate-500">
                      {learnerState
                        ? `采样 ${learnerState.totalActionCount} 次 · 纠错 ${learnerState.repairActionCount} 次`
                        : `体验采样 ${guestActionCount} 次`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{iaifStatusNote}</p>

                  {activeProbePatch && !epistemicProfile.deliberatelyUnaware && (
                    <div className="mt-2 p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-900">
                        <span className="inline-flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                          <span>对比微探针触发：{activeProbePatch.misconceptionTitle}</span>
                        </span>
                        <span className="font-mono text-[11px]">{activeProbePatch.triggerReason}</span>
                      </div>
                      <p className="text-xs text-amber-950 leading-relaxed">
                        {activeProbePatch.crvAdaptedHint || activeProbePatch.contrastiveExplanation}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!savedParamsBeforeCounterexample) {
                              setSavedParamsBeforeCounterexample(params);
                            }
                            void handleSampleAction(activeProbePatch.minimalCounterexample, {
                              branchLabel: "counterexample-compare",
                              isRepairAction: true,
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <GitBranch className="w-3.5 h-3.5" />
                          <span>加载对比反例参数场</span>
                        </button>
                        {savedParamsBeforeCounterexample && (
                          <button
                            type="button"
                            onClick={() => {
                              const prev = savedParamsBeforeCounterexample;
                              setSavedParamsBeforeCounterexample(null);
                              void handleSampleAction(prev, { branchLabel: "restore-mine" });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 text-xs font-medium cursor-pointer"
                          >
                            切回我刚才的参数
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Pedagogical TDD Invariants + Save Snapshot */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>教学物理不变性自检 (Pedagogical TDD: {tddInvariants.filter((t) => t.passed).length}/{tddInvariants.length} 通过)</span>
                    </span>
                    {onSaveSnapshotToVault && (
                      <button
                        type="button"
                        onClick={() => {
                          const snapshotMd = `## M1 活体认知沙盒参数快照\n- Spec 边界清晰度: ${params.specBoundaryStrictness}%\n- 先验实证锚定: ${params.priorEvidenceAnchoring}%\n- 反例与自检阻尼: ${params.counterexampleFriction}%\n- AI 委派自主度: ${params.aiAutonomyDelegation}%\n- 系统可验证稳态率: ${simOutput.systemReliabilityPct}%\n- 幻觉风险: ${simOutput.hallucinationFitTrapPct}%\n- 想法所有权: ${simOutput.humanOwnershipScore}%\n- 参数直达链接: /app?module=m1&spec=${params.specBoundaryStrictness}&anchor=${params.priorEvidenceAnchoring}&friction=${params.counterexampleFriction}&delegation=${params.aiAutonomyDelegation}`;
                          onSaveSnapshotToVault(
                            snapshotMd,
                            `M1 双贝叶斯实验快照 (${verdictBadge.text})`
                          );
                        }}
                        className="text-sky-700 hover:underline font-medium cursor-pointer"
                      >
                        存至 CanvasConvo 个人库 →
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                    {tddInvariants.map((chk) => (
                      <div key={chk.testName} className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{chk.testName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {recentPatches.length > 0 && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                <div className="font-semibold text-slate-800">最近已保存的 IAIF 对比介入轨迹：</div>
                {recentPatches.slice(0, 2).map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2">
                    <span>{p.patchPayloadJson.misconceptionTitle || p.triggerReason}</span>
                    <span className="font-mono text-slate-400">{p.createdAt.slice(0, 10)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: 5-Second Comprehension Gate + Phase 1 Lightweight Feynman Debug */}
        {activeTab === "gate_feynman" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left: 5-Second Comprehension Gate */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-mono text-sky-700 font-semibold">
                  5-SECOND COMPREHENSION GATE · 零防抄袭盲区理解门控
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {courseware.comprehensionGate.title}
                </h3>
                <p className="text-sm text-slate-700">
                  {courseware.comprehensionGate.scenarioPrompt}
                </p>
              </div>

              <div className="space-y-2">
                {courseware.comprehensionGate.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setGateOption(idx)}
                    className={`w-full p-3 rounded-xl border text-left text-sm cursor-pointer transition-colors ${
                      gateOption === idx
                        ? "bg-sky-50 border-sky-500 text-slate-900 font-semibold"
                        : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <span className="font-mono text-sky-700 mr-2">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <span>信心:</span>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setGateConfidence(s)}
                      className={`w-7 h-7 rounded-lg font-mono text-xs border cursor-pointer ${
                        gateConfidence === s
                          ? "bg-sky-700 text-white border-sky-700"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={gateOption === null || gateBusy}
                  onClick={() => void handleSubmitGate()}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-40"
                >
                  {gateBusy ? "判定中..." : "提交门控检验"}
                </button>
              </div>

              {gateResult && (
                <div
                  className={`p-3.5 rounded-xl border text-sm ${
                    gateResult.isCorrect
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-rose-50 border-rose-200 text-rose-900"
                  }`}
                >
                  {gateResult.explanation}
                </div>
              )}
            </div>

            {/* Right: Feynman Debug (Teach the AI Back) */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-mono text-violet-700 font-semibold inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>一期轻量「反教 AI (Feynman Debug)」规则校准挑战</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {courseware.feynmanDebugChallenge.title}
                </h3>
                <p className="text-sm text-slate-700">
                  {courseware.feynmanDebugChallenge.symptomsDescription}
                </p>
              </div>

              <pre className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-mono overflow-x-auto leading-relaxed">
                {courseware.feynmanDebugChallenge.brokenRuleSnippet}
              </pre>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {courseware.feynmanDebugChallenge.goalInstruction}
                </label>
                <textarea
                  rows={4}
                  value={feynmanText}
                  onChange={(e) => setFeynmanText(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-sky-600"
                  placeholder="写下给 AI Coding Agent 的边界约束与强制自检门禁规则..."
                />
                <button
                  type="button"
                  disabled={feynmanText.trim().length < 10 || feynmanBusy}
                  onClick={() => void handleSubmitFeynman()}
                  className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>{feynmanBusy ? "校准推演中..." : "教导 AI 并运行确定性规则验收"}</span>
                </button>
              </div>

              {feynmanResult && (
                <div
                  className={`p-3.5 rounded-xl border text-sm space-y-1.5 ${
                    feynmanResult.passed
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-amber-50 border-amber-200 text-amber-900"
                  }`}
                >
                  <div className="font-semibold font-mono tabular-nums">
                    规则覆盖得分：{feynmanResult.score}/100 ·{" "}
                    {feynmanResult.passed ? "校准通过（瞬时通过已激活）" : "需补全边界条件"}
                  </div>
                  <p>{feynmanResult.feedback}</p>
                  {feynmanResult.missingSignals.length > 0 && (
                    <div className="text-xs">
                      尚缺少要素：{feynmanResult.missingSignals.join(" · ")}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: Delayed De-scaffolded Retrieval */}
        {activeTab === "delayed" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-slate-700 inline-flex items-center gap-1.5">
                  <TimerReset className="w-4 h-4 text-sky-600" />
                  <span>3/7 天延迟去脚手架回访 · 从「瞬时通过」验证晋级「稳态内化」</span>
                </span>
                <span className="font-mono tabular-nums text-slate-500">
                  当前估计遗忘率 p_forget = {((learnerState?.pForget ?? 0.05) * 100).toFixed(1)}%
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {courseware.delayedCheck.title}
              </h3>
              <p className="text-sm sm:text-[15px] text-slate-700">
                {courseware.delayedCheck.scenarioPrompt}
              </p>
            </div>

            <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-900 inline-flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                去脚手架规则：本回访环节不展示健康参考线、不提供 AI 提示。答对后净认知债务清零，掌握态晋级为「稳态内化」。
              </span>
            </div>

            <div className="space-y-2">
              {courseware.delayedCheck.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDelayedOption(idx)}
                  className={`w-full p-3.5 rounded-xl border text-left text-sm sm:text-[15px] cursor-pointer transition-colors ${
                    delayedOption === idx
                      ? "bg-sky-50 border-sky-500 text-slate-900 font-semibold"
                      : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <span className="font-mono text-sky-700 mr-2">{String.fromCharCode(65 + idx)}.</span>
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span>脱离脚手架把握度:</span>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setDelayedConfidence(s)}
                    className={`w-7 h-7 rounded-lg font-mono text-xs border cursor-pointer ${
                      delayedConfidence === s
                        ? "bg-sky-700 text-white border-sky-700"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={delayedOption === null || delayedBusy}
                onClick={() => void handleSubmitDelayed()}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-40"
              >
                {delayedBusy ? "检验中..." : "提交抗遗忘独立检验"}
              </button>
            </div>

            {delayedResult && (
              <div
                className={`p-4 rounded-xl border text-sm ${
                  delayedResult.isCorrect
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-rose-50 border-rose-200 text-rose-900"
                }`}
              >
                {delayedResult.explanation}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
