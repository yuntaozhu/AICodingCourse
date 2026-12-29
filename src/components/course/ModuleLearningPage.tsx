import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  FlaskConical,
  FolderGit2,
  GraduationCap,
  Layers,
  NotebookPen,
  Play,
  Presentation as PresentationIcon,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import {
  MODULE_STAGE_LABELS,
  type ModuleProgressStage,
} from "@/data/projectTemplatesPublic";
import { COURSE_LABS } from "@/data/courseCurriculum";
import {
  COURSE_SKILLS,
  evaluateModuleReadiness,
  getSkillById,
  type SkillId,
} from "@/data/courseSkills";
import {
  getModuleTeachingPackage,
  type PublicModuleTeachingPackage,
} from "@/data/moduleTeachingPackages";
import { MODULE_QUIZZES } from "@/data/moduleQuizzes";
import {
  buildRetryWrongAnswersState,
  getQuestionRemediation,
} from "@/data/quizRemediation";
import {
  COURSE_MODULE_RECORDS,
  COURSE_UNIT_TYPE_LABELS,
  getDeliveryPlanMinutes,
  getResourcesByIds,
  getUnitsForPlan,
  type CourseModuleRecord,
  type CourseUnit,
} from "@/data/courseUnitsModel";
import {
  getModuleCompletionStats,
  M13_GOV_SIMULATION_DISCLAIMER,
  QUIZ_ANSWERS_STORAGE_KEY,
  type CourseWorkspaceState,
  type PracticeNoteRecord,
  type SkillVerificationRecord,
  type WorkspaceQuizScoreSummary,
} from "@/data/courseWorkspaceStore";
import {
  KNOWLEDGE_CATEGORY_LABELS,
  KNOWLEDGE_STATUS_LABELS,
  TEAM_KNOWLEDGE_BASE,
  type KnowledgeBaseTrack,
  type KnowledgeCategory,
} from "@/data/teamKnowledgeBase";
import { RUNTIME_WORKSHOP_KNOWLEDGE_BASE } from "@/data/runtimeKnowledgeBase";
import { saveVaultReference } from "@/lib/vaultClipClient";
import {
  getCategoryById,
  getCourseBySlug,
  getReverseRefsForModule,
  type SecondBrainCategoryId,
} from "@/data/coursesCatalogData";
import { MODULE_VISUAL_HIGHLIGHTS } from "@/data/moduleVisualHighlights";

import {
  checkSingleQuizQuestionApi,
  fetchAuthorizedModuleDetail,
  fetchInstructorLessonPlanMarkdownApi,
  fetchSanitizedQuiz,
  previewM1QuizApi,
  previewSkillDiagnosticApi,
  submitQuizAnswers,
  submitSkillDiagnostic,
  type InstructorPatternPilotScriptPayload,
  type QuizGradeResponse,
  type SanitizedQuizQuestion,
  type SingleQuestionCheckResponse,
} from "@/lib/apiClient";
import { getPilotGroupForModule } from "@/data/designPatternPilots";
import { AI_COACH_COURSE_BRANCH } from "@/data/caseStudies";
import { AccessPolicy } from "@/lib/accessPolicy";
import AiCoachSanityLab from "@/components/sandboxes/AiCoachSanityLab";
import BlueprintLearningStage from "./BlueprintLearningStage";
import DesignPatternPilotStudio from "./DesignPatternPilotStudio";
import M1DreamFactoryLab from "./M1DreamFactoryLab";
import CourseOntologyCockpit from "../ontology/CourseOntologyCockpit";
import LectureMdReaderStage from "./LectureMdReaderStage";
import {
  consumeRevealReturnContext,
  peekRevealReturnContext,
  saveRevealReturnContext,
} from "@/data/revealReturnContext";

/**
 * In-app SPA navigation for internal links. A raw <a href> triggers a full page reload,
 * which drops in-memory auth state (e.g. OTP token). Modified clicks keep native behavior.
 */
function handleSpaLinkClick(e: React.MouseEvent<HTMLAnchorElement>, path: string) {
  if (
    e.defaultPrevented ||
    e.button !== 0 ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    typeof window === "undefined"
  ) {
    return;
  }
  e.preventDefault();
  window.history.pushState(null, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0 });
}

interface ModuleLearningPageProps {
  moduleRecord: CourseModuleRecord;
  initialUnitId?: string;
  organContext?: { organ?: string; course?: string; mode?: string };
  workspaceState: CourseWorkspaceState;
  completedLabIds: string[];
  latestQuizSummary?: WorkspaceQuizScoreSummary;
  moduleStage?: ModuleProgressStage;
  hasPaidAccess?: boolean;
  unlockedModuleIds?: string[] | null;
  accessTier?: string | null;
  isInstructorAuthorized?: boolean;
  isSignedIn?: boolean;
  onOpenBilling?: () => void;
  onRefreshCloudState?: () => void;
  onBackToCatalog: () => void;
  onOpenModule: (moduleId: string) => void;
  onSelectPlan: (moduleId: string, planId: string) => void;
  onVisitUnit: (moduleId: string, unitId: string, planId: string) => void;
  onToggleUnitComplete: (unitId: string) => void;
  onToggleCriterion: (unitId: string, criterionText: string) => void;
  onSavePracticeNote: (unitId: string, note: Partial<PracticeNoteRecord>) => void;
  /** Debounced (600ms) cloud sync status for practice notes. */
  noteSyncStatus?: "idle" | "saving" | "saved" | "error";
  onVerifySkill: (record: SkillVerificationRecord) => void;
  onToggleViewMode: () => void;
  onOpenKnowledgeBase: (moduleCode?: string, track?: KnowledgeBaseTrack) => void;
  onOpenPersonalVault?: (itemId?: string) => void;
  onOpenProjectHub?: (
    tab: "workspace" | "eval" | "tutor" | "exam",
    moduleId?: string,
    templateSlug?: string
  ) => void;
  onSwitchToReveal: (target: {
    moduleId?: string;
    labId?: string;
    slideId?: string;
    slideOffset?: number;
  }) => void;
  onScrollTop?: () => void;
}

function loadQuizAnswers(moduleId: string, moduleOrder: number): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(QUIZ_ANSWERS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Record<string, number>>;
    return parsed[moduleId] ?? (moduleOrder <= 10 ? parsed[String(moduleOrder)] : undefined) ?? {};
  } catch {
    return {};
  }
}

function saveQuizAnswers(
  moduleId: string,
  moduleOrder: number,
  answers: Record<string, number>
) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(QUIZ_ANSWERS_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>) : {};
    if (Object.keys(answers).length === 0) {
      delete parsed[moduleId];
    } else {
      parsed[moduleId] = answers;
    }
    delete parsed[String(moduleOrder)];
    window.localStorage.setItem(QUIZ_ANSWERS_STORAGE_KEY, JSON.stringify(parsed));
    window.dispatchEvent(new CustomEvent("course:quiz-progress-updated"));
  } catch {
    // Ignore storage errors
  }
}

