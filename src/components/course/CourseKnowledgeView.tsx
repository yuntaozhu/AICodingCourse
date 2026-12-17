import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FlaskConical,
  NotebookPen,
  Search,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { isSafeExternalHttpUrl } from "@/lib/safeMarkdownUrl";
import StaffCrawlerReviewPanel from "@/components/course/kb/StaffCrawlerReviewPanel";
import {
  AI_BOOKS_KNOWLEDGE_BASE,
  BOOK_CATEGORY_LIST,
  deriveAutoTaxonomyTags,
  getBookGithubUrl,
  type BookCategory,
} from "@/data/aiBooksKnowledgeBase";
import {
  buildKnowledgeBaseMarkdownExport,
  buildRuntimeWorkshopMarkdownExport,
} from "@/data/courseWorkspaceStore";
import {
  loadLocalPersonalVault,
  type PersonalVaultItem,
} from "@/data/personalVaultStore";
import { saveVaultReference, VAULT_UPDATED_EVENT } from "@/lib/vaultClipClient";
import VaultQuickNotePopover from "@/components/course/VaultQuickNotePopover";
import {
  ENGINEERING_MODULE_CODES,
  KB_GOVERNANCE_RULES,
  KNOWLEDGE_CATEGORY_LABELS,
  KNOWLEDGE_STATUS_LABELS,
  searchEngineeringKnowledgeBase,
  type KnowledgeBaseTrack,
  type KnowledgeCategory,
  type KnowledgeModuleCode,
  type KnowledgeValidationStatus,
} from "@/data/teamKnowledgeBase";
import {
  RUNTIME_KB_WORKSHOP_RULES,
  RUNTIME_PIPELINE_STAGE_LABELS,
  RUNTIME_WORKSHOP_KNOWLEDGE_BASE,
  RUNTIME_WORKSHOP_MODULE_CODES,
  searchRuntimeKnowledgeBase,
  type RuntimePipelineStage,
} from "@/data/runtimeKnowledgeBase";
import {
  fetchApprovedKbAdditionsApi,
  fetchInstructorKbCandidatesApi,
  fetchInstructorKbUsageStatsApi,
  type TeacherKbCandidateItem,
} from "@/lib/apiClient";

function HighlightText({ text, query }: { text: string; query: string }) {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return <>{text}</>;
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, idx) =>
        tokens.some((t) => part.toLowerCase() === t) ? (
          <mark key={idx} className="bg-amber-200/80 text-slate-900 rounded px-0.5">
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}

function matchesAllTokens(haystack: string, query: string): boolean {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const lower = haystack.toLowerCase();
  return tokens.every((tok) => lower.includes(tok));
}

export type KnowledgeSectionFilter = "all" | "rules" | "books";

interface CourseKnowledgeViewProps {
  initialTrack?: KnowledgeBaseTrack;
  initialModuleFilter?: string;
  initialSearchQuery?: string;
  initialSection?: KnowledgeSectionFilter;
  highlightEntryId?: string;
  currentModuleCode?: string;
  onOpenPersonalVault?: (itemId?: string) => void;
  onJumpToModule: (moduleId: string) => void;
  onOpenBookLab?: () => void;
  onOpenRuntimeLab?: (labId: string) => void;
}

function inferDefaultTrack(
  initialTrack: KnowledgeBaseTrack | undefined,
  initialModuleFilter: string,
  initialSection: KnowledgeSectionFilter
): KnowledgeBaseTrack {
  if (initialTrack) return initialTrack;
  if (
    initialSection !== "books" &&
    RUNTIME_WORKSHOP_MODULE_CODES.includes(initialModuleFilter as KnowledgeModuleCode)
  ) {
    return "runtime-domain";
  }
  return "engineering";
}

