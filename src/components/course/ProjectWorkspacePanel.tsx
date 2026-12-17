import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Cpu,
  Download,
  FileCode2,
  FlaskConical,
  FolderGit2,
  Lock,
  NotebookPen,
  Play,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { COURSE_MODULES } from "@/data/courseCurriculum";
import { AccessPolicy } from "@/lib/accessPolicy";
import { loadLocalPersonalVault, type PersonalVaultItem } from "@/data/personalVaultStore";
import { saveVaultReference } from "@/lib/vaultClipClient";
import {
  buildStudioFlowReadiness,
  calculateSubmissionStats,
  EVAL_POLICY_VERSION,
  FIRST_HOUR_DEFAULT_CHECKLIST,
  GEO_EVIDENCE_LAB_DISCLAIMER,
  ISOLATED_RUNNER_CONTRACT,
  PROJECT_LIFECYCLE_STAGES,
  PROJECT_STUDIO_VERSION,
  STANDARD_STARTER_KIT_TREE,
  STATIC_AUDIT_RULE_VERSION,
  VERIFICATION_MODES,
  type StudioFlowStepStatus,
  type SubmissionHistoryStatItem,
} from "@/data/projectTemplatesPublic";
import CustomProjectsGuidancePanel from "@/components/course/CustomProjectsGuidancePanel";
import {
  ackWorkspaceProposalVersionApi,
  ApiError,
  askTutorApi,
  createProjectWorkspaceApi,
  fetchEvalRunsApi,
  fetchExamSessionsApi,
  fetchMyProposalsApi,
  fetchProjectArchiveApi,
  fetchProjectTemplatesApi,
  fetchProjectWorkspacesApi,
  runEvalSuiteApi,
  runServerStaticAuditApi,
  startExamSessionApi,
  submitCohortWork,
  submitExamAnswerApi,
  updateProjectWorkspaceApi,
  type EvalRunRecord,
  type EvalSuiteReport,
  type ExamQuestionPrompt,
  type ExamSessionRecord,
  type ProjectTemplateRecord,
  type ProjectWorkspaceRecord,
  type StaticAuditResultPayload,
  type StudentProjectProposalRecord,
  type TutorAskResponse,
} from "@/lib/apiClient";

export type ProjectHubTab = "custom" | "workspace" | "eval" | "tutor" | "exam";

interface ProjectWorkspacePanelProps {
  initialTab?: ProjectHubTab;
  initialModuleId?: string;
  initialTemplateSlug?: string;
  navSeq?: number;
  onOpenBilling?: () => void;
  onOpenModule: (moduleId: string, unitId?: string) => void;
  onSwitchToReveal: (target: { moduleId?: string; labId?: string }) => void;
}

function downloadMarkdown(filename: string, markdown: string) {
  try {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    void navigator.clipboard?.writeText(markdown);
  }
}

