import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookMarked,
  Briefcase,
  Check,
  ClipboardCheck,
  CloudUpload,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FolderGit2,
  Globe,
  Home,
  LogIn,
  LogOut,
  NotebookPen,
  Presentation as PresentationIcon,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from "lucide-react";
import CourseCatalogHome from "@/components/course/CourseCatalogHome";
import type { KnowledgeSectionFilter } from "@/components/course/CourseKnowledgeView";
import type { ProjectHubTab } from "@/components/course/ProjectWorkspacePanel";
import type { ModuleProgressStage } from "@/data/projectTemplatesPublic";
import { useAuth } from "@/context/authContextCore";
import {
  SEARCH_KIND_LABELS,
  searchCourseWorkspace,
  type GlobalSearchResult,
} from "@/data/courseSearch";
import { COURSE_MODULE_RECORDS, getModuleRecordById } from "@/data/courseUnitsModel";
import {
  buildWorkspaceMarkdownExport,
  clearAllCourseLearningData,
  loadAllQuizAnswers,
  loadWorkspaceState,
  saveWorkspaceState,
  type CourseWorkspaceState,
  type CustomKnowledgeDraft,
  type PracticeNoteRecord,
  type SkillVerificationRecord,
  type WorkspaceQuizScoreSummary,
} from "@/data/courseWorkspaceStore";
import { getCompletedLabIds, loadAllLabDodProgress } from "@/data/labPracticeEngine";
import {
  loadLocalPersonalVault,
  mergeServerVaultWithLocal,
  type PersonalVaultItem,
} from "@/data/personalVaultStore";
import type { KnowledgeBaseTrack } from "@/data/teamKnowledgeBase";
import {
  fetchPersonalVaultItemsApi,
  fetchWorkspaceCloudState,
  importLegacyWorkspace,
  saveWorkspaceUnitProgress,
} from "@/lib/apiClient";
import { VAULT_UPDATED_EVENT } from "@/lib/vaultClipClient";

// Heavy sub-views are split into their own chunks; the catalog (default view) stays eager.
const CaseStudioPanel = lazy(() => import("@/components/course/CaseStudioPanel"));
const CourseKnowledgeView = lazy(() => import("@/components/course/CourseKnowledgeView"));
const KeyMasterDiagnosisPanel = lazy(() => import("@/components/course/KeyMasterDiagnosisPanel"));
const ModuleLearningPage = lazy(() => import("@/components/course/ModuleLearningPage"));
const PersonalVaultWorkspace = lazy(() => import("@/components/course/PersonalVaultWorkspace"));
const ProjectWorkspacePanel = lazy(() => import("@/components/course/ProjectWorkspacePanel"));
const AdminConsole = lazy(() => import("@/components/lms/AdminConsole"));
const CohortLearnerPanel = lazy(() => import("@/components/lms/CohortLearnerPanel"));
const InstructorCockpit = lazy(() => import("@/components/lms/InstructorCockpit"));

function SubViewFallback() {
  return (
    <div className="flex min-h-[40vh] w-full items-center justify-center text-sm tracking-wide text-slate-500">
      加载中…
    </div>
  );
}

export type CourseSubView =
  | "catalog"
  | "cases"
  | "diagnosis"
  | "module"
  | "projects"
  | "knowledge"
  | "vault"
  | "cohort"
  | "instructor"
  | "admin";

interface CourseSystemAppProps {
  initialModuleId?: string;
  initialSubView?: CourseSubView;
  initialUnitId?: string;
  initialTemplateSlug?: string;
  initialCaseId?: string;
  initialVaultItemId?: string;
  initialOrganContext?: { organ?: string; course?: string; mode?: string };
  onGoOfficialHome?: () => void;
  onOpenBilling?: () => void;
  onSwitchToReveal: (target: {
    moduleId?: string;
    labId?: string;
    slideId?: string;
    slideOffset?: number;
  }) => void;
}

