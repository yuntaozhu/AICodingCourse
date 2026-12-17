import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Download,
  GitCompare,
  Lock,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import { COURSE_MODULES } from "@/data/courseCurriculum";
import {
  BLUEPRINT_PHASE_LABELS,
  type BlueprintQualityAuditReport,
  type LessonBlueprintPayload,
} from "@/data/lessonBlueprints";
import {
  ApiError,
  auditStaffBlueprintVersionApi,
  createStaffBlueprintDraftApi,
  downloadStaffBlueprintPptxApi,
  fetchBlueprintDetailApi,
  publishStaffBlueprintVersionApi,
  updateStaffBlueprintVersionApi,
  type BlueprintModuleDetailResponse,
  type BlueprintVersionRecord,
} from "@/lib/apiClient";
import { useNativeConfirm } from "@/shared/ui/useNativeConfirm";

export default function BlueprintAuthoringWorkbench() {
  const { confirm, dialog: confirmDialog } = useNativeConfirm();
  const [selectedModuleId, setSelectedModuleId] = useState<string>("m9");
  const [detail, setDetail] = useState<BlueprintModuleDetailResponse | null>(null);
  const [selectedVersionId, setSelectedVersionId] = useState<number | null>(null);

  const [sourceNotes, setSourceNotes] = useState("");
  const [targetFocus, setTargetFocus] = useState("");
  const [useAiDraft, setUseAiDraft] = useState(true);

  const [editablePayload, setEditablePayload] = useState<LessonBlueprintPayload | null>(null);
  const [lockedSections, setLockedSections] = useState<string[]>([]);
  const [auditReport, setAuditReport] = useState<BlueprintQualityAuditReport | null>(null);
  const [showVersionDiff, setShowVersionDiff] = useState(false);

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const loadBlueprint = async (moduleId: string, preferVersionId?: number) => {
    try {
      const res = await fetchBlueprintDetailApi(moduleId);
      setDetail(res);
      const versions = res.versions || [];
      const target =
        (preferVersionId ? versions.find((v) => v.id === preferVersionId) : undefined) ||
        versions.find((v) => v.status === "draft" || v.status === "in_review") ||
        versions[0];

      if (target) {
        setSelectedVersionId(target.id);
        setEditablePayload(structuredClone(target.payload));
        setLockedSections(target.lockedSectionsJson || []);
        setAuditReport(
          target.latestAudit
            ? {
                passed: target.latestAudit.passed,
                scorePct: target.latestAudit.scorePct,
                checks: target.latestAudit.checksJson,
                auditedAt: target.latestAudit.createdAt,
              }
            : null
        );
      }
    } catch {
      setStatusMsg({ ok: false, text: "加载课程蓝图版本失败。" });
    }
  };

  useEffect(() => {
    void loadBlueprint(selectedModuleId);
  }, [selectedModuleId]);

  const selectedVersion: BlueprintVersionRecord | undefined = detail?.versions.find(
    (v) => v.id === selectedVersionId
  );

  // 已发布与已归档版本均为只读；归档版本只能「回滚发布」，不能直接编辑。
  const isReadOnly =
    selectedVersion?.status === "published" || selectedVersion?.status === "archived";

  // 未保存修改检测：与服务端版本快照比较（锁定区块顺序无关）。
  const isDirty = useMemo(() => {
    if (!selectedVersion || !editablePayload || isReadOnly) return false;
    const serverLocked = (selectedVersion.lockedSectionsJson || []).toSorted();
    const localLocked = lockedSections.toSorted();
    return (
      JSON.stringify(editablePayload) !== JSON.stringify(selectedVersion.payload) ||
      JSON.stringify(serverLocked) !== JSON.stringify(localLocked)
    );
  }, [selectedVersion, editablePayload, lockedSections, isReadOnly]);

  // 离开页面/刷新时的浏览器级保护。
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  /** 会丢弃本地编辑的操作前调用；返回 false 表示用户取消。 */
  const confirmDiscardIfDirty = async (action: string): Promise<boolean> =>
    !isDirty ||
    (await confirm(`当前版本有未保存的修改，${action}将丢弃这些修改。是否继续？`, {
      title: "未保存修改",
      confirmLabel: "丢弃并继续",
    }));

  const DIRTY_BLOCK_TEXT = "当前版本有未保存的修改，请先点击「保存修订与锁定状态」，再执行此操作（服务端仅处理已保存内容）。";

  const handleSelectVersion = (ver: BlueprintVersionRecord) => {
    if (ver.id === selectedVersionId) return;
    void (async () => {
      if (!(await confirmDiscardIfDirty("切换版本"))) return;
      setSelectedVersionId(ver.id);
      setEditablePayload(structuredClone(ver.payload));
      setLockedSections(ver.lockedSectionsJson || []);
      setAuditReport(
        ver.latestAudit
          ? {
              passed: ver.latestAudit.passed,
              scorePct: ver.latestAudit.scorePct,
              checks: ver.latestAudit.checksJson,
              auditedAt: ver.latestAudit.createdAt,
            }
          : null
      );
      setStatusMsg(null);
    })();
  };

  const handleCreateDraft = async () => {
    if (busy) return;
    if (!(await confirmDiscardIfDirty("生成新草案并切换到它"))) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await createStaffBlueprintDraftApi(selectedModuleId, {
        sourceNotes,
        targetFocus,
        useAiDraft,
      });
      setStatusMsg({ ok: true, text: res.notice });
      setSourceNotes("");
      setTargetFocus("");
      await loadBlueprint(selectedModuleId, res.version.id);
    } catch (err) {
      setStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : "生成蓝图草案失败。",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateSinglePhaseDraft = async (phaseId: string, phaseTitle: string) => {
    if (busy) return;
    if (isReadOnly) return;
    if (isDirty) {
      // 局部改写基于服务端已保存版本，未保存的锁定/编辑不会被带入，必须先保存。
      setStatusMsg({ ok: false, text: DIRTY_BLOCK_TEXT });
      return;
    }
    if (lockedSections.includes(phaseId)) {
      setStatusMsg({
        ok: false,
        text: `环节「${phaseTitle}」已人工锁定，请先解锁后再发起 AI 局部改写。`,
      });
      return;
    }
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await createStaffBlueprintDraftApi(selectedModuleId, {
        sourceNotes,
        targetFocus: targetFocus.trim() || `局部改写环节：${phaseTitle}`,
        targetPhaseId: phaseId,
        useAiDraft: true,
      });
      setStatusMsg({
        ok: true,
        text: `已针对「${phaseTitle}」生成局部修订草案 ${res.version.versionLabel}（其余已锁定环节保持原样）。`,
      });
      await loadBlueprint(selectedModuleId, res.version.id);
    } catch (err) {
      setStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : "局部改写该环节失败。",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleToggleLock = (phaseId: string) => {
    if (isReadOnly) return;
    setLockedSections((prev) =>
      prev.includes(phaseId) ? prev.filter((id) => id !== phaseId) : [...prev, phaseId]
    );
  };

  const handleUpdatePhaseField = (
    phaseId: string,
    field:
      | "instructorPrompt"
      | "commonMistake"
      | "mistakeExplanation"
      | "studentAction"
      | "expectedArtifact",
    value: string
  ) => {
    if (isReadOnly) return;
    setEditablePayload((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        phases: prev.phases.map((p) => (p.id === phaseId ? { ...p, [field]: value } : p)),
      };
    });
  };

  const handleUpdatePhaseBullets = (phaseId: string, rawLines: string) => {
    if (isReadOnly) return;
    const bullets = rawLines
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .slice(0, 6);
    setEditablePayload((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        phases: prev.phases.map((p) =>
          p.id === phaseId
            ? { ...p, slideSummaryBullets: bullets.length > 0 ? bullets : [rawLines] }
            : p
        ),
      };
    });
  };

  const handleSaveDraftEdits = async () => {
    if (!selectedVersion || !editablePayload || busy || isReadOnly) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await updateStaffBlueprintVersionApi(selectedVersion.id, {
        payload: editablePayload,
        lockedSections,
        status: "in_review",
      });
      setStatusMsg({
        ok: true,
        text: `已保存 ${res.version.versionLabel} 的人工修订与锁定区块（状态：审阅中）。`,
      });
      await loadBlueprint(selectedModuleId, res.version.id);
    } catch (err) {
      setStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : "保存蓝图修订失败。",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRunQualityAudit = async () => {
    if (!selectedVersion || busy) return;
    if (isDirty) {
      setStatusMsg({ ok: false, text: DIRTY_BLOCK_TEXT });
      return;
    }
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await auditStaffBlueprintVersionApi(selectedVersion.id);
      setAuditReport(res.report);
      setStatusMsg({
        ok: res.report.passed,
        text: res.report.passed
          ? `五维质量门禁全部通过（${res.report.scorePct}%），现已允许发布。`
          : `五维质量门禁检出阻塞项（${res.report.scorePct}%），已阻止直接覆盖正式课。`,
      });
    } catch (err) {
      setStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : "执行质量检查失败。",
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePublishOrRollback = async () => {
    if (!selectedVersion || busy) return;
    if (isDirty) {
      setStatusMsg({ ok: false, text: DIRTY_BLOCK_TEXT });
      return;
    }
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await publishStaffBlueprintVersionApi(selectedVersion.id);
      setAuditReport(res.auditReport);
      setStatusMsg({
        ok: true,
        text: `已发布版本 ${selectedVersion.versionLabel} 至线上课堂与 Reveal 投影！`,
      });
      await loadBlueprint(selectedModuleId, selectedVersion.id);
    } catch (err) {
      // 门禁拦截（HTTP 400）时服务端在 body.report 附带完整五维报告，展示出来便于修复。
      if (err instanceof ApiError) {
        const report = (err.body?.report ?? err.body?.auditReport) as
          | BlueprintQualityAuditReport
          | undefined;
        if (report && Array.isArray(report.checks)) {
          setAuditReport(report);
        }
      }
      setStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : "发布蓝图失败，请先确保质量门禁通过。",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleExportPptx = async () => {
    if (!selectedVersion || busy) return;
    if (isDirty) {
      setStatusMsg({ ok: false, text: DIRTY_BLOCK_TEXT });
      return;
    }
    setBusy(true);
    setStatusMsg(null);
    try {
      const filename = await downloadStaffBlueprintPptxApi(
        selectedVersion.id,
        `coding-everything-${selectedModuleId}-${selectedVersion.versionLabel}.pptx`
      );
      setStatusMsg({
        ok: true,
        text: `已导出 MIT PptxGenJS 原生可编辑讲义包：${filename}（含教学表格与教师讲稿备注）。`,
      });
    } catch (err) {
      setStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : "导出可编辑 PPTX 失败。",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Top Pipeline Bar */}
      <div className="p-4 rounded-xl border border-white/10 bg-[#0b0f19] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-white">
              教师可控 AI 备课生产管线（草稿隔离 · 人工锁定 · 五维门禁 · 版本回滚）
            </div>
            <div className="text-[11px] text-slate-400">
              AI 仅可生成或修订新草案，绝不直接覆盖线上已发布版本；发布前须通过五维确定性质量校验。
            </div>
          </div>
          <select
            value={selectedModuleId}
            onChange={(e) => {
              const nextModuleId = e.target.value;
              if (nextModuleId === selectedModuleId) return;
              void (async () => {
                if (!(await confirmDiscardIfDirty("切换模块"))) return;
                setStatusMsg(null);
                setShowVersionDiff(false);
                setSelectedModuleId(nextModuleId);
              })();
            }}
            className="rounded-lg border border-white/15 bg-black/50 px-3 py-1.5 text-white"
          >
            {COURSE_MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} · {m.title.replace(/^Module\s+\d+(?:-\w+)?:\s*/i, "")}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2 border-t border-white/10">
          <input
            type="text"
            value={targetFocus}
            onChange={(e) => setTargetFocus(e.target.value)}
            placeholder="本轮教研修订聚焦（如：补充 M9 客户端篡改案例与 Zod 验收）"
            className="lg:col-span-4 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-white placeholder:text-slate-500"
          />
          <input
            type="text"
            value={sourceNotes}
            onChange={(e) => setSourceNotes(e.target.value)}
            placeholder="导入补充资料或页码声明（将绑定至来源出处列表）"
            className="lg:col-span-5 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-white placeholder:text-slate-500"
          />
          <div className="lg:col-span-3 flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-slate-300 whitespace-nowrap shrink-0 cursor-pointer">
              <input
                type="checkbox"
                checked={useAiDraft}
                onChange={(e) => setUseAiDraft(e.target.checked)}
              />
              <span>启用 AI 起草</span>
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={handleCreateDraft}
              className="flex-1 px-3 py-2 rounded-lg bg-sky-400 text-slate-950 font-semibold hover:bg-sky-300 inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>生成新草案</span>
            </button>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-xl border ${
            statusMsg.ok
              ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
              : "border-rose-400/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Version Selector + 5-Gate Quality Audit + Phase Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 4 Cols: Version History & 5-Gate Audit */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-xl border border-white/10 bg-[#0b0f19] space-y-2.5">
            <div className="font-semibold text-white">版本历史与发布状态</div>
            <div className="space-y-2">
              {(detail?.versions || []).map((ver) => {
                const active = ver.id === selectedVersionId;
                return (
                  <button
                    key={ver.id}
                    type="button"
                    onClick={() => handleSelectVersion(ver)}
                    className={`w-full text-left p-3 rounded-lg border space-y-1 cursor-pointer transition-colors ${
                      active
                        ? "border-sky-400 bg-sky-500/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono">
                      <span className="font-bold text-white">{ver.versionLabel}</span>
                      <span
                        className={
                          ver.status === "published"
                            ? "text-emerald-300"
                            : ver.status === "archived"
                            ? "text-slate-500"
                            : "text-amber-300"
                        }
                      >
                        {ver.status === "published"
                          ? "线上正式版"
                          : ver.status === "archived"
                          ? "历史归档"
                          : ver.status === "in_review"
                          ? "人工审阅中"
                          : "待审草案"}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300 truncate">
                      {ver.changeSummary || "课程蓝图修订版本"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5-Gate Audit Report */}
          <div className="p-4 rounded-xl border border-white/10 bg-[#0b0f19] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-white inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>五维质量门禁</span>
              </span>
              {auditReport && (
                <span
                  className={`font-mono tabular-nums ${
                    auditReport.passed ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {auditReport.scorePct}%
                </span>
              )}
            </div>

            {auditReport ? (
              <div className="space-y-2">
                {auditReport.checks.map((chk) => (
                  <div
                    key={chk.key}
                    className="p-2.5 rounded-lg border border-white/10 bg-black/35 space-y-0.5 text-[11px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-white">{chk.label}</span>
                      {chk.passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      )}
                    </div>
                    <div className="text-slate-400 leading-relaxed">{chk.detail}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[11px] text-slate-400">尚未运行门禁检查。</div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={busy || !selectedVersion}
                onClick={handleRunQualityAudit}
                className="flex-1 px-3 py-2 rounded-lg border border-sky-400/40 bg-sky-500/15 text-sky-200 font-medium hover:bg-sky-500/25 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                运行质量检查
              </button>
              <button
                type="button"
                disabled={busy || !selectedVersion || selectedVersion.status === "published"}
                onClick={handlePublishOrRollback}
                className="flex-1 px-3 py-2 rounded-lg bg-emerald-400 text-slate-950 font-semibold hover:bg-emerald-300 inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                {selectedVersion?.status === "archived" ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>回滚发布此版</span>
                  </>
                ) : (
                  <>
                    <Rocket className="w-3.5 h-3.5" />
                    <span>通过门禁并发布</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              disabled={busy || !selectedVersion}
              onClick={handleExportPptx}
              className="w-full px-3 py-2 rounded-lg border border-white/15 bg-white/[0.04] text-slate-200 hover:bg-white/10 inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-sky-300" />
              <span>导出可编辑 PPTX 讲义包（含备注）</span>
            </button>
          </div>
        </div>

        {/* Right 8 Cols: Phase-by-Phase Human Review & Locking */}
        <div className="lg:col-span-8 p-4 rounded-xl border border-white/10 bg-[#0b0f19] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <div className="font-semibold text-white">
                分环节人工审修与锁定（锁定环节不会被 AI 草案改写）
              </div>
              <div className="text-[11px] text-slate-400">
                当前查看：{selectedVersion?.versionLabel || "--"} ·{" "}
                {selectedVersion?.status === "published"
                  ? "正式版本只读保护中，若需修改请先点击上方「生成新草案」"
                  : selectedVersion?.status === "archived"
                  ? "历史归档版本只读；如需回到此版请使用「回滚发布此版」，如需修改请先生成新草案"
                  : "可编辑并标记人工锁定"}
                {isDirty && (
                  <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 font-semibold">
                    有未保存修改
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {detail?.publishedVersion && selectedVersion?.id !== detail.publishedVersion.id && (
                <button
                  type="button"
                  onClick={() => setShowVersionDiff((prev) => !prev)}
                  className={`px-3 py-2 rounded-lg border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    showVersionDiff
                      ? "border-sky-400 bg-sky-500/15 text-sky-200"
                      : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                  }`}
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>{showVersionDiff ? "隐藏正式版 Diff" : "对照线上正式版"}</span>
                </button>
              )}
              {selectedVersion && !isReadOnly && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSaveDraftEdits}
                  className="px-3.5 py-2 rounded-lg bg-white text-slate-950 font-semibold hover:bg-slate-200 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  保存修订与锁定状态
                </button>
              )}
            </div>
          </div>

          {showVersionDiff && detail?.publishedVersion && editablePayload && (
            <div className="p-3.5 rounded-xl border border-sky-400/35 bg-sky-500/5 space-y-2 text-[11px]">
              <div className="font-semibold text-sky-200 flex items-center justify-between gap-2">
                <span>
                  版本 Diff 对照：{selectedVersion?.versionLabel} vs 线上正式版{" "}
                  {detail.publishedVersion.versionLabel}
                </span>
                <span className="font-mono text-slate-400">仅列出存在差异的环节</span>
              </div>
              <div className="space-y-1.5">
                {editablePayload.phases.map((phase) => {
                  const basePhase = detail.publishedVersion?.payload.phases.find(
                    (bp) => bp.id === phase.id
                  );
                  const changedFields: string[] = [];
                  if (!basePhase) {
                    changedFields.push("新增环节");
                  } else {
                    if (
                      JSON.stringify(basePhase.slideSummaryBullets) !==
                      JSON.stringify(phase.slideSummaryBullets)
                    ) {
                      changedFields.push("幻灯要点");
                    }
                    if (basePhase.studentAction !== phase.studentAction) changedFields.push("学员动作");
                    if (basePhase.expectedArtifact !== phase.expectedArtifact) {
                      changedFields.push("预期产物");
                    }
                    if (basePhase.commonMistake !== phase.commonMistake) changedFields.push("常见误区");
                    if (basePhase.mistakeExplanation !== phase.mistakeExplanation) {
                      changedFields.push("纠正解析");
                    }
                    if ((basePhase.instructorPrompt || "") !== (phase.instructorPrompt || "")) {
                      changedFields.push("教师口播");
                    }
                  }
                  if (changedFields.length === 0) return null;
                  return (
                    <div
                      key={phase.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-1 border-t border-white/10"
                    >
                      <span className="text-white font-medium">
                        0{phase.order} · {phase.title}
                      </span>
                      <span className="font-mono text-amber-300">
                        变更字段：{changedFields.join(" / ")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {(editablePayload?.phases || []).map((phase) => {
              const isLocked = lockedSections.includes(phase.id);
              const readOnly = isReadOnly;
              return (
                <div
                  key={phase.id}
                  className="p-3.5 rounded-xl border border-white/10 bg-white/[0.02] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold text-white">
                      0{phase.order} · {BLUEPRINT_PHASE_LABELS[phase.phaseType]} — {phase.title}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!readOnly && !isLocked && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleCreateSinglePhaseDraft(phase.id, phase.title)}
                          className="px-2.5 py-1 rounded-md border border-sky-400/40 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20 text-[11px] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                          title="只用 AI 改写这一个未锁定环节并生成新草案，其它环节保持不变"
                        >
                          <Bot className="w-3 h-3" />
                          <span>仅 AI 改写此环节</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={readOnly}
                        onClick={() => handleToggleLock(phase.id)}
                        className={`px-2.5 py-1 rounded-md border text-[11px] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          isLocked
                            ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                            : "border-white/15 bg-black/40 text-slate-300"
                        } disabled:opacity-50`}
                      >
                        {isLocked ? (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>已人工锁定</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3 h-3" />
                            <span>允许 AI 辅助修订</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                    <div className="space-y-1">
                      <label className="text-slate-400">
                        投影核心要点（每行一条，同步至 Reveal 与 PPTX 导出）
                      </label>
                      <textarea
                        rows={3}
                        readOnly={readOnly}
                        value={phase.slideSummaryBullets.join("\n")}
                        onChange={(e) => handleUpdatePhaseBullets(phase.id, e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-black/50 p-2 text-slate-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="space-y-1">
                        <label className="text-slate-400">学员当堂动作</label>
                        <input
                          type="text"
                          readOnly={readOnly}
                          value={phase.studentAction}
                          onChange={(e) =>
                            handleUpdatePhaseField(phase.id, "studentAction", e.target.value)
                          }
                          className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-slate-200"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-slate-400">预期验收产物</label>
                        <input
                          type="text"
                          readOnly={readOnly}
                          value={phase.expectedArtifact}
                          onChange={(e) =>
                            handleUpdatePhaseField(phase.id, "expectedArtifact", e.target.value)
                          }
                          className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-slate-200"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-400">教师课堂引导提示（仅教师可见 / PPTX 备注）</label>
                      <textarea
                        rows={2}
                        readOnly={readOnly}
                        value={phase.instructorPrompt || ""}
                        onChange={(e) =>
                          handleUpdatePhaseField(phase.id, "instructorPrompt", e.target.value)
                        }
                        className="w-full rounded-lg border border-white/15 bg-black/50 p-2 text-slate-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="space-y-1">
                        <label className="text-slate-400">典型错误猜测 / 认知误区</label>
                        <input
                          type="text"
                          readOnly={readOnly}
                          value={phase.commonMistake}
                          onChange={(e) =>
                            handleUpdatePhaseField(phase.id, "commonMistake", e.target.value)
                          }
                          className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-slate-200"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-slate-400">误区纠正与实证解析</label>
                        <textarea
                          rows={2}
                          readOnly={readOnly}
                          value={phase.mistakeExplanation}
                          onChange={(e) =>
                            handleUpdatePhaseField(phase.id, "mistakeExplanation", e.target.value)
                          }
                          className="w-full rounded-lg border border-white/15 bg-black/50 p-2 text-slate-200"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {confirmDialog}
    </div>
  );
}
