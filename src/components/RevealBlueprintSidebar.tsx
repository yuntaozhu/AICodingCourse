import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  LayoutGrid,
  RefreshCw,
  Send,
  X,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { stopRevealKey, stopRevealWheel } from "@/components/sandboxes/revealEvents";
import {
  BLUEPRINT_PHASE_LABELS,
  PEDAGOGICAL_ARCHETYPE_META,
  type BlueprintPhase,
  type LessonBlueprintPayload,
  type PedagogicalArchetype,
} from "@/data/lessonBlueprints";
import {
  fetchActiveClassroomSessionApi,
  fetchBlueprintDetailApi,
  submitClassroomCheckinApi,
  type LiveClassroomSessionRecord,
} from "@/lib/apiClient";

interface RevealBlueprintSidebarProps {
  isOpen: boolean;
  activeModuleId: string | undefined;
  activeModuleLabel?: string;
  onClose: () => void;
  onOpenCourseSystem?: (moduleId?: string) => void;
}

export default function RevealBlueprintSidebar({
  isOpen,
  activeModuleId,
  activeModuleLabel,
  onClose,
  onOpenCourseSystem,
}: RevealBlueprintSidebarProps) {
  const { session } = useAuth();
  const [payload, setPayload] = useState<LessonBlueprintPayload | null>(null);
  const [versionLabel, setVersionLabel] = useState<string>("v1.0");
  const [liveSession, setLiveSession] = useState<LiveClassroomSessionRecord | null>(null);
  const [activePhaseId, setActivePhaseId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedOptionIdx, setSelectedOptionIdx] = useState<string>("");
  const [reflectionText, setReflectionText] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [checkinFeedback, setCheckinFeedback] = useState<{
    ok: boolean;
    isCorrect: boolean | null;
    explanation: string;
    message: string;
  } | null>(null);

  const loadModuleBlueprint = async (modId: string) => {
    setLoading(true);
    setErrorMsg(null);
    setCheckinFeedback(null);
    try {
      const [bpRes, sessRes] = await Promise.all([
        fetchBlueprintDetailApi(modId),
        fetchActiveClassroomSessionApi(modId).catch(() => ({ ok: true as const, session: null })),
      ]);
      const nextPayload = bpRes.publishedVersion?.payload ?? null;
      setPayload(nextPayload);
      setVersionLabel(bpRes.publishedVersion?.versionLabel || "v1.0");
      setLiveSession(sessRes.session);
      if (sessRes.session?.activePhaseId) {
        setActivePhaseId(sessRes.session.activePhaseId);
      } else if (nextPayload?.phases?.[0]?.id) {
        setActivePhaseId(nextPayload.phases[0].id);
      } else {
        setActivePhaseId("");
      }
    } catch {
      setErrorMsg("当前无法加载该模块课程蓝图，请稍后刷新重试。");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !activeModuleId) return;
    void loadModuleBlueprint(activeModuleId);
  }, [isOpen, activeModuleId]);

  if (!isOpen) return null;

  const activePhase: BlueprintPhase | undefined =
    payload?.phases.find((p) => p.id === activePhaseId) || payload?.phases[0];

  const archetypeMeta = payload
    ? PEDAGOGICAL_ARCHETYPE_META[payload.archetype as PedagogicalArchetype] ??
      PEDAGOGICAL_ARCHETYPE_META.mindset_context
    : null;

  const handleSubmitCheckin = async () => {
    if (!activeModuleId || !activePhase) return;
    if (!session) {
      setCheckinFeedback({
        ok: false,
        isCorrect: null,
        explanation: "",
        message: "请先登录邮箱账号后再记录课堂先验预测。",
      });
      return;
    }
    if (!reflectionText.trim()) {
      setCheckinFeedback({
        ok: false,
        isCorrect: null,
        explanation: "",
        message: "请先输入一句话判断理由或课堂观察结论。",
      });
      return;
    }
    setSubmitting(true);
    setCheckinFeedback(null);
    try {
      const res = await submitClassroomCheckinApi({
        sessionId: liveSession?.id ?? null,
        moduleId: activeModuleId,
        phaseId: activePhase.id,
        predictionAnswer: selectedOptionIdx,
        attemptReflection: reflectionText,
      });
      setCheckinFeedback({
        ok: true,
        isCorrect: res.isCorrect,
        explanation: res.explanation,
        message:
          res.isCorrect === true
            ? "预测命中核心判断，已同步至教师课堂看板。"
            : res.isCorrect === false
            ? "预测与真实隐患存在偏差，建议结合对应沙盘或 Diff 验证。"
            : "已保存本环节课堂观察记录。",
      });
    } catch (err) {
      setCheckinFeedback({
        ok: false,
        isCorrect: null,
        explanation: "",
        message: err instanceof Error ? err.message : "提交课堂预测失败。",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside
      aria-label="课堂同步蓝图投影面板"
      onWheel={stopRevealWheel}
      onKeyDown={stopRevealKey}
      className="w-[380px] max-w-[92vw] h-screen shrink-0 bg-white border-l border-slate-200 flex flex-col text-xs text-slate-700 z-40 shadow-xl"
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-[11px] text-sky-700 font-semibold truncate">
            {activeModuleLabel || activeModuleId?.toUpperCase() || "蓝图投影"} · {versionLabel}
          </div>
          <div className="font-semibold text-slate-900 truncate">课堂同步蓝图与先验预测</div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {activeModuleId && (
            <button
              type="button"
              onClick={() => void loadModuleBlueprint(activeModuleId)}
              title="从教师课堂时间线中控刷新同步状态"
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-700" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭蓝图同步面板"
            className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!activeModuleId ? (
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
            当前正在浏览附加资源幻灯片，切回 M1–M13 模块主线后可查看对应课程蓝图。
          </div>
        ) : loading ? (
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
            正在同步模块课程蓝图与课堂推进状态...
          </div>
        ) : errorMsg ? (
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 space-y-2">
            <div>{errorMsg}</div>
            <button
              type="button"
              onClick={() => void loadModuleBlueprint(activeModuleId)}
              className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-semibold cursor-pointer whitespace-nowrap"
            >
              重新加载
            </button>
          </div>
        ) : !payload || !activePhase ? (
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
            暂无该模块的已发布课程蓝图。
          </div>
        ) : (
          <>
            {/* Archetype summary */}
            {archetypeMeta && (
              <div className="space-y-1 pb-3 border-b border-slate-200">
                <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-800 font-medium">{archetypeMeta.label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{payload.estimatedMinutes} 分钟</span>
                </div>
                <div className="font-bold text-sm text-slate-900">{payload.title}</div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{archetypeMeta.focus}</p>
              </div>
            )}

            {/* Live Instructor Session Banner */}
            {liveSession && (
              <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-emerald-800">
                    教师中控正在带教 · {liveSession.activeViewMode}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePhaseId(liveSession.activePhaseId)}
                    className="px-2.5 py-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    同步环节
                  </button>
                </div>
                {liveSession.promptQuestion && (
                  <div className="text-[11px] text-emerald-900 leading-relaxed">
                    即时提问：{liveSession.promptQuestion}
                  </div>
                )}
              </div>
            )}

            {/* Phase Switcher */}
            <div className="flex flex-wrap gap-1.5">
              {payload.phases.map((phase) => {
                const active = phase.id === activePhase.id;
                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => {
                      setActivePhaseId(phase.id);
                      setCheckinFeedback(null);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? "bg-sky-700 text-white font-semibold"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <span className="font-mono tabular-nums mr-1">0{phase.order}</span>
                    <span>{BLUEPRINT_PHASE_LABELS[phase.phaseType]}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Phase Projection Detail */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>目标：{activePhase.objectiveRef}</span>
                <span className="font-mono tabular-nums">{activePhase.durationMinutes}m</span>
              </div>
              <div className="font-semibold text-slate-900 text-sm">{activePhase.title}</div>
              <ul className="space-y-1 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
                {activePhase.slideSummaryBullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-700 space-y-1">
                <div>
                  <strong className="text-slate-900">学员动作：</strong>
                  {activePhase.studentAction}
                </div>
                <div>
                  <strong className="text-emerald-700">验收产物：</strong>
                  {activePhase.expectedArtifact}
                </div>
              </div>

              {/* Instructor-Only Notes (stripped by backend for learners) */}
              {activePhase.instructorPrompt && (
                <div className="p-2.5 rounded-lg border border-amber-200 bg-amber-50 text-[11px] text-amber-900 space-y-1">
                  <div className="font-semibold text-amber-800">教师口播提示（仅授权教师可见）</div>
                  <div className="leading-relaxed">{activePhase.instructorPrompt}</div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {activePhase.linkedSandboxId && (
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("reveal:jump-lab", {
                          detail: { labId: activePhase.linkedSandboxId },
                        })
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>跳至沙盘</span>
                  </button>
                )}
                {onOpenCourseSystem && (
                  <button
                    type="button"
                    onClick={() => onOpenCourseSystem(activeModuleId)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>打开模块工作台</span>
                  </button>
                )}
              </div>
            </div>

            {/* Prediction Quick Check-in */}
            {activePhase.predictionChallenge && (
              <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/70 space-y-2.5">
                <div className="font-semibold text-amber-900">课堂先验预测打卡</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  {activePhase.predictionChallenge.prompt}
                </p>
                <div className="space-y-1.5">
                  {activePhase.predictionChallenge.options.map((opt, idx) => {
                    const val = String(idx);
                    const picked = selectedOptionIdx === val;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedOptionIdx(val)}
                        className={`w-full text-left p-2 rounded-lg border text-[11px] cursor-pointer transition-colors ${
                          picked
                            ? "border-sky-600 bg-sky-50 text-slate-900 font-semibold"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span className="font-mono text-sky-700 mr-1.5">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  rows={2}
                  value={reflectionText}
                  onChange={(e) => setReflectionText(e.target.value)}
                  placeholder="写下你的判断依据，提交后将计入参与记录..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-[11px] text-slate-900 placeholder:text-slate-400"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitCheckin}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3 h-3" />
                    <span>{submitting ? "提交中..." : "提交课堂预测"}</span>
                  </button>
                  {!session && (
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent("app:open-login"))}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      去登录
                    </button>
                  )}
                </div>

                {checkinFeedback && (
                  <div
                    className={`p-2.5 rounded-lg border text-[11px] space-y-1 ${
                      checkinFeedback.ok
                        ? checkinFeedback.isCorrect === false
                          ? "border-amber-200 bg-amber-50 text-amber-900"
                          : "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-rose-200 bg-rose-50 text-rose-800"
                    }`}
                  >
                    <div className="font-semibold flex items-center gap-1">
                      {checkinFeedback.ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{checkinFeedback.message}</span>
                    </div>
                    {checkinFeedback.explanation && (
                      <div className="text-slate-700 leading-relaxed">
                        解析：{checkinFeedback.explanation}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Source Citations */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-sky-700" />
                <span>绑定出处与知识源</span>
              </div>
              <div className="space-y-1.5 text-[11px] text-slate-600">
                {payload.sourceCitations.map((cit) => (
                  <div key={cit.sourceId} className="leading-relaxed">
                    <span className="text-slate-900 font-medium">{cit.title}</span> ·{" "}
                    <span className="text-sky-700">{cit.sectionOrPage}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
