import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  FlaskConical,
  FolderGit2,
  Play,
  Presentation as PresentationIcon,
  RefreshCw,
  Users,
} from "lucide-react";
import { COURSE_MODULES } from "@/data/courseCurriculum";
import {
  BLUEPRINT_PHASE_LABELS,
  type BlueprintPhase,
  type LessonBlueprintPayload,
} from "@/data/lessonBlueprints";
import {
  downloadStaffModulePptxApi,
  fetchActiveClassroomSessionApi,
  fetchBlueprintDetailApi,
  fetchStaffClassroomTelemetryApi,
  updateStaffClassroomSessionApi,
  type ClassroomTelemetryRecord,
  type LiveClassroomSessionRecord,
} from "@/lib/apiClient";

interface ClassroomTimelineConsoleProps {
  cohorts: Array<{ id: number; code: string; title: string; learnerCount: number }>;
  onSwitchToReveal?: (target: { moduleId?: string; labId?: string; slideOffset?: number }) => void;
  onOpenModule?: (moduleId: string) => void;
  onOpenProjects?: (moduleId?: string) => void;
}

export default function ClassroomTimelineConsole({
  cohorts,
  onSwitchToReveal,
  onOpenModule,
  onOpenProjects,
}: ClassroomTimelineConsoleProps) {
  const [selectedCohortId, setSelectedCohortId] = useState<number | null>(
    cohorts[0]?.id ?? null
  );
  const [selectedModuleId, setSelectedModuleId] = useState<string>("m9");
  const [blueprintPayload, setBlueprintPayload] = useState<LessonBlueprintPayload | null>(null);
  const [liveSession, setLiveSession] = useState<LiveClassroomSessionRecord | null>(null);
  const [telemetry, setTelemetry] = useState<ClassroomTelemetryRecord | null>(null);

  const [activePhaseId, setActivePhaseId] = useState<string>("");
  const [activeViewMode, setActiveViewMode] = useState<
    "reveal" | "sandbox" | "repo_diff" | "student_work"
  >("reveal");
  const [promptQuestion, setPromptQuestion] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadModuleContext = async (moduleId: string) => {
    try {
      const [bpRes, sessRes, telRes] = await Promise.all([
        fetchBlueprintDetailApi(moduleId),
        fetchActiveClassroomSessionApi(moduleId),
        fetchStaffClassroomTelemetryApi(moduleId),
      ]);
      const payload = bpRes.publishedVersion?.payload ?? null;
      setBlueprintPayload(payload);
      setLiveSession(sessRes.session);
      setTelemetry(telRes.telemetry);
      if (sessRes.session) {
        setActivePhaseId(sessRes.session.activePhaseId);
        setActiveViewMode(sessRes.session.activeViewMode);
        setPromptQuestion(sessRes.session.promptQuestion);
      } else if (payload?.phases?.[0]) {
        setActivePhaseId(payload.phases[0].id);
        setPromptQuestion(payload.phases[0].instructorPrompt || "");
      }
    } catch {
      setNotice("加载模块课堂时间线失败。");
    }
  };

  useEffect(() => {
    void loadModuleContext(selectedModuleId);
  }, [selectedModuleId]);

  const activePhase: BlueprintPhase | undefined =
    blueprintPayload?.phases.find((p) => p.id === activePhaseId) ||
    blueprintPayload?.phases[0];

  const handlePushLivePhase = async (
    nextPhase: BlueprintPhase,
    nextMode: "reveal" | "sandbox" | "repo_diff" | "student_work"
  ) => {
    setBusy(true);
    setNotice(null);
    setActivePhaseId(nextPhase.id);
    setActiveViewMode(nextMode);
    const nextPrompt = nextPhase.instructorPrompt || promptQuestion;
    setPromptQuestion(nextPrompt);

    try {
      const res = await updateStaffClassroomSessionApi({
        cohortId: selectedCohortId,
        moduleId: selectedModuleId,
        activePhaseId: nextPhase.id,
        activeViewMode: nextMode,
        promptQuestion: nextPrompt,
        status: "live",
      });
      setLiveSession(res.session);
      setTelemetry(res.telemetry);
      setNotice(
        `已实时推送环节「${nextPhase.title}」（投影视图：${nextMode}），学员端可一键同步。`
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "推送课堂环节失败。");
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshTelemetry = async () => {
    try {
      const res = await fetchStaffClassroomTelemetryApi(selectedModuleId);
      setTelemetry(res.telemetry);
    } catch {
      // ignore transient error
    }
  };

  const handleDownloadModulePptx = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const filename = await downloadStaffModulePptxApi(selectedModuleId);
      setNotice(`已导出本课线上版本可编辑 PPTX 讲义包：${filename}`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "导出本课 PPTX 失败。");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Top Control Strip */}
      <div className="p-4 rounded-xl border border-white/10 bg-[#0b0f19] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-slate-400">带教班级</label>
            <select
              value={selectedCohortId ?? ""}
              onChange={(e) =>
                setSelectedCohortId(e.target.value ? Number(e.target.value) : null)
              }
              className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-white"
            >
              <option value="">全校/试讲模式</option>
              {cohorts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {c.title} ({c.learnerCount}人)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-slate-400">授课模块</label>
            <select
              value={selectedModuleId}
              onChange={(e) => setSelectedModuleId(e.target.value)}
              className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-white"
            >
              {COURSE_MODULES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code} · {m.title.replace(/^Module\s+\d+(?:-\w+)?:\s*/i, "")}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* One-Click Classroom Surface Switchers */}
        <div className="flex flex-wrap items-center gap-2">
          {onSwitchToReveal && (
            <button
              type="button"
              onClick={() =>
                onSwitchToReveal({
                  moduleId: selectedModuleId,
                  labId: activePhase?.linkedSandboxId || undefined,
                  slideOffset: activePhase?.revealAnchor?.vOffset ?? 0,
                })
              }
              className="px-3 py-1.5 rounded-lg bg-sky-400 text-slate-950 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PresentationIcon className="w-3.5 h-3.5" />
              <span>切到 Reveal 投影</span>
            </button>
          )}
          {activePhase?.linkedSandboxId && onSwitchToReveal && (
            <button
              type="button"
              onClick={() =>
                onSwitchToReveal({
                  moduleId: selectedModuleId,
                  labId: activePhase.linkedSandboxId || undefined,
                })
              }
              className="px-3 py-1.5 rounded-lg border border-sky-400/40 bg-sky-500/15 text-sky-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>打开互动沙盘</span>
            </button>
          )}
          {onOpenProjects && (
            <button
              type="button"
              onClick={() => onOpenProjects(selectedModuleId)}
              className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>打开 Repo / Diff 工作区</span>
            </button>
          )}
          {onOpenModule && (
            <button
              type="button"
              onClick={() => onOpenModule(selectedModuleId)}
              className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
            >
              预览学员学习页
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadModulePptx}
            className="px-3 py-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出可编辑 PPTX</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl border border-emerald-400/35 bg-emerald-500/10 text-emerald-100">
          {notice}
        </div>
      )}

      {/* Main 12-Col Timeline + Live Learner Evidence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 7 Cols: Classroom Phase Timeline & Instructor Coaching Prompts */}
        <div className="lg:col-span-7 space-y-3">
          <div className="p-4 rounded-xl border border-white/10 bg-[#0b0f19] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold text-white">
                课堂环节时间线（点击环节推进课堂同步）
              </div>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {liveSession?.status === "live"
                  ? `授课中 · 视图 ${activeViewMode}`
                  : "准备就绪"}
              </span>
            </div>

            <div className="space-y-2.5">
              {(blueprintPayload?.phases || []).map((phase) => {
                const isActive = phase.id === activePhase?.id;
                return (
                  <div
                    key={phase.id}
                    className={`p-3.5 rounded-xl border space-y-2 transition-colors ${
                      isActive
                        ? "border-sky-400/50 bg-sky-500/10"
                        : "border-white/10 bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-semibold text-white">
                        0{phase.order} · {BLUEPRINT_PHASE_LABELS[phase.phaseType]} — {phase.title}
                      </div>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {phase.durationMinutes} 分钟
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-300 leading-relaxed">
                      <strong className="text-slate-100">教师口播/带教提示：</strong>
                      {phase.instructorPrompt || "结合案例真实故障引导学员先做判断。"}
                    </div>

                    <div className="text-[11px] text-amber-200/90">
                      <strong>常见易错点：</strong>
                      {phase.commonMistake}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handlePushLivePhase(phase, "reveal")}
                        className="px-2.5 py-1 rounded-md bg-white text-slate-950 font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        <span>推进此环节（Reveal 投影）</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handlePushLivePhase(phase, "sandbox")}
                        className="px-2.5 py-1 rounded-md border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        切沙盘实操
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handlePushLivePhase(phase, "repo_diff")}
                        className="px-2.5 py-1 rounded-md border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        切 Repo/Diff
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Real-Time Learner Prediction Distribution & Submissions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-xl border border-white/10 bg-[#0b0f19] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold text-white inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-sky-400" />
                <span>全班先验预测与卡点分布</span>
              </div>
              <button
                type="button"
                onClick={handleRefreshTelemetry}
                className="px-2.5 py-1 rounded-md border border-white/15 text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>刷新</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-center">
              <div className="p-2.5 rounded-lg border border-white/10 bg-white/[0.02]">
                <div className="text-[11px] text-slate-400">预测提交数</div>
                <div className="text-lg font-bold text-white">
                  {telemetry?.checkinCount ?? 0}
                </div>
              </div>
              <div className="p-2.5 rounded-lg border border-white/10 bg-white/[0.02]">
                <div className="text-[11px] text-slate-400">客观命中率</div>
                <div className="text-lg font-bold text-emerald-300">
                  {telemetry?.objectiveAccuracyPct !== null &&
                  telemetry?.objectiveAccuracyPct !== undefined
                    ? `${telemetry.objectiveAccuracyPct}%`
                    : "--"}
                </div>
              </div>
              <div className="p-2.5 rounded-lg border border-white/10 bg-white/[0.02]">
                <div className="text-[11px] text-slate-400">模块提交数</div>
                <div className="text-lg font-bold text-sky-300">
                  {telemetry?.recentSubmissions.length ?? 0}
                </div>
              </div>
            </div>

            {telemetry && Object.keys(telemetry.optionCounts).length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="text-[11px] text-slate-400">预测选项分布（决定是否补讲）</div>
                <div className="flex flex-wrap gap-2 font-mono text-[11px] tabular-nums">
                  {Object.entries(telemetry.optionCounts).map(([optIdx, count]) => (
                    <span
                      key={optIdx}
                      className="px-2.5 py-1 rounded-md border border-white/10 bg-black/40 text-slate-200"
                    >
                      选项 {String.fromCharCode(65 + Number(optIdx))}: {count} 人
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="text-[11px] font-medium text-slate-300">最新学员课堂判断与卡点</div>
              {!telemetry || telemetry.recentCheckins.length === 0 ? (
                <div className="text-[11px] text-slate-500">
                  暂无学员预测记录；请引导学员在模块学习页提交先验错误猜测。
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {telemetry.recentCheckins.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-lg border border-white/10 bg-black/35 space-y-1 text-[11px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-white">
                          {item.learnerName || item.learnerEmail}
                        </span>
                        <span
                          className={`font-mono ${
                            item.isCorrect === true
                              ? "text-emerald-300"
                              : item.isCorrect === false
                              ? "text-amber-300"
                              : "text-slate-400"
                          }`}
                        >
                          {item.isCorrect === true
                            ? "命中"
                            : item.isCorrect === false
                            ? "认知偏差"
                            : "观察记录"}
                        </span>
                      </div>
                      <div className="text-slate-300 leading-relaxed">{item.attemptReflection}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {telemetry && telemetry.recentSubmissions.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="text-[11px] font-medium text-slate-300">最近模块提交物</div>
                <div className="space-y-1.5">
                  {telemetry.recentSubmissions.slice(0, 5).map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between gap-2 text-[11px] text-slate-300"
                    >
                      <span className="truncate">
                        {sub.learnerName} · {sub.artifactTitle}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-emerald-300 shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        {sub.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
