import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Bot,
  CheckCircle2,
  Compass,
  ExternalLink,
  FlaskConical,
  Presentation as PresentationIcon,
  RefreshCw,
  Send,
} from "lucide-react";
import ThreeStateProgressStrip from "@/components/course/ThreeStateProgressStrip";
import {
  BLUEPRINT_PHASE_LABELS,
  PEDAGOGICAL_ARCHETYPE_META,
  type BlueprintPhase,
  type LessonBlueprintPayload,
  type PedagogicalArchetype,
  type ThreeStateModuleProgress,
} from "@/data/lessonBlueprints";
import {
  fetchActiveClassroomSessionApi,
  fetchBlueprintDetailApi,
  fetchThreeStateProgressApi,
  requestGroundedClassroomHintApi,
  submitClassroomCheckinApi,
  type LiveClassroomSessionRecord,
} from "@/lib/apiClient";

interface BlueprintLearningStageProps {
  moduleId: string;
  isSignedIn: boolean;
  onSwitchToReveal: (target: { moduleId?: string; labId?: string; slideOffset?: number }) => void;
  onOpenProjectHub?: (tab: "workspace" | "eval" | "tutor" | "exam", moduleId?: string) => void;
}

export default function BlueprintLearningStage({
  moduleId,
  isSignedIn,
  onSwitchToReveal,
  onOpenProjectHub,
}: BlueprintLearningStageProps) {
  const [payload, setPayload] = useState<LessonBlueprintPayload | null>(null);
  const [versionLabel, setVersionLabel] = useState<string>("v1.0");
  const [liveSession, setLiveSession] = useState<LiveClassroomSessionRecord | null>(null);
  const [threeState, setThreeState] = useState<ThreeStateModuleProgress | null>(null);
  const [activePhaseId, setActivePhaseId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Prediction & Reflection state
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<string>("");
  const [reflectionText, setReflectionText] = useState("");
  const [checkinBusy, setCheckinBusy] = useState(false);
  const [checkinResult, setCheckinResult] = useState<{
    ok: boolean;
    isCorrect: boolean | null;
    explanation: string;
    message: string;
  } | null>(null);

  // Attempt-first grounded AI hint state
  const [attemptText, setAttemptText] = useState("");
  const [hintBusy, setHintBusy] = useState(false);
  const [hintError, setHintError] = useState<string | null>(null);
  const [hintResult, setHintResult] = useState<{
    hintText: string;
    citations: Array<{ title: string; sectionOrPage: string }>;
    disclaimer: string;
    mode: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setCheckinResult(null);
    setHintResult(null);
    setHintError(null);

    Promise.all([
      fetchBlueprintDetailApi(moduleId),
      fetchActiveClassroomSessionApi(moduleId).catch(() => ({ ok: true as const, session: null })),
      isSignedIn
        ? fetchThreeStateProgressApi(moduleId).catch(() => ({ ok: true as const, progress: [] }))
        : Promise.resolve({ ok: true as const, progress: [] as ThreeStateModuleProgress[] }),
    ])
      .then(([bpRes, sessRes, progRes]) => {
        if (cancelled) return;
        const bpPayload = bpRes.publishedVersion?.payload ?? null;
        setPayload(bpPayload);
        setVersionLabel(bpRes.publishedVersion?.versionLabel || "v1.0");
        setLiveSession(sessRes.session);
        setThreeState(progRes.progress[0] ?? null);

        if (sessRes.session?.activePhaseId) {
          setActivePhaseId(sessRes.session.activePhaseId);
        } else if (bpPayload?.phases?.[0]?.id) {
          setActivePhaseId(bpPayload.phases[0].id);
        }
      })
      .catch(() => {
        if (!cancelled) setPayload(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [moduleId, isSignedIn]);

  if (loading) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#0b0f19] p-5 text-xs text-slate-400">
        正在加载模块统一课程蓝图与三态进度...
      </div>
    );
  }

  if (!payload) {
    return null;
  }

  const archetypeMeta =
    PEDAGOGICAL_ARCHETYPE_META[payload.archetype as PedagogicalArchetype] ??
    PEDAGOGICAL_ARCHETYPE_META.mindset_context;

  const activePhase: BlueprintPhase =
    payload.phases.find((p) => p.id === activePhaseId) || payload.phases[0];

  const handleSubmitCheckin = async () => {
    if (!isSignedIn) {
      setCheckinResult({
        ok: false,
        isCorrect: null,
        explanation: "",
        message: "请先登录邮箱账号后提交课堂先验预测与行动记录。",
      });
      return;
    }
    if (!reflectionText.trim()) {
      setCheckinResult({
        ok: false,
        isCorrect: null,
        explanation: "",
        message: "请先简述你的判断理由或观察结论（哪怕一句话）。",
      });
      return;
    }
    setCheckinBusy(true);
    setCheckinResult(null);
    try {
      const res = await submitClassroomCheckinApi({
        sessionId: liveSession?.id ?? null,
        moduleId,
        phaseId: activePhase.id,
        predictionAnswer: selectedOptionIdx,
        attemptReflection: reflectionText,
      });
      setCheckinResult({
        ok: true,
        isCorrect: res.isCorrect,
        explanation: res.explanation,
        message:
          res.isCorrect === true
            ? "预测命中要点！已计入课堂参与记录，请继续在下方实操或 Diff 环节验证。"
            : res.isCorrect === false
            ? "预测与真实隐患存在偏差——这正是课堂讨论重点，请查看下方解析并结合实操核对。"
            : "已保存本环节判断与行动记录。",
      });
      const updated = await fetchThreeStateProgressApi(moduleId).catch(() => null);
      if (updated?.progress[0]) setThreeState(updated.progress[0]);
    } catch (err) {
      setCheckinResult({
        ok: false,
        isCorrect: null,
        explanation: "",
        message: err instanceof Error ? err.message : "提交预测记录失败。",
      });
    } finally {
      setCheckinBusy(false);
    }
  };

  const handleRequestHint = async () => {
    setHintError(null);
    if (!isSignedIn) {
      setHintError("请先登录账号后再请求带出处 AI 学习引导提示。");
      return;
    }
    setHintBusy(true);
    try {
      const res = await requestGroundedClassroomHintApi({
        moduleId,
        phaseId: activePhase.id,
        attemptText,
      });
      setHintResult(res);
    } catch (err) {
      setHintError(err instanceof Error ? err.message : "获取带来源提示失败。");
    } finally {
      setHintBusy(false);
    }
  };

  return (
    <section className="space-y-4">
      <ThreeStateProgressStrip progress={threeState} />

      <div className="rounded-xl border border-white/10 bg-[#0b0f19] p-5 space-y-4">
        {/* Header Metadata (Zero-Pill Discipline: clean unboxed typographic separators) */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono text-sky-300">课程蓝图 {versionLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-200">{archetypeMeta.label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">预计 {payload.estimatedMinutes} 分钟</span>
            </div>
            <h2 className="text-lg font-bold text-white">{payload.title}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{archetypeMeta.focus}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                try {
                  const sessRes = await fetchActiveClassroomSessionApi(moduleId);
                  setLiveSession(sessRes.session);
                  if (sessRes.session?.activePhaseId) {
                    setActivePhaseId(sessRes.session.activePhaseId);
                  }
                } catch {
                  // ignore transient poll error
                }
              }}
              className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              title="从教师课堂时间线中控拉取最新环节同步"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-300" />
              <span>刷新课堂同步</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onSwitchToReveal({
                  moduleId,
                  labId: activePhase.linkedSandboxId || undefined,
                  slideOffset: activePhase.revealAnchor?.vOffset ?? 0,
                })
              }
              className="px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-400/40 text-sky-200 hover:bg-sky-500/25 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PresentationIcon className="w-3.5 h-3.5" />
              <span>切到本环节 Reveal 投影</span>
            </button>
            {onOpenProjectHub && (
              <button
                type="button"
                onClick={() => onOpenProjectHub("workspace", moduleId)}
                className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>进入 Project Studio</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Classroom Banner if Instructor Pushed Live Phase */}
        {liveSession && (
          <div className="p-3.5 rounded-lg border border-emerald-400/35 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <div className="font-semibold text-emerald-200">
                教师正在带教当前模块 · 课堂推进至「
                {payload.phases.find((p) => p.id === liveSession.activePhaseId)?.title ||
                  liveSession.activePhaseId}
                」
              </div>
              {liveSession.promptQuestion && (
                <div className="text-emerald-100/90">
                  课堂即时指令：{liveSession.promptQuestion}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setActivePhaseId(liveSession.activePhaseId)}
              className="px-3 py-1.5 rounded-lg bg-emerald-400 text-slate-950 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              同步教师环节
            </button>
          </div>
        )}

        {/* Interactive Teaching Phase Timeline Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg bg-black/40 border border-white/10">
          {payload.phases.map((phase) => {
            const active = phase.id === activePhase.id;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => {
                  setActivePhaseId(phase.id);
                  setCheckinResult(null);
                  setHintResult(null);
                  setHintError(null);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? "bg-white text-slate-950 font-semibold"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <span className="font-mono tabular-nums">0{phase.order}</span>
                <span>{BLUEPRINT_PHASE_LABELS[phase.phaseType]}</span>
              </button>
            );
          })}
        </div>

        {/* Two-Zone Stage (65% Main Stage / 35% Student Action & Attempt-First Hint) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 7 Cols: Phase Content, Prediction Challenge, Source Citations */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 rounded-xl border border-white/10 bg-white/[0.02] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  {BLUEPRINT_PHASE_LABELS[activePhase.phaseType]} · 目标：{activePhase.objectiveRef}
                </span>
                <span className="font-mono tabular-nums">{activePhase.durationMinutes} 分钟</span>
              </div>
              <h3 className="text-base font-bold text-white">{activePhase.title}</h3>

              <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed list-disc pl-4">
                {activePhase.slideSummaryBullets.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>

              {activePhase.linkedSandboxId && (
                <div className="pt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onSwitchToReveal({
                        moduleId,
                        labId: activePhase.linkedSandboxId || undefined,
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-sky-400 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>打开对应互动沙盘（{activePhase.linkedSandboxId}）</span>
                  </button>
                </div>
              )}
            </div>

            {/* Error Prediction Challenge if present on this phase */}
            {activePhase.predictionChallenge && (
              <div className="p-4 rounded-xl border border-amber-400/35 bg-amber-500/5 space-y-3">
                <div className="text-xs font-semibold text-amber-200">
                  先做错误猜测 · 再看真实结论（防“看 PPT 以为会了”）
                </div>
                <p className="text-xs text-slate-100 leading-relaxed">
                  {activePhase.predictionChallenge.prompt}
                </p>
                <pre className="p-3 rounded-lg bg-black/70 border border-white/10 text-[11px] font-mono text-sky-200 overflow-x-auto leading-relaxed">
                  {activePhase.predictionChallenge.codeOrScenarioSnippet}
                </pre>

                <div className="space-y-2">
                  {activePhase.predictionChallenge.options.map((opt, idx) => {
                    const val = String(idx);
                    const picked = selectedOptionIdx === val;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedOptionIdx(val)}
                        className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                          picked
                            ? "border-sky-400 bg-sky-500/15 text-white"
                            : "border-white/10 bg-black/30 text-slate-300 hover:border-white/25"
                        }`}
                      >
                        <span className="font-mono text-sky-300 mr-2">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Grounded Source Citations */}
            <div className="p-4 rounded-xl border border-white/10 bg-black/30 space-y-2">
              <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                <span>本单元绑定权威出处与证据索引</span>
              </div>
              <div className="divide-y divide-white/10">
                {payload.sourceCitations.map((cit) => (
                  <div key={cit.sourceId} className="py-2 flex items-start justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="text-slate-100 font-medium">
                        {cit.title} · <span className="text-sky-300">{cit.sectionOrPage}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{cit.claimSummary}</div>
                    </div>
                    {cit.url.startsWith("http") && (
                      <a
                        href={cit.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-300 hover:text-sky-200 shrink-0 inline-flex items-center gap-1 text-[11px]"
                      >
                        <span>来源</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Student Action (Do -> Explain -> Verify) & Attempt-First Grounded Hint */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl border border-white/10 bg-white/[0.02] space-y-3 text-xs">
              <div className="font-semibold text-white">学员动作与验收标准</div>
              <div className="text-slate-300 leading-relaxed">
                <strong className="text-slate-100">本环节动作：</strong>
                {activePhase.studentAction}
              </div>
              <div className="text-slate-300">
                <strong className="text-slate-100">预期产物：</strong>
                {activePhase.expectedArtifact}
              </div>
              <ul className="space-y-1 text-[11px] text-emerald-200/90 list-disc pl-4">
                {activePhase.acceptanceCriteria.map((cri, idx) => (
                  <li key={idx}>{cri}</li>
                ))}
              </ul>

              <div className="pt-2 border-t border-white/10 space-y-2">
                <label className="block text-[11px] font-medium text-slate-200">
                  写下你的预测理由或本环节观察结论
                </label>
                <textarea
                  value={reflectionText}
                  onChange={(e) => setReflectionText(e.target.value)}
                  rows={3}
                  placeholder="例如：客户端传 price 会在 DevTools 被直接改成 0.01，必须由服务端按 SKU 查价..."
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white placeholder:text-slate-500"
                />
                <button
                  type="button"
                  disabled={checkinBusy}
                  onClick={handleSubmitCheckin}
                  className="w-full px-3 py-2 rounded-lg bg-emerald-400 text-slate-950 font-semibold hover:bg-emerald-300 transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{checkinBusy ? "正在记录..." : "提交我的预测与观察记录"}</span>
                </button>

                {checkinResult && (
                  <div
                    className={`p-3 rounded-lg border text-[11px] space-y-1 ${
                      checkinResult.ok
                        ? checkinResult.isCorrect === false
                          ? "border-amber-400/40 bg-amber-500/10 text-amber-100"
                          : "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                        : "border-rose-400/40 bg-rose-500/10 text-rose-200"
                    }`}
                  >
                    <div className="font-semibold flex items-center gap-1.5">
                      {checkinResult.ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{checkinResult.message}</span>
                    </div>
                    {checkinResult.explanation && (
                      <div className="text-slate-200 leading-relaxed">
                        解析：{checkinResult.explanation}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Attempt-First Source-Grounded AI Hint */}
            <div className="p-4 rounded-xl border border-white/10 bg-black/35 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white inline-flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5 text-sky-400" />
                  <span>卡点自查提示（先尝试，再解锁）</span>
                </span>
                <span className="text-[11px] text-slate-400">不计入掌握度</span>
              </div>

              <textarea
                value={attemptText}
                onChange={(e) => setAttemptText(e.target.value)}
                rows={2}
                placeholder="请先写下你已尝试的排查步骤或卡住的原因（至少 8 个字）..."
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />

              <button
                type="button"
                disabled={hintBusy}
                onClick={handleRequestHint}
                className="w-full px-3 py-2 rounded-lg border border-sky-400/40 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 font-medium transition-colors disabled:opacity-60 cursor-pointer"
              >
                {hintBusy ? "正在结合课程来源生成提示..." : "提交尝试并解锁带出处提示"}
              </button>

              {hintError && (
                <div className="p-2.5 rounded-lg border border-rose-400/40 bg-rose-500/10 text-[11px] text-rose-200">
                  {hintError}
                </div>
              )}

              {hintResult && (
                <div className="p-3 rounded-lg border border-sky-400/35 bg-sky-500/10 space-y-2 text-[11px]">
                  <div className="text-sky-100 leading-relaxed whitespace-pre-wrap">
                    {hintResult.hintText}
                  </div>
                  <div className="pt-1.5 border-t border-white/10 text-slate-300 space-y-0.5">
                    <div className="font-medium text-sky-200">绑定课程依据：</div>
                    {hintResult.citations.map((c, idx) => (
                      <div key={idx}>
                        · {c.title}（{c.sectionOrPage}）
                      </div>
                    ))}
                  </div>
                  <div className="text-[10px] text-slate-400">{hintResult.disclaimer}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