export default function CourseSystemApp({
  initialModuleId,
  initialSubView,
  initialUnitId,
  initialTemplateSlug,
  initialCaseId,
  initialVaultItemId,
  initialOrganContext,
  onGoOfficialHome,
  onOpenBilling,
  onSwitchToReveal,
}: CourseSystemAppProps) {
  const { session, loading: authLoading, signOutUser, refreshSession } = useAuth();
  const isInstructorAuthorized = Boolean(session?.isAdmin || session?.isInstructorOrTa);
  const hasPaidAccess = Boolean(session?.hasPaidAccess);

  const [workspaceState, setWorkspaceState] = useState<CourseWorkspaceState>(() =>
    loadWorkspaceState()
  );
  const [subView, setSubView] = useState<CourseSubView>(
    initialSubView || (initialModuleId ? "module" : "catalog")
  );
  const [activeModuleId, setActiveModuleId] = useState<string>(
    initialModuleId || workspaceState.lastVisited?.moduleId || "m1"
  );
  const [activeUnitId, setActiveUnitId] = useState<string | undefined>(
    initialUnitId ??
      (!initialModuleId || initialModuleId === workspaceState.lastVisited?.moduleId
        ? workspaceState.lastVisited?.unitId
        : undefined)
  );
  const [kbModuleFilter, setKbModuleFilter] = useState<string>("ALL");
  const [kbInitialSearch, setKbInitialSearch] = useState<string>("");
  const [kbInitialSection, setKbInitialSection] = useState<KnowledgeSectionFilter>("all");
  const [kbInitialTrack, setKbInitialTrack] = useState<KnowledgeBaseTrack | undefined>(undefined);
  const [kbHighlightEntryId, setKbHighlightEntryId] = useState<string | undefined>(undefined);
  const [kbNavSeq, setKbNavSeq] = useState(0);
  const [vaultInitialItemId, setVaultInitialItemId] = useState<string | undefined>(
    initialVaultItemId
  );
  const [moduleNavSeq, setModuleNavSeq] = useState(0);
  const [projectHubTab, setProjectHubTab] = useState<ProjectHubTab>(
    initialSubView === "projects" && !initialTemplateSlug ? "custom" : "workspace"
  );
  const [projectHubModuleId, setProjectHubModuleId] = useState<string | undefined>(undefined);
  const [projectHubTemplateSlug, setProjectHubTemplateSlug] = useState<string | undefined>(
    initialTemplateSlug
  );
  const [caseStudioCaseId, setCaseStudioCaseId] = useState<string | undefined>(initialCaseId);
  const [projectHubSeq, setProjectHubSeq] = useState(0);
  const [globalQuery, setGlobalQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [completedLabIds, setCompletedLabIds] = useState<string[]>(() =>
    getCompletedLabIds(loadAllLabDodProgress())
  );
  const [quizAnswersByModule, setQuizAnswersByModule] = useState<
    Record<string, Record<string, number>>
  >(() => loadAllQuizAnswers());
  const [latestQuizByModule, setLatestQuizByModule] = useState<
    Record<string, WorkspaceQuizScoreSummary>
  >({});
  const [moduleStageById, setModuleStageById] = useState<
    Record<string, ModuleProgressStage>
  >({});
  const [confirmClear, setConfirmClear] = useState(false);
  const [exportedFeedback, setExportedFeedback] = useState(false);
  const [legacyImportPrompt, setLegacyImportPrompt] = useState(false);
  const [legacyImporting, setLegacyImporting] = useState(false);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);
  const [personalVaultItems, setPersonalVaultItems] = useState<PersonalVaultItem[]>(() =>
    loadLocalPersonalVault()
  );

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const scrollWorkspaceTop = useCallback(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const syncFromCloud = useCallback(async () => {
    if (!session) return;
    try {
      const cloud = await fetchWorkspaceCloudState();
      const localDraft = loadWorkspaceState();
      const localHasIncremental =
        Object.keys(localDraft.completedUnitIds).some((k) => !cloud.completedUnitIds[k]) ||
        Object.keys(localDraft.practiceNotes).some((k) => !cloud.practiceNotes[k]) ||
        Object.keys(localDraft.dodCheckedByUnit || {}).some(
          (k) => !(cloud.dodCheckedByUnit || {})[k]
        ) ||
        localDraft.customKbEntries.some(
          (e) => !cloud.customKbEntries.some((c) => c.id === e.id)
        );
      const cloudEmpty =
        Object.keys(cloud.completedUnitIds).length === 0 &&
        Object.keys(cloud.practiceNotes).length === 0 &&
        Object.keys(cloud.dodCheckedByUnit || {}).length === 0 &&
        cloud.customKbEntries.length === 0;

      // Freeze local draft when cloud is empty/missing local increments — never overwrite memory or localStorage.
      if (localHasIncremental && (cloudEmpty || localHasIncremental)) {
        setLegacyImportPrompt(true);
        return;
      }

      setWorkspaceState((prev) => ({
        ...prev,
        completedUnitIds: cloud.completedUnitIds,
        dodCheckedByUnit: cloud.dodCheckedByUnit,
        selectedPlanByModule: {
          ...prev.selectedPlanByModule,
          ...cloud.selectedPlanByModule,
        },
        practiceNotes: cloud.practiceNotes,
        customKbEntries: cloud.customKbEntries as CustomKnowledgeDraft[],
        verifiedSkills: cloud.verifiedSkills as Record<string, SkillVerificationRecord>,
        viewMode: isInstructorAuthorized ? prev.viewMode : "learner",
      }));

      const nextQuizAns: Record<string, Record<string, number>> = {};
      const nextLatestQuiz: Record<string, WorkspaceQuizScoreSummary> = {};
      for (const [modId, att] of Object.entries(cloud.latestQuizByModule)) {
        nextQuizAns[modId] = att.answers;
        nextLatestQuiz[modId] = {
          correctCount: att.correctCount,
          totalCount: att.totalCount,
          scorePct: att.scorePct,
        };
      }
      setQuizAnswersByModule((prev) => ({ ...prev, ...nextQuizAns }));
      setLatestQuizByModule(nextLatestQuiz);
      if (cloud.moduleStageById) {
        setModuleStageById(cloud.moduleStageById);
      }
    } catch {
      // Keep graceful state if cloud fetch transiently fails
    }
  }, [session, isInstructorAuthorized]);

  useEffect(() => {
    if (session) {
      void syncFromCloud();
    } else {
      setWorkspaceState((prev) =>
        prev.viewMode === "instructor" ? { ...prev, viewMode: "learner" } : prev
      );
    }
  }, [session, syncFromCloud]);

  useEffect(() => {
    if (initialModuleId) {
      setActiveModuleId(initialModuleId);
      setSubView("module");
    }
  }, [initialModuleId]);

  useEffect(() => {
    if (initialUnitId) {
      setActiveUnitId(initialUnitId);
    }
  }, [initialUnitId]);

  useEffect(() => {
    if (initialSubView) {
      setSubView(initialSubView);
    }
  }, [initialSubView]);

  useEffect(() => {
    if (initialVaultItemId) {
      setVaultInitialItemId(initialVaultItemId);
    }
  }, [initialVaultItemId]);

  const handleOpenKnowledgeBase = useCallback(
    (
      moduleCode?: string,
      initialSearch = "",
      section: KnowledgeSectionFilter = "all",
      track?: KnowledgeBaseTrack,
      highlightEntryId?: string
    ) => {
      setKbModuleFilter(moduleCode || "ALL");
      setKbInitialSearch(initialSearch);
      setKbInitialSection(section);
      setKbInitialTrack(track);
      setKbHighlightEntryId(highlightEntryId);
      setKbNavSeq((seq) => seq + 1);
      setSubView("knowledge");
      scrollWorkspaceTop();
    },
    [scrollWorkspaceTop]
  );

  useEffect(() => {
    const syncLocal = () => setPersonalVaultItems(loadLocalPersonalVault());
    const handleOpenKnowledgeEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<{ entryId?: string; moduleCode?: string }>;
      handleOpenKnowledgeBase(
        customEv.detail?.moduleCode,
        "",
        "all",
        undefined,
        customEv.detail?.entryId
      );
    };
    window.addEventListener(VAULT_UPDATED_EVENT, syncLocal);
    window.addEventListener("app:open-knowledge", handleOpenKnowledgeEvent);
    return () => {
      window.removeEventListener(VAULT_UPDATED_EVENT, syncLocal);
      window.removeEventListener("app:open-knowledge", handleOpenKnowledgeEvent);
    };
  }, [handleOpenKnowledgeBase]);

  useEffect(() => {
    if (!session) return;
    void fetchPersonalVaultItemsApi()
      .then((res) => {
        setPersonalVaultItems(mergeServerVaultWithLocal(res.items));
      })
      .catch(() => {});
  }, [session]);

  const searchResponse = useMemo(
    () =>
      searchCourseWorkspace(globalQuery, {
        customKbEntries: workspaceState.customKbEntries,
        personalVaultItems,
        includeInstructorMaterials:
          isInstructorAuthorized && workspaceState.viewMode === "instructor",
        limit: 16,
      }),
    [
      globalQuery,
      workspaceState.customKbEntries,
      personalVaultItems,
      workspaceState.viewMode,
      isInstructorAuthorized,
    ]
  );

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (!isEditingField && e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, []);

  useEffect(() => {
    const syncLabs = () => setCompletedLabIds(getCompletedLabIds(loadAllLabDodProgress()));
    const syncQuizzes = () => setQuizAnswersByModule(loadAllQuizAnswers());
    const handleStorage = () => {
      syncLabs();
      syncQuizzes();
    };
    window.addEventListener("course:lab-progress-updated", syncLabs);
    window.addEventListener("course:quiz-progress-updated", syncQuizzes);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("course:lab-progress-updated", syncLabs);
      window.removeEventListener("course:quiz-progress-updated", syncQuizzes);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const [noteSyncStatus, setNoteSyncStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const pendingNoteRef = useRef<Record<string, PracticeNoteRecord>>({});
  const noteTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const flushPracticeNoteRef = useRef<(unitId: string) => Promise<void>>(async () => {});

  // Flush pending debounced notes on unmount so edits are not lost.
  useEffect(() => {
    const timers = noteTimersRef.current;
    return () => {
      for (const unitId of Object.keys(timers)) {
        void flushPracticeNoteRef.current(unitId);
      }
    };
  }, []);

  const updateState = (updater: (prev: CourseWorkspaceState) => CourseWorkspaceState) => {
    setWorkspaceState((prev) => {
      const next = updater(prev);
      saveWorkspaceState(next);
      return next;
    });
  };

  const handleOpenModule = (moduleId: string, unitId?: string, planId?: string) => {
    setActiveModuleId(moduleId);
    setActiveUnitId(unitId);
    if (planId) {
      updateState((prev) => ({
        ...prev,
        selectedPlanByModule: { ...prev.selectedPlanByModule, [moduleId]: planId },
      }));
    }
    setModuleNavSeq((seq) => seq + 1);
    setSubView("module");
    scrollWorkspaceTop();
  };

  const handleOpenProjectHub = (
    tab: ProjectHubTab = "workspace",
    moduleId?: string,
    templateSlug?: string
  ) => {
    setProjectHubTab(tab);
    setProjectHubModuleId(moduleId);
    if (templateSlug !== undefined) {
      setProjectHubTemplateSlug(templateSlug);
    }
    setProjectHubSeq((seq) => seq + 1);
    setSubView("projects");
    scrollWorkspaceTop();
  };

  const handleOpenPersonalVault = (itemId?: string) => {
    if (itemId) {
      setVaultInitialItemId(itemId);
    }
    setSubView("vault");
    scrollWorkspaceTop();
  };

  const handleSelectSearchResult = (item: GlobalSearchResult) => {
    setSearchOpen(false);
    if (item.kind === "blog" && item.blogSlug) {
      window.dispatchEvent(
        new CustomEvent("app:open-blog-post", { detail: { slug: item.blogSlug } })
      );
      return;
    }
    if (item.kind === "custom-kb") {
      const targetVaultId = item.id.startsWith("vault-")
        ? item.id.slice("vault-".length)
        : undefined;
      handleOpenPersonalVault(targetVaultId);
      return;
    }
    if (item.kind === "module") {
      handleOpenModule(item.moduleId);
    } else if (item.kind === "unit") {
      handleOpenModule(item.moduleId, item.unitId);
    } else if (item.kind === "book") {
      handleOpenKnowledgeBase("ALL", item.kbQuery || globalQuery.trim(), "books", "engineering");
    } else if (item.kind === "runtime-kb") {
      handleOpenKnowledgeBase(
        item.moduleCode,
        item.kbQuery || globalQuery.trim(),
        "rules",
        "runtime-domain"
      );
    } else {
      handleOpenKnowledgeBase(
        item.moduleCode,
        item.kbQuery || globalQuery.trim(),
        item.kbSection || "all",
        item.kbTrack || "engineering"
      );
    }
  };

  const handleSelectPlan = (moduleId: string, planId: string) => {
    updateState((prev) => ({
      ...prev,
      selectedPlanByModule: { ...prev.selectedPlanByModule, [moduleId]: planId },
    }));
  };

  const handleApplyPlanPresetAll = (preset: "double" | "short" | "workshop" | "self") => {
    updateState((prev) => {
      const nextPlans = { ...prev.selectedPlanByModule };
      for (const mod of COURSE_MODULE_RECORDS) {
        const target =
          mod.deliveryPlans.find((p) => p.id.endsWith(`-plan-${preset}`)) ||
          mod.deliveryPlans[0];
        if (target) {
          nextPlans[mod.id] = target.id;
        }
      }
      return {
        ...prev,
        selectedPlanByModule: nextPlans,
      };
    });
  };

  const handleVisitUnit = useCallback((moduleId: string, unitId: string, planId: string) => {
    const now = new Date().toISOString().slice(0, 10);
    setWorkspaceState((prev) => {
      if (
        prev.lastVisited?.moduleId === moduleId &&
        prev.lastVisited?.unitId === unitId &&
        prev.lastVisited?.planId === planId
      ) {
        return prev;
      }
      const next = {
        ...prev,
        lastVisited: { moduleId, unitId, planId, updatedAt: now },
      };
      saveWorkspaceState(next);
      return next;
    });
  }, []);

  const resolveUnitContext = (unitId: string) => {
    for (const mod of COURSE_MODULE_RECORDS) {
      if (mod.units.some((u) => u.id === unitId)) {
        const planId =
          workspaceState.selectedPlanByModule[mod.id] || mod.deliveryPlans[0]?.id || `${mod.id}-plan-double`;
        return { moduleId: mod.id, planId };
      }
    }
    return { moduleId: activeModuleId, planId: `${activeModuleId}-plan-double` };
  };

  const handleToggleUnitComplete = (unitId: string) => {
    const nextCompleted = !workspaceState.completedUnitIds[unitId];
    updateState((prev) => ({
      ...prev,
      completedUnitIds: {
        ...prev.completedUnitIds,
        [unitId]: nextCompleted,
      },
    }));
    if (session) {
      const ctx = resolveUnitContext(unitId);
      void saveWorkspaceUnitProgress({
        moduleId: ctx.moduleId,
        unitId,
        planId: ctx.planId,
        completed: nextCompleted,
      });
    }
  };

  const handleToggleCriterion = (unitId: string, criterionText: string) => {
    const current = workspaceState.dodCheckedByUnit[unitId] || [];
    const nextList = current.includes(criterionText)
      ? current.filter((item) => item !== criterionText)
      : [...current, criterionText];
    updateState((prev) => ({
      ...prev,
      dodCheckedByUnit: {
        ...prev.dodCheckedByUnit,
        [unitId]: nextList,
      },
    }));
    if (session) {
      const ctx = resolveUnitContext(unitId);
      void saveWorkspaceUnitProgress({
        moduleId: ctx.moduleId,
        unitId,
        planId: ctx.planId,
        dodChecked: nextList,
      });
    }
  };

  const flushPracticeNote = async (unitId: string) => {
    const merged = pendingNoteRef.current[unitId];
    const timer = noteTimersRef.current[unitId];
    if (timer) clearTimeout(timer);
    delete noteTimersRef.current[unitId];
    if (!merged || !session) return;
    delete pendingNoteRef.current[unitId];
    const ctx = resolveUnitContext(unitId);
    try {
      await saveWorkspaceUnitProgress({
        moduleId: ctx.moduleId,
        unitId,
        planId: ctx.planId,
        artifactDraft: merged.artifactDraft,
        reflectionNote: merged.reflectionNote,
        selectedTransferTier: merged.selectedTransferTier ?? null,
      });
      if (Object.keys(pendingNoteRef.current).length === 0) setNoteSyncStatus("saved");
    } catch {
      setNoteSyncStatus("error");
    }
  };
  flushPracticeNoteRef.current = flushPracticeNote;

  const handleSavePracticeNote = (unitId: string, partial: Partial<PracticeNoteRecord>) => {
    const today = new Date().toISOString().slice(0, 10);
    const pending = pendingNoteRef.current[unitId];
    const existing = pending ||
      workspaceState.practiceNotes[unitId] || {
        artifactDraft: "",
        reflectionNote: "",
        updatedAt: today,
      };
    const merged: PracticeNoteRecord = {
      ...existing,
      ...partial,
      updatedAt: today,
      // User edits supersede any legacy-import marker on the cloud copy.
      untrustedLegacy: undefined,
    };
    updateState((prev) => ({
      ...prev,
      practiceNotes: {
        ...prev.practiceNotes,
        [unitId]: merged,
      },
    }));
    if (session) {
      // Local state is updated immediately; cloud write is debounced (600ms) per unit.
      pendingNoteRef.current[unitId] = merged;
      setNoteSyncStatus("saving");
      const prevTimer = noteTimersRef.current[unitId];
      if (prevTimer) clearTimeout(prevTimer);
      noteTimersRef.current[unitId] = setTimeout(() => {
        void flushPracticeNote(unitId);
      }, 600);
    }
  };

  const handleToggleViewMode = () => {
    if (!isInstructorAuthorized) return;
    updateState((prev) => ({
      ...prev,
      viewMode: prev.viewMode === "learner" ? "instructor" : "learner",
    }));
  };

  const handleImportLegacyDrafts = async () => {
    const localDraft = loadWorkspaceState();
    setLegacyImporting(true);
    try {
      const res = await importLegacyWorkspace({
        completedUnitIds: localDraft.completedUnitIds,
        dodCheckedByUnit: localDraft.dodCheckedByUnit,
        practiceNotes: localDraft.practiceNotes,
        customKbEntries: localDraft.customKbEntries,
      });
      setLegacyImportPrompt(false);
      setCloudNotice(
        `已导入 ${res.importedUnits} 条单元进度/草稿与 ${res.importedKb} 条个人知识到云端（草稿导入不直接授予技能认证）。`
      );
      await syncFromCloud();
    } catch (err) {
      setCloudNotice(err instanceof Error ? err.message : "导入历史草稿失败。");
    } finally {
      setLegacyImporting(false);
    }
  };

  const handleVerifySkill = (record: SkillVerificationRecord) => {
    updateState((prev) => ({
      ...prev,
      verifiedSkills: {
        ...prev.verifiedSkills,
        [record.skillId]: record,
      },
    }));
  };

  const handleExportMarkdown = async () => {
    const md = buildWorkspaceMarkdownExport(
      workspaceState,
      quizAnswersByModule,
      latestQuizByModule
    );
    try {
      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `aicoding-learning-export-${new Date().toISOString().slice(0, 10)}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setExportedFeedback(true);
      window.setTimeout(() => setExportedFeedback(false), 2000);
    } catch {
      try {
        await navigator.clipboard.writeText(md);
        setExportedFeedback(true);
        window.setTimeout(() => setExportedFeedback(false), 2000);
      } catch {
        setExportedFeedback(false);
      }
    }
  };

  const handleConfirmClearAll = () => {
    const fresh = clearAllCourseLearningData();
    setWorkspaceState(fresh);
    setQuizAnswersByModule({});
    setLatestQuizByModule({});
    setActiveModuleId("m1");
    setActiveUnitId(undefined);
    setConfirmClear(false);
    setSubView("catalog");
    scrollWorkspaceTop();
  };

  const activeModuleRecord = getModuleRecordById(activeModuleId);

  return (
    <div
      ref={scrollContainerRef}
      className="h-screen w-screen overflow-y-auto bg-[#F8FAFC] text-slate-900 custom-scrollbar"
    >
      {/* Sticky Course System Two-Tier Workbench Navigation */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-xl border-b border-slate-200">
        {/* Tier 1: Brand / Return Home + Global Search + Utility Controls */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            {onGoOfficialHome && (
              <button
                type="button"
                onClick={onGoOfficialHome}
                className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap text-slate-700 hover:text-slate-950 transition-colors"
                title="返回 Coding Everything 项目学院官网首页"
              >
                <Globe className="w-3.5 h-3.5 text-sky-600" />
                <span className="hidden sm:inline">返回官网</span>
              </button>
            )}
            <span className="text-sm font-semibold tracking-tight text-slate-900 whitespace-nowrap hidden md:inline">
              AI Coding 学习工作台
            </span>
          </div>

          {/* Center Global Search Bar */}
          <div ref={searchBoxRef} className="relative flex-1 min-w-[120px] max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              role="combobox"
              aria-expanded={searchOpen && globalQuery.trim().length > 0}
              aria-label="全局检索课程模块、单元内容与自定义知识库"
              value={globalQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setGlobalQuery(e.target.value);
                setHighlightedIdx(0);
                setSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setSearchOpen(false);
                  searchInputRef.current?.blur();
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setSearchOpen(true);
                  setHighlightedIdx((prev) =>
                    searchResponse.results.length > 0
                      ? (prev + 1) % searchResponse.results.length
                      : 0
                  );
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setSearchOpen(true);
                  setHighlightedIdx((prev) =>
                    searchResponse.results.length > 0
                      ? (prev - 1 + searchResponse.results.length) % searchResponse.results.length
                      : 0
                  );
                } else if (e.key === "Enter" && searchResponse.results.length > 0) {
                  e.preventDefault();
                  const picked =
                    searchResponse.results[highlightedIdx] || searchResponse.results[0];
                  if (picked) {
                    handleSelectSearchResult(picked);
                  }
                }
              }}
              placeholder="全局检索模块、单元、知识库..."
              className="w-full pl-9 pr-10 py-1.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
            />
            {globalQuery ? (
              <button
                type="button"
                onClick={() => {
                  setGlobalQuery("");
                  setHighlightedIdx(0);
                  searchInputRef.current?.focus();
                }}
                aria-label="清空全局搜索"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 pointer-events-none">
                /
              </span>
            )}

            {/* Global Search Results Dropdown */}
            {searchOpen && globalQuery.trim().length > 0 && (
              <div className="absolute left-0 top-full mt-2 w-[min(92vw,34rem)] max-h-[70vh] overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl z-50 custom-scrollbar">
                <div className="sticky top-0 px-3 py-2 bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                  <span>
                    命中 {searchResponse.totalCount} 条
                    {searchResponse.totalCount > searchResponse.results.length
                      ? `（展示前 ${searchResponse.results.length} 条）`
                      : ""}
                  </span>
                  <span className="tabular-nums">
                    专栏 {searchResponse.counts.blog} · 模块 {searchResponse.counts.module} · 单元{" "}
                    {searchResponse.counts.unit} · 我的库 {searchResponse.counts["custom-kb"]} · 工程{" "}
                    {searchResponse.counts["team-kb"]} · 运行时{" "}
                    {searchResponse.counts["runtime-kb"]} · 书籍 {searchResponse.counts.book}
                  </span>
                </div>

                {searchResponse.results.length === 0 ? (
                  <div className="p-5 text-center space-y-1 text-xs">
                    <div className="text-slate-900 font-medium">
                      未找到与 “{globalQuery.trim()}” 匹配的内容
                    </div>
                    <div className="text-slate-500">
                      可尝试搜索专栏文章、模块编号（如 M4）、工程关键词（如 Plan、MCP、DoD）、书名或个人知识库标题
                    </div>
                  </div>
                ) : (
                  <div className="p-1.5 space-y-1">
                    {searchResponse.results.map((item, idx) => {
                      const isHighlighted = idx === highlightedIdx;
                      const kindTone =
                        item.kind === "blog"
                          ? "text-amber-700 border-amber-200 bg-amber-50"
                          : item.kind === "module"
                          ? "text-sky-700 border-sky-200 bg-sky-50"
                          : item.kind === "custom-kb"
                          ? "text-sky-700 border-sky-200 bg-sky-50"
                          : item.kind === "runtime-kb"
                          ? "text-emerald-700 border-emerald-200 bg-emerald-50"
                          : item.kind === "team-kb"
                          ? "text-violet-700 border-violet-200 bg-violet-50"
                          : item.kind === "book"
                          ? "text-amber-700 border-amber-200 bg-amber-50"
                          : "text-slate-700 border-slate-200 bg-slate-50";

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setHighlightedIdx(idx)}
                          onClick={() => handleSelectSearchResult(item)}
                          className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                            isHighlighted
                              ? "bg-sky-50 border-sky-300"
                              : "bg-transparent border-transparent hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 leading-snug">
                              {item.title}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[10px] font-mono shrink-0 ${kindTone}`}
                            >
                              {SEARCH_KIND_LABELS[item.kind]}
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {item.subtitle}
                          </div>
                          <div className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                            {item.snippet}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Compact Workbench Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {isInstructorAuthorized && (
              <button
                type="button"
                onClick={handleToggleViewMode}
                className={`px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  workspaceState.viewMode === "instructor"
                    ? "bg-violet-50 border-violet-300 text-violet-800"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-100"
                }`}
              >
                {workspaceState.viewMode === "instructor" ? (
                  <>
                    <Eye className="w-3.5 h-3.5 text-violet-600" />
                    <span className="hidden xl:inline">教师视图</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                    <span className="hidden xl:inline">学员视图</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleExportMarkdown()}
              className={`px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                exportedFeedback
                  ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-100"
              }`}
              title="导出已保存的练习产物、复盘笔记与自定义知识条目为 Markdown"
            >
              {exportedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>已导出</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-sky-600" />
                  <span className="hidden xl:inline">导出 (.md)</span>
                </>
              )}
            </button>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                title="清除本地草稿"
                className="hidden sm:inline-flex p-1.5 xl:px-2.5 xl:py-1.5 rounded-md bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-xs text-slate-500 hover:text-rose-700 cursor-pointer items-center gap-1 whitespace-nowrap transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">清草稿</span>
              </button>
            ) : (
              <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-md px-2 py-1 text-xs">
                <span className="text-rose-700 whitespace-nowrap">确认清空？</span>
                <button
                  type="button"
                  onClick={handleConfirmClearAll}
                  className="px-2 py-0.5 rounded bg-rose-600 text-white font-semibold cursor-pointer whitespace-nowrap"
                >
                  确认
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 cursor-pointer whitespace-nowrap"
                >
                  取消
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                onSwitchToReveal({
                  moduleId: subView === "module" ? activeModuleId : undefined,
                })
              }
              className="px-2.5 py-1.5 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              title="切换至幻灯片演示模式"
            >
              <PresentationIcon className="w-3.5 h-3.5 text-sky-600" />
              <span className="hidden lg:inline">幻灯片</span>
            </button>

            {session ? (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onOpenBilling?.()}
                  className="px-2.5 py-1.5 rounded-md bg-slate-900 text-white hover:bg-sky-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                  title={
                    session.user.email.endsWith(".local") && session.user.phone
                      ? session.user.phone
                      : session.user.email
                  }
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>{hasPaidAccess ? "权益" : "订阅"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  aria-label="退出登录"
                  className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => window.dispatchEvent(new CustomEvent("app:open-register"))}
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-medium cursor-pointer disabled:opacity-50 whitespace-nowrap transition-colors"
                >
                  注册
                </button>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => window.dispatchEvent(new CustomEvent("app:open-login"))}
                  className="px-3 py-1.5 rounded-md bg-sky-600 text-white hover:bg-sky-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>登录解锁</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tier 2: Clean Single-Line Workbench View Switcher */}
        <div className="border-t border-slate-200 bg-slate-50/90">
          <nav
            aria-label="工作台功能导航"
            className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-5 overflow-x-auto h-10 text-xs"
          >
            <button
              type="button"
              onClick={() => setSubView("catalog")}
              className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subView === "catalog"
                  ? "text-sky-700 font-semibold"
                  : "text-slate-600 hover:text-slate-950 font-medium"
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>课程目录</span>
              {subView === "catalog" && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSubView("module")}
              className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subView === "module"
                  ? "text-sky-700 font-semibold"
                  : "text-slate-600 hover:text-slate-950 font-medium"
              }`}
            >
              <span>模块学习{activeModuleRecord ? ` (${activeModuleRecord.code})` : ""}</span>
              {subView === "module" && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSubView("cases")}
              title="Case Studio：4 大真实案例任务书、设计模式权衡与作品集授权"
              className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subView === "cases"
                  ? "text-sky-700 font-semibold"
                  : "text-slate-600 hover:text-slate-950 font-medium"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>案例工作室</span>
              {subView === "cases" && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSubView("diagnosis")}
              title="KeyMaster：个人学习诊断与考试错题档案（独立于课程测验）"
              className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subView === "diagnosis"
                  ? "text-sky-700 font-semibold"
                  : "text-slate-600 hover:text-slate-950 font-medium"
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>学习诊断</span>
              {subView === "diagnosis" && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-600" />
              )}
            </button>

            <span aria-hidden="true" className="h-3.5 w-px bg-slate-200 shrink-0" />

            <button
              type="button"
              onClick={() => setSubView("projects")}
              title="Project Studio：任务工作区、静态门禁、模拟 Eval 与 Tutor 诊断"
              className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subView === "projects"
                  ? "text-sky-700 font-semibold"
                  : "text-slate-600 hover:text-slate-950 font-medium"
              }`}
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>Project Studio</span>
              {subView === "projects" && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleOpenKnowledgeBase()}
              className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subView === "knowledge"
                  ? "text-sky-700 font-semibold"
                  : "text-slate-600 hover:text-slate-950 font-medium"
              }`}
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>教师课程知识库</span>
              {subView === "knowledge" && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setSubView("vault");
                scrollWorkspaceTop();
              }}
              className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subView === "vault"
                  ? "text-sky-700 font-semibold"
                  : "text-slate-600 hover:text-slate-950 font-medium"
              }`}
            >
              <NotebookPen className="w-3.5 h-3.5" />
              <span>我的知识库</span>
              {subView === "vault" && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-600" />
              )}
            </button>

            <span aria-hidden="true" className="h-3.5 w-px bg-slate-200 shrink-0" />

            <button
              type="button"
              onClick={() => setSubView("cohort")}
              className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subView === "cohort"
                  ? "text-sky-700 font-semibold"
                  : "text-slate-600 hover:text-slate-950 font-medium"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>直播带练与审校</span>
              {subView === "cohort" && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-600" />
              )}
            </button>

            {isInstructorAuthorized && (
              <button
                type="button"
                onClick={() => setSubView("instructor")}
                className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  subView === "instructor"
                    ? "text-violet-700 font-semibold"
                    : "text-violet-600 hover:text-violet-900 font-medium"
                }`}
              >
                <span>教师批改台</span>
                {subView === "instructor" && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-violet-600" />
                )}
              </button>
            )}

            {session?.isAdmin && (
              <button
                type="button"
                onClick={() => setSubView("admin")}
                className={`relative h-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  subView === "admin"
                    ? "text-amber-700 font-semibold"
                    : "text-amber-600 hover:text-amber-900 font-medium"
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>教务后台</span>
                {subView === "admin" && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-600" />
                )}
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Cloud Sync / Legacy LocalStorage Draft Migration Banner */}
      {(legacyImportPrompt || cloudNotice) && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3">
          <div className="p-3 rounded-xl border border-sky-200 bg-sky-50 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-sky-900">
              {cloudNotice ||
                "检测到您登录前在浏览器本地保存了练习笔记与单元进度，是否作为历史草稿导入当前云端账号？（导入草稿不自动授予测验成绩或技能认证）"}
            </span>
            <div className="flex items-center gap-2">
              {legacyImportPrompt && (
                <button
                  type="button"
                  disabled={legacyImporting}
                  onClick={() => void handleImportLegacyDrafts()}
                  className="px-3 py-1 rounded-lg bg-sky-600 text-white font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>{legacyImporting ? "导入中..." : "一键导入云端"}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setLegacyImportPrompt(false);
                  setCloudNotice(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 cursor-pointer"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub-view Router */}
      <main className="pb-12">
        <Suspense fallback={<SubViewFallback />}>
        {subView === "catalog" && (
          <CourseCatalogHome
            workspaceState={workspaceState}
            completedLabIds={completedLabIds}
            quizAnswersByModule={quizAnswersByModule}
            latestQuizByModule={latestQuizByModule}
            moduleStageById={moduleStageById}
            hasPaidAccess={hasPaidAccess}
            unlockedModuleIds={session?.unlockedModuleIds}
            isInstructorAuthorized={isInstructorAuthorized}
            onOpenBilling={onOpenBilling}
            onOpenProjects={() => handleOpenProjectHub("workspace")}
            onOpenCaseStudio={(caseId) => {
              setCaseStudioCaseId(caseId);
              setSubView("cases");
              scrollWorkspaceTop();
            }}
            onLaunchProjectTemplate={(slug, moduleId) =>
              handleOpenProjectHub("workspace", moduleId, slug)
            }
            onOpenModule={handleOpenModule}
            onApplyPlanPresetAll={handleApplyPlanPresetAll}
            onOpenKnowledgeBase={(modCode, track) =>
              handleOpenKnowledgeBase(modCode, "", "all", track)
            }
            onSwitchToReveal={onSwitchToReveal}
          />
        )}

        {subView === "cases" && (
          <CaseStudioPanel
            initialCaseId={caseStudioCaseId || initialCaseId}
            onOpenModule={handleOpenModule}
            onLaunchProjectTemplate={(slug, moduleId) =>
              handleOpenProjectHub("workspace", moduleId, slug)
            }
            onOpenDiagnosis={() => {
              setSubView("diagnosis");
              scrollWorkspaceTop();
            }}
            onOpenBilling={onOpenBilling}
          />
        )}

        {subView === "diagnosis" && (
          <KeyMasterDiagnosisPanel
            onOpenModule={handleOpenModule}
            onOpenBilling={onOpenBilling}
          />
        )}

        {subView === "projects" && (
          <ProjectWorkspacePanel
            initialTab={projectHubTab}
            initialModuleId={projectHubModuleId}
            initialTemplateSlug={projectHubTemplateSlug}
            navSeq={projectHubSeq}
            onOpenBilling={onOpenBilling}
            onOpenModule={handleOpenModule}
            onSwitchToReveal={onSwitchToReveal}
          />
        )}

        {subView === "module" && activeModuleRecord && (
          <ModuleLearningPage
            key={`${activeModuleRecord.id}-${moduleNavSeq}`}
            moduleRecord={activeModuleRecord}
            initialUnitId={activeUnitId}
            organContext={initialOrganContext}
            workspaceState={workspaceState}
            completedLabIds={completedLabIds}
            latestQuizSummary={latestQuizByModule[activeModuleRecord.id]}
            moduleStage={moduleStageById[activeModuleRecord.id]}
            hasPaidAccess={hasPaidAccess}
            unlockedModuleIds={session?.unlockedModuleIds}
            accessTier={session?.accessTier}
            isInstructorAuthorized={isInstructorAuthorized}
            isSignedIn={Boolean(session)}
            onOpenBilling={onOpenBilling}
            onRefreshCloudState={() => {
              void syncFromCloud();
              void refreshSession();
            }}
            onBackToCatalog={() => setSubView("catalog")}
            onOpenModule={(modId) => handleOpenModule(modId)}
            onSelectPlan={handleSelectPlan}
            onVisitUnit={handleVisitUnit}
            onToggleUnitComplete={handleToggleUnitComplete}
            onToggleCriterion={handleToggleCriterion}
            onSavePracticeNote={handleSavePracticeNote}
            noteSyncStatus={session ? noteSyncStatus : "idle"}
            onVerifySkill={handleVerifySkill}
            onToggleViewMode={handleToggleViewMode}
            onOpenKnowledgeBase={(modCode, track) =>
              handleOpenKnowledgeBase(modCode, "", "all", track)
            }
            onOpenPersonalVault={(itemId) => handleOpenPersonalVault(itemId)}
            onOpenProjectHub={handleOpenProjectHub}
            onSwitchToReveal={onSwitchToReveal}
            onScrollTop={scrollWorkspaceTop}
          />
        )}

        {subView === "knowledge" && (
          <CourseKnowledgeView
            key={`${kbInitialTrack || "auto"}-${kbModuleFilter}-${kbInitialSection}-${kbHighlightEntryId || ""}-${kbNavSeq}`}
            initialTrack={kbInitialTrack}
            initialModuleFilter={kbModuleFilter}
            initialSearchQuery={kbInitialSearch}
            initialSection={kbInitialSection}
            highlightEntryId={kbHighlightEntryId}
            currentModuleCode={
              COURSE_MODULE_RECORDS.find((m) => m.id === activeModuleId)?.code
            }
            onOpenPersonalVault={(itemId) => handleOpenPersonalVault(itemId)}
            onJumpToModule={(modId) => handleOpenModule(modId)}
            onOpenBookLab={() => onSwitchToReveal({ labId: "book-kb" })}
            onOpenRuntimeLab={(labId) => onSwitchToReveal({ labId })}
          />
        )}

        {subView === "vault" && (
          <PersonalVaultWorkspace
            initialItemId={vaultInitialItemId}
            onOpenModule={(modId, unitId) => handleOpenModule(modId, unitId)}
            onOpenKnowledgeBase={(modCode, entryId) =>
              handleOpenKnowledgeBase(modCode, "", "all", undefined, entryId)
            }
            onOpenProjectHub={(tab, modId) => handleOpenProjectHub(tab, modId)}
            onOpenBilling={onOpenBilling}
            onVaultItemsChanged={setPersonalVaultItems}
          />
        )}

        {subView === "cohort" && (
          <CohortLearnerPanel
            onOpenBilling={() => onOpenBilling?.()}
            onJumpToModule={(modId) => handleOpenModule(modId)}
          />
        )}

        {subView === "instructor" && (
          <InstructorCockpit
            onSwitchToReveal={onSwitchToReveal}
            onOpenModule={(modId) => handleOpenModule(modId)}
            onOpenProjects={(modId) => handleOpenProjectHub("workspace", modId)}
          />
        )}

        {subView === "admin" && <AdminConsole />}
        </Suspense>
      </main>
    </div>
  );
}