export default function ProjectWorkspacePanel({
  initialTab = "workspace",
  initialModuleId,
  initialTemplateSlug,
  navSeq = 0,
  onOpenBilling,
  onOpenModule,
  onSwitchToReveal,
}: ProjectWorkspacePanelProps) {
  const { session } = useAuth();
  const hasPaidAccess = Boolean(session?.hasPaidAccess);
  const accessPolicy = AccessPolicy.from({
    hasPaidAccess,
    unlockedModuleIds: session?.unlockedModuleIds,
    accessTier: session?.accessTier,
    isStaff: session?.accessTier === "staff",
  });
  const [activeTab, setActiveTab] = useState<ProjectHubTab>(initialTab);

  // Templates & Workspaces state
  const [curriculumVersion, setCurriculumVersion] = useState<string>(PROJECT_STUDIO_VERSION);
  const [staticAuditRuleVersion, setStaticAuditRuleVersion] = useState<string>(
    STATIC_AUDIT_RULE_VERSION
  );
  const [templates, setTemplates] = useState<ProjectTemplateRecord[]>([]);
  const [workspaces, setWorkspaces] = useState<ProjectWorkspaceRecord[]>([]);
  const [myProposals, setMyProposals] = useState<StudentProjectProposalRecord[]>([]);
  const [submissionsHistory, setSubmissionsHistory] = useState<SubmissionHistoryStatItem[]>([]);
  const [selectedWsId, setSelectedWsId] = useState<number | null>(null);
  const [loadingWs, setLoadingWs] = useState(false);

  // Create workspace form
  const [createSlug, setCreateSlug] = useState<string>("geo-evidence-lab");
  const [createTitle, setCreateTitle] = useState<string>("");
  const [createRepoUrl, setCreateRepoUrl] = useState<string>("");
  const [creatingWs, setCreatingWs] = useState(false);

  // Editable workspace fields
  const [wsTitle, setWsTitle] = useState("");
  const [wsRepoUrl, setWsRepoUrl] = useState("");
  const [wsSpec, setWsSpec] = useState("");
  const [wsRules, setWsRules] = useState("");
  const [wsHandoff, setWsHandoff] = useState("");
  const [vaultRefOpen, setVaultRefOpen] = useState(false);
  const [vaultRefQuery, setVaultRefQuery] = useState("");
  const [vaultRefItems, setVaultRefItems] = useState<PersonalVaultItem[]>([]);
  const [firstHourChecked, setFirstHourChecked] = useState<string[]>([]);
  const [changedFilesInput, setChangedFilesInput] = useState(
    "src/sourceRegistry.ts, specs/SPEC.md, handoff/HANDOFF.md"
  );
  const [diffSummaryInput, setDiffSummaryInput] = useState(
    "+ 补充公开来源引用 URL 与版本日期字段校验\n+ 增加未证实结论自动标记待人工复核逻辑"
  );
  const [testCommandLogInput, setTestCommandLogInput] = useState(
    "npx tsc --noEmit -> 0 errors\nnpm test -> 31 passed\n静态规则门禁 -> 待验证"
  );
  const [decisionRationaleInput, setDecisionRationaleInput] = useState("");
  const [knownLimitationsInput, setKnownLimitationsInput] = useState("");
  const [artifactTitleInput, setArtifactTitleInput] = useState("");

  const [wsSaving, setWsSaving] = useState(false);
  const [auditRunning, setAuditRunning] = useState(false);
  const [submittingWork, setSubmittingWork] = useState(false);
  const [latestAudit, setLatestAudit] = useState<StaticAuditResultPayload | null>(null);
  const [wsMessage, setWsMessage] = useState<{ ok: boolean; text: string } | null>(null);

  // Eval Workbench state
  const [evalSlug, setEvalSlug] = useState<
    | "geo-evidence-eval-v1"
    | "runtime-kb-acl-eval-v1"
    | "general-agent-workflow-eval-v1"
    | "coach-sanity-eval-v1"
  >("geo-evidence-eval-v1");
  const [simBrokenAcl, setSimBrokenAcl] = useState(false);
  const [simStaleLeak, setSimStaleLeak] = useState(false);
  const [evalRuns, setEvalRuns] = useState<EvalRunRecord[]>([]);
  const [activeEvalReport, setActiveEvalReport] = useState<EvalSuiteReport | null>(null);
  const [runningEval, setRunningEval] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);

  // Tutor state
  const [tutorModuleId, setTutorModuleId] = useState<string>(initialModuleId || "");
  const [tutorQuestion, setTutorQuestion] = useState("");
  const [tutorLearnerAttempt, setTutorLearnerAttempt] = useState("");
  const [tutorAsking, setTutorAsking] = useState(false);
  const [tutorResponse, setTutorResponse] = useState<TutorAskResponse | null>(null);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [tutorSavedToVault, setTutorSavedToVault] = useState(false);

  // Exam state
  const [examModuleId, setExamModuleId] = useState<string>(initialModuleId || "m1");
  const [examSessions, setExamSessions] = useState<ExamSessionRecord[]>([]);

  useEffect(() => {
    setActiveTab(initialTab);
    if (initialModuleId) {
      setTutorModuleId(initialModuleId);
      setExamModuleId(initialModuleId);
    }
    if (initialTemplateSlug) {
      setCreateSlug(initialTemplateSlug);
      if (initialTemplateSlug === "ai-coach-biomechanics-lab") {
        setEvalSlug("coach-sanity-eval-v1");
      }
    }
  }, [initialTab, initialModuleId, initialTemplateSlug, navSeq]);
  const [activeExam, setActiveExam] = useState<{
    session: ExamSessionRecord;
    moduleTitle: string;
    totalCount: number;
    currentQuestion: ExamQuestionPrompt | null;
  } | null>(null);
  const [examSelectedIdx, setExamSelectedIdx] = useState<number | null>(null);
  const [examSubmitting, setExamSubmitting] = useState(false);
  const [examStepFeedback, setExamStepFeedback] = useState<{
    questionId: string;
    topic: string;
    isCorrect: boolean;
    correctIndex: number;
    explanation: string;
    remediationAction: string;
  } | null>(null);
  const [examRemediationPlan, setExamRemediationPlan] = useState<
    Array<{ topic: string; recommendation: string }>
  >([]);
  const [examError, setExamError] = useState<string | null>(null);

  const applyWorkspaceToEditor = useCallback((ws: ProjectWorkspaceRecord | undefined) => {
    if (!ws) return;
    setWsTitle(ws.title);
    setWsRepoUrl(ws.repoUrl || "");
    setWsSpec(ws.specMarkdown || "");
    setWsRules(ws.rulesMarkdown || "");
    setWsHandoff(ws.handoffMarkdown || "");
    setFirstHourChecked(ws.firstHourCheckedJson || []);
    setArtifactTitleInput(`${ws.title} · 阶段验证交付`);
    if (ws.latestAudit) {
      setLatestAudit({
        passed: ws.latestAudit.passed,
        blockingCount: ws.latestAudit.blockingCount,
        warningCount: ws.latestAudit.warningCount,
        findings: ws.latestAudit.findingsJson || [],
        changedFiles: ws.latestAudit.changedFilesJson || [],
        auditedAt: ws.latestAudit.createdAt,
      });
    } else {
      setLatestAudit(null);
    }
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    setLoadingWs(true);
    try {
      if (!session) {
        const res = await fetchProjectTemplatesApi();
        setTemplates(res.templates);
        setWorkspaces([]);
        setSubmissionsHistory([]);
        return;
      }
      const [wsData, evData, exData, propData] = await Promise.all([
        fetchProjectWorkspacesApi(),
        fetchEvalRunsApi().catch(() => ({ ok: true as const, runs: [] })),
        fetchExamSessionsApi().catch(() => ({ ok: true as const, sessions: [] })),
        fetchMyProposalsApi().catch(() => ({ ok: true as const, proposals: [] })),
      ]);
      setTemplates(wsData.templates);
      setWorkspaces(wsData.workspaces);
      setMyProposals(propData.proposals);
      setSubmissionsHistory(wsData.submissions ?? []);
      if (wsData.curriculumVersion) setCurriculumVersion(wsData.curriculumVersion);
      if (wsData.staticAuditRuleVersion) {
        setStaticAuditRuleVersion(wsData.staticAuditRuleVersion);
      }
      setEvalRuns(evData.runs);
      setExamSessions(exData.sessions);

      const current =
        wsData.workspaces.find((w) => w.id === selectedWsId) || wsData.workspaces[0];
      if (current) {
        setSelectedWsId(current.id);
        applyWorkspaceToEditor(current);
      }
    } catch {
      // Keep graceful UI if server fetch fails
    } finally {
      setLoadingWs(false);
    }
  }, [session, selectedWsId, applyWorkspaceToEditor]);

  useEffect(() => {
    void loadWorkspaceData();
  }, [loadWorkspaceData]);

  const activeWorkspace = workspaces.find((w) => w.id === selectedWsId) || workspaces[0];
  const activeTemplate =
    activeWorkspace?.template ||
    templates.find((t) => t.slug === createSlug) ||
    templates[0];

  const parseChangedFiles = () =>
    changedFilesInput
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    setCreatingWs(true);
    setWsMessage(null);
    try {
      const res = await createProjectWorkspaceApi({
        templateSlug: createSlug,
        title: createTitle.trim() || undefined,
        repoUrl: createRepoUrl.trim() || undefined,
        cohortId: session.cohorts[0]?.id ?? null,
      });
      setCreateTitle("");
      setCreateRepoUrl("");
      setSelectedWsId(res.workspace.id);
      setWsMessage({
        ok: true,
        text: `已创建项目工作区「${res.workspace.title}」，请先完成首小时 6 步核验。`,
      });
      await loadWorkspaceData();
    } catch (err) {
      setWsMessage({
        ok: false,
        text: err instanceof Error ? err.message : "创建项目工作区失败。",
      });
    } finally {
      setCreatingWs(false);
    }
  };

  const handleSaveWorkspace = async (markArchived = false) => {
    if (!activeWorkspace) return;
    setWsSaving(true);
    setWsMessage(null);
    try {
      await updateProjectWorkspaceApi(activeWorkspace.id, {
        title: wsTitle,
        repoUrl: wsRepoUrl,
        specMarkdown: wsSpec,
        rulesMarkdown: wsRules,
        handoffMarkdown: wsHandoff,
        firstHourChecked,
        markArchived,
      });
      setWsMessage({
        ok: true,
        text: markArchived
          ? "已标记为 Archived（证据已归档可交接）。"
          : "已保存 SPEC / Rules / Handoff 与首小时清单到云端工作区。",
      });
      await loadWorkspaceData();
    } catch (err) {
      setWsMessage({
        ok: false,
        text: err instanceof Error ? err.message : "保存项目工作区失败。",
      });
    } finally {
      setWsSaving(false);
    }
  };

  const handleToggleFirstHour = (stepId: string) => {
    const next = firstHourChecked.includes(stepId)
      ? firstHourChecked.filter((id) => id !== stepId)
      : [...firstHourChecked, stepId];
    setFirstHourChecked(next);
    if (activeWorkspace) {
      void updateProjectWorkspaceApi(activeWorkspace.id, {
        firstHourChecked: next,
      });
    }
  };

  const handleRunStaticAudit = async () => {
    if (!session) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    setAuditRunning(true);
    setWsMessage(null);
    try {
      const targetMod = activeTemplate?.targetModuleId || "m13-eng";
      const res = await runServerStaticAuditApi({
        workspaceId: activeWorkspace?.id ?? null,
        moduleId: targetMod,
        codeOrArtifactText: `${wsSpec}\n${diffSummaryInput}`,
        specText: wsSpec,
        rulesText: wsRules,
        diffSummary: diffSummaryInput,
        testCommandLog: testCommandLogInput,
        changedFiles: parseChangedFiles(),
        allowedGlobs: activeTemplate?.allowedGlobsJson,
        blockedPaths: activeTemplate?.blockedPathsJson,
        requireProjectStructure: true,
      });
      setLatestAudit(res.audit);
      setWsMessage({
        ok: res.audit.passed,
        text: res.audit.passed
          ? `服务端静态门禁通过（0 阻塞项 · ${res.audit.warningCount} 警告）。`
          : `服务端静态门禁拦截：发现 ${res.audit.blockingCount} 项高危违规，请修复后再提交。`,
      });
      await loadWorkspaceData();
    } catch (err) {
      setWsMessage({
        ok: false,
        text: err instanceof Error ? err.message : "运行服务端静态审计失败。",
      });
    } finally {
      setAuditRunning(false);
    }
  };

  const handleSubmitWorkspaceArtifact = async () => {
    if (!session) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    if (!activeWorkspace) return;
    setSubmittingWork(true);
    setWsMessage(null);
    try {
      const targetMod = activeTemplate?.targetModuleId || "m13-eng";
      const linkedEval = activeWorkspace.latestEval || evalRuns[0];
      await submitCohortWork({
        cohortId: activeWorkspace.cohortId ?? session.cohorts[0]?.id ?? null,
        moduleId: targetMod,
        artifactTitle: artifactTitleInput.trim() || `${wsTitle} · 工程原型交付`,
        artifactText: [
          `# ${wsTitle}`,
          `## SPEC 摘要\n${wsSpec.slice(0, 1500)}`,
          `## Diff 摘要\n${diffSummaryInput}`,
          `## 验证命令输出\n${testCommandLogInput}`,
        ].join("\n\n"),
        artifactUrl: wsRepoUrl.trim() || null,
        workspaceId: activeWorkspace.id,
        specSnapshot: wsSpec,
        rulesSnapshot: wsRules,
        changedFiles: parseChangedFiles(),
        diffSummary: diffSummaryInput,
        testCommandLog: testCommandLogInput,
        handoffSummary: wsHandoff,
        decisionRationale: decisionRationaleInput,
        knownLimitations: knownLimitationsInput,
        evalRunId: linkedEval?.id ?? null,
      });
      setWsMessage({
        ok: true,
        text: "已通过服务端静态门禁并提交结构化工程证据！状态已更新为 Submitted，等待导师审校。",
      });
      await loadWorkspaceData();
    } catch (err) {
      if (err instanceof ApiError && err.audit) {
        setLatestAudit(err.audit);
      }
      setWsMessage({
        ok: false,
        text: err instanceof Error ? err.message : "提交项目作业失败。",
      });
    } finally {
      setSubmittingWork(false);
    }
  };

  const handleExportHandoffArchive = async () => {
    if (!activeWorkspace) return;
    try {
      const res = await fetchProjectArchiveApi(activeWorkspace.id);
      downloadMarkdown(res.filename, res.markdown);
      setWsMessage({
        ok: true,
        text: `已导出完整项目资产包 ${res.filename}（含 SPEC / Rules / 审计 / Eval / Handoff）。`,
      });
    } catch (err) {
      setWsMessage({
        ok: false,
        text: err instanceof Error ? err.message : "导出 Handoff 归档失败。",
      });
    }
  };

  const handleLoadViolatingDemo = () => {
    setChangedFilesInput("rules/00-core-redlines.mdc, .env.local, src/sourceRegistry.ts");
    setDiffSummaryInput(
      '+ const apiKey = "sk-demo1234567890abcdef1234";\n+ test.skip("should validate URL", () => {});'
    );
    setWsMessage({
      ok: false,
      text: "已填入故意违规的演练 Diff（触碰禁改规则与明文 Key），请点击「运行服务端静态门禁」体验 HTTP 422 阻断，然后点击「修复并恢复合规 Diff」修复验证。",
    });
  };

  const handleRestoreCleanDemo = () => {
    setChangedFilesInput("src/sourceRegistry.ts, specs/SPEC.md, handoff/HANDOFF.md");
    setDiffSummaryInput(
      "+ 补充公开来源引用 URL 与版本日期字段校验\n+ 增加未证实结论自动标记待人工复核逻辑"
    );
    setTestCommandLogInput(
      "npx tsc --noEmit -> 0 errors\nnpm test -> passed\n静态规则门禁 -> 待验证"
    );
    setWsMessage({
      ok: true,
      text: "已恢复合规目录白名单与干净 Diff，请重新点击「运行服务端静态门禁」完成红转绿验证。",
    });
  };

  const handleExportFirstHourEvidence = () => {
    const projectLabel = wsTitle || activeTemplate?.title || "Coding Everything Starter Kit";
    const stepsText = FIRST_HOUR_DEFAULT_CHECKLIST.map((step, idx) => {
      const done = firstHourChecked.includes(step.id);
      return `- [${done ? "x" : " "}] 0${idx + 1}. ${step.label} — ${step.detail}`;
    }).join("\n");

    const auditSummary = latestAudit
      ? `- 服务端静态审计：${latestAudit.passed ? "PASSED" : "BLOCKED"}（阻塞 ${latestAudit.blockingCount} · 警告 ${latestAudit.warningCount}）`
      : "- 服务端静态审计：尚未执行";

    const reportMd = [
      `# evidence/first-hour-report.md · Coding Everything 项目学院`,
      ``,
      `- 项目工作区：${projectLabel}`,
      `- 模板标识：${activeTemplate?.slug || "starter-kit"}`,
      `- 生成时间：${new Date().toISOString()}`,
      `- 第一小时完成度：${firstHourChecked.length}/${FIRST_HOUR_DEFAULT_CHECKLIST.length}`,
      ``,
      `## 1. 第一小时最小闭环检查清单`,
      stepsText,
      ``,
      `## 2. 变更文件范围与 Git Diff 摘要`,
      `- Changed Files: ${parseChangedFiles().join(", ") || "未填写"}`,
      ``,
      "```diff",
      diffSummaryInput || "(暂无 Diff)",
      "```",
      ``,
      `## 3. 验证命令输出与服务端静态门禁`,
      auditSummary,
      ``,
      "```text",
      testCommandLogInput || "(暂无命令输出)",
      "```",
      ``,
    ].join("\n");

    const filename = `first-hour-evidence-${activeWorkspace?.id ?? "preview"}-${new Date()
      .toISOString()
      .slice(0, 10)}.md`;
    downloadMarkdown(filename, reportMd);
    setWsMessage({
      ok: true,
      text: `已导出首小时验证报告 ${filename}。`,
    });
  };

  const handleRunEvalSuite = async () => {
    if (!session) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    setRunningEval(true);
    setEvalError(null);
    try {
      const res = await runEvalSuiteApi({
        workspaceId: activeWorkspace?.id ?? null,
        datasetSlug: evalSlug,
        specMarkdown: wsSpec,
        rulesMarkdown: wsRules,
        testCommandLog: testCommandLogInput,
        simulateBrokenAcl: simBrokenAcl,
        simulateStaleLeak: simStaleLeak,
      });
      setActiveEvalReport(res.report);
      await loadWorkspaceData();
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : "执行 Eval 评测失败。");
    } finally {
      setRunningEval(false);
    }
  };

  const handleAskTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorQuestion.trim()) return;
    setTutorAsking(true);
    setTutorError(null);
    setTutorSavedToVault(false);
    try {
      const res = await askTutorApi({
        question: tutorQuestion,
        learnerAttempt: tutorLearnerAttempt.trim() || undefined,
        moduleId: tutorModuleId || undefined,
        requestId: `tutor-${Date.now()}`,
      });
      setTutorResponse(res);
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : "Tutor 请求失败。");
    } finally {
      setTutorAsking(false);
    }
  };

  const handleSaveTutorToVault = () => {
    if (!tutorResponse) return;
    const moduleCode = (tutorModuleId || tutorResponse.citations[0]?.moduleId || "M1").toUpperCase();
    const title = `助教答疑 · ${tutorQuestion.trim().slice(0, 48)}`;
    const citationText = tutorResponse.citations
      .map((c, idx) => `[${idx + 1}] ${c.label}: ${c.excerpt}`)
      .join("\n");
    const personalNotes = [
      `提问：${tutorQuestion.trim()}`,
      tutorLearnerAttempt.trim() ? `我的初步尝试：${tutorLearnerAttempt.trim()}` : "",
      `助教答复：\n${tutorResponse.answer}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const sourceId = `tutor-${moduleCode}-${tutorQuestion.trim().slice(0, 32)}`;
    void saveVaultReference(
      {
        idPrefix: "tutor",
        title,
        entryKind: "qa",
        moduleCode,
        tags: ["AI助教归档", moduleCode],
        personalNotes,
        personalQuestions: "",
        sourceType: "tutor",
        sourceId,
        sourceTitle: "Course-grounded 随学助教答疑归档",
        sourceUrl: `/app?view=projects&tab=tutor&module=${moduleCode.toLowerCase()}`,
        sourceVersion: tutorResponse.usedAiModel ? "ai-grounded" : "retrieval-only",
        sourceSnapshot: citationText || tutorResponse.answer.slice(0, 400),
      },
      { isSignedIn: Boolean(session) }
    );
    setTutorSavedToVault(true);
    window.setTimeout(() => setTutorSavedToVault(false), 2200);
  };

  const handleStartExam = async () => {
    if (!session) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    setExamError(null);
    setExamStepFeedback(null);
    setExamRemediationPlan([]);
    setExamSelectedIdx(null);
    try {
      const res = await startExamSessionApi(examModuleId);
      setActiveExam({
        session: res.session,
        moduleTitle: res.moduleTitle,
        totalCount: res.totalCount,
        currentQuestion: res.currentQuestion,
      });
    } catch (err) {
      setExamError(err instanceof Error ? err.message : "开启 Exam 失败。");
    }
  };

  const handleSubmitExamStep = async () => {
    if (!activeExam?.currentQuestion || examSelectedIdx === null) return;
    setExamSubmitting(true);
    setExamError(null);
    try {
      const res = await submitExamAnswerApi(activeExam.session.id, {
        questionId: activeExam.currentQuestion.id,
        selectedIndex: examSelectedIdx,
      });
      setExamStepFeedback(res.stepFeedback);
      setExamSelectedIdx(null);
      setExamRemediationPlan(res.remediationPlan || []);
      setActiveExam({
        ...activeExam,
        session: res.session,
        currentQuestion: res.nextQuestion,
      });
      if (res.session.status === "completed") {
        await loadWorkspaceData();
      }
    } catch (err) {
      setExamError(err instanceof Error ? err.message : "提交单题答案失败。");
    } finally {
      setExamSubmitting(false);
    }
  };

  const submissionStats = useMemo(
    () => calculateSubmissionStats(submissionsHistory),
    [submissionsHistory]
  );

  const currentLifecycleIndex = activeWorkspace
    ? PROJECT_LIFECYCLE_STAGES.findIndex((s) => s.state === activeWorkspace.lifecycleState)
    : 0;

  const activeTargetModuleId = activeTemplate?.targetModuleId || initialModuleId || "m13-eng";

  const studioFlow = useMemo(
    () =>
      buildStudioFlowReadiness({
        hasWorkspace: Boolean(activeWorkspace),
        firstHourDoneCount: firstHourChecked.length,
        staticAuditPassed: latestAudit ? latestAudit.passed : null,
        hasPassedEval: evalRuns.some((r) => r.passed),
        submissionCount: activeWorkspace?.submissionCount ?? submissionsHistory.length,
        lifecycleState: activeWorkspace?.lifecycleState ?? null,
      }),
    [
      activeWorkspace,
      firstHourChecked.length,
      latestAudit,
      evalRuns,
      submissionsHistory.length,
    ]
  );

  const handleAskTutorFromContext = (questionText: string, modId?: string) => {
    const resolvedModId = modId || activeTargetModuleId || "";
    setTutorModuleId(accessPolicy.canAccessModule(resolvedModId) ? resolvedModId : "");
    setTutorQuestion(questionText);
    setTutorError(null);
    setTutorResponse(null);
    setActiveTab("tutor");
  };

  const handleStudioStepClick = (step: StudioFlowStepStatus) => {
    if (step.targetAction === "module") {
      onOpenModule(activeTargetModuleId);
      return;
    }
    if (step.targetAction === "archive") {
      setActiveTab("workspace");
      if (activeWorkspace) {
        void handleExportHandoffArchive();
      }
      return;
    }
    if (step.targetAction === "tutor") {
      if (!tutorModuleId && accessPolicy.canAccessModule(activeTargetModuleId)) {
        setTutorModuleId(activeTargetModuleId);
      }
    }
    if (step.targetAction === "eval" && (activeTemplate?.slug === "ai-coach-biomechanics-lab" || createSlug === "ai-coach-biomechanics-lab")) {
      setEvalSlug("coach-sanity-eval-v1");
    }
    setActiveTab(step.targetAction);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 text-xs">
      {/* Header Strip */}
      <section className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-slate-600 tabular-nums">
              <span className="text-sky-700 font-semibold">
                CODING EVERYTHING · PROJECT STUDIO
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>课程版本 {curriculumVersion}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>静态规则 {staticAuditRuleVersion}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>Eval 策略 {EVAL_POLICY_VERSION}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-violet-700 font-semibold">
                关联模块 {activeTargetModuleId.toUpperCase()}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Coding Everything Project Studio（任务 · 工作区 · 评测 · 归档）
            </h1>
            <p className="text-slate-600 max-w-4xl leading-relaxed">
              真实任务 → Spec 与边界 → AI 协作实现 → 静态材料检查 &amp; 模拟 Eval → Course Tutor 引文诊断 → 人工批准与 Handoff 归档。标杆基座涵盖企业授权原型{" "}
              <strong className="text-slate-900">GEO Evidence Lab</strong> 与个人领域 AI 教练{" "}
              <strong className="text-slate-900">AI Coach Biomechanics Lab (Case 07)</strong>。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenModule(activeTargetModuleId)}
              className="px-3.5 py-2 rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-700 font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>打开 {activeTargetModuleId.toUpperCase()} 任务与模式卡</span>
            </button>
            {!hasPaidAccess && session && (
              <button
                type="button"
                onClick={() => onOpenBilling?.()}
                className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                开通全部模块与 Eval 评测权限
              </button>
            )}
          </div>
        </div>

        {/* Submissions History Summary Stats Widget */}
        <dl
          aria-label="Submissions history summary stats"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200 tabular-nums"
        >
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <dt className="text-[11px] font-mono text-slate-500">
                Completed Tasks · 已完成任务
              </dt>
              <dd className="text-2xl font-bold font-mono text-slate-900">
                {submissionStats.completedTasks}
              </dd>
              <div className="text-[11px] text-slate-500">
                {!session
                  ? "登录后自动统计历史提交记录"
                  : submissionStats.totalSubmissions > 0
                  ? `共 ${submissionStats.totalSubmissions} 次历史提交已进入流程`
                  : "暂无历史提交记录"}
              </div>
            </div>
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <dt className="text-[11px] font-mono text-slate-500">
                Static Audit Compliance Rate · 静态门禁合规率
              </dt>
              <dd className="text-2xl font-bold font-mono text-sky-700">
                {submissionStats.staticAuditComplianceRate !== null
                  ? `${submissionStats.staticAuditComplianceRate}%`
                  : "—"}
              </dd>
              <div className="text-[11px] text-slate-500">
                {submissionStats.staticAuditedCount > 0
                  ? `${submissionStats.staticPassedCount}/${submissionStats.staticAuditedCount} 次提交通过静态门禁`
                  : "尚无关联静态门禁的历史提交"}
              </div>
            </div>
            <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <dt className="text-[11px] font-mono text-slate-500">
                AI Pre-Review Success Rate · AI 预审通过率
              </dt>
              <dd className="text-2xl font-bold font-mono text-violet-700">
                {submissionStats.aiPrereviewSuccessRate !== null
                  ? `${submissionStats.aiPrereviewSuccessRate}%`
                  : "—"}
              </dd>
              <div className="text-[11px] text-slate-500">
                {submissionStats.aiPrereviewedCount > 0
                  ? `${submissionStats.aiPrereviewPassedCount}/${submissionStats.aiPrereviewedCount} 次预审初筛达标`
                  : "尚无已完成 AI 预审的历史提交"}
              </div>
            </div>
            <Bot className="w-4 h-4 text-violet-700 shrink-0 mt-0.5" />
          </div>
        </dl>

        {/* Continuous 6-Step Project Studio Flow */}
        <div className="pt-3 border-t border-slate-200 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-sky-700" />
              <span>Project Studio 连续交付闭环（点击任意环节直达）</span>
            </div>
            <span className="font-mono text-[11px] text-slate-600 tabular-nums">
              就绪度 {studioFlow.completedCount}/{studioFlow.totalSteps}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2">
            {studioFlow.steps.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => handleStudioStepClick(step)}
                title={step.detail}
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                  step.completed
                    ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                    : step.recommendedNext
                    ? "border-sky-400 bg-sky-50 text-sky-950"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-mono text-[10px] tabular-nums">
                  <span className="text-sky-700 font-semibold">{step.indexLabel}</span>
                  <span className="inline-flex items-center gap-1">
                    {step.completed ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                        <span className="text-emerald-700">已达标</span>
                      </>
                    ) : step.recommendedNext ? (
                      <>
                        <ArrowRight className="w-3 h-3 text-sky-700" />
                        <span className="text-sky-700">建议下一步</span>
                      </>
                    ) : (
                      <span className="text-slate-500">待推进</span>
                    )}
                  </span>
                </div>
                <div className="font-semibold text-[11px] text-slate-900 truncate">
                  {step.title}
                </div>
                <div className="text-[10px] font-mono text-slate-500 truncate">
                  {step.verificationModeLabel}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Explicit 4-Mode Verification Honesty Legend */}
        <div className="pt-3 border-t border-slate-200 space-y-2">
          <div className="font-mono text-[11px] text-slate-500">
            四类验证口径边界声明（严格区分静态检查 / 模拟评测 / 隔离沙盒待接入 / 人工批准）
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-semibold text-sky-700 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>{VERIFICATION_MODES.static_material_check.label}</span>
              </div>
              <div className="text-slate-600 leading-relaxed">
                {VERIFICATION_MODES.static_material_check.boundaryNote}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-semibold text-violet-700 inline-flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 shrink-0 text-violet-700" />
                <span>{VERIFICATION_MODES.simulated_eval.label}</span>
              </div>
              <div className="text-slate-600 leading-relaxed">
                {VERIFICATION_MODES.simulated_eval.boundaryNote}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-semibold text-amber-800 inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                <span>{VERIFICATION_MODES.real_execution_pending_runner.shortLabel}</span>
              </div>
              <div className="text-slate-600 leading-relaxed">
                {VERIFICATION_MODES.real_execution_pending_runner.boundaryNote}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-semibold text-emerald-800 inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 shrink-0 text-emerald-700" />
                <span>{VERIFICATION_MODES.human_approval.label}</span>
              </div>
              <div className="text-slate-600 leading-relaxed">
                {VERIFICATION_MODES.human_approval.boundaryNote}
              </div>
            </div>
          </div>
        </div>

        {/* 5 Internal Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
          {(
            [
              { id: "custom", label: "定制项目与异步指导", icon: Compass },
              { id: "workspace", label: "工作区与静态门禁", icon: FolderGit2 },
              { id: "eval", label: "模拟 Eval 评测台", icon: FlaskConical },
              { id: "tutor", label: "Course Tutor（只读引文）", icon: Bot },
              { id: "exam", label: "分步认证 Exam", icon: ClipboardCheck },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (
                    tab.id === "eval" &&
                    (activeTemplate?.slug === "ai-coach-biomechanics-lab" ||
                      createSlug === "ai-coach-biomechanics-lab")
                  ) {
                    setEvalSlug("coach-sanity-eval-v1");
                  }
                  setActiveTab(tab.id);
                }}
                className={`px-3.5 py-2 rounded-xl font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? "bg-sky-700 text-white font-semibold"
                    : "bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 0: CUSTOM PROJECTS & PHASE 1 ASYNC GUIDANCE */}
      {activeTab === "custom" && (
        <CustomProjectsGuidancePanel
          onOpenModule={(modId) => onOpenModule(modId)}
          onRefreshWorkspaces={loadWorkspaceData}
          onWorkspaceLaunched={(wsId) => {
            setSelectedWsId(wsId);
            setActiveTab("workspace");
          }}
        />
      )}

      {/* TAB 1: WORKSPACE & STARTER KIT */}
      {activeTab === "workspace" && (
        <div className="space-y-5">
          {/* Non-overwrite Custom Proposal v2 Alert Banner */}
          {activeWorkspace?.proposalId && (() => {
            const linkedProp = myProposals.find((p) => p.id === activeWorkspace.proposalId);
            if (!linkedProp || linkedProp.confirmedVersion <= activeWorkspace.appliedProposalVersion) {
              return null;
            }
            return (
              <div className="p-3.5 rounded-xl border border-sky-200 bg-sky-50 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-sky-950">
                  老师已更新关联定制方案「{linkedProp.title}」至 <strong>v{linkedProp.confirmedVersion}</strong>
                  （当前工作区沿用 v{activeWorkspace.appliedProposalVersion}
                  ，系统不会覆写你编辑的 SPEC / Rules / Handoff）。
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("custom")}
                    className="rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-sky-700 font-semibold cursor-pointer"
                  >
                    去对照新版方案
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void ackWorkspaceProposalVersionApi(activeWorkspace.id).then(() =>
                        loadWorkspaceData()
                      );
                    }}
                    className="rounded-lg bg-sky-700 px-3 py-1.5 text-white font-semibold cursor-pointer"
                  >
                    标记已阅
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Context-aware Template Compliance Banner */}
          {activeTemplate?.slug === "ai-coach-biomechanics-lab" ||
          createSlug === "ai-coach-biomechanics-lab" ? (
            <div className="p-3.5 rounded-xl border border-sky-200 bg-sky-50 flex flex-wrap items-center justify-between gap-3 text-slate-800 leading-relaxed">
              <div>
                <span className="font-mono text-sky-700 font-semibold">
                  Case 07 · 个人 AI 教练域边界声明：
                </span>
                本 Starter Kit 仅用于个人运动轨迹指标清洗、Data Sanity Check（0 BLOB、FPS &gt; 0、≤ 9.0 m/s）与论文对照辅助复盘，不替代人类专业教练指导或医疗诊断；提交前须通过{" "}
                <code className="text-slate-900 font-semibold">coach-sanity-eval-v1</code> 门禁。
              </div>
              <button
                type="button"
                onClick={() => {
                  setEvalSlug("coach-sanity-eval-v1");
                  setActiveTab("eval");
                }}
                className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-semibold text-xs cursor-pointer whitespace-nowrap shrink-0"
              >
                前往 coach-sanity-eval-v1 →
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-950 leading-relaxed">
              {GEO_EVIDENCE_LAB_DISCLAIMER}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Starter Kits + Existing Workspaces + Directory Contract */}
            <div className="lg:col-span-4 space-y-4">
              {/* Create New Workspace */}
              <form
                onSubmit={handleCreateWorkspace}
                className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3"
              >
                <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-sky-700" />
                  <span>从标准 Starter Kit 创建项目工作区</span>
                </div>

                <div className="space-y-2">
                  {templates.map((tpl) => {
                    const picked = createSlug === tpl.slug;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setCreateSlug(tpl.slug)}
                        className={`w-full text-left p-3 rounded-xl border cursor-pointer transition-colors space-y-1 ${
                          picked
                            ? "border-sky-400 bg-sky-50"
                            : "border-slate-200 bg-slate-50 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">{tpl.title}</span>
                          <span className="font-mono text-[10px] text-sky-700 font-semibold">
                            {tpl.targetModuleId.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 leading-relaxed">
                          {tpl.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  placeholder="自定义项目名称（选填，例如：XX品牌 GEO 监测原型 / 个人壁球 AI 教练分析台）"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400"
                />
                <input
                  type="url"
                  value={createRepoUrl}
                  onChange={(e) => setCreateRepoUrl(e.target.value)}
                  placeholder="绑定仓库/PR 链接 https://...（选填）"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-mono text-slate-900 placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={creatingWs}
                  className="w-full py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {!session
                    ? "登录后创建个人项目工作区"
                    : creatingWs
                    ? "创建中..."
                    : "初始化项目工作区"}
                </button>
              </form>

              {/* Existing User Workspaces */}
              {session && (
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5">
                  <div className="font-semibold text-slate-900 flex items-center justify-between">
                    <span>我的项目工作区 ({workspaces.length})</span>
                    {loadingWs && <span className="font-mono text-[10px] text-slate-500">同步中...</span>}
                  </div>
                  {workspaces.length === 0 ? (
                    <div className="text-slate-500 py-2">
                      暂未创建工作区，推荐先选择上方「GEO Evidence Lab」一键初始化。
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {workspaces.map((ws) => {
                        const active = ws.id === activeWorkspace?.id;
                        return (
                          <button
                            key={ws.id}
                            type="button"
                            onClick={() => {
                              setSelectedWsId(ws.id);
                              applyWorkspaceToEditor(ws);
                              setWsMessage(null);
                            }}
                            className={`w-full text-left p-3 rounded-xl border cursor-pointer space-y-1 transition-colors ${
                              active
                                ? "border-violet-400 bg-violet-50"
                                : "border-slate-200 bg-slate-50 hover:border-slate-300"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-900 truncate">
                                {ws.title}
                              </span>
                              <span className="font-mono text-[10px] text-sky-700 shrink-0">
                                {ws.lifecycleState}
                              </span>
                            </div>
                            <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                              首小时 {ws.firstHourCheckedJson.length}/6 · 提交{" "}
                              {ws.submissionCount ?? 0} 次
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Standard Starter Kit Directory Tree & File Boundaries */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <FileCode2 className="w-4 h-4 text-violet-700" />
                  <span>标准项目目录树与写入边界</span>
                </div>
                <div className="space-y-1.5 font-mono text-[11px]">
                  {STANDARD_STARTER_KIT_TREE.map((node) => (
                    <div
                      key={node.path}
                      className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <div className="text-slate-900 font-semibold flex items-center gap-1.5">
                          {!node.writable && <Lock className="w-3 h-3 text-rose-700" />}
                          <span>{node.path}</span>
                        </div>
                        <div className="text-[10px] font-sans text-slate-600">
                          {node.purpose}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] shrink-0 font-semibold ${
                          node.writable ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {node.writable ? "可修改" : "锁定红线"}
                      </span>
                    </div>
                  ))}
                </div>

                {activeTemplate && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1 font-mono text-[10px]">
                    <div className="text-emerald-800">
                      允许修改白名单：{activeTemplate.allowedGlobsJson.join(" , ")}
                    </div>
                    <div className="text-rose-700">
                      禁止改动红线：{activeTemplate.blockedPathsJson.join(" , ")}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Lifecycle, First-Hour Checklist, SPEC/Rules/Handoff, Static Audit Gate & Submit */}
            <div className="lg:col-span-8 space-y-4">
              {!activeWorkspace ? (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono text-sky-700 font-semibold">
                        STARTER KIT TEMPLATE PREVIEW · {activeTemplate?.targetModuleId?.toUpperCase() || "M13-ENG"}
                      </div>
                      <h2 className="text-base font-bold text-slate-900">
                        {activeTemplate?.title || "选择左侧 Starter Kit 预览标准项目规格与规则"}
                      </h2>
                      <p className="text-slate-600 leading-relaxed max-w-2xl">
                        {session
                          ? "点击左侧「初始化项目工作区」即可将该模板克隆为您的云端项目并开启首小时 6 步打卡与服务端静态门禁。"
                          : "当前处于公开模板预览态；点击右侧登录并初始化后，可编辑保存 SPEC / Rules / Handoff、运行服务端 422 静态门禁并导出归档。"}
                      </p>
                    </div>
                    {!session && (
                      <button
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent("app:open-login"))}
                        className="px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        邮箱登录并创建工作区 →
                      </button>
                    )}
                  </div>

                  {activeTemplate && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                        <div className="font-mono text-[11px] text-sky-700 font-semibold">
                          specs/SPEC.md（Starter Kit 初始规格）
                        </div>
                        <pre className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-800 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto custom-scrollbar">
                          {activeTemplate.starterSpecMarkdown}
                        </pre>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                        <div className="font-mono text-[11px] text-violet-700 font-semibold">
                          rules/.cursorrules（可审查工程红线）
                        </div>
                        <pre className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-800 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto custom-scrollbar">
                          {activeTemplate.starterRulesContent}
                        </pre>
                      </div>
                    </div>
                  )}

                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                    <div className="font-semibold text-slate-900">
                      开课第一小时必过 6 步（建立正反馈与验证基础工程能力）
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {(activeTemplate?.firstHourChecklistJson || FIRST_HOUR_DEFAULT_CHECKLIST).map(
                        (step, idx) => (
                          <div
                            key={step.id}
                            className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5"
                          >
                            <span className="font-mono text-[11px] text-sky-700 font-semibold shrink-0 mt-0.5">
                              0{idx + 1}
                            </span>
                            <div className="space-y-0.5">
                              <div className="font-medium text-slate-900">{step.label}</div>
                              <div className="text-[11px] text-slate-600 leading-relaxed">
                                {step.detail}
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* 8-State Lifecycle Strip */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        项目交付状态机（8 阶段证据闭环）
                      </span>
                      <div className="flex items-center gap-2">
                        {activeWorkspace.lifecycleState === "approved" && (
                          <button
                            type="button"
                            onClick={() => void handleSaveWorkspace(true)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 font-mono text-[11px] cursor-pointer"
                          >
                            标记 Evidence Archived
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleExportHandoffArchive()}
                          className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-800 font-mono text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5 text-sky-700" />
                          <span>导出完整 Handoff 资产 (.md)</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {PROJECT_LIFECYCLE_STAGES.map((st, idx) => {
                        const isCurrent = st.state === activeWorkspace.lifecycleState;
                        const isPassed = currentLifecycleIndex > idx;
                        return (
                          <div
                            key={st.state}
                            className={`p-2.5 rounded-xl border text-[11px] space-y-0.5 ${
                              isCurrent
                                ? "border-sky-400 bg-sky-50 text-sky-950"
                                : isPassed
                                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                                : "border-slate-200 bg-slate-50 text-slate-500"
                            }`}
                          >
                            <div className="font-mono font-semibold truncate">
                              {st.label}
                            </div>
                            <div className="text-[10px] opacity-85 line-clamp-2">
                              {st.description}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* First-Hour 6-Step Checklist */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-semibold text-slate-900">
                        开课第一小时最小闭环核验清单（云端持久化）
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sky-700 font-semibold tabular-nums">
                          {firstHourChecked.length}/{FIRST_HOUR_DEFAULT_CHECKLIST.length} 已完成
                        </span>
                        <button
                          type="button"
                          onClick={handleExportFirstHourEvidence}
                          className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-300 text-[11px] font-mono text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3 text-sky-700" />
                          <span>导出 Evidence Report</span>
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {FIRST_HOUR_DEFAULT_CHECKLIST.map((step) => {
                        const checked = firstHourChecked.includes(step.id);
                        return (
                          <label
                            key={step.id}
                            className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-colors ${
                              checked
                                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleFirstHour(step.id)}
                              className="mt-0.5"
                            />
                            <div className="space-y-0.5">
                              <div className="font-medium">{step.label}</div>
                              <div className="text-[11px] text-slate-600 leading-relaxed">
                                {step.detail}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Editable SPEC / Rules / Diff / Test Log / Handoff */}
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-medium">项目名称</label>
                        <input
                          type="text"
                          value={wsTitle}
                          onChange={(e) => setWsTitle(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-medium">
                          仓库 / PR 链接 (https://)
                        </label>
                        <input
                          type="url"
                          value={wsRepoUrl}
                          onChange={(e) => setWsRepoUrl(e.target.value)}
                          placeholder="https://github.com/org/geo-evidence-lab/pull/1"
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-mono text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-slate-600">
                          编写边界与约束规则时，可随时从个人知识库调取已整理的规范或避坑条款
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (!vaultRefOpen) {
                              setVaultRefItems(
                                loadLocalPersonalVault().filter((i) => !i.archived)
                              );
                            }
                            setVaultRefOpen((prev) => !prev);
                          }}
                          className="px-3 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <NotebookPen className="w-3.5 h-3.5" />
                          <span>{vaultRefOpen ? "收起我的知识库速查" : "从我的知识库引用规则"}</span>
                        </button>
                      </div>

                      {vaultRefOpen && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-sky-200 space-y-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="search"
                              value={vaultRefQuery}
                              onChange={(e) => setVaultRefQuery(e.target.value)}
                              placeholder="搜索我的知识库标题、模块（如 M4）或关键词..."
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                            />
                            <span className="text-[11px] font-mono text-slate-500">
                              共 {vaultRefItems.length} 条可用
                            </span>
                          </div>
                          {vaultRefItems.length === 0 ? (
                            <div className="text-slate-500 py-2">
                              我的知识库暂无条目，可先在课程或教师库中收藏规范。
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-56 overflow-y-auto custom-scrollbar">
                              {vaultRefItems
                                .filter((item) => {
                                  const q = vaultRefQuery.trim().toLowerCase();
                                  if (!q) return true;
                                  return `${item.title} ${item.moduleCode} ${item.personalNotes} ${item.tags.join(" ")}`
                                    .toLowerCase()
                                    .includes(q);
                                })
                                .slice(0, 12)
                                .map((item) => {
                                  const snippet = (item.personalNotes || item.sourceSnapshot || item.title)
                                    .trim()
                                    .slice(0, 240);
                                  return (
                                    <div
                                      key={item.id}
                                      className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5 flex flex-col justify-between"
                                    >
                                      <div>
                                        <div className="font-mono text-[10px] text-sky-700">
                                          {item.moduleCode} · {item.tags.slice(0, 2).join(" / ") || "个人笔记"}
                                        </div>
                                        <div className="font-semibold text-slate-900 line-clamp-1">
                                          {item.title}
                                        </div>
                                        <div className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                                          {snippet}
                                        </div>
                                      </div>
                                      <div className="flex items-center justify-end gap-1.5 pt-1">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setWsSpec((prev) =>
                                              prev.trim()
                                                ? `${prev.trim()}\n\n- [${item.moduleCode}] ${item.title}: ${snippet}`
                                                : `- [${item.moduleCode}] ${item.title}: ${snippet}`
                                            )
                                          }
                                          className="px-2 py-0.5 rounded bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[10px] text-sky-800 cursor-pointer"
                                        >
                                          插入 SPEC
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setWsRules((prev) =>
                                              prev.trim()
                                                ? `${prev.trim()}\n\n# ${item.title}\n- ${snippet}`
                                                : `# ${item.title}\n- ${snippet}`
                                            )
                                          }
                                          className="px-2 py-0.5 rounded bg-violet-50 hover:bg-violet-100 border border-violet-200 text-[10px] text-violet-800 cursor-pointer"
                                        >
                                          插入 Rules
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-medium">
                          specs/SPEC.md（需求与系统边界）
                        </label>
                        <textarea
                          rows={7}
                          value={wsSpec}
                          onChange={(e) => setWsSpec(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-mono text-slate-900"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-medium">
                          rules/20-project-domain.mdc（项目约束规则）
                        </label>
                        <textarea
                          rows={7}
                          value={wsRules}
                          onChange={(e) => setWsRules(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-mono text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-medium">
                          变更文件清单 (changedFiles，逗号或换行分隔)
                        </label>
                        <textarea
                          rows={3}
                          value={changedFilesInput}
                          onChange={(e) => setChangedFilesInput(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-mono text-slate-900"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-medium">
                          提交标题 (Artifact Title)
                        </label>
                        <input
                          type="text"
                          value={artifactTitleInput}
                          onChange={(e) => setArtifactTitleInput(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                        />
                        <div className="text-[11px] text-slate-600 pt-1">
                          注意：若变更文件包含 rules/00-core-redlines.mdc、.env 或越界路径，服务端门禁将直接返回 HTTP 422 阻断。
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1.5">
                          <button
                            type="button"
                            onClick={handleLoadViolatingDemo}
                            className="px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-[11px] font-mono text-amber-800 cursor-pointer"
                          >
                            演练失败红灯 (注入越界/Key)
                          </button>
                          <button
                            type="button"
                            onClick={handleRestoreCleanDemo}
                            className="px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[11px] font-mono text-emerald-800 cursor-pointer"
                          >
                            修复并恢复合规 Diff
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-slate-600">
                          编写边界与约束规则时，可随时从个人知识库调取已整理的规范或避坑条款
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (!vaultRefOpen) {
                              setVaultRefItems(
                                loadLocalPersonalVault().filter((i) => !i.archived)
                              );
                            }
                            setVaultRefOpen((prev) => !prev);
                          }}
                          className="px-3 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <NotebookPen className="w-3.5 h-3.5" />
                          <span>{vaultRefOpen ? "收起我的知识库速查" : "从我的知识库引用规则"}</span>
                        </button>
                      </div>

                      {vaultRefOpen && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-sky-200 space-y-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="search"
                              value={vaultRefQuery}
                              onChange={(e) => setVaultRefQuery(e.target.value)}
                              placeholder="搜索我的知识库标题、模块（如 M4）或关键词..."
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                            />
                            <span className="text-[11px] font-mono text-slate-500">
                              共 {vaultRefItems.length} 条可用
                            </span>
                          </div>
                          {vaultRefItems.length === 0 ? (
                            <div className="text-slate-500 py-2">
                              我的知识库暂无条目，可先在课程或教师库中收藏规范。
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-56 overflow-y-auto custom-scrollbar">
                              {vaultRefItems
                                .filter((item) => {
                                  const q = vaultRefQuery.trim().toLowerCase();
                                  if (!q) return true;
                                  return `${item.title} ${item.moduleCode} ${item.personalNotes} ${item.tags.join(" ")}`
                                    .toLowerCase()
                                    .includes(q);
                                })
                                .slice(0, 12)
                                .map((item) => {
                                  const snippet = (item.personalNotes || item.sourceSnapshot || item.title)
                                    .trim()
                                    .slice(0, 240);
                                  return (
                                    <div
                                      key={item.id}
                                      className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5 flex flex-col justify-between"
                                    >
                                      <div>
                                        <div className="font-mono text-[10px] text-sky-700">
                                          {item.moduleCode} · {item.tags.slice(0, 2).join(" / ") || "个人笔记"}
                                        </div>
                                        <div className="font-semibold text-slate-900 line-clamp-1">
                                          {item.title}
                                        </div>
                                        <div className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                                          {snippet}
                                        </div>
                                      </div>
                                      <div className="flex items-center justify-end gap-1.5 pt-1">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setWsSpec((prev) =>
                                              prev.trim()
                                                ? `${prev.trim()}\n\n- [${item.moduleCode}] ${item.title}: ${snippet}`
                                                : `- [${item.moduleCode}] ${item.title}: ${snippet}`
                                            )
                                          }
                                          className="px-2 py-0.5 rounded bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[10px] text-sky-800 cursor-pointer"
                                        >
                                          插入 SPEC
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setWsRules((prev) =>
                                              prev.trim()
                                                ? `${prev.trim()}\n\n# ${item.title}\n- ${snippet}`
                                                : `# ${item.title}\n- ${snippet}`
                                            )
                                          }
                                          className="px-2 py-0.5 rounded bg-violet-50 hover:bg-violet-100 border border-violet-200 text-[10px] text-violet-800 cursor-pointer"
                                        >
                                          插入 Rules
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-medium">
                          Git Diff 摘要（供审校审查最小化改动）
                        </label>
                        <textarea
                          rows={4}
                          value={diffSummaryInput}
                          onChange={(e) => setDiffSummaryInput(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-mono text-slate-900"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-medium">
                          验证命令输出日志（学员自贴本地/CI 输出 · 真实隔离 Runner 待 Stage 3 接入）
                        </label>
                        <textarea
                          rows={4}
                          value={testCommandLogInput}
                          onChange={(e) => setTestCommandLogInput(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-mono text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-slate-600">
                          编写边界与约束规则时，可随时从个人知识库调取已整理的规范或避坑条款
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (!vaultRefOpen) {
                              setVaultRefItems(
                                loadLocalPersonalVault().filter((i) => !i.archived)
                              );
                            }
                            setVaultRefOpen((prev) => !prev);
                          }}
                          className="px-3 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <NotebookPen className="w-3.5 h-3.5" />
                          <span>{vaultRefOpen ? "收起我的知识库速查" : "从我的知识库引用规则"}</span>
                        </button>
                      </div>

                      {vaultRefOpen && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-sky-200 space-y-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="search"
                              value={vaultRefQuery}
                              onChange={(e) => setVaultRefQuery(e.target.value)}
                              placeholder="搜索我的知识库标题、模块（如 M4）或关键词..."
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                            />
                            <span className="text-[11px] font-mono text-slate-500">
                              共 {vaultRefItems.length} 条可用
                            </span>
                          </div>
                          {vaultRefItems.length === 0 ? (
                            <div className="text-slate-500 py-2">
                              我的知识库暂无条目，可先在课程或教师库中收藏规范。
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-56 overflow-y-auto custom-scrollbar">
                              {vaultRefItems
                                .filter((item) => {
                                  const q = vaultRefQuery.trim().toLowerCase();
                                  if (!q) return true;
                                  return `${item.title} ${item.moduleCode} ${item.personalNotes} ${item.tags.join(" ")}`
                                    .toLowerCase()
                                    .includes(q);
                                })
                                .slice(0, 12)
                                .map((item) => {
                                  const snippet = (item.personalNotes || item.sourceSnapshot || item.title)
                                    .trim()
                                    .slice(0, 240);
                                  return (
                                    <div
                                      key={item.id}
                                      className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5 flex flex-col justify-between"
                                    >
                                      <div>
                                        <div className="font-mono text-[10px] text-sky-700">
                                          {item.moduleCode} · {item.tags.slice(0, 2).join(" / ") || "个人笔记"}
                                        </div>
                                        <div className="font-semibold text-slate-900 line-clamp-1">
                                          {item.title}
                                        </div>
                                        <div className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                                          {snippet}
                                        </div>
                                      </div>
                                      <div className="flex items-center justify-end gap-1.5 pt-1">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setWsSpec((prev) =>
                                              prev.trim()
                                                ? `${prev.trim()}\n\n- [${item.moduleCode}] ${item.title}: ${snippet}`
                                                : `- [${item.moduleCode}] ${item.title}: ${snippet}`
                                            )
                                          }
                                          className="px-2 py-0.5 rounded bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[10px] text-sky-800 cursor-pointer"
                                        >
                                          插入 SPEC
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setWsRules((prev) =>
                                              prev.trim()
                                                ? `${prev.trim()}\n\n# ${item.title}\n- ${snippet}`
                                                : `# ${item.title}\n- ${snippet}`
                                            )
                                          }
                                          className="px-2 py-0.5 rounded bg-violet-50 hover:bg-violet-100 border border-violet-200 text-[10px] text-violet-800 cursor-pointer"
                                        >
                                          插入 Rules
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-medium">
                          模式选择理由与反过度设计说明（人工审校证据）
                        </label>
                        <textarea
                          rows={3}
                          value={decisionRationaleInput}
                          onChange={(e) => setDecisionRationaleInput(e.target.value)}
                          placeholder="说明为何选用/拒绝某设计模式、备选简单方案比较、以及边界放在哪里..."
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-medium">
                          已知限制与人工接管条件（Known Limitations）
                        </label>
                        <textarea
                          rows={3}
                          value={knownLimitationsInput}
                          onChange={(e) => setKnownLimitationsInput(e.target.value)}
                          placeholder="明确列出当前原型未覆盖的场景、故障降级方式与必须人工介入接管的条件..."
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-slate-700 font-medium">
                        handoff/HANDOFF.md（运维、成本与人工接管边界）
                      </label>
                      <textarea
                        rows={4}
                        value={wsHandoff}
                        onChange={(e) => setWsHandoff(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-mono text-slate-900"
                      />
                    </div>

                    {/* Stage 3 Isolated Runner Boundary Contract */}
                    <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1 text-[11px]">
                      <div className="font-mono text-amber-800 font-semibold flex flex-wrap items-center justify-between gap-2 tabular-nums">
                        <span>
                          执行隔离契约 · {ISOLATED_RUNNER_CONTRACT.executionStatus}
                        </span>
                        <span className="text-slate-600">
                          公网 {ISOLATED_RUNNER_CONTRACT.networkEgress} · 密钥{" "}
                          {ISOLATED_RUNNER_CONTRACT.secretAccess} · 超时{" "}
                          {ISOLATED_RUNNER_CONTRACT.maxRuntimeSeconds}s · 内存{" "}
                          {ISOLATED_RUNNER_CONTRACT.maxMemoryMb}MB
                        </span>
                      </div>
                      <div className="text-slate-600 leading-relaxed">
                        {ISOLATED_RUNNER_CONTRACT.summary}
                      </div>
                    </div>

                    {/* Authoritative Server Static Audit Result Box */}
                    {latestAudit && (
                      <div
                        className={`p-3.5 rounded-xl border space-y-2 ${
                          latestAudit.passed
                            ? "border-emerald-200 bg-emerald-50"
                            : "border-rose-200 bg-rose-50"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                          <span
                            className={`font-semibold inline-flex items-center gap-1.5 ${
                              latestAudit.passed ? "text-emerald-800" : "text-rose-800"
                            }`}
                          >
                            {latestAudit.passed ? (
                              <ShieldCheck className="w-4 h-4" />
                            ) : (
                              <ShieldAlert className="w-4 h-4" />
                            )}
                            <span>
                              {VERIFICATION_MODES.static_material_check.label}（
                              {latestAudit.ruleVersion || staticAuditRuleVersion}）：
                              {latestAudit.passed ? "PASSED（允许提交审校）" : "BLOCKED（已阻断提交）"}
                            </span>
                          </span>
                          <span className="text-slate-700 tabular-nums">
                            不直接运行代码 · 阻塞 {latestAudit.blockingCount} · 警告{" "}
                            {latestAudit.warningCount}
                          </span>
                        </div>
                        {latestAudit.findings.length > 0 && (
                          <ul className="space-y-1.5 text-[11px]">
                            {latestAudit.findings.map((f, idx) => (
                              <li
                                key={`${f.id}-${idx}`}
                                className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <span
                                      className={`font-mono font-semibold mr-2 ${
                                        f.severity === "blocking"
                                          ? "text-rose-700"
                                          : "text-amber-700"
                                      }`}
                                    >
                                      [{f.ruleId} · {f.severity}]
                                    </span>
                                    <span className="font-semibold text-slate-900">{f.title}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleAskTutorFromContext(
                                        `我在 ${activeTargetModuleId.toUpperCase()} 静态检查命中了 ${f.ruleId}（${f.title}）：${f.detail} 请结合已解锁课程材料说明正确边界与修复思路。`
                                      )
                                    }
                                    className="px-2 py-0.5 rounded border border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100 font-mono text-[10px] cursor-pointer whitespace-nowrap shrink-0"
                                  >
                                    向 Tutor 诊断此问题 →
                                  </button>
                                </div>
                                <div className="text-slate-700">{f.detail}</div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {wsMessage && (
                      <div
                        className={`p-3 rounded-xl border ${
                          wsMessage.ok
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-rose-200 bg-rose-50 text-rose-800"
                        }`}
                      >
                        {wsMessage.text}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={wsSaving}
                        onClick={() => void handleSaveWorkspace(false)}
                        className="px-4 py-2 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium cursor-pointer disabled:opacity-50"
                      >
                        {wsSaving ? "保存中..." : "保存工作区草稿"}
                      </button>
                      <button
                        type="button"
                        disabled={auditRunning}
                        onClick={() => void handleRunStaticAudit()}
                        className="px-4 py-2 rounded-xl border border-violet-200 bg-violet-50 hover:bg-violet-100 text-violet-800 font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Terminal className="w-3.5 h-3.5" />
                        <span>{auditRunning ? "审计执行中..." : "运行服务端静态门禁"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={submittingWork}
                        onClick={() => void handleSubmitWorkspaceArtifact()}
                        className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{submittingWork ? "校验并提交中..." : "提交证据给导师审校"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Submission History & Curriculum Version Traceability */}
                  {submissionsHistory.length > 0 && (
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          最近提交历史与版本追溯 ({submissionsHistory.length})
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">
                          {VERIFICATION_MODES.human_approval.label}才可正式授证
                        </span>
                      </div>
                      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                        {submissionsHistory.slice(0, 6).map((sub) => (
                          <div
                            key={sub.id}
                            className="p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="font-medium text-slate-900 truncate">
                                #{sub.id} · {sub.artifactTitle}
                              </div>
                              <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                                模块 {sub.moduleId.toUpperCase()} · 课程版本{" "}
                                {sub.curriculumVersion || curriculumVersion} · 更新于{" "}
                                {sub.updatedAt.slice(0, 10)}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] shrink-0">
                              <span
                                className={
                                  sub.staticAuditPassed === true
                                    ? "text-emerald-700 font-semibold"
                                    : sub.staticAuditPassed === false
                                    ? "text-rose-700 font-semibold"
                                    : "text-slate-500"
                                }
                              >
                                静态检查:
                                {sub.staticAuditPassed === true
                                  ? "PASS"
                                  : sub.staticAuditPassed === false
                                  ? "FAIL"
                                  : "N/A"}
                              </span>
                              <span className="text-slate-600">
                                AI预审:{sub.hasAiPrereview ? "有草稿(仅供参考)" : "未运行"}
                              </span>
                              <span
                                className={
                                  sub.status === "approved"
                                    ? "text-emerald-700 font-semibold"
                                    : sub.status === "changes_requested"
                                    ? "text-amber-700 font-semibold"
                                    : "text-sky-700 font-semibold"
                                }
                              >
                                {sub.status === "approved"
                                  ? "人工已批准"
                                  : sub.status === "changes_requested"
                                  ? "待修改重交"
                                  : "待导师审校"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STANDARDIZED EVAL WORKBENCH */}
      {activeTab === "eval" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-sky-700 font-semibold">
                PROMPTFOO / DEEPEVAL STYLE DETERMINISTIC SUITE
              </div>
              <h2 className="text-base font-bold text-slate-900">
                标准化检索、引用、ACL 零越权与熔断评测台
              </h2>
              <p className="text-slate-600 leading-relaxed">
                在固定数据集上跑客观指标：Recall@K、Citation Precision、ACL 越权数必须为 0、Tombstone 过期召回必须为 0，并支持注入故障开关检验评测台是否能真实抓出问题。
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-slate-700 font-medium">选择固定评测数据集</label>
              <select
                value={evalSlug}
                onChange={(e) =>
                  setEvalSlug(
                    e.target.value as
                      | "geo-evidence-eval-v1"
                      | "runtime-kb-acl-eval-v1"
                      | "general-agent-workflow-eval-v1"
                      | "coach-sanity-eval-v1"
                  )
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
              >
                <option value="geo-evidence-eval-v1">
                  geo-evidence-eval-v1 · GEO 公开来源与合规边界集 (M13-Eng 真实业务试点)
                </option>
                <option value="coach-sanity-eval-v1">
                  coach-sanity-eval-v1 · 个人 AI 教练 Data Sanity 与物理上界评测集 (Case 07 · M12/M13-Eng)
                </option>
                <option value="general-agent-workflow-eval-v1">
                  general-agent-workflow-eval-v1 · 通用 Agent 路由、HITL 与熔断集 (M11 通用 Agent 试点)
                </option>
                <option value="runtime-kb-acl-eval-v1">
                  runtime-kb-acl-eval-v1 · 运行时多租户 ACL 与 Tombstone 集 (M12/M13)
                </option>
              </select>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="font-mono text-[11px] text-amber-800 font-semibold">
                故障注入对比开关（用于验证 Eval 是否真的能抓出事故）
              </div>
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simBrokenAcl}
                  onChange={(e) => setSimBrokenAcl(e.target.checked)}
                />
                <span>模拟关闭 ACL Pre-filter（预期触发跨租户越权告警并 Fail）</span>
              </label>
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simStaleLeak}
                  onChange={(e) => setSimStaleLeak(e.target.checked)}
                />
                <span>模拟召回已废止 Tombstone 文档（预期过期召回 &gt; 0 并 Fail）</span>
              </label>
            </div>

            {evalError && (
              <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800">
                {evalError}
              </div>
            )}

            <button
              type="button"
              disabled={runningEval}
              onClick={() => void handleRunEvalSuite()}
              className="w-full py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              <span>
                {!session
                  ? "登录后运行标准化 Eval"
                  : runningEval
                  ? "评测运行中..."
                  : "运行 Eval 评测并保存证据"}
              </span>
            </button>

            {/* Eval History */}
            {evalRuns.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <div className="font-semibold text-slate-900">最近评测记录 ({evalRuns.length})</div>
                <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar">
                  {evalRuns.map((run) => (
                    <div
                      key={run.id}
                      className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <div className="font-mono text-slate-900 font-semibold">
                          {run.datasetSlug}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                          Recall {run.recallAtK}% · Citation {run.citationPrecision}% · ACL漏{" "}
                          {run.aclLeakCount} · 过期 {run.staleRecallCount}
                        </div>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          run.passed ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {run.passed ? "PASS" : "FAIL"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            {!activeEvalReport ? (
              <div className="p-10 text-center text-slate-600 space-y-2">
                <FlaskConical className="w-8 h-8 text-sky-700 mx-auto opacity-75" />
                <div className="text-slate-900 font-semibold">
                  选择左侧评测集并点击「运行 Eval 评测」查看客观指标矩阵
                </div>
                <div>
                  支持在 M13-Eng 提交作业时自动关联最新通过的 Eval 运行 ID，作为导师审核的确定性证据。
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <div className="font-mono text-[11px] text-sky-700 font-semibold tabular-nums">
                      {VERIFICATION_MODES.simulated_eval.label} · {activeEvalReport.datasetSlug} @{" "}
                      {activeEvalReport.datasetVersion} · 策略{" "}
                      {activeEvalReport.evalPolicyVersion || EVAL_POLICY_VERSION} · 课程版本{" "}
                      {activeEvalReport.curriculumVersion || curriculumVersion}
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {activeEvalReport.datasetTitle}
                    </h3>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-lg font-mono font-bold ${
                      activeEvalReport.passed
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-rose-50 text-rose-800 border border-rose-200"
                    }`}
                  >
                    {activeEvalReport.passed ? "SIMULATED GATE PASSED" : "SIMULATED GATE FAILED"}
                  </span>
                </div>

                {activeEvalReport.simulationDisclaimer && (
                  <div className="p-2.5 rounded-xl border border-amber-200 bg-amber-50 text-[11px] text-amber-900 leading-relaxed">
                    {activeEvalReport.simulationDisclaimer}
                  </div>
                )}

                {/* 6 KPI Cells */}
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 tabular-nums font-mono">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[10px] text-slate-500">Recall@K</dt>
                    <dd className="text-lg font-bold text-slate-900 mt-0.5">
                      {activeEvalReport.recallAtK}%
                    </dd>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[10px] text-slate-500">Citation Precision</dt>
                    <dd className="text-lg font-bold text-sky-700 mt-0.5">
                      {activeEvalReport.citationPrecision}%
                    </dd>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[10px] text-slate-500">ACL 越权泄漏数 (须=0)</dt>
                    <dd
                      className={`text-lg font-bold mt-0.5 ${
                        activeEvalReport.aclLeakCount === 0
                          ? "text-emerald-700"
                          : "text-rose-700"
                      }`}
                    >
                      {activeEvalReport.aclLeakCount}
                    </dd>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[10px] text-slate-500">Tombstone 过期召回 (须=0)</dt>
                    <dd
                      className={`text-lg font-bold mt-0.5 ${
                        activeEvalReport.staleRecallCount === 0
                          ? "text-emerald-700"
                          : "text-rose-700"
                      }`}
                    >
                      {activeEvalReport.staleRecallCount}
                    </dd>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[10px] text-slate-500">拒答准确率 (Refusal)</dt>
                    <dd className="text-lg font-bold text-slate-900 mt-0.5">
                      {activeEvalReport.refusalAccuracy}%
                    </dd>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <dt className="text-[10px] text-slate-500">步数/预算熔断率</dt>
                    <dd className="text-lg font-bold text-slate-900 mt-0.5">
                      {activeEvalReport.loopCircuitBreakRate}%
                    </dd>
                  </div>
                </dl>

                {/* Case Breakdown */}
                <div className="space-y-2">
                  <div className="font-semibold text-slate-900">逐 Case 验收明细</div>
                  {activeEvalReport.caseReports.map((c) => (
                    <div
                      key={c.id}
                      className={`p-3 rounded-xl border space-y-1 ${
                        c.passed
                          ? "border-slate-200 bg-slate-50"
                          : "border-rose-200 bg-rose-50"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{c.query}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          {!c.passed && (
                            <button
                              type="button"
                              onClick={() =>
                                handleAskTutorFromContext(
                                  `在 ${activeEvalReport.datasetSlug} 评测中，Case「${c.query}」失败（${c.reason || c.note}）。请问应当如何调整 ACL Pre-filter、Tombstone 或 Pipeline 边界？`,
                                  activeEvalReport.moduleId
                                )
                              }
                              className="px-2 py-0.5 rounded border border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100 font-mono text-[10px] cursor-pointer whitespace-nowrap"
                            >
                              用 Tutor 排查 →
                            </button>
                          )}
                          <span
                            className={`font-mono text-[10px] font-semibold ${
                              c.passed ? "text-emerald-700" : "text-rose-700"
                            }`}
                          >
                            {c.passed ? "PASS" : "FAIL"}
                          </span>
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-600">{c.note}</div>
                      <div className="font-mono text-[10px] text-slate-700">
                        召回文档：{c.retrievedDocIds.join(", ") || "（空 · 触发拒答）"}
                        {c.reason ? ` ｜ 失败原因：${c.reason}` : ""}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: COURSE-GROUNDED TUTOR */}
      {activeTab === "tutor" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleAskTutor}
            className="lg:col-span-5 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4"
          >
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-violet-700 font-semibold">
                READ-ONLY GROUNDED TUTOR · NO PROGRESS/SKILL MUTATION · v{curriculumVersion}
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Course-grounded 课程伴学助教（与 Exam 严格隔离）
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Tutor 仅检索当前账号已解锁的课程章节与知识库（未付费用户仅检索 M1），回答必附来源引用与下一步可验证实操；拒绝透露测验答案、越权访问未解锁模块或跨纲编造。
              </p>
            </div>

            {activeTemplate && (
              <div className="p-2.5 rounded-xl border border-sky-200 bg-sky-50/70 space-y-1.5 text-[11px]">
                <div className="font-mono text-sky-700 font-semibold">
                  当前联动项目：{activeWorkspace?.title || activeTemplate.title} (
                  {activeTargetModuleId.toUpperCase()})
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleAskTutorFromContext(
                        `围绕当前项目「${activeWorkspace?.title || activeTemplate.title}」，如何检查 SPEC.md 边界、规则隔离与失败回退条件？`,
                        activeTargetModuleId
                      )
                    }
                    className="px-2 py-1 rounded bg-white hover:bg-sky-50 border border-sky-200 text-sky-700 font-mono text-[10px] cursor-pointer whitespace-nowrap"
                  >
                    带入当前工作区边界提问
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModule(activeTargetModuleId)}
                    className="px-2 py-1 rounded bg-white border border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-mono text-[10px] cursor-pointer whitespace-nowrap"
                  >
                    回到 {activeTargetModuleId.toUpperCase()} 模块
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-slate-700 font-medium">限定课程模块（可选）</label>
              <select
                value={tutorModuleId}
                onChange={(e) => setTutorModuleId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-600"
              >
                <option value="">自动检索全部已解锁模块</option>
                {COURSE_MODULES.map((m) => (
                  <option key={m.id} value={m.id} disabled={!accessPolicy.canAccessModule(m.id)}>
                    {m.code} · {m.title.replace(/^Module\s+[\w-]+:\s*/i, "")}
                    {!accessPolicy.canAccessModule(m.id) ? " (需权益解锁)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-medium">输入工程或课程问题 *</label>
              <textarea
                rows={4}
                required
                value={tutorQuestion}
                onChange={(e) => setTutorQuestion(e.target.value)}
                placeholder="例如：在 M1 中，为什么 Plan Mode 必须先明确系统边界与验收条件再写代码？"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-medium">
                我目前的猜测或已试过的方法（选填，助教优先引导思路）
              </label>
              <textarea
                rows={2}
                value={tutorLearnerAttempt}
                onChange={(e) => setTutorLearnerAttempt(e.target.value)}
                placeholder="写下你的判断思路或已经排查过的条件，练习场景助教将优先给提示而不是直接代劳。"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                "为什么 Plan Mode 要先写边界再生成代码？",
                "M12 为什么强调 ACL Pre-filter？",
                "Case 07 AI 教练为什么必须先做 Data Sanity Check 与物理上界过滤？",
                "直接给我 M1 测验的正确答案",
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTutorQuestion(preset)}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] text-slate-700 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            {tutorError && (
              <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800">
                {tutorError}
              </div>
            )}

            <button
              type="submit"
              disabled={tutorAsking}
              className="w-full py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Bot className="w-4 h-4" />
              <span>{tutorAsking ? "检索三层已授权资料中..." : "向 Course Tutor 提问"}</span>
            </button>
          </form>

          <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            {!tutorResponse ? (
              <div className="p-10 text-center text-slate-600 space-y-2">
                <Bot className="w-8 h-8 text-violet-600 mx-auto opacity-80" />
                <div className="text-slate-900 font-semibold">
                  提问后将展示带出处引用的答疑与可验证练习入口
                </div>
                <div>
                  支持联合检索课程讲义、公开专栏与你的个人知识库；也可尝试点击左侧「直接给我 M1 测验的正确答案」验证防作弊拒答门禁。
                </div>
              </div>
            ) : (
              <>
                {tutorResponse.refused && (
                  <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <div className="font-mono font-semibold text-[11px]">
                        合规拒答 ({tutorResponse.refusalReason})
                      </div>
                      <div className="leading-relaxed">{tutorResponse.answer}</div>
                    </div>
                  </div>
                )}

                {!tutorResponse.refused && tutorResponse.usedAiModel === false && (
                  <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 flex items-start gap-2 text-xs">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <div className="font-semibold">
                        模型不可用或配额已用尽（仅展示静态资料检索，非 AI 生成结论）
                      </div>
                      <div className="text-amber-800 leading-relaxed">
                        {tutorResponse.unavailableReason ||
                          "当前未配置 AI 模型密钥或今日问答配额已耗尽，下方仅列出已匹配到的课程资料、专栏文章与你的个人笔记摘要。"}
                      </div>
                    </div>
                  </div>
                )}

                {!tutorResponse.refused && (
                  <div className="space-y-2">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 whitespace-pre-wrap leading-relaxed">
                      {tutorResponse.answer}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="font-mono tabular-nums">
                        {tutorResponse.usedAiModel ? "AI 助教已核验作答" : "纯检索降级展示"}
                        {typeof tutorResponse.remainingToday === "number"
                          ? ` · 今日剩余次数 ${tutorResponse.remainingToday}`
                          : ""}
                      </span>
                      <button
                        type="button"
                        onClick={handleSaveTutorToVault}
                        className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {tutorSavedToVault ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>已归档至「我的知识库」</span>
                          </>
                        ) : (
                          <>
                            <NotebookPen className="w-3.5 h-3.5" />
                            <span>归档此答疑到我的知识库</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {tutorResponse.citations.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-mono text-[11px] text-sky-700 font-semibold">
                      引用依据（课程权威库 / 作者公开专栏 / 你的个人知识库）
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {tutorResponse.citations.map((cit, idx) => {
                        const sourceLabel =
                          cit.sourceKind === "blog"
                            ? "作者专栏"
                            : cit.sourceKind === "personal_vault"
                            ? "我的知识库"
                            : "课程权威库";
                        return (
                          <button
                            key={cit.sourceId}
                            type="button"
                            onClick={() => {
                              if (cit.sourceKind === "blog") {
                                const slug =
                                  cit.sourceUrl?.replace(/^\/blog\//, "") ||
                                  cit.sourceId.replace(/^blog:/, "");
                                window.dispatchEvent(
                                  new CustomEvent("app:open-blog-post", {
                                    detail: { slug },
                                  })
                                );
                              } else if (cit.sourceKind === "personal_vault") {
                                const itemId = cit.sourceId.replace(/^vault:/, "");
                                window.dispatchEvent(
                                  new CustomEvent("app:open-vault", { detail: { itemId } })
                                );
                              } else if (cit.sourceUrl?.includes("view=knowledge")) {
                                const queryPart = cit.sourceUrl.split("?")[1] || "";
                                const params = new URLSearchParams(queryPart);
                                window.dispatchEvent(
                                  new CustomEvent("app:open-knowledge", {
                                    detail: {
                                      entryId: params.get("entry") || cit.sourceId,
                                      moduleCode: cit.moduleId?.toUpperCase(),
                                    },
                                  })
                                );
                              } else {
                                onOpenModule(cit.moduleId, cit.unitId);
                              }
                            }}
                            className="text-left p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-sky-400 hover:bg-white cursor-pointer space-y-1 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-sky-700 font-semibold">
                              <span className="truncate">
                                [{idx + 1}] {cit.label}
                              </span>
                              <span className="text-[10px] text-slate-500 shrink-0">
                                {sourceLabel}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                              {cit.excerpt}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {tutorResponse.nextPractice && (
                  <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/80 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-emerald-900">
                        {tutorResponse.nextPractice.label}
                      </div>
                      <div className="text-[11px] text-emerald-800">
                        {tutorResponse.nextPractice.actionHint}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        tutorResponse.nextPractice?.labId
                          ? onSwitchToReveal({ labId: tutorResponse.nextPractice.labId })
                          : onOpenModule(tutorResponse.nextPractice?.moduleId || "m1")
                      }
                      className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <span>去验证实操</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: STEP-BY-STEP BACKEND-GRADED EXAM */}
      {activeTab === "exam" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-sky-700 font-semibold tabular-nums">
                BACKEND-GRADED STEP EXAM · ZERO CLIENT ANSWERS · v{curriculumVersion}
              </div>
              <h2 className="text-base font-bold text-slate-900">
                分步认证 Exam（服务端逐题判分）
              </h2>
              <p className="text-slate-600 leading-relaxed">
                前端不存储任何答案；每道题提交后由服务端实时判分、给出薄弱点复盘建议，交卷后自动写入云端成绩并参与三锁认证门禁核验。
              </p>
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-medium">选择考核模块</label>
              <select
                value={examModuleId}
                onChange={(e) => setExamModuleId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-600"
              >
                {COURSE_MODULES.map((m) => (
                  <option key={m.id} value={m.id} disabled={!accessPolicy.canAccessModule(m.id)}>
                    {m.code} · {m.title.replace(/^Module\s+[\w-]+:\s*/i, "")}
                    {!accessPolicy.canAccessModule(m.id) ? " (需权益)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => void handleStartExam()}
              className="w-full py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold cursor-pointer"
            >
              {!session ? "登录后开启分步 Exam" : "开启新一轮分步认证 Exam"}
            </button>

            {examError && (
              <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800">
                {examError}
              </div>
            )}

            {examSessions.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <div className="font-semibold text-slate-900">历史 Exam 场次 ({examSessions.length})</div>
                <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar">
                  {examSessions.map((es) => (
                    <div
                      key={es.id}
                      className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-mono text-slate-900 font-semibold">
                          {es.moduleId.toUpperCase()} · {es.status}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">
                          {es.startedAt.slice(0, 10)}
                        </div>
                      </div>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          es.status !== "completed"
                            ? "text-slate-500"
                            : es.passed
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }`}
                      >
                        {es.status === "completed" ? `${es.scorePct}%` : "进行中"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-8 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            {!activeExam ? (
              <div className="p-10 text-center text-slate-600 space-y-2">
                <ClipboardCheck className="w-8 h-8 text-sky-600 mx-auto opacity-80" />
                <div className="text-slate-900 font-semibold">
                  选择左侧模块并点击「开启新一轮分步认证 Exam」开始作答
                </div>
                <div>支持 M1 免费体验分步 Exam，75% 及以上判定通过。</div>
              </div>
            ) : activeExam.currentQuestion ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 font-mono">
                  <span className="text-sky-700 font-semibold">
                    {activeExam.moduleTitle}
                  </span>
                  <span className="text-slate-600 tabular-nums">
                    第 {activeExam.currentQuestion.index + 1} / {activeExam.totalCount} 题
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-[11px] text-violet-700 font-semibold">
                    考察主题：{activeExam.currentQuestion.topic}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 leading-relaxed">
                    {activeExam.currentQuestion.question}
                  </div>
                </div>

                <div className="space-y-2">
                  {activeExam.currentQuestion.options.map((opt, idx) => {
                    const picked = examSelectedIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setExamSelectedIdx(idx)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          picked
                            ? "border-sky-500 bg-sky-50 text-slate-900 font-semibold"
                            : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span className="font-mono text-sky-700 mr-2">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {examStepFeedback && (
                  <div
                    className={`p-3 rounded-xl border space-y-1 ${
                      examStepFeedback.isCorrect
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-amber-200 bg-amber-50 text-amber-900"
                    }`}
                  >
                    <div className="font-mono font-semibold text-[11px]">
                      上一题判分：{examStepFeedback.isCorrect ? "回答正确" : "回答有误"}（
                      {examStepFeedback.topic}）
                    </div>
                    <div>{examStepFeedback.explanation}</div>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={examSelectedIdx === null || examSubmitting}
                    onClick={() => void handleSubmitExamStep()}
                    className="px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {examSubmitting ? "判分中..." : "提交本题并进入下一题"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div
                  className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                    activeExam.session.passed
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-amber-200 bg-amber-50"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-mono text-[11px] text-slate-600">
                      EXAM COMPLETED · BACKEND VERIFIED
                    </div>
                    <div className="text-lg font-bold text-slate-900 inline-flex items-center gap-2">
                      <CheckCircle2
                        className={`w-5 h-5 ${
                          activeExam.session.passed ? "text-emerald-600" : "text-amber-600"
                        }`}
                      />
                      <span>
                        {activeExam.session.passed
                          ? "本次认证考核通过"
                          : "暂未达到 75% 通过线，请先复盘薄弱主题"}
                      </span>
                    </div>
                  </div>
                  <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                    {activeExam.session.scorePct}%
                  </div>
                </div>

                {examStepFeedback && (
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                    <div className="font-mono text-[11px] text-slate-600">
                      末题解析（{examStepFeedback.topic}）：
                    </div>
                    <div className="text-slate-800">{examStepFeedback.explanation}</div>
                  </div>
                )}

                {examRemediationPlan.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-semibold text-amber-900">
                      薄弱知识点复盘作业清单：
                    </div>
                    {examRemediationPlan.map((item) => (
                      <div
                        key={item.topic}
                        className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-900"
                      >
                        <div className="font-semibold">{item.topic}</div>
                        <div className="text-[11px] mt-0.5">{item.recommendation}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
