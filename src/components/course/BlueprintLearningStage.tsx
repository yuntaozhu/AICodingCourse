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
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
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

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-sky-700">课程蓝图 {versionLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-700 font-medium">{archetypeMeta.label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">预计 {payload.estimatedMinutes} 分钟</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">{payload.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{archetypeMeta.focus}</p>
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
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              title="从教师课堂时间线中控拉取最新环节同步"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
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
              className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PresentationIcon className="w-3.5 h-3.5" />
              <span>切到本环节 Reveal 投影</span>
            </button>
            {onOpenProjectHub && (
              <button
                type="button"
                onClick={() => onOpenProjectHub("workspace", moduleId)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-sky-600" />
                <span>进入 Project Studio</span>
              </button>
            )}
          </div>
        </div>

        {liveSession && (
          <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <div className="font-semibold text-emerald-900">
                教师正在带教当前模块 · 课堂推进至「
                {payload.phases.find((p) => p.id === liveSession.activePhaseId)?.title ||
                  liveSession.activePhaseId}
                」
              </div>
              {liveSession.promptQuestion && (
                <div className="text-emerald-800">
                  课堂即时指令：{liveSession.promptQuestion}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setActivePhaseId(liveSession.activePhaseId)}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              同步教师环节
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 border border-slate-200">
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
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? "bg-white text-slate-900 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                }`}
              >
                <span className="font-mono tabular-nums text-sky-700">0{phase.order}</span>
                <span>{BLUEPRINT_PHASE_LABELS[phase.phaseType]}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 sm:p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {BLUEPRINT_PHASE_LABELS[activePhase.phaseType]} · 目标：{activePhase.objectiveRef}
                </span>
                <span className="font-mono tabular-nums">{activePhase.durationMinutes} 分钟</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">{activePhase.title}</h3>

              <ul className="space-y-1.5 text-sm text-slate-700 leading-relaxed list-disc pl-4">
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
                    className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>打开对应互动沙盘（{activePhase.linkedSandboxId}）</span>
                  </button>
                </div>
              )}
            </div>

            {activePhase.predictionChallenge && (
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/70 space-y-3">
                <div className="text-xs font-semibold text-amber-900">
                  先做错误猜测 · 再看真实结论（防“看 PPT 以为会了”）
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {activePhase.predictionChallenge.prompt}
                </p>
                <pre className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-mono overflow-x-auto leading-relaxed">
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
                        className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer ${
                          picked
                            ? "border-sky-600 bg-sky-50 text-slate-900 font-semibold"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span className="font-mono text-sky-700 mr-2">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-sky-600" />
                <span>本单元绑定权威出处与证据索引</span>
              </div>
              <div className="divide-y divide-slate-200">
                {payload.sourceCitations.map((cit) => (
                  <div key={cit.sourceId} className="py-2 flex items-start justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="text-slate-900 font-medium">
                        {cit.title} · <span className="text-sky-700">{cit.sectionOrPage}</span>
                      </div>
                      <div className="text-xs text-slate-600">{cit.claimSummary}</div>
                    </div>
                    {cit.url.startsWith("http") && (
                      <a
                        href={cit.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-700 hover:underline shrink-0 inline-flex items-center gap-1 text-xs"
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

          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3 text-xs sm:text-sm">
              <div className="font-bold text-slate-900">学员动作与验收标准</div>
              <div className="text-slate-700 leading-relaxed">
                <strong className="text-slate-900">本环节动作：</strong>
                {activePhase.studentAction}
              </div>
              <div className="text-slate-700">
                <strong className="text-slate-900">预期产物：</strong>
                {activePhase.expectedArtifact}
              </div>
              <ul className="space-y-1 text-xs text-emerald-800 list-disc pl-4">
                {activePhase.acceptanceCriteria.map((cri, idx) => (
                  <li key={idx}>{cri}</li>
                ))}
              </ul>

              <div className="pt-2 border-t border-slate-200 space-y-2">
                <label className="block text-xs font-semibold text-slate-800">
                  写下你的预测理由或本环节观察结论
                </label>
                <textarea
                  value={reflectionText}
                  onChange={(e) => setReflectionText(e.target.value)}
                  rows={3}
                  placeholder="例如：客户端传 price 会在 DevTools 被直接改成 0.01，必须由服务端按 SKU 查价..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  disabled={checkinBusy}
                  onClick={handleSubmitCheckin}
                  className="w-full px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer text-xs sm:text-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{checkinBusy ? "正在记录..." : "提交我的预测与观察记录"}</span>
                </button>

                {checkinResult && (
                  <div
                    className={`p-3 rounded-xl border text-xs space-y-1 ${
                      checkinResult.ok
                        ? checkinResult.isCorrect === false
                          ? "border-amber-200 bg-amber-50 text-amber-900"
                          : "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-rose-200 bg-rose-50 text-rose-900"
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
                      <div className="text-slate-700 leading-relaxed">
                        解析：{checkinResult.explanation}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 inline-flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-sky-600" />
                  <span>卡点自查提示（先尝试，再解锁）</span>
                </span>
                <span className="text-[11px] text-slate-500">不计入掌握度</span>
              </div>

              <textarea
                value={attemptText}
                onChange={(e) => setAttemptText(e.target.value)}
                rows={2}
                placeholder="请先写下你已尝试的排查步骤或卡住的原因（至少 8 个字）..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
              />

              <button
                type="button"
                disabled={hintBusy}
                onClick={handleRequestHint}
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {hintBusy ? "正在结合课程来源生成提示..." : "提交尝试并解锁带出处提示"}
              </button>

              {hintError && (
                <div className="p-2.5 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-800">
                  {hintError}
                </div>
              )}

              {hintResult && (
                <div className="p-3 rounded-xl border border-sky-200 bg-sky-50/70 space-y-2 text-xs">
                  <div className="text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {hintResult.hintText}
                  </div>
                  <div className="pt-1.5 border-t border-sky-200 text-slate-600 space-y-0.5">
                    <div className="font-semibold text-sky-900">绑定课程依据：</div>
                    {hintResult.citations.map((c, idx) => (
                      <div key={idx}>
                        · {c.title}（{c.sectionOrPage}）
                      </div>
                    ))}
                  </div>
                  <div className="text-[11px] text-slate-500">{hintResult.disclaimer}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