export default function ModuleLearningPage({
  moduleRecord,
  initialUnitId,
  organContext,
  workspaceState,
  completedLabIds,
  latestQuizSummary,
  moduleStage,
  hasPaidAccess = false,
  unlockedModuleIds,
  accessTier,
  isInstructorAuthorized = false,
  isSignedIn = false,
  onOpenBilling,
  onRefreshCloudState,
  onBackToCatalog,
  onOpenModule,
  onSelectPlan,
  onVisitUnit,
  onToggleUnitComplete,
  onToggleCriterion,
  onSavePracticeNote,
  noteSyncStatus = "idle",
  onVerifySkill,
  onToggleViewMode,
  onOpenKnowledgeBase,
  onOpenPersonalVault,
  onOpenProjectHub,
  onSwitchToReveal,
  onScrollTop,
}: ModuleLearningPageProps) {
  const isFreeTrial = moduleRecord.id === "m1";
  const isModuleUnlocked = AccessPolicy.from({
    hasPaidAccess,
    unlockedModuleIds,
    accessTier,
    isStaff: accessTier === "staff",
  }).canAccessModule(moduleRecord.id);
  const [serverModuleAllowed, setServerModuleAllowed] = useState<boolean>(isModuleUnlocked);
  const [serverInstructorAllowed, setServerInstructorAllowed] = useState<boolean>(
    isInstructorAuthorized
  );
  const [authorizedUnits, setAuthorizedUnits] = useState<CourseUnit[] | null>(null);
  const [authorizedTeachingPkg, setAuthorizedTeachingPkg] =
    useState<PublicModuleTeachingPackage | null>(null);
  const [authorizedPatternScript, setAuthorizedPatternScript] =
    useState<InstructorPatternPilotScriptPayload | null>(null);
  const [exportingPlan, setExportingPlan] = useState(false);
  const [showCoachLab, setShowCoachLab] = useState(false);
  // Return context saved when the learner left for Reveal from quiz remediation.
  const [revealReturnCtx] = useState(() => {
    const ctx = peekRevealReturnContext();
    return ctx && ctx.returnModuleId === moduleRecord.id ? ctx : null;
  });
  useEffect(() => {
    if (revealReturnCtx) consumeRevealReturnContext(moduleRecord.id);
  }, [revealReturnCtx, moduleRecord.id]);
  const [learningViewTab, setLearningViewTab] = useState<"lecture-md" | "units">(
    initialUnitId
      ? "units"
      : revealReturnCtx?.returnTab ?? "lecture-md"
  );
  const aiCoachBranchStep = AI_COACH_COURSE_BRANCH.find((s) => s.moduleId === moduleRecord.id);

  useEffect(() => {
    setServerModuleAllowed(isModuleUnlocked);
    setServerInstructorAllowed(isInstructorAuthorized);
    setAuthorizedUnits(null);
    setAuthorizedTeachingPkg(null);
    setAuthorizedPatternScript(null);
    let active = true;
    fetchAuthorizedModuleDetail(moduleRecord.id)
      .then((res) => {
        if (!active) return;
        setServerModuleAllowed(true);
        setServerInstructorAllowed(Boolean(res.instructorAuthorized));
        if (
          res.instructorAuthorized &&
          res.module &&
          Array.isArray((res.module as { units?: unknown }).units)
        ) {
          setAuthorizedUnits((res.module as unknown as CourseModuleRecord).units);
        }
        if (res.instructorAuthorized && res.teachingPackage) {
          setAuthorizedTeachingPkg(
            res.teachingPackage as unknown as PublicModuleTeachingPackage
          );
        }
        if (res.instructorAuthorized && res.patternPilotScript) {
          setAuthorizedPatternScript(res.patternPilotScript);
        }
      })
      .catch(() => {
        if (!active) return;
        if (!isModuleUnlocked) {
          setServerModuleAllowed(false);
        }
      });
    return () => {
      active = false;
    };
  }, [moduleRecord.id, isInstructorAuthorized, isModuleUnlocked]);

  const effectiveModuleRecord = useMemo(
    () => (authorizedUnits ? { ...moduleRecord, units: authorizedUnits } : moduleRecord),
    [authorizedUnits, moduleRecord]
  );

  const activePlanId =
    workspaceState.selectedPlanByModule[moduleRecord.id] || effectiveModuleRecord.deliveryPlans[0]?.id;
  const activePlan =
    effectiveModuleRecord.deliveryPlans.find((p) => p.id === activePlanId) ||
    effectiveModuleRecord.deliveryPlans[0];

  const defaultPlanUnits = getUnitsForPlan(effectiveModuleRecord, activePlan?.id);
  const [showAllModuleUnits, setShowAllModuleUnits] = useState<boolean>(() =>
    Boolean(
      (initialUnitId || revealReturnCtx?.returnUnitId) &&
        moduleRecord.units.some((u) => u.id === (initialUnitId || revealReturnCtx?.returnUnitId)) &&
        !defaultPlanUnits.some((u) => u.id === (initialUnitId || revealReturnCtx?.returnUnitId))
    )
  );

  const visibleUnits = useMemo(() => {
    if (showAllModuleUnits) return effectiveModuleRecord.units;
    return getUnitsForPlan(effectiveModuleRecord, activePlan?.id);
  }, [effectiveModuleRecord, activePlan?.id, showAllModuleUnits]);

  const [selectedUnitId, setSelectedUnitId] = useState<string>(() => {
    if (initialUnitId && moduleRecord.units.some((u) => u.id === initialUnitId)) {
      return initialUnitId;
    }
    const returnUnitId = revealReturnCtx?.returnUnitId;
    if (returnUnitId && moduleRecord.units.some((u) => u.id === returnUnitId)) {
      return returnUnitId;
    }
    return defaultPlanUnits[0]?.id || moduleRecord.units[0]?.id || "";
  });

  const [revealedFailureSolutionUnitId, setRevealedFailureSolutionUnitId] = useState<string | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Quiz state synced with localStorage and server sanitized questions + grading
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(() =>
    loadQuizAnswers(moduleRecord.id, moduleRecord.order)
  );
  const [sanitizedQuestions, setSanitizedQuestions] = useState<SanitizedQuizQuestion[] | null>(
    null
  );
  const [gradedByQuestionId, setGradedByQuestionId] = useState<
    Record<string, SingleQuestionCheckResponse>
  >({});
  const [serverQuizGrade, setServerQuizGrade] = useState<QuizGradeResponse | null>(null);
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  useEffect(() => {
    if (!isModuleUnlocked) return;
    let active = true;
    fetchSanitizedQuiz(moduleRecord.id)
      .then((res) => {
        if (active) setSanitizedQuestions(res.quiz.questions);
      })
      .catch(() => {
        if (active) setSanitizedQuestions(null);
      });
    return () => {
      active = false;
    };
  }, [moduleRecord.id, isModuleUnlocked]);

  useEffect(() => {
    setGradedByQuestionId({});
    setServerQuizGrade(null);
    if (!isModuleUnlocked) return;
    const modQuiz = MODULE_QUIZZES[moduleRecord.id];
    if (!modQuiz) return;
    const storedEntries = modQuiz.questions
      .filter((q) => typeof quizAnswers[q.id] === "number")
      .map((q) => [q.id, quizAnswers[q.id]] as const);
    if (storedEntries.length === 0) return;

    let active = true;
    if (moduleRecord.id === "m1") {
      void previewM1QuizApi(Object.fromEntries(storedEntries))
        .then((res) => {
          if (!active) return;
          const next: Record<string, SingleQuestionCheckResponse> = {};
          for (const item of res.questionResults) {
            next[item.questionId] = { ok: true, moduleId: "m1", ...item };
          }
          setGradedByQuestionId(next);
        })
        .catch(() => {});
    } else if (isSignedIn) {
      void Promise.all(
        storedEntries.map(([qId, optIdx]) =>
          checkSingleQuizQuestionApi(moduleRecord.id, qId, optIdx).catch(() => null)
        )
      ).then((results) => {
        if (!active) return;
        const next: Record<string, SingleQuestionCheckResponse> = {};
        for (const item of results) {
          if (item) next[item.questionId] = item;
        }
        setGradedByQuestionId(next);
      });
    }
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleRecord.id, isModuleUnlocked, isSignedIn]);

  // Skill verification interactive state
  const [activeDiagSkillId, setActiveDiagSkillId] = useState<SkillId | null>(null);
  const [diagAnswersBySkill, setDiagAnswersBySkill] = useState<
    Record<string, Record<string, number>>
  >({});
  const [diagFeedbackBySkill, setDiagFeedbackBySkill] = useState<Record<string, string>>({});
  const [evidenceDraftBySkill, setEvidenceDraftBySkill] = useState<Record<string, string>>({});

  // Quick KB draft inline form
  const [kbTitle, setKbTitle] = useState("");
  const [kbCategory, setKbCategory] = useState<KnowledgeCategory>("starter-rule");
  const [kbScope, setKbScope] = useState("");
  const [kbContent, setKbContent] = useState("");
  const [kbSavedNotice, setKbSavedNotice] = useState(false);

  const activeUnit: CourseUnit =
    visibleUnits.find((u) => u.id === selectedUnitId) ||
    effectiveModuleRecord.units.find((u) => u.id === selectedUnitId) ||
    visibleUnits[0] ||
    effectiveModuleRecord.units[0];

  const activeUnitId = activeUnit?.id;
  const activePlanResolvedId = activePlan?.id;

  useEffect(() => {
    if (activeUnitId && activePlanResolvedId && serverModuleAllowed) {
      onVisitUnit(moduleRecord.id, activeUnitId, activePlanResolvedId);
    }
  }, [moduleRecord.id, activeUnitId, activePlanResolvedId, onVisitUnit, serverModuleAllowed]);

  const activeIndex = visibleUnits.findIndex((u) => u.id === activeUnit?.id);
  const prevUnit = activeIndex > 0 ? visibleUnits[activeIndex - 1] : null;
  const nextUnit =
    activeIndex >= 0 && activeIndex < visibleUnits.length - 1
      ? visibleUnits[activeIndex + 1]
      : null;

  const isInstructorView =
    isInstructorAuthorized &&
    serverInstructorAllowed &&
    workspaceState.viewMode === "instructor";
  const stats = getModuleCompletionStats(
    effectiveModuleRecord,
    workspaceState,
    showAllModuleUnits ? undefined : activePlan?.id
  );
  const teachingPkg = authorizedTeachingPkg ?? getModuleTeachingPackage(moduleRecord.id);

  const unitPractice = activeUnit ? workspaceState.practiceNotes[activeUnit.id] : undefined;
  const unitDodChecked = activeUnit ? workspaceState.dodCheckedByUnit[activeUnit.id] || [] : [];
  const unitCompleted = activeUnit ? Boolean(workspaceState.completedUnitIds[activeUnit.id]) : false;

  const isRuntimeModule = moduleRecord.trackId === "agent-runtime";
  const kbTrackForModule: KnowledgeBaseTrack = isRuntimeModule ? "runtime-domain" : "engineering";
  const relatedResources = activeUnit ? getResourcesByIds(activeUnit.relatedResourceIds) : [];
  const relatedKbEntries = activeUnit
    ? (isRuntimeModule ? RUNTIME_WORKSHOP_KNOWLEDGE_BASE : TEAM_KNOWLEDGE_BASE).filter(
        (kb) =>
          activeUnit.knowledgeEntryIds.includes(kb.id) || kb.modules.includes(moduleRecord.code)
      )
    : [];
  const moduleCustomKbs = !isRuntimeModule
    ? workspaceState.customKbEntries.filter((entry) => entry.moduleCode === moduleRecord.code)
    : [];

  const moduleQuiz = MODULE_QUIZZES[moduleRecord.id];

  const completedModuleIdsSet = useMemo(() => {
    const done = new Set<string>();
    for (const mod of COURSE_MODULE_RECORDS) {
      const s = getModuleCompletionStats(mod, workspaceState);
      if (s.totalCount > 0 && s.completedCount === s.totalCount) {
        done.add(mod.id);
      }
    }
    return done;
  }, [workspaceState]);

  const verifiedSkillIdsSet = useMemo(() => {
    return new Set<SkillId>(
      COURSE_SKILLS.filter((s) => Boolean(workspaceState.verifiedSkills?.[s.id])).map((s) => s.id)
    );
  }, [workspaceState.verifiedSkills]);

  const readiness = useMemo(
    () =>
      evaluateModuleReadiness({
        module: moduleRecord,
        completedModuleIds: completedModuleIdsSet,
        verifiedSkillIds: verifiedSkillIdsSet,
      }),
    [moduleRecord, completedModuleIdsSet, verifiedSkillIdsSet]
  );

  const gateSkillIds = useMemo(() => {
    const ids = new Set<SkillId>(moduleRecord.prerequisiteSkillIds);
    for (const sk of COURSE_SKILLS) {
      if (sk.remediationModuleId === moduleRecord.id) {
        ids.add(sk.id);
      }
    }
    return Array.from(ids);
  }, [moduleRecord.id, moduleRecord.prerequisiteSkillIds]);

  const moduleIdx = COURSE_MODULE_RECORDS.findIndex((m) => m.id === moduleRecord.id);
  const prevModule = moduleIdx > 0 ? COURSE_MODULE_RECORDS[moduleIdx - 1] : null;
  const nextModule =
    moduleIdx >= 0 && moduleIdx < COURSE_MODULE_RECORDS.length - 1
      ? COURSE_MODULE_RECORDS[moduleIdx + 1]
      : null;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const handleExportInstructorPlan = async () => {
    setExportingPlan(true);
    try {
      const res = await fetchInstructorLessonPlanMarkdownApi(moduleRecord.id, activePlan?.id);
      try {
        const blob = new Blob([res.markdown], { type: "text/markdown;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = res.filename || `${moduleRecord.code}-${activePlan?.shortLabel || "备课讲义"}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch {
        await navigator.clipboard?.writeText(res.markdown);
      }
    } catch {
      // Non-fatal fallback notice avoided inside modal
    } finally {
      setExportingPlan(false);
    }
  };

  const selectUnitAndScroll = (unitId: string) => {
    setSelectedUnitId(unitId);
    onScrollTop?.();
  };

  const handleSelectPlan = (planId: string) => {
    setShowAllModuleUnits(false);
    onSelectPlan(moduleRecord.id, planId);
    const nextPlanUnits = getUnitsForPlan(effectiveModuleRecord, planId);
    if (nextPlanUnits.length > 0 && !nextPlanUnits.some((u) => u.id === activeUnit?.id)) {
      setSelectedUnitId(nextPlanUnits[0].id);
    }
  };

  const handleCompleteAndNext = () => {
    if (!activeUnit) return;
    if (!unitCompleted) {
      onToggleUnitComplete(activeUnit.id);
    }
    if (nextUnit) {
      selectUnitAndScroll(nextUnit.id);
    }
  };

  const handleSelectQuizOption = (questionId: string, optionIdx: number) => {
    const next = { ...quizAnswers, [questionId]: optionIdx };
    setQuizAnswers(next);
    setQuizError(null);
    saveQuizAnswers(moduleRecord.id, moduleRecord.order, next);
    void checkSingleQuizQuestionApi(moduleRecord.id, questionId, optionIdx)
      .then((res) => {
        setGradedByQuestionId((prev) => ({ ...prev, [questionId]: res }));
      })
      .catch(() => {});
  };

  const handleServerQuizSubmit = async () => {
    if (!moduleQuiz) return;
    setQuizSubmitting(true);
    setQuizError(null);
    try {
      const result = await submitQuizAnswers(moduleRecord.id, quizAnswers);
      setServerQuizGrade(result);
      const nextGraded: Record<string, SingleQuestionCheckResponse> = {};
      for (const r of result.questionResults) {
        nextGraded[r.questionId] = {
          ok: true,
          moduleId: moduleRecord.id,
          questionId: r.questionId,
          topic: r.topic,
          selectedIndex: r.selectedIndex ?? quizAnswers[r.questionId] ?? 0,
          correctIndex: r.correctIndex,
          isCorrect: r.isCorrect,
          explanation: r.explanation,
          reviewTarget: r.reviewTarget,
          remediationAction: r.remediationAction,
        };
      }
      setGradedByQuestionId((prev) => ({ ...prev, ...nextGraded }));
      onRefreshCloudState?.();
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : "提交判分失败，请确认已登录。");
    } finally {
      setQuizSubmitting(false);
    }
  };

  const handleRetryWrongQuiz = () => {
    if (!moduleQuiz) return;
    const correctIds = new Set<string>();
    for (const q of moduleQuiz.questions) {
      const serverQ = serverQuizGrade?.questionResults.find((r) => r.questionId === q.id);
      const grade = serverQ ?? gradedByQuestionId[q.id];
      if (grade?.isCorrect) {
        correctIds.add(q.id);
      }
    }
    const retryState = buildRetryWrongAnswersState(moduleQuiz.questions, quizAnswers, correctIds);
    setQuizAnswers(retryState.keptAnswers);
    setGradedByQuestionId((prev) => {
      const next: Record<string, SingleQuestionCheckResponse> = {};
      for (const qId of Object.keys(retryState.keptAnswers)) {
        if (prev[qId]) next[qId] = prev[qId];
      }
      return next;
    });
    setServerQuizGrade(null);
    saveQuizAnswers(moduleRecord.id, moduleRecord.order, retryState.keptAnswers);
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setGradedByQuestionId({});
    setServerQuizGrade(null);
    setQuizError(null);
    saveQuizAnswers(moduleRecord.id, moduleRecord.order, {});
  };

  const handleSubmitSkillDiagnostic = async (skillId: SkillId) => {
    const sk = getSkillById(skillId);
    if (!sk) return;
    const ans = diagAnswersBySkill[skillId] || {};
    const allAnswered = sk.diagnosticQuestions.every((q) => typeof ans[q.id] === "number");
    if (!allAnswered) {
      setDiagFeedbackBySkill((prev) => ({
        ...prev,
        [skillId]: "请先完成全部 2 道能力诊断题。",
      }));
      return;
    }

    if (isSignedIn) {
      try {
        const res = await submitSkillDiagnostic(skillId, ans);
        if (!res.passed) {
          const passedCount = res.results.filter((r) => r.isCorrect).length;
          setDiagFeedbackBySkill((prev) => ({
            ...prev,
            [skillId]: `服务端诊断得分 ${passedCount}/${res.results.length}，须全部答对才可通过；请重选后再提交。`,
          }));
          return;
        }
        onVerifySkill({
          skillId,
          method: "diagnostic-check",
          evidenceSummary:
            res.grant?.evidenceSummary || `通过服务端 ${res.results.length}/${res.results.length} 能力诊断测评`,
          verifiedAt: new Date().toISOString().slice(0, 10),
        });
        setDiagFeedbackBySkill((prev) => ({
          ...prev,
          [skillId]: "服务端诊断通过，已授予 SkillGrant 并同步云端档案！",
        }));
        onRefreshCloudState?.();
        setActiveDiagSkillId(null);
        return;
      } catch (err) {
        setDiagFeedbackBySkill((prev) => ({
          ...prev,
          [skillId]: err instanceof Error ? err.message : "服务端诊断提交失败。",
        }));
        return;
      }
    }

    try {
      const res = await previewSkillDiagnosticApi(skillId, ans);
      const correctCount = res.results.filter((r) => r.isCorrect).length;
      if (!res.passed) {
        setDiagFeedbackBySkill((prev) => ({
          ...prev,
          [skillId]: `诊断得分 ${correctCount}/${res.results.length}，须全部答对才可通过；请核对解析后重选。`,
        }));
        return;
      }
      onVerifySkill({
        skillId,
        method: "diagnostic-check",
        evidenceSummary: `通过 ${correctCount}/${res.results.length} 能力诊断测评（本地体验）`,
        verifiedAt: new Date().toISOString().slice(0, 10),
      });
      setDiagFeedbackBySkill((prev) => ({
        ...prev,
        [skillId]: "能力诊断通过，已暂存到本地（登录后可进行服务端认证同步）。",
      }));
      setActiveDiagSkillId(null);
    } catch (err) {
      setDiagFeedbackBySkill((prev) => ({
        ...prev,
        [skillId]: err instanceof Error ? err.message : "诊断验证失败，请稍后重试。",
      }));
    }
  };

  const handleSubmitStarterEvidence = (skillId: SkillId) => {
    const draft = (evidenceDraftBySkill[skillId] || "").trim();
    if (draft.length < 15) {
      setDiagFeedbackBySkill((prev) => ({
        ...prev,
        [skillId]: "请填写至少 15 字的可核验 Starter 仓库切片、路由鉴权说明或测试命令输出。",
      }));
      return;
    }
    onVerifySkill({
      skillId,
      method: "starter-repo-evidence",
      evidenceSummary: draft.slice(0, 140),
      verifiedAt: new Date().toISOString().slice(0, 10),
    });
    setDiagFeedbackBySkill((prev) => ({
      ...prev,
      [skillId]: isSignedIn
        ? "已记录本地草稿；如需正式服务端认证，请在「直播带练与审校」提交后由老师审校授予 SkillGrant。"
        : "Starter 证据草稿已暂存本地。",
    }));
  };

  const saveNoteToPersonalVault = (payload: {
    title: string;
    personalNotes: string;
    sourceType: "unit" | "teacher_kb";
    sourceId: string;
    sourceTitle: string;
    sourceVersion: string;
    sourceSnapshot: string;
    tags: string[];
  }) => {
    void saveVaultReference(
      {
        idPrefix: "unit",
        title: payload.title,
        entryKind: payload.sourceType === "unit" ? "project_note" : "clip",
        moduleCode: moduleRecord.code,
        tags: payload.tags,
        personalNotes: payload.personalNotes,
        personalQuestions: "",
        sourceType: payload.sourceType,
        sourceId: payload.sourceId,
        sourceTitle: payload.sourceTitle,
        sourceUrl: `/app?module=${moduleRecord.id}`,
        sourceVersion: payload.sourceVersion,
        sourceSnapshot: payload.sourceSnapshot,
      },
      { isSignedIn, allowDuplicate: payload.sourceType === "unit" }
    );
  };

  const handleSubmitQuickKb = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kbTitle.trim() || !kbContent.trim()) return;
    const cleanTitle = kbTitle.trim();
    const cleanScope = kbScope.trim() || `${moduleRecord.code} 实战项目试用`;
    const cleanContent = kbContent.trim();
    saveNoteToPersonalVault({
      title: cleanTitle,
      personalNotes: `适用范围：${cleanScope}\n\n${cleanContent}`,
      sourceType: "unit",
      sourceId: activeUnit?.id || moduleRecord.id,
      sourceTitle: activeUnit
        ? `${moduleRecord.code} · ${activeUnit.title}`
        : moduleRecord.title,
      sourceVersion: "2026.11",
      sourceSnapshot: activeUnit?.knowledgeSedimentNote || moduleRecord.boundaryNote || moduleRecord.title,
      tags: [moduleRecord.code, KNOWLEDGE_CATEGORY_LABELS[kbCategory]],
    });
    setKbTitle("");
    setKbScope("");
    setKbContent("");
    setKbSavedNotice(true);
    window.setTimeout(() => setKbSavedNotice(false), 2200);
  };

  if (!serverModuleAllowed && !isFreeTrial) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6 text-slate-900">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs text-slate-700 cursor-pointer inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回课程目录</span>
        </button>

        <div className="p-6 sm:p-8 rounded-2xl border border-violet-200 bg-white shadow-sm space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-mono text-amber-700 font-semibold">
              ENTITLEMENT REQUIRED · {moduleRecord.code} 付费课程模块
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{moduleRecord.title}</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              M1 模块为开放免费试学样板；M2–M13-Eng 完整教学单元、交互沙盘、服务端测验与云端同步需登录账号并具备有效订阅或班级权益。
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <div className="font-semibold text-slate-900">本模块核心学习目标（公开大纲）：</div>
            <ul className="space-y-1.5 text-slate-700">
              {moduleRecord.learningObjectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenBilling?.()}
              className="px-5 py-2.5 rounded-xl bg-violet-700 text-white font-semibold text-xs hover:bg-violet-800 cursor-pointer"
            >
              登录 / 订阅或兑换激活码解锁
            </button>
            <button
              type="button"
              onClick={() => onOpenModule("m1")}
              className="px-4 py-2.5 rounded-xl border border-sky-300 bg-sky-50 text-sky-800 font-semibold text-xs hover:bg-sky-100 cursor-pointer"
            >
              前往 M1 免费试学 →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5 text-slate-900">
      {/* Top Breadcrumb + Module Overview */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        {organContext && (organContext.organ || organContext.course) && (() => {
          const ctxCourse = organContext.course
            ? getCourseBySlug(organContext.course)
            : undefined;
          const ctxCategory = organContext.organ
            ? getCategoryById(organContext.organ as SecondBrainCategoryId)
            : undefined;
          return (
            <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900 flex flex-wrap items-center justify-between gap-2">
              <span>
                当前学习上下文：
                {ctxCategory
                  ? `【${ctxCategory.code} · ${ctxCategory.name}】`
                  : organContext.organ
                    ? `【${organContext.organ}】功能区专题`
                    : "专题课程"}
                {ctxCourse
                  ? ` · ${ctxCourse.title}`
                  : organContext.course
                    ? ` · ${organContext.course}`
                    : ""}
                {organContext.mode === "nocode"
                  ? " · 零代码规范轨（优先聚焦边界清单与人工审批）"
                  : " · 代码实操轨"}
              </span>
              {organContext.course ? (
                <a
                  href={`/courses/${organContext.course}`}
                  onClick={(e) =>
                    handleSpaLinkClick(e, `/courses/${encodeURIComponent(organContext.course!)}`)
                  }
                  className="inline-flex items-center gap-1 font-medium text-sky-700 hover:underline whitespace-nowrap"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>返回专题课程大纲</span>
                </a>
              ) : null}
            </div>
          );
        })()}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={onBackToCatalog}
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回课程目录</span>
            </button>
            <span className="font-mono text-slate-500">
              {moduleRecord.code} ·{" "}
              {moduleRecord.exemplarLevel === "complete-exemplar"
                ? "专项精修样板"
                : "全闭环教学包映射"}{" "}
              · 更新 {moduleRecord.updatedAt} ·{" "}
              <span
                className={
                  moduleRecord.status === "needs-review" ? "text-amber-700 font-semibold" : "text-emerald-700 font-semibold"
                }
              >
                {moduleRecord.status === "needs-review" ? "部分待复核" : "已核验"}
              </span>
              {moduleStage && moduleStage !== "not_started" && (
                <span className="text-sky-700 font-semibold">
                  {" "}
                  · 认证状态：{MODULE_STAGE_LABELS[moduleStage]}
                </span>
              )}
            </span>
            <div className="flex items-center gap-1">
              {prevModule && (
                <button
                  type="button"
                  onClick={() => onOpenModule(prevModule.id)}
                  className="px-2 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] font-mono text-slate-700 cursor-pointer"
                >
                  ← {prevModule.code}
                </button>
              )}
              {nextModule && (
                <button
                  type="button"
                  onClick={() => onOpenModule(nextModule.id)}
                  className="px-2 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] font-mono text-slate-700 cursor-pointer"
                >
                  {nextModule.code} →
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isInstructorAuthorized && serverInstructorAllowed && (
              <button
                type="button"
                onClick={onToggleViewMode}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  isInstructorView
                    ? "bg-violet-700 text-white border-violet-700"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
                title="切换学员视图与教师备课/参考答案视图"
              >
                {isInstructorView ? (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>当前：教师视图（已展示备课与参考答案）</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                    <span>当前：学员视图（参考答案默认隐藏）</span>
                  </>
                )}
              </button>
            )}

            {isInstructorView && (
              <button
                type="button"
                disabled={exportingPlan}
                onClick={() => void handleExportInstructorPlan()}
                className="px-3 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 border border-violet-300 text-xs text-violet-800 font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
                title="按当前选定的授课方案导出本模块教师备课讲义（含教学提示、示范与参考答案）"
              >
                <Download className="w-3.5 h-3.5 text-violet-700" />
                <span>{exportingPlan ? "导出中..." : "导出备课讲义 (.md)"}</span>
              </button>
            )}

            {onOpenProjectHub && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenProjectHub("workspace", moduleRecord.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-300 text-xs text-sky-800 font-semibold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <FolderGit2 className="w-3.5 h-3.5" />
                  <span>Project Studio 工作区</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProjectHub("eval", moduleRecord.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-sky-700" />
                  <span>模拟 Eval</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProjectHub("tutor", moduleRecord.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 border border-violet-200 text-xs text-violet-800 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>问 Tutor</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProjectHub("exam", moduleRecord.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs text-emerald-800 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>分步 Exam</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() =>
                setLearningViewTab((prev) => (prev === "lecture-md" ? "units" : "lecture-md"))
              }
              title="在模块化详讲讲义 (Markdown 一源五态) 与结构化教学单元之间切换"
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                learningViewTab === "lecture-md"
                  ? "bg-sky-700 border-sky-700 text-white"
                  : "bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-800"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{learningViewTab === "lecture-md" ? "切回教学单元" : "详讲讲义 (MD)"}</span>
            </button>

            <button
              type="button"
              onClick={() => onSwitchToReveal({ moduleId: moduleRecord.id })}
              title="课前预习、概念图解与课后速查幻灯片（不作完成标准）"
              className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <PresentationIcon className="w-3.5 h-3.5 text-sky-700" />
              <span>预习/速查幻灯片 (Reveal)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 space-y-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
              {moduleRecord.title}
            </h1>
            <div className="text-xs text-slate-500">
              先修要求：{moduleRecord.prerequisites.join("；")}
            </div>
            <ul className="space-y-1 text-xs sm:text-[13px] text-slate-700 pt-1">
              {moduleRecord.learningObjectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
            <div className="text-xs text-amber-700 pt-1 font-medium">
              边界说明：{moduleRecord.boundaryNote}
            </div>
          </div>

          {/* Configurable Delivery Plan Picker */}
          <div className="lg:col-span-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-700" />
                <span>授课方案组合（同一批单元按需选排）</span>
              </span>
              <span className="font-mono text-[11px] text-sky-700 font-semibold tabular-nums">
                进度 {stats.completedCount}/{stats.totalCount}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {moduleRecord.deliveryPlans.map((plan) => {
                const isSelected = !showAllModuleUnits && activePlan?.id === plan.id;
                const mins = getDeliveryPlanMinutes(moduleRecord, plan);
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => handleSelectPlan(plan.id)}
                    className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-sky-50 border-sky-400 text-slate-900"
                        : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{plan.shortLabel}</div>
                    <div className="text-[10px] font-mono text-slate-500 tabular-nums mt-0.5">
                      {plan.unitIds.length} 单元 · 约 {mins}m
                    </div>
                  </button>
                );
              })}
            </div>

            {activePlan && !showAllModuleUnits && (
              <div className="text-[11px] text-slate-600 leading-relaxed">
                {activePlan.description}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
              <button
                type="button"
                onClick={() => setShowAllModuleUnits((v) => !v)}
                className="font-mono text-sky-700 hover:underline cursor-pointer font-medium"
              >
                {showAllModuleUnits
                  ? "切回当前授课方案排序"
                  : `查看模块全部 ${moduleRecord.units.length} 个教学单元`}
              </button>
              <button
                type="button"
                onClick={() => onOpenKnowledgeBase(moduleRecord.code, kbTrackForModule)}
                className="font-mono text-violet-700 hover:underline cursor-pointer font-medium"
              >
                打开 {moduleRecord.code} {isRuntimeModule ? "运行时工作坊" : "工程知识库"} →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* M13-Gov Verbatim Simulation Disclaimer */}
      {moduleRecord.id === "m13-gov" && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-mono text-amber-800 font-semibold">
              无代码治理 Capstone 边界声明
            </div>
            <p className="leading-relaxed font-medium">{M13_GOV_SIMULATION_DISCLAIMER}</p>
          </div>
        </div>
      )}

      {/* Dual-Layer Prerequisite & Skill Verification Gate */}
      {(moduleRecord.prerequisiteModuleIds.length > 0 || gateSkillIds.length > 0) && (
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <ShieldCheck
                className={`w-4 h-4 ${
                  readiness.ready ? "text-emerald-600" : "text-amber-600"
                }`}
              />
              <span>
                {moduleRecord.id === "m3"
                  ? "M3 能力证据核验台（完成 M3 不会自动发放技能，须提交 Starter 证据或通过诊断）"
                  : readiness.ready
                  ? "双层先修门禁已就绪（模块先修与能力先修均已满足）"
                  : "双层先修与能力门禁检查（建议先补齐缺失项）"}
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              前置模块 {moduleRecord.prerequisiteModuleIds.length - readiness.missingModuleIds.length}/
              {moduleRecord.prerequisiteModuleIds.length} ·{" "}
              {moduleRecord.prerequisiteSkillIds.length > 0
                ? `必备技能 ${moduleRecord.prerequisiteSkillIds.length - readiness.missingSkillIds.length}/${moduleRecord.prerequisiteSkillIds.length}`
                : `本节核验技能 ${gateSkillIds.filter((sid) => Boolean(workspaceState.verifiedSkills?.[sid])).length}/${gateSkillIds.length}`}
            </span>
          </div>

          {moduleRecord.prerequisiteModuleIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-500 font-mono">模块先修：</span>
              {moduleRecord.prerequisiteModuleIds.map((pid) => {
                const pMod = COURSE_MODULE_RECORDS.find((m) => m.id === pid);
                const done = completedModuleIdsSet.has(pid);
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onOpenModule(pid)}
                    className={`px-2 py-0.5 rounded-lg border font-mono text-[11px] cursor-pointer transition-colors ${
                      done
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
                    }`}
                  >
                    {pMod?.code || pid.toUpperCase()} {done ? "[✓]" : "[未完成 · 前往]"}
                  </button>
                );
              })}
            </div>
          )}

          {gateSkillIds.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {gateSkillIds.map((sid) => {
                const skill = getSkillById(sid);
                if (!skill) return null;
                const record = workspaceState.verifiedSkills?.[sid];
                const isDiagOpen = activeDiagSkillId === sid;
                const feedback = diagFeedbackBySkill[sid];

                return (
                  <div
                    key={sid}
                    className={`p-3 rounded-xl border space-y-2 ${
                      record
                        ? "bg-emerald-50/70 border-emerald-300"
                        : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-semibold text-slate-900">{skill.title}</span>
                      <span
                        className={`font-mono text-[10px] font-semibold ${
                          record ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        {record ? `已核验 (${record.method})` : "待核验"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {skill.evidencePrompt}
                    </p>

                    {record ? (
                      <div className="text-[11px] font-mono text-emerald-800 bg-emerald-100/70 px-2.5 py-1.5 rounded-lg">
                        核验记录 ({record.verifiedAt})：{record.evidenceSummary}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {skill.acceptedMethods.includes("starter-repo-evidence") && (
                          <div className="space-y-1.5">
                            <input
                              type="text"
                              value={evidenceDraftBySkill[sid] || ""}
                              onChange={(e) =>
                                setEvidenceDraftBySkill((prev) => ({
                                  ...prev,
                                  [sid]: e.target.value,
                                }))
                              }
                              placeholder="贴入 Starter 鉴权路由/Webhook 验签说明及测试退出码 (≥15字)..."
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-[11px] text-slate-900 placeholder:text-slate-400"
                            />
                            <button
                              type="button"
                              onClick={() => handleSubmitStarterEvidence(sid)}
                              className="px-2.5 py-1 rounded-lg bg-sky-700 text-white font-semibold text-[11px] cursor-pointer"
                            >
                              提交可核验 Starter 证据并登记技能
                            </button>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                          {skill.acceptedMethods.includes("diagnostic-check") && (
                            <button
                              type="button"
                              onClick={() =>
                                setActiveDiagSkillId((prev) => (prev === sid ? null : sid))
                              }
                              className="px-2.5 py-1 rounded-lg bg-violet-50 hover:bg-violet-100 border border-violet-300 text-[11px] text-violet-800 font-medium cursor-pointer"
                            >
                              {isDiagOpen ? "收起 2 题诊断测评" : "开始 2 题能力诊断测评 (需 2/2)"}
                            </button>
                          )}
                          {skill.remediationModuleId && skill.remediationModuleId !== moduleRecord.id && (
                            <button
                              type="button"
                              onClick={() => onOpenModule(skill.remediationModuleId!)}
                              className="px-2 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-[11px] font-mono text-slate-700 cursor-pointer"
                            >
                              前往 {skill.remediationModuleId.toUpperCase()} 补修 →
                            </button>
                          )}
                        </div>

                        {isDiagOpen && (
                          <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-2.5">
                            {skill.diagnosticQuestions.map((dq, dIdx) => {
                              const picked = diagAnswersBySkill[sid]?.[dq.id];
                              return (
                                <div key={dq.id} className="space-y-1">
                                  <div className="text-[11px] font-semibold text-slate-900">
                                    D{dIdx + 1}. {dq.prompt}
                                  </div>
                                  <div className="grid grid-cols-1 gap-1">
                                    {dq.options.map((opt, oIdx) => (
                                      <button
                                        key={oIdx}
                                        type="button"
                                        onClick={() =>
                                          setDiagAnswersBySkill((prev) => ({
                                            ...prev,
                                            [sid]: {
                                              ...(prev[sid] || {}),
                                              [dq.id]: oIdx,
                                            },
                                          }))
                                        }
                                        className={`px-2 py-1 rounded text-left text-[11px] border cursor-pointer ${
                                          picked === oIdx
                                            ? "bg-sky-50 border-sky-400 text-sky-900 font-semibold"
                                            : "bg-slate-50 border-slate-200 text-slate-700"
                                        }`}
                                      >
                                        {["A", "B", "C", "D"][oIdx]}. {opt}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() => handleSubmitSkillDiagnostic(sid)}
                              className="px-3 py-1 rounded-lg bg-emerald-700 text-white font-semibold text-[11px] cursor-pointer"
                            >
                              提交诊断并验证
                            </button>
                          </div>
                        )}

                        {feedback && (
                          <div className="text-[11px] text-amber-700 font-medium">{feedback}</div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* M1 个人软件梦工厂体验台 */}
      {serverModuleAllowed && moduleRecord.id === "m1" && (
        <M1DreamFactoryLab
          onSaveSnapshotToVault={(summaryMarkdown, title) => {
            void saveVaultReference(
              {
                idPrefix: "m1snap",
                title,
                entryKind: "concept",
                moduleCode: "M1",
                tags: ["一个人就是一支软件团队", "M1未来软件启动包"],
                personalNotes: summaryMarkdown,
                personalQuestions: "",
                sourceType: "unit",
                sourceId: "m1-dream-factory",
                sourceTitle: "M1 个人软件梦工厂体验台",
                sourceUrl: "/app?module=m1",
                sourceVersion: "v5.0",
                sourceSnapshot: summaryMarkdown,
              },
              { isSignedIn, allowDuplicate: true }
            ).then((res) => {
              onOpenPersonalVault?.(res.item.id);
            });
          }}
        />
      )}

      {/* 本课可视化图解与前沿实战案例速达（直跳对应 Reveal 幻灯片） */}
      {MODULE_VISUAL_HIGHLIGHTS[moduleRecord.id] && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono text-sky-700 uppercase tracking-wider">
                可视化图解与前沿实战 · 直达对应幻灯片
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {MODULE_VISUAL_HIGHLIGHTS[moduleRecord.id].caseTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                onSwitchToReveal({
                  moduleId: moduleRecord.id,
                  slideOffset: MODULE_VISUAL_HIGHLIGHTS[moduleRecord.id].caseOffset,
                })
              }
              className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>打开实战案例页</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {MODULE_VISUAL_HIGHLIGHTS[moduleRecord.id].visuals.map((v) => (
              <button
                key={v.label}
                type="button"
                onClick={() =>
                  onSwitchToReveal({
                    moduleId: moduleRecord.id,
                    slideOffset: v.slideOffset,
                  })
                }
                className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-left transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-mono text-sky-700">{v.kind}</div>
                <div className="text-xs font-semibold text-slate-900 mt-0.5 line-clamp-2">
                  {v.label}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 课程本体驾驶舱（M1–M5 及已配置本体的模块自动渲染因果图、先猜后验、参数沙盒与导出栏） */}
      {serverModuleAllowed && (
        <CourseOntologyCockpit
          scope="module"
          targetId={moduleRecord.id}
          title={moduleRecord.title}
          onOpenModule={(mId) => onOpenModule(mId)}
          onOpenCourse={(cSlug) => {
            window.history.pushState({}, "", `/courses/${encodeURIComponent(cSlug)}`);
            window.dispatchEvent(new PopStateEvent("popstate"));
          }}
          onOpenBlog={(bSlug) => {
            window.history.pushState({}, "", `/blog/${encodeURIComponent(bSlug)}`);
            window.dispatchEvent(new PopStateEvent("popstate"));
          }}
        />
      )}

      {/* Unified LessonBlueprint Stage: 3-State Progress, Predictions & Attempt-First Grounded Hints */}
      {serverModuleAllowed && (
        <BlueprintLearningStage
          moduleId={moduleRecord.id}
          isSignedIn={isSignedIn}
          onSwitchToReveal={onSwitchToReveal}
          onOpenProjectHub={onOpenProjectHub}
        />
      )}

      {/* Stage 1 Design Pattern Pilot Studio (M9/M3 & M5/M8) */}
      {serverModuleAllowed && getPilotGroupForModule(moduleRecord.id) && (
        <DesignPatternPilotStudio
          moduleId={moduleRecord.id}
          moduleCode={moduleRecord.code}
          isInstructorView={isInstructorView}
          patternPilotScript={authorizedPatternScript}
          onOpenProjectHub={onOpenProjectHub}
          onApplyDraftToPractice={(markdownDraft) => {
            const practiceUnit =
              effectiveModuleRecord.units.find(
                (u) => u.type === "collab-practice" || Boolean(u.learnerArtifact)
              ) ?? activeUnit;
            if (!practiceUnit) return;
            const prevDraft =
              workspaceState.practiceNotes[practiceUnit.id]?.artifactDraft?.trim() || "";
            const nextDraft = prevDraft
              ? `${prevDraft}\n\n${markdownDraft}`
              : markdownDraft;
            onSavePracticeNote(practiceUnit.id, { artifactDraft: nextDraft });
          }}
        />
      )}

      {/* Personal AI Coach Course Branch Context & Inline Lab (M1, M5, M8, M11, M12, M13-Eng) */}
      {serverModuleAllowed && aiCoachBranchStep && (
        <div className="p-4 rounded-2xl border border-sky-200 bg-sky-50/50 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 max-w-4xl">
              <div className="font-mono text-[11px] text-sky-700 font-semibold">
                AI COACH BRANCH · {moduleRecord.code} 与个人 AI 教练分支结合点 (Case 07 · 壁球生物力学范本)
              </div>
              <div className="font-semibold text-slate-900 text-sm">
                {aiCoachBranchStep.branchFocus}
              </div>
              <div className="text-[11px] text-slate-600">
                本节实证门禁：{aiCoachBranchStep.artifactOrGate}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {["m5", "m8", "m12", "m13-eng"].includes(moduleRecord.id) && (
                <button
                  type="button"
                  onClick={() => setShowCoachLab((v) => !v)}
                  className="px-3 py-1.5 rounded-lg bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 cursor-pointer whitespace-nowrap"
                >
                  {showCoachLab ? "收起 Data Sanity 实验室" : "启动 AI 教练 Data Sanity 实验室"}
                </button>
              )}
              {onOpenProjectHub && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenProjectHub("eval", moduleRecord.id, "ai-coach-biomechanics-lab")
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs text-slate-700 cursor-pointer whitespace-nowrap"
                >
                  运行 coach-sanity-eval
                </button>
              )}
            </div>
          </div>

          {showCoachLab && <AiCoachSanityLab compact />}
        </div>
      )}

      {/* View Mode Switcher: Modular Markdown Lecture vs Structured Units */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLearningViewTab("lecture-md")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
              learningViewTab === "lecture-md"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            详讲讲义 (一源五态 · 互动 Diff / Parsons)
          </button>
          <button
            type="button"
            onClick={() => setLearningViewTab("units")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
              learningViewTab === "units"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            结构单元与作业 ({visibleUnits.length})
          </button>
        </div>
        <span className="text-[11px] text-slate-500">
          {learningViewTab === "lecture-md"
            ? "三层渐进讲义：核心主干、按需补习/拓展、源码级对比与可验证练习。"
            : "按课时节奏推进教学单元、实践清单与模块测评。"}
        </span>
      </div>

      {learningViewTab === "lecture-md" ? (
        <LectureMdReaderStage
          moduleId={moduleRecord.id}
          isSignedIn={isSignedIn}
          isInstructorView={isInstructorView}
          onSwitchToReveal={onSwitchToReveal}
          onOpenBilling={onOpenBilling}
        />
      ) : (
      /* Main Split: Left Unit Nav + Right Unit Workspace */
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Unit Navigation List */}
        <aside
          aria-label="教学单元列表"
          className="lg:col-span-4 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2 lg:sticky lg:top-20"
        >
          <div className="flex items-center justify-between gap-2 px-1 pb-2 border-b border-slate-200">
            <span className="text-xs font-semibold text-slate-900">
              {showAllModuleUnits
                ? `全部单元 (${visibleUnits.length})`
                : `${activePlan?.shortLabel || "方案"}单元序列 (${visibleUnits.length})`}
            </span>
            <span className="text-[11px] font-mono text-slate-500 tabular-nums">
              约 {visibleUnits.reduce((s, u) => s + u.estimatedMinutes, 0)} 分钟
            </span>
          </div>

          <div className="space-y-1.5">
            {visibleUnits.map((unit, idx) => {
              const isSelected = activeUnit?.id === unit.id;
              const isDone = Boolean(workspaceState.completedUnitIds[unit.id]);
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => selectUnitAndScroll(unit.id)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
                    isSelected
                      ? "bg-sky-50 border-sky-400 text-slate-900"
                      : isDone
                      ? "bg-emerald-50/70 border-emerald-200 text-slate-800"
                      : "bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <span
                    className={`font-mono text-xs mt-0.5 shrink-0 font-semibold ${
                      isDone ? "text-emerald-700" : isSelected ? "text-sky-700" : "text-slate-400"
                    }`}
                  >
                    {isDone ? "[✓]" : `${String(idx + 1).padStart(2, "0")}`}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold leading-snug">{unit.title}</div>
                    <div className="text-[10px] font-mono text-slate-500 mt-0.5 tabular-nums">
                      {COURSE_UNIT_TYPE_LABELS[unit.type]} · {unit.estimatedMinutes}m
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isSelected ? "text-sky-700" : "text-slate-400"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Active Unit Player */}
        {activeUnit && (
          <section className="lg:col-span-8 space-y-4">
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5">
              {/* Unit Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 tabular-nums">
                    <span className="text-sky-700 font-semibold">
                      {COURSE_UNIT_TYPE_LABELS[activeUnit.type]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>预计 {activeUnit.estimatedMinutes} 分钟</span>
                    <span aria-hidden="true">·</span>
                    <span>更新 {activeUnit.updatedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        activeUnit.verificationStatus === "needs-review"
                          ? "text-amber-700 font-semibold"
                          : "text-emerald-700 font-semibold"
                      }
                    >
                      {activeUnit.verificationStatus === "needs-review" ? "待复核" : "已核验"}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 leading-snug">
                    {activeUnit.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeUnit.revealJump && (
                    <button
                      type="button"
                      onClick={() =>
                        onSwitchToReveal({
                          moduleId: moduleRecord.id,
                          labId: activeUnit.revealJump?.labId,
                          slideId: activeUnit.revealJump?.slideId,
                          slideOffset: activeUnit.revealJump?.slideOffset,
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-sky-700 hover:text-white border border-slate-200 text-xs font-mono text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {activeUnit.revealJump.label || "打开 Reveal 演示"}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleUnitComplete(activeUnit.id)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                      unitCompleted
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{unitCompleted ? "已完成本单元" : "标记为已完成"}</span>
                  </button>
                </div>
              </div>

              {/* Objective + Summary */}
              <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1.5">
                <div className="text-[11px] font-mono text-sky-700 font-semibold">本单元学习目标</div>
                <div className="text-[15px] font-semibold text-slate-900 leading-relaxed">
                  {activeUnit.learningObjective}
                </div>
                <p className="text-sm text-slate-600 leading-[1.7] pt-1">{activeUnit.summary}</p>
              </div>

              {/* Core Content Blocks */}
              {activeUnit.contentBlocks.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-mono text-slate-500 uppercase tracking-wider font-semibold">
                    核心内容与适用说明
                  </h3>
                  <div className="space-y-2">
                    {activeUnit.contentBlocks.map((block, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-[1.7]"
                      >
                        {block}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Structured Traditional vs AI Comparison Matrix */}
              {activeUnit.type === "ai-vs-trad" && teachingPkg && (
                <div className="p-4 rounded-xl bg-slate-50 border border-sky-200 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sky-700 font-semibold">
                      结构化工程对照：传统编程 vs AI Coding 协作
                    </span>
                    <span className="text-[11px] text-amber-700 font-medium">
                      瓶颈转移：{teachingPkg.traditionalVsAi.bottleneckShift}
                    </span>
                  </div>
                  <div className="overflow-x-auto bg-white rounded-lg border border-slate-200 px-3">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] font-mono text-slate-500">
                          <th className="py-2 pr-3 font-medium">比较维度</th>
                          <th className="py-2 px-3 font-medium">传统编程做法</th>
                          <th className="py-2 pl-3 font-medium text-sky-700">
                            AI Coding 协作做法
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {teachingPkg.traditionalVsAi.rows.map((row, idx) => (
                          <tr key={idx} className="align-top">
                            <td className="py-2.5 pr-3 font-semibold text-slate-900 whitespace-nowrap">
                              {row.dimension}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 leading-relaxed">
                              {row.traditionalWay}
                            </td>
                            <td className="py-2.5 pl-3 text-slate-800 leading-relaxed">
                              {row.aiCodingWay}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 space-y-1">
                    <div className="font-mono text-[11px] text-rose-700 font-semibold">
                      不可委托给 AI 拍板的边界场景：
                    </div>
                    {teachingPkg.traditionalVsAi.nonDelegableCases.map((c, idx) => (
                      <div key={idx} className="text-rose-900 leading-relaxed">
                        · {c}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Instructor Demo Steps */}
              {activeUnit.demoSteps && activeUnit.demoSteps.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-mono text-sky-700 uppercase tracking-wider font-semibold">
                    演示控制流（暴露缺陷 → 加约束 → 命令验真）
                  </h3>
                  <div className="space-y-2.5">
                    {activeUnit.demoSteps.map((st, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs"
                      >
                        <div className="font-bold text-slate-900">{st.phase}</div>
                        <div className="text-slate-700 leading-relaxed">
                          <span className="font-mono text-slate-500">操作：</span>
                          {st.action}
                        </div>
                        <div className="text-amber-800 leading-relaxed">
                          <span className="font-mono text-amber-700 font-semibold">AI 表现/证据：</span>
                          {st.aiBehaviorOrEvidence}
                        </div>
                        <div className="text-emerald-800 leading-relaxed">
                          <span className="font-mono font-semibold">人类把关：</span>
                          {st.humanControl}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Failure Case Analysis (Hides direct answer unless revealed or in Teacher View) */}
              {activeUnit.failureAnalysis && (
                <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-rose-700 inline-flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="w-4 h-4" />
                      <span>失败现场与“看起来对但实际错”排查</span>
                    </span>
                    {!isInstructorView && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedFailureSolutionUnitId((prev) =>
                            prev === activeUnit.id ? null : activeUnit.id
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-rose-200 text-slate-800 font-mono text-[11px] cursor-pointer"
                      >
                        {revealedFailureSolutionUnitId === activeUnit.id
                          ? "收起参考剖析"
                          : "先自己思考，再查看参考剖析"}
                      </button>
                    )}
                  </div>

                  <p className="text-slate-800 leading-relaxed">
                    <span className="font-mono text-rose-700 font-semibold">事故场景：</span>
                    {activeUnit.failureAnalysis.mistakeScenario}
                  </p>

                  <div className="space-y-1">
                    <div className="font-mono text-amber-800 font-semibold">排查与反问问题：</div>
                    {activeUnit.failureAnalysis.analysisQuestions.map((q, i) => (
                      <div key={i} className="text-slate-800">
                        {i + 1}. {q}
                      </div>
                    ))}
                  </div>

                  {(isInstructorView || revealedFailureSolutionUnitId === activeUnit.id) && (
                    <div className="pt-2.5 border-t border-rose-200 space-y-1.5">
                      <div className="text-rose-800 leading-relaxed">
                        <span className="font-mono text-rose-700 font-semibold">深层根因：</span>
                        {activeUnit.failureAnalysis.rootCause}
                      </div>
                      <div className="text-emerald-800 leading-relaxed">
                        <span className="font-mono font-semibold">纠偏与防复发做法：</span>
                        {activeUnit.failureAnalysis.fixGuidance}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Learner Task & Human vs AI Split */}
              {activeUnit.learnerTask && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                    <div className="font-semibold text-slate-900 text-sm">
                      学员协同练习目标：{activeUnit.learnerTask.goal}
                    </div>
                    <ol className="space-y-1.5 text-slate-700 leading-relaxed">
                      {activeUnit.learnerTask.steps.map((step, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="font-mono text-sky-700 shrink-0 font-semibold">0{i + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                    <div className="text-slate-500">
                      所需材料：{activeUnit.learnerTask.requiredMaterials.join(" · ")}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                      <div className="font-mono text-emerald-800 font-semibold">
                        必须由人负责的决策与检查
                      </div>
                      {activeUnit.learnerTask.humanResponsibilities.map((h, i) => (
                        <div key={i} className="text-slate-800 leading-relaxed">
                          · {h}
                        </div>
                      ))}
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <div className="font-mono text-sky-700 font-semibold">
                        AI 可接手起草的工作
                      </div>
                      {activeUnit.learnerTask.aiResponsibilities.map((a, i) => (
                        <div key={i} className="text-slate-700 leading-relaxed">
                          · {a}
                        </div>
                      ))}
                    </div>
                  </div>

                  {activeUnit.type === "collab-practice" && teachingPkg && (
                    <div className="p-3.5 rounded-xl bg-violet-50/50 border border-violet-200 space-y-2 text-xs">
                      <div className="font-mono text-violet-800 font-semibold">
                        多维验收 Rubric（不以生成代码行数衡量）
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        {teachingPkg.rubric.map((r, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1"
                          >
                            <div className="font-semibold text-slate-900">{r.dimension}</div>
                            <div className="text-emerald-700 leading-relaxed">
                              合格：{r.passCriteria}
                            </div>
                            <div className="text-slate-500 text-[11px]">证据：{r.evidence}</div>
                            <div className="text-rose-700 text-[11px]">红线：{r.redFlag}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Starter Artifact Template */}
              {activeUnit.learnerArtifact && (
                <div className="p-4 rounded-xl bg-slate-50 border border-violet-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-mono text-violet-700 font-semibold">
                        产物模板 · {activeUnit.learnerArtifact.filename}
                      </div>
                      <div className="text-sm font-bold text-slate-900">
                        {activeUnit.learnerArtifact.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onSavePracticeNote(activeUnit.id, {
                            artifactDraft: activeUnit.learnerArtifact!.templateContent,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-sky-700 text-white font-semibold text-[11px] cursor-pointer whitespace-nowrap"
                      >
                        填入下方练习草稿
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            activeUnit.id + "-tpl",
                            activeUnit.learnerArtifact!.templateContent
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        {copiedId === activeUnit.id + "-tpl" ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>已复制</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-sky-700" />
                            <span>复制模板</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <pre className="p-3 rounded-lg bg-white border border-slate-200 font-mono text-[11px] text-slate-800 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto custom-scrollbar">
                    {activeUnit.learnerArtifact.templateContent}
                  </pre>
                </div>
              )}

              {/* Sandbox Status & Jump */}
              {activeUnit.type === "sandbox" && activeUnit.revealJump?.labId && (
                <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {(() => {
                    const lab = COURSE_LABS.find((l) => l.id === activeUnit.revealJump?.labId);
                    const done = lab ? completedLabIds.includes(lab.id) : false;
                    return (
                      <>
                        <div className="space-y-1 text-xs">
                          <div className="font-mono text-sky-800 font-semibold inline-flex items-center gap-1.5">
                            <FlaskConical className="w-3.5 h-3.5" />
                            <span>
                              沙盘本地状态：{done ? "已完成全量验收 [✓]" : "待完成沙盘内验收勾选"}
                            </span>
                          </div>
                          {lab && (
                            <div className="text-slate-700">
                              交付物：{lab.deliverables.join("；")}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onSwitchToReveal({
                              moduleId: moduleRecord.id,
                              labId: activeUnit.revealJump?.labId,
                            })
                          }
                          className="px-4 py-2 rounded-xl bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>打开 Reveal 交互沙盘</span>
                        </button>
                      </>
                    );
                  })()}
                </div>
              )}

              {/* Inline Quiz Runner (Server-sanitized & server-graded) */}
              {activeUnit.type === "quiz" && moduleQuiz && (() => {
                const totalQ = moduleQuiz.questions.length;
                const answeredQ = moduleQuiz.questions.filter(
                  (q) => typeof quizAnswers[q.id] === "number"
                ).length;
                const gradedCorrectQ = moduleQuiz.questions.filter((q) => {
                  const sr = serverQuizGrade?.questionResults.find((r) => r.questionId === q.id);
                  return Boolean(sr ? sr.isCorrect : gradedByQuestionId[q.id]?.isCorrect);
                }).length;
                const gradedWrongQ = moduleQuiz.questions.filter((q) => {
                  const sr = serverQuizGrade?.questionResults.find((r) => r.questionId === q.id);
                  const g = sr ?? gradedByQuestionId[q.id];
                  return Boolean(g && !g.isCorrect);
                }).length;
                const gradedCount = moduleQuiz.questions.filter((q) =>
                  Boolean(
                    serverQuizGrade?.questionResults.find((r) => r.questionId === q.id) ??
                      gradedByQuestionId[q.id]
                  )
                ).length;
                const pct = totalQ > 0 ? Math.round((gradedCorrectQ / totalQ) * 100) : 0;

                return (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold text-slate-900">
                      {moduleQuiz.moduleTitle} · {isSignedIn ? "服务端权威测验" : "M1 免费试学在线自测"}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {isSignedIn && serverQuizGrade ? (
                        <span className="text-xs font-mono text-emerald-700 font-semibold tabular-nums">
                          服务端判分：{serverQuizGrade.correctCount}/{serverQuizGrade.totalCount} (
                          {serverQuizGrade.scorePct}%) ·{" "}
                          {serverQuizGrade.passed ? "通过" : "建议巩固错题"}
                        </span>
                      ) : isSignedIn && latestQuizSummary ? (
                        <span className="text-xs font-mono text-sky-700 font-semibold tabular-nums">
                          云端记录：{latestQuizSummary.correctCount}/{latestQuizSummary.totalCount} (
                          {latestQuizSummary.scorePct}%)
                        </span>
                      ) : gradedCount > 0 ? (
                        <span className="text-xs font-mono text-sky-700 font-semibold tabular-nums">
                          已答 {answeredQ}/{totalQ} · 正确 {gradedCorrectQ} ({pct}%)
                        </span>
                      ) : answeredQ > 0 ? (
                        <span className="text-xs font-mono text-sky-700 font-semibold tabular-nums">
                          已答 {answeredQ}/{totalQ}
                        </span>
                      ) : null}

                      {gradedWrongQ > 0 && (
                        <button
                          type="button"
                          onClick={handleRetryWrongQuiz}
                          className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[11px] font-mono text-amber-800 cursor-pointer"
                        >
                          只重做错题 ({gradedWrongQ})
                        </button>
                      )}
                      {Object.keys(quizAnswers).length > 0 && (
                        <button
                          type="button"
                          onClick={handleResetQuiz}
                          className="px-2 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-[11px] font-mono text-slate-700 cursor-pointer inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>清空重测</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {(sanitizedQuestions ??
                      moduleQuiz.questions.map((mq) => ({
                        id: mq.id,
                        topic: mq.topic,
                        question: mq.question,
                        options: mq.options,
                        reviewTarget: mq.reviewTarget,
                      }))
                    ).map((q, qIdx) => {
                      const picked = quizAnswers[q.id];
                      const serverQ = serverQuizGrade?.questionResults.find(
                        (r) => r.questionId === q.id
                      );
                      const singleQ = gradedByQuestionId[q.id];
                      const activeGrade = serverQ ?? singleQ;
                      const showGraded = Boolean(activeGrade);
                      const correctIdx = activeGrade?.correctIndex;
                      const isCorrect = Boolean(activeGrade?.isCorrect);
                      const explanation = activeGrade?.explanation ?? "";
                      const rem = getQuestionRemediation(q.id, moduleRecord.id);

                      return (
                        <div
                          key={q.id}
                          className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5 text-xs"
                        >
                          <div className="font-semibold text-slate-900 leading-relaxed">
                            <span className="font-mono text-sky-700 mr-1.5">
                              Q{qIdx + 1}.
                            </span>
                            {q.question}
                          </div>

                          <div className="grid grid-cols-1 gap-1.5">
                            {q.options.map((opt, oIdx) => {
                              const selected = picked === oIdx;
                              const isRightOpt =
                                showGraded && typeof correctIdx === "number" && oIdx === correctIdx;
                              let cls = selected
                                ? "bg-sky-50 border-sky-400 text-sky-900 font-semibold"
                                : "bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300";
                              if (showGraded) {
                                if (isRightOpt) {
                                  cls = "bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold";
                                } else if (selected && !isRightOpt) {
                                  cls = "bg-rose-50 border-rose-400 text-rose-900";
                                }
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() => handleSelectQuizOption(q.id, oIdx)}
                                  className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${cls}`}
                                >
                                  <span className="font-mono mr-2">
                                    {["A", "B", "C", "D"][oIdx]}.
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>

                          {showGraded && (
                            <div
                              className={`p-2.5 rounded-lg border text-[11px] space-y-1 ${
                                isCorrect
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                                  : "bg-rose-50 border-rose-200 text-rose-900"
                              }`}
                            >
                              <div>
                                <span className="font-semibold">
                                  {isCorrect ? "回答正确：" : "思路纠正："}
                                </span>
                                {explanation}
                              </div>
                              {!isCorrect && (
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-slate-700">
                                  <span>
                                    补救建议：{activeGrade?.remediationAction ?? rem.reviewAction}
                                  </span>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const chosenText =
                                          typeof picked === "number"
                                            ? q.options[picked] || ""
                                            : "";
                                        const rightText =
                                          typeof correctIdx === "number"
                                            ? q.options[correctIdx] || ""
                                            : "";
                                        void saveVaultReference(
                                          {
                                            idPrefix: "mistake",
                                            title: `错题复盘 · ${q.question.slice(0, 36)}`,
                                            entryKind: "mistake",
                                            moduleCode: moduleRecord.code,
                                            tags: [moduleRecord.code, "测验错题"],
                                            personalNotes: `错因自查：误选「${chosenText}」，正确思路应为「${rightText}」。\n\n解析要点：${explanation}`,
                                            personalQuestions: "",
                                            sourceType: "unit",
                                            sourceId: `quiz-${q.id}`,
                                            sourceTitle: `${moduleRecord.code} 测验错题`,
                                            sourceUrl: `/app?module=${moduleRecord.id}`,
                                            sourceVersion: "quiz-v1",
                                            sourceSnapshot: `题目：${q.question}\n解析：${explanation}`,
                                          },
                                          { isSignedIn }
                                        );
                                        setCopiedId(`mistake-${q.id}`);
                                        window.setTimeout(
                                          () =>
                                            setCopiedId((prev) =>
                                              prev === `mistake-${q.id}` ? null : prev
                                            ),
                                          2000
                                        );
                                      }}
                                      className="px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 font-mono text-[10px] cursor-pointer"
                                    >
                                      {copiedId === `mistake-${q.id}`
                                        ? "已收入错题本 ✓"
                                        : "收入我的错题复盘"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        // Modules without a mapped lab (e.g. M11) jump to the module's slides.
                                        onSwitchToReveal(
                                          rem.labId
                                            ? { moduleId: moduleRecord.id, labId: rem.labId }
                                            : { moduleId: rem.moduleId || moduleRecord.id }
                                        );
                                        // Saved after onSwitchToReveal (which clears stale context).
                                        saveRevealReturnContext({
                                          returnModuleId: moduleRecord.id,
                                          returnUnitId: activeUnit?.id,
                                          returnTab: learningViewTab,
                                        });
                                      }}
                                      className="px-2 py-0.5 rounded bg-white hover:bg-sky-700 hover:text-white border border-slate-300 font-mono text-[10px] cursor-pointer"
                                    >
                                      {rem.labId
                                        ? `前往 ${rem.labLabel || rem.labId} →`
                                        : `回看 ${(rem.moduleId || moduleRecord.id).toUpperCase()} 课件 →`}
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {isSignedIn && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                      <div className="text-[11px] text-slate-600">
                        {serverQuizGrade && serverQuizGrade.weakTopics.length > 0
                          ? `薄弱知识点：${serverQuizGrade.weakTopics.join("、")}`
                          : "作答完成后提交至服务端判分并写入云端档案。"}
                      </div>
                      <button
                        type="button"
                        disabled={
                          quizSubmitting ||
                          Object.keys(quizAnswers).length < moduleQuiz.questions.length
                        }
                        onClick={() => void handleServerQuizSubmit()}
                        className="px-4 py-2 rounded-xl bg-sky-700 text-white font-semibold text-xs cursor-pointer disabled:opacity-50"
                      >
                        {quizSubmitting ? "正在判分..." : "提交测验由服务端判分"}
                      </button>
                    </div>
                  )}

                  {quizError && <div className="text-xs text-rose-700">{quizError}</div>}
                </div>
                );
              })()}

              {/* 3-Tier Transfer Tasks Selector */}
              {(activeUnit.type === "transfer-task" || activeUnit.afterClassNote) && teachingPkg && (
                <div className="space-y-2.5">
                  <div className="text-xs font-mono text-emerald-700 font-semibold">
                    选择本周课后迁移任务档位（已选：
                    {unitPractice?.selectedTransferTier || "尚未选定"}）
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {teachingPkg.homeworkTiers.map((hw) => {
                      const picked = unitPractice?.selectedTransferTier === hw.label;
                      return (
                        <div
                          key={hw.tier}
                          className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2 text-xs ${
                            picked
                              ? "bg-emerald-50 border-emerald-400"
                              : "bg-slate-50 border-slate-200"
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="font-mono text-[10px] text-emerald-700 font-semibold">{hw.label}</div>
                            <div className="font-bold text-slate-900 leading-snug">{hw.title}</div>
                            <p className="text-slate-600 leading-relaxed">{hw.goal}</p>
                            <div className="text-[11px] text-slate-500">
                              交付：{hw.deliverable}
                            </div>
                            <div className="text-[11px] text-amber-700">
                              人工核查：{hw.humanReviewGate}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onSavePracticeNote(activeUnit.id, {
                                selectedTransferTier: hw.label,
                              })
                            }
                            className={`w-full py-1.5 rounded-lg font-mono text-[11px] cursor-pointer transition-colors ${
                              picked
                                ? "bg-emerald-700 text-white font-semibold"
                                : "bg-white border border-slate-200 hover:bg-slate-100 text-slate-700"
                            }`}
                          >
                            {picked ? "已选定本档任务" : "选定此迁移任务"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Completion Criteria Checklist (>=3 items) */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-emerald-700 font-semibold">
                    本单元可验证完成标准（DoD 自检）
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {unitDodChecked.length}/{activeUnit.completionCriteria.length}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {activeUnit.completionCriteria.map((criterion, idx) => {
                    const checked = unitDodChecked.includes(criterion);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onToggleCriterion(activeUnit.id, criterion)}
                        className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-start gap-2.5 cursor-pointer transition-colors ${
                          checked
                            ? "bg-emerald-50 border-emerald-300 text-slate-900"
                            : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span
                          className={`font-mono shrink-0 font-semibold ${
                            checked ? "text-emerald-700" : "text-slate-400"
                          }`}
                        >
                          {checked ? "[✓]" : "[ ]"}
                        </span>
                        <span className="leading-relaxed">{criterion}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Learner Practice Artifact & Reflection Notebook */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono text-sky-700 font-semibold inline-flex items-center gap-1.5">
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>学员产物草稿与复盘笔记（自动保存在本地浏览器）</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {unitPractice?.updatedAt && (
                      <span className="text-[11px] font-mono text-emerald-700">
                        已本地保存 · {unitPractice.updatedAt}
                      </span>
                    )}
                    {(unitPractice?.artifactDraft || unitPractice?.reflectionNote) && (
                      <button
                        type="button"
                        onClick={() =>
                          onSavePracticeNote(activeUnit.id, {
                            artifactDraft: "",
                            reflectionNote: "",
                          })
                        }
                        className="px-2 py-0.5 rounded bg-white hover:bg-rose-50 border border-slate-200 text-[10px] font-mono text-slate-600 hover:text-rose-700 cursor-pointer"
                      >
                        清空本单元草稿
                      </button>
                    )}
                  </div>
                </div>

                {(activeUnit.type === "collab-practice" ||
                  activeUnit.learnerArtifact ||
                  Boolean(unitPractice?.artifactDraft)) && (
                  <div className="space-y-1">
                    <label
                      htmlFor={`artifact-${activeUnit.id}`}
                      className="block text-[11px] text-slate-600"
                    >
                      产物草稿（可改写或粘贴你的 Plan / 规则 / 验证命令输出）
                    </label>
                    <textarea
                      id={`artifact-${activeUnit.id}`}
                      rows={5}
                      value={unitPractice?.artifactDraft || ""}
                      onChange={(e) =>
                        onSavePracticeNote(activeUnit.id, { artifactDraft: e.target.value })
                      }
                      placeholder="输入或点击上方「填入下方练习草稿」开始修改；切勿填写任何真实 API Key 或个人隐私。"
                      className="w-full p-2.5 rounded-lg bg-white border border-slate-300 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label
                    htmlFor={`reflection-${activeUnit.id}`}
                    className="block text-[11px] text-slate-600"
                  >
                    学习复盘 / 人类裁决记录（记录 AI 哪里容易出错、你否决了什么、可沉淀什么规则）
                  </label>
                  <textarea
                    id={`reflection-${activeUnit.id}`}
                    rows={3}
                    value={unitPractice?.reflectionNote || ""}
                    onChange={(e) =>
                      onSavePracticeNote(activeUnit.id, { reflectionNote: e.target.value })
                    }
                    placeholder="写下 2~3 句复盘结论，导出学习成果时会汇总成 Markdown。"
                    className="w-full p-2.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    {unitPractice?.untrustedLegacy ? (
                      <span
                        className="px-2 py-0.5 rounded-full border border-amber-300 bg-amber-50 text-amber-800 font-medium"
                        title="该笔记由本地旧版数据导入，不计入技能核验"
                      >
                        旧版导入 · 未核验
                      </span>
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-2">
                      {(unitPractice?.reflectionNote?.trim() ||
                        unitPractice?.artifactDraft?.trim()) && (
                        <button
                          type="button"
                          onClick={() => {
                            const combined = [
                              unitPractice?.reflectionNote?.trim()
                                ? `学习复盘：\n${unitPractice.reflectionNote.trim()}`
                                : "",
                              unitPractice?.artifactDraft?.trim()
                                ? `产物草稿：\n${unitPractice.artifactDraft.trim()}`
                                : "",
                            ]
                              .filter(Boolean)
                              .join("\n\n");
                            saveNoteToPersonalVault({
                              title: `${moduleRecord.code} · ${activeUnit.title} 复盘`,
                              personalNotes: combined,
                              sourceType: "unit",
                              sourceId: activeUnit.id,
                              sourceTitle: `${moduleRecord.code} · ${activeUnit.title}`,
                              sourceVersion: "2026.11",
                              sourceSnapshot: activeUnit.summary,
                              tags: [moduleRecord.code, "单元复盘"],
                            });
                            setCopiedId(`unit-vault-${activeUnit.id}`);
                            window.setTimeout(
                              () =>
                                setCopiedId((prev) =>
                                  prev === `unit-vault-${activeUnit.id}` ? null : prev
                                ),
                              2000
                            );
                          }}
                          className="px-2.5 py-0.5 rounded bg-sky-50 hover:bg-sky-100 border border-sky-300 text-[10px] font-mono text-sky-800 cursor-pointer"
                        >
                          {copiedId === `unit-vault-${activeUnit.id}`
                            ? "已提炼至我的知识库 ✓"
                            : "一键提炼到我的知识库"}
                        </button>
                      )}
                      {isSignedIn && noteSyncStatus !== "idle" && (
                      <span
                        role="status"
                        className={
                          noteSyncStatus === "error"
                            ? "text-rose-700"
                            : noteSyncStatus === "saving"
                              ? "text-slate-500"
                              : "text-emerald-700"
                        }
                      >
                        {noteSyncStatus === "saving"
                          ? "正在同步到云端…"
                          : noteSyncStatus === "saved"
                            ? "已同步到云端"
                            : "云端同步失败，已保留本地草稿"}
                      </span>
                    )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Knowledge Sedimentation & Linked Team KB */}
              <div className="p-4 rounded-xl bg-violet-50/40 border border-violet-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono text-violet-800 font-semibold inline-flex items-center gap-1.5">
                    <BookMarked className="w-3.5 h-3.5 text-violet-700" />
                    <span>
                      知识库关联条目与沉淀 ({relatedKbEntries.length + moduleCustomKbs.length})
                    </span>
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    {onOpenPersonalVault && (
                      <button
                        type="button"
                        onClick={() => onOpenPersonalVault()}
                        className="text-xs font-mono text-emerald-700 font-semibold hover:underline cursor-pointer inline-flex items-center gap-1"
                      >
                        <NotebookPen className="w-3.5 h-3.5" />
                        <span>查看「我的知识库」→</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenKnowledgeBase(moduleRecord.code, kbTrackForModule)}
                      className="text-xs font-mono text-sky-700 font-semibold hover:underline cursor-pointer"
                    >
                      打开{isRuntimeModule ? "链路 B 运行时工作坊" : "链路 A 教师工程库"} →
                    </button>
                  </div>
                </div>

                <div className="text-xs text-slate-700">{activeUnit.knowledgeSedimentNote}</div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {relatedKbEntries.slice(0, 4).map((kb) => (
                    <div
                      key={kb.id}
                      className="p-3 rounded-lg bg-white border border-slate-200 text-xs space-y-1.5 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <div className="font-semibold text-slate-900 leading-snug">{kb.title}</div>
                        <div className="text-[10px] font-mono text-slate-500">
                          <span
                            className={
                              kb.kbTrack === "runtime-domain"
                                ? "text-emerald-700 font-semibold"
                                : "text-violet-700 font-semibold"
                            }
                          >
                            {kb.kbTrack === "runtime-domain" ? "运行时工作坊" : "教师工程 KB"}
                          </span>{" "}
                          · {KNOWLEDGE_CATEGORY_LABELS[kb.category]} ·{" "}
                          {KNOWLEDGE_STATUS_LABELS[kb.validationStatus]} · {kb.version}
                        </div>
                        <div className="text-[11px] text-slate-600 line-clamp-2">{kb.summary}</div>
                        <div className="text-[10px] text-slate-500">
                          适用：{kb.scope}
                        </div>
                        <div className="text-[10px] text-amber-700 line-clamp-1">
                          注意：{kb.antiPatternOrWarning}
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            saveNoteToPersonalVault({
                              title: kb.title,
                              personalNotes: "",
                              sourceType: "teacher_kb",
                              sourceId: kb.id,
                              sourceTitle: kb.title,
                              sourceVersion: kb.version,
                              sourceSnapshot: `${kb.summary}\n\n适用场景：${kb.scope}\n注意：${kb.antiPatternOrWarning}`,
                              tags: [moduleRecord.code, KNOWLEDGE_CATEGORY_LABELS[kb.category]],
                            });
                            setCopiedId(`vault-${kb.id}`);
                            window.setTimeout(
                              () =>
                                setCopiedId((prev) =>
                                  prev === `vault-${kb.id}` ? null : prev
                                ),
                              1800
                            );
                          }}
                          className="px-2 py-1 rounded bg-sky-50 hover:bg-sky-100 border border-sky-300 text-[10px] font-mono text-sky-800 inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === `vault-${kb.id}` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>已存入我的库</span>
                            </>
                          ) : (
                            <>
                              <NotebookPen className="w-3 h-3" />
                              <span>存入我的库</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopy(`kb-${kb.id}`, kb.copyableSnippet)}
                          className="px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[10px] font-mono text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === `kb-${kb.id}` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>已复制</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-sky-700" />
                              <span>复制模板</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}

                  {moduleCustomKbs.map((ckb) => (
                    <div
                      key={ckb.id}
                      className="p-3 rounded-lg bg-sky-50/50 border border-sky-200 text-xs space-y-1 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <div className="font-semibold text-slate-900 leading-snug">{ckb.title}</div>
                        <div className="text-[10px] font-mono text-sky-700">
                          个人/团队沉淀 · {KNOWLEDGE_CATEGORY_LABELS[ckb.category]} · {ckb.updatedAt}
                        </div>
                        <div className="text-[11px] text-slate-600">适用：{ckb.scope}</div>
                        <pre className="p-2 rounded bg-white border border-slate-200 font-mono text-[10px] text-slate-800 whitespace-pre-wrap line-clamp-3">
                          {ckb.content}
                        </pre>
                      </div>
                      <div className="flex items-center justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => void handleCopy(`ckb-${ckb.id}`, ckb.content)}
                          className="px-2 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-[10px] font-mono text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === `ckb-${ckb.id}` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>已复制</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-sky-700" />
                              <span>复制内容</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {activeUnit.type === "knowledge-base" && (
                  <form
                    onSubmit={handleSubmitQuickKb}
                    className="pt-3 border-t border-violet-200 space-y-2"
                  >
                    <div className="text-xs font-semibold text-slate-900">
                      快速沉淀 1 条到「我的知识库」（所有模块均可记录个人工程规则与踩坑）
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={kbTitle}
                        onChange={(e) => setKbTitle(e.target.value)}
                        placeholder="条目标题"
                        required
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                      />
                      <select
                        value={kbCategory}
                        onChange={(e) => setKbCategory(e.target.value as KnowledgeCategory)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-800"
                      >
                        {(Object.keys(KNOWLEDGE_CATEGORY_LABELS) as KnowledgeCategory[]).map(
                          (cat) => (
                            <option key={cat} value={cat}>
                              {KNOWLEDGE_CATEGORY_LABELS[cat]}
                            </option>
                          )
                        )}
                      </select>
                      <input
                        type="text"
                        value={kbScope}
                        onChange={(e) => setKbScope(e.target.value)}
                        placeholder="适用范围（例：个人 React 项目）"
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={kbContent}
                      onChange={(e) => setKbContent(e.target.value)}
                      placeholder="填写可直接复用的规则内容、检查清单或避坑模板..."
                      required
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 font-mono text-xs text-slate-900"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-emerald-700">
                        {kbSavedNotice ? "已保存至本地知识库中心！" : ""}
                      </span>
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-violet-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        存入知识库
                      </button>
                    </div>
                  </form>
                )}

                {activeUnit.type === "knowledge-base" && isRuntimeModule && (
                  <div className="pt-3 border-t border-violet-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-700">
                      当前模块属于「链路 B · Agent 运行时领域知识库工坊」，与链路 A 个人工程草稿彻底隔离；请前往运行时工坊检索契约与导出规范。
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenKnowledgeBase(moduleRecord.code, "runtime-domain")}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-medium cursor-pointer whitespace-nowrap"
                    >
                      前往链路 B 运行时工作坊 →
                    </button>
                  </div>
                )}
              </div>

              {/* Related External Resources */}
              {relatedResources.length > 0 && (
                <div className="pt-2 border-t border-slate-200 space-y-1.5">
                  <div className="text-[11px] font-mono text-slate-500 inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>关联一手参考来源（标注来源与核验态）</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {relatedResources.map((res) => (
                      <a
                        key={res.id}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] text-slate-700 inline-flex items-center gap-1.5"
                      >
                        <span>{res.title}</span>
                        <span className="font-mono text-[10px] text-slate-500">
                          ({res.organization} ·{" "}
                          {res.status === "needs-review" ? "待复核" : "已核对"})
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Teacher Materials Panel */}
              {isInstructorView ? (
                <div className="p-4 rounded-xl bg-violet-50 border border-violet-200 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-violet-800 font-semibold inline-flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-violet-700" />
                      <span>教师备课指南与参考答案（仅教师视图可见）</span>
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      裁剪建议：{activeUnit.teacherMaterials.timeTrimNote}
                    </span>
                  </div>
                  <div className="text-slate-800 leading-relaxed">
                    <span className="font-mono text-violet-700 font-semibold">教学组织提示：</span>
                    {activeUnit.teacherMaterials.teachingTips}
                  </div>
                  <div className="space-y-1">
                    <div className="font-mono text-emerald-700 font-semibold">参考答案与可接受解法：</div>
                    {activeUnit.teacherMaterials.referenceAnswers.map((ans, idx) => (
                      <div key={idx} className="text-slate-800 leading-relaxed">
                        · {ans}
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <div className="font-mono text-amber-700 font-semibold">课堂常见翻车点 / 引导预警：</div>
                    {activeUnit.teacherMaterials.commonPitfalls.map((pit, idx) => (
                      <div key={idx} className="text-amber-900 leading-relaxed">
                        · {pit}
                      </div>
                    ))}
                  </div>
                </div>
              ) : isInstructorAuthorized ? (
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span>
                    当前处于「学员视图」：讲师备课话术、卡住提示与参考答案默认隐藏，避免课堂直接剧透。
                  </span>
                  <button
                    type="button"
                    onClick={onToggleViewMode}
                    className="font-mono text-violet-700 font-medium hover:underline cursor-pointer whitespace-nowrap"
                  >
                    切换为教师视图 →
                  </button>
                </div>
              ) : null}

              {/* Unit Footer Navigation */}
              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={!prevUnit}
                  onClick={() => prevUnit && selectUnitAndScroll(prevUnit.id)}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
                    prevUnit
                      ? "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                      : "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{prevUnit ? `上一单元：${prevUnit.title}` : "已到首个单元"}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCompleteAndNext}
                    className="px-4 py-2 rounded-xl bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>
                      {nextUnit
                        ? "标记本单元完成并继续下一单元"
                        : unitCompleted
                        ? "已完成本方案全部单元"
                        : "标记完成本单元"}
                    </span>
                    {nextUnit && <ArrowRight className="w-3.5 h-3.5" />}
                  </button>

                  {!nextUnit && nextModule && (
                    <button
                      type="button"
                      onClick={() => onOpenModule(nextModule.id)}
                      className="px-3.5 py-2 rounded-xl bg-violet-700 text-white font-semibold text-xs hover:bg-violet-800 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>进入下一模块 ({nextModule.code})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Reverse references: where this AI Coding module is used across the 16 specialized courses */}
        {(() => {
          const reverseRefs = getReverseRefsForModule(moduleRecord.id);
          if (reverseRefs.length === 0) return null;
          return (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  这项 {moduleRecord.code} 能力在以下专题课中被调用
                </h3>
                <a
                  href="/courses"
                  onClick={(e) => handleSpaLinkClick(e, "/courses")}
                  className="text-xs font-medium text-sky-700 hover:underline"
                >
                  查看全部 12 门专题课 →
                </a>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {reverseRefs.map((ref, idx) => {
                  const cat = getCategoryById(ref.categoryId);
                  return (
                    <a
                      key={`${ref.courseSlug}-${ref.moduleCode}-${idx}`}
                      href={`/courses/${ref.courseSlug}`}
                      onClick={(e) =>
                        handleSpaLinkClick(e, `/courses/${encodeURIComponent(ref.courseSlug)}`)
                      }
                      className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3 transition-colors hover:border-sky-300 hover:bg-sky-50/40"
                    >
                      <div className="font-mono text-[11px] font-semibold text-sky-700">
                        {cat ? `${cat.code} · ${cat.name}` : ref.categoryId} · {ref.moduleCode}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-slate-900 group-hover:text-sky-700">
                        {ref.courseTitle}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {ref.moduleTitle}
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>
          );
        })()}
      </div>
      )}
    </div>
  );
}