export default function CourseKnowledgeView({
  initialTrack,
  initialModuleFilter = "ALL",
  initialSearchQuery = "",
  initialSection = "all",
  highlightEntryId,
  currentModuleCode,
  onOpenPersonalVault,
  onJumpToModule,
  onOpenBookLab,
  onOpenRuntimeLab,
}: CourseKnowledgeViewProps) {
  const { session } = useAuth();
  const isStaff = Boolean(session?.isAdmin || session?.isInstructorOrTa);
  const isHighlightInBook = Boolean(
    highlightEntryId && AI_BOOKS_KNOWLEDGE_BASE.some((b) => b.id === highlightEntryId)
  );
  const isHighlightInRuntime = Boolean(
    highlightEntryId &&
      RUNTIME_WORKSHOP_KNOWLEDGE_BASE.some((entry) => entry.id === highlightEntryId)
  );
  const resolvedInitialTrack = isHighlightInRuntime
    ? "runtime-domain"
    : isHighlightInBook
    ? "engineering"
    : inferDefaultTrack(initialTrack, initialModuleFilter, initialSection);

  const [activeTrack, setActiveTrack] = useState<KnowledgeBaseTrack>(resolvedInitialTrack);

  // 链路 A：教师权威工程知识库检索（TEAM_KNOWLEDGE_BASE + 已核验外链增补 + 78 册开源书库）
  const [engSectionFilter, setEngSectionFilter] = useState<KnowledgeSectionFilter>(
    isHighlightInBook ? "books" : initialSection
  );
  const [engModuleFilter, setEngModuleFilter] = useState<string>(
    resolvedInitialTrack === "engineering" &&
      ENGINEERING_MODULE_CODES.includes(initialModuleFilter as KnowledgeModuleCode)
      ? initialModuleFilter
      : "ALL"
  );
  const [engCategoryFilter, setEngCategoryFilter] = useState<KnowledgeCategory | "ALL">("ALL");
  const [engBookCategoryFilter, setEngBookCategoryFilter] = useState<BookCategory | "ALL">("ALL");
  const [engStatusFilter, setEngStatusFilter] = useState<KnowledgeValidationStatus | "ALL">("ALL");
  const [engSearchQuery, setEngSearchQuery] = useState(
    resolvedInitialTrack === "engineering" ? initialSearchQuery : ""
  );
  const [showAllBooks, setShowAllBooks] = useState(isHighlightInBook);
  const [savedVaultMap, setSavedVaultMap] = useState<Map<string, PersonalVaultItem>>(() => {
    const map = new Map<string, PersonalVaultItem>();
    for (const item of loadLocalPersonalVault()) {
      if (!item.archived && item.sourceType === "teacher_kb" && item.sourceId) {
        map.set(item.sourceId, item);
      }
    }
    return map;
  });
  const [quickNoteTarget, setQuickNoteTarget] = useState<{
    item: PersonalVaultItem;
    alreadyExisted: boolean;
  } | null>(null);
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(
    highlightEntryId || null
  );
  const [approvedAdditions, setApprovedAdditions] = useState<TeacherKbCandidateItem[]>([]);
  const [candidates, setCandidates] = useState<TeacherKbCandidateItem[]>([]);
  const [usageStats, setUsageStats] = useState<
    Record<string, { saveCount: number; questionCount: number }>
  >({});
  const [expandedSnippets, setExpandedSnippets] = useState<Set<string>>(() => new Set());
  const [debouncedEngQuery, setDebouncedEngQuery] = useState(
    resolvedInitialTrack === "engineering" ? initialSearchQuery : ""
  );

  // =========================================================================
  // 链路 B：Agent 运行时工作坊独立检索状态（RUNTIME_WORKSHOP_KNOWLEDGE_BASE 独占）
  // =========================================================================
  const [runtimeModuleFilter, setRuntimeModuleFilter] = useState<string>(
    resolvedInitialTrack === "runtime-domain" &&
      RUNTIME_WORKSHOP_MODULE_CODES.includes(initialModuleFilter as KnowledgeModuleCode)
      ? initialModuleFilter
      : "ALL"
  );
  const [runtimeStageFilter, setRuntimeStageFilter] = useState<RuntimePipelineStage | "ALL">("ALL");
  const [runtimeStatusFilter, setRuntimeStatusFilter] = useState<
    KnowledgeValidationStatus | "ALL"
  >("ALL");
  const [runtimeSearchQuery, setRuntimeSearchQuery] = useState(
    resolvedInitialTrack === "runtime-domain" ? initialSearchQuery : ""
  );
  const [debouncedRuntimeQuery, setDebouncedRuntimeQuery] = useState(
    resolvedInitialTrack === "runtime-domain" ? initialSearchQuery : ""
  );

  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedEngQuery(engSearchQuery), 150);
    return () => window.clearTimeout(t);
  }, [engSearchQuery]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedRuntimeQuery(runtimeSearchQuery), 150);
    return () => window.clearTimeout(t);
  }, [runtimeSearchQuery]);

  useEffect(() => {
    const refreshSavedMap = () => {
      const map = new Map<string, PersonalVaultItem>();
      for (const item of loadLocalPersonalVault()) {
        if (!item.archived && item.sourceType === "teacher_kb" && item.sourceId) {
          map.set(item.sourceId, item);
        }
      }
      setSavedVaultMap(map);
    };
    window.addEventListener(VAULT_UPDATED_EVENT, refreshSavedMap);
    return () => window.removeEventListener(VAULT_UPDATED_EVENT, refreshSavedMap);
  }, []);

  useEffect(() => {
    if (!highlightEntryId) return;
    const scrollTimer = window.setTimeout(() => {
      const el = document.querySelector(`[data-kb-entry-id="${highlightEntryId}"]`);
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 120);
    const clearTimer = window.setTimeout(() => {
      setActiveHighlightId((prev) => (prev === highlightEntryId ? null : prev));
    }, 2800);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [highlightEntryId]);

  useEffect(() => {
    void fetchApprovedKbAdditionsApi()
      .then((res) => setApprovedAdditions(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isStaff) return;
    void fetchInstructorKbCandidatesApi()
      .then((res) => setCandidates(res.items))
      .catch(() => {});
    void fetchInstructorKbUsageStatsApi()
      .then((res) => setUsageStats(res.stats))
      .catch(() => {});
  }, [isStaff]);

  // 独立检索管道（绝不混入 runtime-domain 条目）
  const normalizedEngQuery = debouncedEngQuery.trim().toLowerCase();

  const filteredEngineeringEntries = useMemo(
    () =>
      searchEngineeringKnowledgeBase({
        query: debouncedEngQuery,
        moduleFilter: engModuleFilter,
        categoryFilter: engCategoryFilter,
        statusFilter: engStatusFilter,
      }),
    [debouncedEngQuery, engModuleFilter, engCategoryFilter, engStatusFilter]
  );

  const filteredApprovedEngAdditions = useMemo(() => {
    return approvedAdditions.filter((item) => {
      if (item.targetTrack !== "engineering") return false;
      if (engModuleFilter !== "ALL" && !item.proposedModulesJson.includes(engModuleFilter)) {
        return false;
      }
      if (normalizedEngQuery) {
        const hay = `${item.title} ${item.extractedSummary} ${item.sourceUrl}`;
        if (!matchesAllTokens(hay, normalizedEngQuery)) return false;
      }
      return true;
    });
  }, [approvedAdditions, engModuleFilter, normalizedEngQuery]);

  const filteredApprovedRuntimeAdditions = useMemo(() => {
    return approvedAdditions.filter((item) => {
      if (item.targetTrack !== "runtime-domain") return false;
      if (runtimeModuleFilter !== "ALL" && !item.proposedModulesJson.includes(runtimeModuleFilter)) {
        return false;
      }
      if (debouncedRuntimeQuery.trim()) {
        const hay = `${item.title} ${item.extractedSummary} ${item.sourceUrl}`;
        if (!matchesAllTokens(hay, debouncedRuntimeQuery)) return false;
      }
      return true;
    });
  }, [approvedAdditions, runtimeModuleFilter, debouncedRuntimeQuery]);

  const filteredEngineeringBooks = useMemo(() => {
    return AI_BOOKS_KNOWLEDGE_BASE.filter((book) => {
      if (
        engModuleFilter !== "ALL" &&
        !book.targetModules.includes(engModuleFilter as KnowledgeModuleCode)
      ) {
        return false;
      }
      if (engBookCategoryFilter !== "ALL" && book.category !== engBookCategoryFilter) {
        return false;
      }
      if (normalizedEngQuery) {
        const haystack = `${book.title} ${book.authorOrSource} ${book.category} ${book.coreTakeaways} ${book.courseApplication} ${book.keywords.join(" ")} ${book.repoPath}`;
        if (!matchesAllTokens(haystack, normalizedEngQuery)) return false;
      }
      return true;
    });
  }, [engModuleFilter, engBookCategoryFilter, normalizedEngQuery]);

  // 运行时工坊独立检索管道
  const filteredRuntimeEntries = useMemo(
    () =>
      searchRuntimeKnowledgeBase({
        query: debouncedRuntimeQuery,
        moduleFilter: runtimeModuleFilter,
        stageFilter: runtimeStageFilter,
        statusFilter: runtimeStatusFilter,
      }),
    [debouncedRuntimeQuery, runtimeModuleFilter, runtimeStageFilter, runtimeStatusFilter]
  );

  const recommendedForCurrentModule = useMemo(() => {
    if (!currentModuleCode) return [];
    const code = currentModuleCode.toUpperCase();
    const engHits = searchEngineeringKnowledgeBase({ moduleFilter: code }).slice(0, 3);
    if (engHits.length > 0) return engHits.map((e) => ({ id: e.id, title: e.title, track: "engineering" as const }));
    const rtHits = searchRuntimeKnowledgeBase({ moduleFilter: code }).slice(0, 3);
    return rtHits.map((e) => ({ id: e.id, title: e.title, track: "runtime-domain" as const }));
  }, [currentModuleCode]);

  const toggleSnippetExpand = (id: string) => {
    setExpandedSnippets((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const triggerMarkdownDownload = (filename: string, md: string) => {
    try {
      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      void navigator.clipboard?.writeText(md);
    }
  };

  const handleSaveReferenceToVault = async (params: {
    key: string;
    title: string;
    moduleCode: string;
    tags: string[];
    sourceId: string;
    sourceTitle: string;
    sourceUrl: string;
    sourceVersion: string;
    sourceSnapshot: string;
  }) => {
    const existing = savedVaultMap.get(params.sourceId);
    if (existing) {
      onOpenPersonalVault?.(existing.id);
      return;
    }
    const res = await saveVaultReference(
      {
        idPrefix: "kb",
        title: params.title,
        entryKind: "clip",
        moduleCode: params.moduleCode || "M1",
        tags: params.tags,
        sourceType: "teacher_kb",
        sourceId: params.sourceId,
        sourceTitle: params.sourceTitle,
        sourceUrl: params.sourceUrl,
        sourceVersion: params.sourceVersion,
        sourceSnapshot: params.sourceSnapshot,
      },
      { isSignedIn: Boolean(session) }
    );
    setQuickNoteTarget({
      item: res.item,
      alreadyExisted: res.status === "already_exists",
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Authoritative Teacher KB Header & Dual-Track Switcher */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-mono text-slate-500">
              教师权威课程库（只读参考源）· 个人笔记与批注请前往「我的知识库」
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              教师课程知识库（工程协作规范 & Agent 运行规范）
            </h1>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0"
            role="tablist"
            aria-label="知识库分类切换"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === "engineering"}
              onClick={() => setActiveTrack("engineering")}
              className={`px-3.5 py-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                activeTrack === "engineering"
                  ? "bg-violet-50 border-violet-400 text-violet-950"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Terminal className="w-3.5 h-3.5 text-violet-700" />
                <span>写代码与协作规范（M1–M10）</span>
              </div>
              <div className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                工程规范 + 已核验外链 + {AI_BOOKS_KNOWLEDGE_BASE.length} 册开源书库
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === "runtime-domain"}
              onClick={() => setActiveTrack("runtime-domain")}
              className={`px-3.5 py-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                activeTrack === "runtime-domain"
                  ? "bg-emerald-50 border-emerald-400 text-emerald-950"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Cpu className="w-3.5 h-3.5 text-emerald-700" />
                <span>Agent 与 RAG 运行规范（M11–M13）</span>
              </div>
              <div className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                运行时检索、引用溯源与评测 ({RUNTIME_WORKSHOP_KNOWLEDGE_BASE.length} 项契约)
              </div>
            </button>
          </div>
        </div>

        {/* Current Module Quick-Start Recommendation */}
        {recommendedForCurrentModule.length > 0 && (
          <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-semibold text-sky-700 shrink-0">
              当前正在学 {currentModuleCode} · 本模块必读：
            </span>
            {recommendedForCurrentModule.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => {
                  setActiveTrack(rec.track);
                  setActiveHighlightId(rec.id);
                  window.setTimeout(() => {
                    const el = document.querySelector(`[data-kb-entry-id="${rec.id}"]`);
                    if (el instanceof HTMLElement) {
                      el.scrollIntoView({ behavior: "smooth", block: "center" });
                    }
                  }, 80);
                }}
                className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 font-medium cursor-pointer truncate max-w-xs"
              >
                {rec.title}
              </button>
            ))}
          </div>
        )}

        {/* Staff-only KB Crawler Ingestion & Review Panel */}
        {isStaff && (
          <StaffCrawlerReviewPanel
            candidates={candidates}
            onCandidatesChange={setCandidates}
            onApprovedRefresh={async () => {
              const approvedRes = await fetchApprovedKbAdditionsApi().catch(() => null);
              if (approvedRes) setApprovedAdditions(approvedRes.items);
            }}
          />
        )}
      </div>

      {/* =================================================================== */}
      {/* 链路 A 视图：教师权威研发工程知识库（只读引用，不可直接改写原文）      */}
      {/* =================================================================== */}
      {activeTrack === "engineering" ? (
        <div className="space-y-6" role="tabpanel" aria-label="链路 A 研发工程知识库">
          {/* Header & Engineering Governance Summary */}
          <div className="p-5 rounded-2xl bg-white border border-violet-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono text-violet-700 font-semibold">
                <BookMarked className="w-4 h-4 text-violet-700" />
                <span>
                  链路 A · 教师权威工程库 · 对应仓库 {KB_GOVERNANCE_RULES.repoRootPath} · 集成{" "}
                  {AI_BOOKS_KNOWLEDGE_BASE.length} 册 AI-pdf-books
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                开发期工程规范、外链更新增补与 AI-pdf-books 开源书库（只读）
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                此处内容为教师发布与审核的权威参考来源，学员不可直接改写原文；点击任意卡片的「引用保存到我的知识库」即可带来源版本快照存入个人库。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const summaryParts = [
                    "链路 A（教师权威研发工程知识库）",
                    engSectionFilter === "all"
                      ? "全部工程资产"
                      : engSectionFilter === "rules"
                      ? "仅工程规范"
                      : "仅 AI-pdf-books 书库",
                    engModuleFilter === "ALL" ? "全部工程模块" : `模块 ${engModuleFilter}`,
                    engCategoryFilter === "ALL"
                      ? "全部工程分类"
                      : KNOWLEDGE_CATEGORY_LABELS[engCategoryFilter],
                    engBookCategoryFilter === "ALL" ? "" : `书目分类 ${engBookCategoryFilter}`,
                    engStatusFilter === "ALL"
                      ? "全部核验态"
                      : KNOWLEDGE_STATUS_LABELS[engStatusFilter],
                    engSearchQuery.trim() ? `关键词 "${engSearchQuery.trim()}"` : "",
                  ].filter(Boolean);
                  const md = buildKnowledgeBaseMarkdownExport({
                    builtInEntries: engSectionFilter === "books" ? [] : filteredEngineeringEntries,
                    customEntries: [],
                    books: engSectionFilter === "rules" ? [] : filteredEngineeringBooks,
                    filterSummary: summaryParts.join(" · "),
                  });
                  triggerMarkdownDownload(
                    `AICodingCourse-教师工程知识库-${new Date().toISOString().slice(0, 10)}.md`,
                    md
                  );
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs sm:text-sm font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                title="仅导出链路 A 教师权威工程规范与参考书目"
              >
                <Download className="w-4 h-4 text-sky-700" />
                <span>导出工程知识 (.md)</span>
              </button>

              {onOpenPersonalVault && (
                <button
                  type="button"
                  onClick={() => onOpenPersonalVault()}
                  className="px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <NotebookPen className="w-4 h-4" />
                  <span>前往独立「我的知识库」管理个人笔记 →</span>
                </button>
              )}
            </div>
          </div>

          {/* Engineering Search & Filter Toolbar */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    {
                      id: "all",
                      label: `全部教师资产 (${filteredEngineeringEntries.length + filteredApprovedEngAdditions.length + filteredEngineeringBooks.length})`,
                    },
                    {
                      id: "rules",
                      label: `工程规范与增补 (${filteredEngineeringEntries.length + filteredApprovedEngAdditions.length})`,
                    },
                    {
                      id: "books",
                      label: `AI-pdf-books 书库 (${filteredEngineeringBooks.length} 册)`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setEngSectionFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                      engSectionFilter === tab.id
                        ? "bg-sky-700 text-white font-semibold"
                        : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <a
                  href="https://github.com/MinhNguyenDS/AI-pdf-books"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 inline-flex items-center gap-1"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                  <span>AI-pdf-books 源仓库</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                {onOpenBookLab && (
                  <button
                    type="button"
                    onClick={onOpenBookLab}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>进入 Lab 05 AI 备课台</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={engSearchQuery}
                  onChange={(e) => setEngSearchQuery(e.target.value)}
                  placeholder="在链路 A（工程规范 / .mdc / ADR / 书库）中检索..."
                  aria-label="搜索研发工程知识库条目"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                />
              </div>

              <select
                value={engModuleFilter}
                onChange={(e) => setEngModuleFilter(e.target.value)}
                aria-label="按工程模块过滤"
                className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs font-mono text-slate-800 cursor-pointer"
              >
                <option value="ALL">
                  全部工程模块 (M1–M10)
                </option>
                {ENGINEERING_MODULE_CODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              {engSectionFilter !== "books" && (
                <select
                  value={engCategoryFilter}
                  onChange={(e) =>
                    setEngCategoryFilter(e.target.value as KnowledgeCategory | "ALL")
                  }
                  aria-label="按工程知识类别过滤"
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-800 cursor-pointer"
                >
                  <option value="ALL">
                    全部 9 类工程知识
                  </option>
                  {(Object.keys(KNOWLEDGE_CATEGORY_LABELS) as KnowledgeCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {KNOWLEDGE_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              )}

              {engSectionFilter !== "rules" && (
                <select
                  value={engBookCategoryFilter}
                  onChange={(e) => setEngBookCategoryFilter(e.target.value as BookCategory | "ALL")}
                  aria-label="按书库分类过滤"
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-800 cursor-pointer"
                >
                  {BOOK_CATEGORY_LIST.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      书库：{cat.label}
                    </option>
                  ))}
                </select>
              )}

              {engSectionFilter !== "books" && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "ALL", label: "全部核验态" },
                      { id: "verified", label: "已验证" },
                      { id: "hypothesis", label: "待验证假设" },
                      { id: "deprecated", label: "已废弃实践" },
                    ] as const
                  ).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setEngStatusFilter(s.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer transition-colors whitespace-nowrap ${
                        engStatusFilter === s.id
                          ? "bg-slate-900 text-white font-semibold"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}

              <span className="ml-auto text-xs font-mono text-slate-500 tabular-nums">
                工程规范 {filteredEngineeringEntries.length} · 外链增补{" "}
                {filteredApprovedEngAdditions.length} · 书籍 {filteredEngineeringBooks.length}
              </span>
            </div>
          </div>

          {/* Approved Teacher Crawler Additions (Link A) */}
          {engSectionFilter !== "books" && filteredApprovedEngAdditions.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-sky-700">
                教师审校发布 · 外部工程参考增补（{filteredApprovedEngAdditions.length} 条）
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredApprovedEngAdditions.map((item) => {
                  const sourceId = `kb-add-${item.id}`;
                  const isSaved = savedVaultMap.has(sourceId);
                  const isHighlighted = activeHighlightId === sourceId;
                  return (
                  <article
                    key={item.id}
                    data-kb-entry-id={sourceId}
                    className={`p-4 rounded-2xl bg-white border shadow-sm flex flex-col justify-between gap-3 transition-all ${
                      isHighlighted
                        ? "border-sky-500 ring-2 ring-sky-200"
                        : "border-sky-200"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-sky-700">
                        <span>
                          外链审校增补 · {item.proposedModulesJson.join("/")} · {item.versionTag}
                        </span>
                        <span className="text-emerald-700">已核验发布</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.extractedSummary}
                      </p>
                      {isSafeExternalHttpUrl(item.sourceUrl) ? (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-mono text-slate-500 hover:text-sky-700 inline-flex items-center gap-1"
                        >
                          <span className="truncate">{item.sourceUrl}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-[11px] font-mono text-slate-400 truncate">
                          来源链接不可用
                        </span>
                      )}
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          void handleSaveReferenceToVault({
                            key: `add-${item.id}`,
                            title: item.title,
                            moduleCode: item.proposedModulesJson[0] || "M1",
                            tags: ["教师增补", ...item.proposedModulesJson.slice(0, 2)],
                            sourceId: `kb-add-${item.id}`,
                            sourceTitle: item.title,
                            sourceUrl: item.sourceUrl,
                            sourceVersion: item.versionTag,
                            sourceSnapshot: `${item.extractedSummary}\n\n来源：${item.sourceUrl}`,
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                          isSaved
                            ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800 font-medium"
                            : "bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-700"
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                            <span>已在我的知识库 · 查看</span>
                          </>
                        ) : (
                          <>
                            <NotebookPen className="w-3.5 h-3.5" />
                            <span>引用保存到我的知识库</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Built-in Engineering Team KB Grid */}
          {engSectionFilter !== "books" && filteredEngineeringEntries.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-violet-800">
                  内置团队研发工程规范与踩坑档案（{filteredEngineeringEntries.length} 条）
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEngineeringEntries.map((entry) => {
                  const statusTone =
                    entry.validationStatus === "deprecated"
                      ? "text-rose-700"
                      : entry.validationStatus === "hypothesis"
                      ? "text-amber-700"
                      : "text-emerald-700";

                  const isSaved = savedVaultMap.has(entry.id);
                  const isHighlighted = activeHighlightId === entry.id;

                  return (
                    <article
                      key={entry.id}
                      data-kb-entry-id={entry.id}
                      className={`p-4 rounded-2xl border shadow-sm flex flex-col justify-between gap-3 transition-all ${
                        isHighlighted
                          ? "bg-sky-50/40 border-sky-500 ring-2 ring-sky-200"
                          : entry.validationStatus === "deprecated"
                          ? "bg-rose-50 border-rose-200"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                          <span className="text-violet-700 font-semibold">
                            链路 A 工程 KB · {entry.modules.join("/")} ·{" "}
                            {KNOWLEDGE_CATEGORY_LABELS[entry.category]} · {entry.version}
                          </span>
                          <span className={`inline-flex items-center gap-1 ${statusTone}`}>
                            {entry.validationStatus === "verified" ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : entry.validationStatus === "hypothesis" ? (
                              <FlaskConical className="w-3.5 h-3.5" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5" />
                            )}
                            <span>{KNOWLEDGE_STATUS_LABELS[entry.validationStatus]}</span>
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 leading-snug">
                          <HighlightText text={entry.title} query={debouncedEngQuery} />
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          <HighlightText text={entry.summary} query={debouncedEngQuery} />
                        </p>

                        {isStaff && usageStats[entry.id] && (
                          <div className="text-[11px] font-mono text-sky-700 bg-sky-50 border border-sky-200 rounded-lg px-2 py-1 inline-flex items-center gap-2">
                            <span>学情：{usageStats[entry.id].saveCount} 人收藏</span>
                            {usageStats[entry.id].questionCount > 0 && (
                              <span className="text-amber-700">
                                · {usageStats[entry.id].questionCount} 条待解疑问
                              </span>
                            )}
                          </div>
                        )}

                        <div className="text-[11px] text-slate-500 space-y-1">
                          <div>
                            <span className="text-slate-700 font-medium">适用范围：</span>
                            {entry.scope}
                          </div>
                          <div>
                            <span className="text-slate-700 font-medium">来源与维护：</span>
                            {entry.source} · {entry.owner} · 更新 {entry.updatedAt}
                          </div>
                          <div
                            className={
                              entry.validationStatus === "deprecated"
                                ? "text-rose-700"
                                : "text-amber-700"
                            }
                          >
                            <span className="font-medium">注意与警示：</span>
                            {entry.antiPatternOrWarning}
                          </div>
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={() => toggleSnippetExpand(entry.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-600 hover:text-sky-700 cursor-pointer"
                          >
                            {expandedSnippets.has(entry.id) ? (
                              <>
                                <ChevronUp className="w-3.5 h-3.5" />
                                <span>收起代码/规则模板</span>
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3.5 h-3.5" />
                                <span>展开代码/规则模板</span>
                              </>
                            )}
                          </button>
                          {expandedSnippets.has(entry.id) && (
                            <pre className="mt-1.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-800 whitespace-pre-wrap leading-relaxed">
                              {entry.copyableSnippet}
                            </pre>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {entry.modules.map((mod) => (
                            <button
                              key={mod}
                              type="button"
                              onClick={() => onJumpToModule(mod.toLowerCase())}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-sky-700 hover:text-white font-mono text-[11px] text-slate-800 transition-colors cursor-pointer"
                            >
                              打开 {mod}
                            </button>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void handleSaveReferenceToVault({
                                key: entry.id,
                                title: entry.title,
                                moduleCode: entry.modules[0] || "M1",
                                tags: [KNOWLEDGE_CATEGORY_LABELS[entry.category], ...entry.modules.slice(0, 2)],
                                sourceId: entry.id,
                                sourceTitle: entry.title,
                                sourceUrl: `/app?view=knowledge&entry=${entry.id}`,
                                sourceVersion: entry.version,
                                sourceSnapshot: `${entry.summary}\n\n适用场景：${entry.whenToUse}\n避坑警告：${entry.antiPatternOrWarning}`,
                              })
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs cursor-pointer whitespace-nowrap ${
                              isSaved
                                ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800 font-medium"
                                : "bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-700"
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-700" />
                                <span>已在我的知识库 · 查看</span>
                              </>
                            ) : (
                              <>
                                <NotebookPen className="w-3.5 h-3.5" />
                                <span>引用保存到我的知识库</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCopyText(entry.id, entry.copyableSnippet)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs text-slate-800 cursor-pointer whitespace-nowrap"
                          >
                            {copiedId === entry.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-700" />
                                <span>已复制</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-sky-700" />
                                <span>复制内容</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* AI-pdf-books Repository Library (Strictly Link A) */}
          {engSectionFilter !== "rules" &&
            filteredEngineeringBooks.length > 0 &&
            (() => {
              const isFiltered =
                Boolean(normalizedEngQuery) ||
                engModuleFilter !== "ALL" ||
                engBookCategoryFilter !== "ALL" ||
                showAllBooks;
              const visibleBooks = isFiltered
                ? filteredEngineeringBooks
                : filteredEngineeringBooks.slice(0, 18);

              return (
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <h3 className="text-sm font-semibold text-amber-800 flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-amber-700" />
                        <span>
                          AI-pdf-books 开源电子书与论文参考库（当前匹配{" "}
                          {filteredEngineeringBooks.length} / {AI_BOOKS_KNOWLEDGE_BASE.length} 册）
                        </span>
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        归属链路 A 研发工程备课参考，索引 GitHub MinhNguyenDS/AI-pdf-books 全量 73 册 PDF 专著及 5 篇前沿指南。
                      </p>
                    </div>
                    {!isFiltered && filteredEngineeringBooks.length > 18 && (
                      <button
                        type="button"
                        onClick={() => setShowAllBooks(true)}
                        className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs text-amber-800 cursor-pointer"
                      >
                        展开全部 {filteredEngineeringBooks.length} 册书目
                      </button>
                    )}
                    {showAllBooks &&
                      !normalizedEngQuery &&
                      engModuleFilter === "ALL" &&
                      engBookCategoryFilter === "ALL" && (
                        <button
                          type="button"
                          onClick={() => setShowAllBooks(false)}
                          className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs text-slate-700 cursor-pointer"
                        >
                          收起至前 18 册
                        </button>
                      )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleBooks.map((book) => {
                      const autoTags = deriveAutoTaxonomyTags(book);
                      const bookUrl = getBookGithubUrl(book);
                      const isRepoBook =
                        !book.externalUrl &&
                        !book.repoPath.startsWith("assets/") &&
                        !book.repoPath.startsWith("external/");

                      const isSaved = savedVaultMap.has(book.id);
                      const isHighlighted = activeHighlightId === book.id;

                      return (
                        <article
                          key={book.id}
                          data-kb-entry-id={book.id}
                          className={`p-4 rounded-2xl bg-white border shadow-sm transition-all flex flex-col justify-between gap-3 ${
                            isHighlighted
                              ? "border-sky-500 ring-2 ring-sky-200"
                              : "border-amber-200 hover:border-amber-300"
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-mono tabular-nums">
                              <span className="text-amber-700 font-semibold">{book.category}</span>
                              <span className="text-slate-500">
                                {isRepoBook ? "AI-pdf-books" : "前沿精选"} · {book.sizeMB.toFixed(1)} MB
                              </span>
                            </div>

                            <div>
                              <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                {book.title}
                              </h4>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {book.authorOrSource}
                              </div>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed">
                              {book.coreTakeaways}
                            </p>

                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-700 leading-relaxed">
                              <span className="text-sky-700 font-medium">课程应用：</span>
                              {book.courseApplication}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-600">
                              {autoTags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-1">
                              {book.targetModules.slice(0, 3).map((mod) => (
                                <button
                                  key={mod}
                                  type="button"
                                  onClick={() => onJumpToModule(mod.toLowerCase())}
                                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-sky-700 hover:text-white font-mono text-[11px] text-slate-800 transition-colors cursor-pointer"
                                >
                                  {mod}
                                </button>
                              ))}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleSaveReferenceToVault({
                                    key: book.id,
                                    title: `书目笔记 · ${book.title}`,
                                    moduleCode:
                                      book.targetModules.find((m) =>
                                        ENGINEERING_MODULE_CODES.includes(m)
                                      ) || "M8",
                                    tags: ["AI-pdf-books", book.category],
                                    sourceId: book.id,
                                    sourceTitle: `${book.title} (${book.authorOrSource})`,
                                    sourceUrl: bookUrl,
                                    sourceVersion: "v1.0",
                                    sourceSnapshot: [
                                      `来源：${bookUrl}`,
                                      `核心要点：${book.coreTakeaways}`,
                                      `课程应用：${book.courseApplication}`,
                                      `关键词：${book.keywords.join(", ")}`,
                                    ].join("\n"),
                                  })
                                }
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] cursor-pointer whitespace-nowrap ${
                                  isSaved
                                    ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800 font-medium"
                                    : "bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-700"
                                }`}
                                title={isSaved ? "点击在我的知识库中查看" : "引用保存到我的知识库"}
                              >
                                {isSaved ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-700" />
                                    <span>已在我的库</span>
                                  </>
                                ) : (
                                  <>
                                    <NotebookPen className="w-3 h-3" />
                                    <span>存入我的知识库</span>
                                  </>
                                )}
                              </button>

                              {isSafeExternalHttpUrl(bookUrl) ? (
                                <a
                                  href={bookUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[11px] text-amber-800"
                                >
                                  <span>PDF</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : null}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })()}

          {((engSectionFilter === "rules" &&
            filteredEngineeringEntries.length === 0 &&
            filteredApprovedEngAdditions.length === 0) ||
            (engSectionFilter === "books" && filteredEngineeringBooks.length === 0) ||
            (engSectionFilter === "all" &&
              filteredEngineeringEntries.length === 0 &&
              filteredApprovedEngAdditions.length === 0 &&
              filteredEngineeringBooks.length === 0)) && (
            <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900">
                链路 A（研发工程知识库）当前筛选条件下暂无匹配内容
              </div>
              <p className="text-xs text-slate-600">
                可尝试清除搜索关键词，或将工程模块、分类、书库类别与核验状态恢复为“全部”。
              </p>
              <button
                type="button"
                onClick={() => {
                  setEngSectionFilter("all");
                  setEngModuleFilter("ALL");
                  setEngCategoryFilter("ALL");
                  setEngBookCategoryFilter("ALL");
                  setEngStatusFilter("ALL");
                  setEngSearchQuery("");
                }}
                className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold text-xs cursor-pointer"
              >
                重置链路 A 筛选条件
              </button>
            </div>
          )}
        </div>
      ) : (
        /* =================================================================== */
        /* 链路 B 视图：Agent 运行时领域知识库工坊独立检索链路                   */
        /* =================================================================== */
        <div className="space-y-6" role="tabpanel" aria-label="链路 B Agent 运行时工作坊">
          {/* Runtime Workshop Header & Strict Separation Boundary */}
          <div className="p-5 rounded-2xl bg-white border border-emerald-200 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 font-semibold">
                  <Cpu className="w-4 h-4" />
                  <span>
                    链路 B · Agent 运行时工作坊 · 对应骨架 {RUNTIME_KB_WORKSHOP_RULES.repoRootPath}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  运行时领域知识库工坊：ACL 过滤、混合检索、引用溯源与双层 Eval
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                  {RUNTIME_KB_WORKSHOP_RULES.separationBoundary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const summaryParts = [
                      "链路 B（Agent 运行时工作坊）",
                      runtimeModuleFilter === "ALL"
                        ? "全部 Agent 模块 (M11–M13-Eng)"
                        : `模块 ${runtimeModuleFilter}`,
                      runtimeStageFilter === "ALL"
                        ? "全部 6 步管线阶段"
                        : RUNTIME_PIPELINE_STAGE_LABELS[runtimeStageFilter],
                      runtimeStatusFilter === "ALL"
                        ? "全部核验态"
                        : KNOWLEDGE_STATUS_LABELS[runtimeStatusFilter],
                      runtimeSearchQuery.trim() ? `关键词 "${runtimeSearchQuery.trim()}"` : "",
                    ].filter(Boolean);
                    const md = buildRuntimeWorkshopMarkdownExport({
                      runtimeEntries: filteredRuntimeEntries,
                      filterSummary: summaryParts.join(" · "),
                    });
                    triggerMarkdownDownload(
                      `AICodingCourse-运行时工作坊规范-${new Date().toISOString().slice(0, 10)}.md`,
                      md
                    );
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>导出运行时契约 (.md)</span>
                </button>
              </div>
            </div>

            {/* 6-Step Runtime Pipeline Strip + Interactive Lab Launchers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {RUNTIME_KB_WORKSHOP_RULES.pipelineSteps.map((stepText, idx) => (
                <div
                  key={stepText}
                  className="px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-slate-700 flex items-center gap-2"
                >
                  <span className="w-5 h-5 rounded-md bg-emerald-700 text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{stepText}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 text-xs">
              <span className="text-amber-800 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{RUNTIME_KB_WORKSHOP_RULES.simulationNotice}</span>
              </span>

              {onOpenRuntimeLab && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenRuntimeLab("runtime-kb-rag")}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-medium cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Lab 18 运行时 KB 工坊</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRuntimeLab("agent-workflow-sim")}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-medium cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Lab 19 状态机沙盘</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRuntimeLab("gov-trajectory-eval")}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-medium cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Lab 20 治理轨迹评测</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Runtime Workshop Independent Search & Stage Filters */}
          <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-emerald-700 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={runtimeSearchQuery}
                  onChange={(e) => setRuntimeSearchQuery(e.target.value)}
                  placeholder="在链路 B（ACL 过滤 / Citation Grounding / Tombstone / Dual Eval）中检索..."
                  aria-label="搜索运行时工作坊契约"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <select
                value={runtimeModuleFilter}
                onChange={(e) => setRuntimeModuleFilter(e.target.value)}
                aria-label="按 Agent 模块过滤"
                className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs font-mono text-slate-800 cursor-pointer"
              >
                <option value="ALL">
                  全部 Agent 模块 (M11–M13-Eng)
                </option>
                {RUNTIME_WORKSHOP_MODULE_CODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={runtimeStageFilter}
                onChange={(e) =>
                  setRuntimeStageFilter(e.target.value as RuntimePipelineStage | "ALL")
                }
                aria-label="按运行时管线阶段过滤"
                className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-800 cursor-pointer"
              >
                <option value="ALL">
                  全部 6 个运行时阶段
                </option>
                {(Object.keys(RUNTIME_PIPELINE_STAGE_LABELS) as RuntimePipelineStage[]).map(
                  (stage) => (
                    <option key={stage} value={stage}>
                      {RUNTIME_PIPELINE_STAGE_LABELS[stage]}
                    </option>
                  )
                )}
              </select>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "ALL", label: "全部状态" },
                    { id: "verified", label: "已验证" },
                    { id: "hypothesis", label: "待验证" },
                    { id: "deprecated", label: "已淘汰" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setRuntimeStatusFilter(s.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer transition-colors whitespace-nowrap ${
                      runtimeStatusFilter === s.id
                        ? "bg-emerald-700 text-white font-semibold"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <span className="ml-auto text-xs font-mono text-emerald-700 font-semibold tabular-nums">
                运行时契约 {filteredRuntimeEntries.length} /{" "}
                {RUNTIME_WORKSHOP_KNOWLEDGE_BASE.length}
              </span>
            </div>
          </div>

          {/* Runtime Workshop Entries Grid */}
          {filteredRuntimeEntries.length > 0 ? (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRuntimeEntries.map((entry) => {
                const isSaved = savedVaultMap.has(entry.id);
                const isHighlighted = activeHighlightId === entry.id;
                return (
                <article
                  key={entry.id}
                  data-kb-entry-id={entry.id}
                  className={`p-4 rounded-2xl bg-white border shadow-sm flex flex-col justify-between gap-3 transition-all ${
                    isHighlighted
                      ? "border-sky-500 ring-2 ring-sky-200"
                      : "border-slate-200"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                      <span className="text-emerald-700 font-semibold">
                        链路 B 运行时工作坊 · {RUNTIME_PIPELINE_STAGE_LABELS[entry.pipelineStage]} ·{" "}
                        {entry.modules.join("/")}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{KNOWLEDGE_STATUS_LABELS[entry.validationStatus]}</span>
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      <HighlightText text={entry.title} query={debouncedRuntimeQuery} />
                    </h3>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <HighlightText text={entry.summary} query={debouncedRuntimeQuery} />
                    </p>

                    {isStaff && usageStats[entry.id] && (
                      <div className="text-[11px] font-mono text-sky-700 bg-sky-50 border border-sky-200 rounded-lg px-2 py-1 inline-flex items-center gap-2">
                        <span>学情：{usageStats[entry.id].saveCount} 人收藏</span>
                        {usageStats[entry.id].questionCount > 0 && (
                          <span className="text-amber-700">
                            · {usageStats[entry.id].questionCount} 条待解疑问
                          </span>
                        )}
                      </div>
                    )}

                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900">
                      <span className="font-semibold text-emerald-800">客观验收门禁：</span>
                      {entry.evalGate}
                    </div>

                    <div className="text-[11px] text-slate-600 space-y-1">
                      <div>
                        <span className="text-slate-800 font-medium">适用场景：</span>
                        {entry.scope}
                      </div>
                      <div>
                        <span className="text-slate-800 font-medium">参考实现：</span>
                        <code className="text-slate-800 bg-slate-100 px-1 py-0.5 rounded">{entry.repoPath}</code> · {entry.owner} ·
                        更新 {entry.updatedAt}
                      </div>
                      <div className="text-amber-800">
                        <span className="font-medium">风险边界：</span>
                        {entry.antiPatternOrWarning}
                      </div>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => toggleSnippetExpand(entry.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-600 hover:text-emerald-700 cursor-pointer"
                      >
                        {expandedSnippets.has(entry.id) ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span>收起契约模板</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>展开契约模板</span>
                          </>
                        )}
                      </button>
                      {expandedSnippets.has(entry.id) && (
                        <pre className="mt-1.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-800 whitespace-pre-wrap leading-relaxed">
                          {entry.copyableSnippet}
                        </pre>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {entry.modules.map((mod) => (
                        <button
                          key={mod}
                          type="button"
                          onClick={() => onJumpToModule(mod.toLowerCase())}
                          className="px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-700 hover:text-white font-mono text-[11px] text-emerald-800 transition-colors cursor-pointer"
                        >
                          打开 {mod}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void handleSaveReferenceToVault({
                            key: entry.id,
                            title: entry.title,
                            moduleCode: entry.modules[0] || "M11",
                            tags: ["运行时工作坊", RUNTIME_PIPELINE_STAGE_LABELS[entry.pipelineStage]],
                            sourceId: entry.id,
                            sourceTitle: entry.title,
                            sourceUrl: `/app?view=knowledge&entry=${entry.id}`,
                            sourceVersion: entry.version,
                            sourceSnapshot: `${entry.summary}\n\n适用场景：${entry.whenToUse}\n验收门禁：${entry.evalGate}`,
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap ${
                          isSaved
                            ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800"
                            : "bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-800"
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                            <span>已在我的知识库 · 查看</span>
                          </>
                        ) : (
                          <>
                            <NotebookPen className="w-3.5 h-3.5" />
                            <span>引用保存到我的知识库</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyText(entry.id, entry.copyableSnippet)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs text-slate-800 cursor-pointer whitespace-nowrap"
                      >
                        {copiedId === entry.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                            <span>已复制</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-emerald-700" />
                            <span>复制契约</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
                );
              })}
              {filteredApprovedRuntimeAdditions.map((item) => {
                const sourceId = `kb-add-${item.id}`;
                const isSaved = savedVaultMap.has(sourceId);
                const isHighlighted = activeHighlightId === sourceId;
                return (
                <article
                  key={`rt-add-${item.id}`}
                  data-kb-entry-id={sourceId}
                  className={`p-4 rounded-2xl bg-white border shadow-sm flex flex-col justify-between gap-3 transition-all ${
                    isHighlighted
                      ? "border-sky-500 ring-2 ring-sky-200"
                      : "border-emerald-200"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-emerald-700 font-semibold">
                      <span>
                        外链审校增补 · {item.proposedModulesJson.join("/")} · {item.versionTag}
                      </span>
                      <span>已核验发布</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h3>
                    <p className="text-xs text-slate-700 leading-relaxed">{item.extractedSummary}</p>
                    {isSafeExternalHttpUrl(item.sourceUrl) ? (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-mono text-slate-600 hover:text-emerald-700 inline-flex items-center gap-1"
                      >
                        <span className="truncate">{item.sourceUrl}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-[11px] font-mono text-slate-400 truncate">
                        来源链接不可用
                      </span>
                    )}
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        void handleSaveReferenceToVault({
                          key: `rt-add-${item.id}`,
                          title: item.title,
                          moduleCode: item.proposedModulesJson[0] || "M12",
                          tags: ["运行时增补", ...item.proposedModulesJson.slice(0, 2)],
                          sourceId: `kb-add-${item.id}`,
                          sourceTitle: item.title,
                          sourceUrl: item.sourceUrl,
                          sourceVersion: item.versionTag,
                          sourceSnapshot: `${item.extractedSummary}\n\n来源：${item.sourceUrl}`,
                        })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap ${
                        isSaved
                          ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800"
                          : "bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-800"
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>已在我的知识库 · 查看</span>
                        </>
                      ) : (
                        <>
                          <NotebookPen className="w-3.5 h-3.5" />
                          <span>引用保存到我的知识库</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
                );
              })}
            </section>
          ) : (
            <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900">
                链路 B（Agent 运行时工作坊）当前筛选条件下暂无匹配契约
              </div>
              <p className="text-xs text-slate-600">
                可尝试清空搜索词，或将模块、运行时管线阶段与核验状态恢复为“全部”。
              </p>
              <button
                type="button"
                onClick={() => {
                  setRuntimeModuleFilter("ALL");
                  setRuntimeStageFilter("ALL");
                  setRuntimeStatusFilter("ALL");
                  setRuntimeSearchQuery("");
                }}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs cursor-pointer"
              >
                重置链路 B 筛选条件
              </button>
            </div>
          )}
        </div>
      )}

      {quickNoteTarget && (
        <VaultQuickNotePopover
          item={quickNoteTarget.item}
          isSignedIn={Boolean(session)}
          alreadyExisted={quickNoteTarget.alreadyExisted}
          onClose={() => setQuickNoteTarget(null)}
          onOpenVault={(itemId) => onOpenPersonalVault?.(itemId)}
        />
      )}
    </div>
  );
}
