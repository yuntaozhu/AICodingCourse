import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  FlaskConical,
  NotebookPen,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { loadLocalPersonalVault } from "@/data/personalVaultStore";
import { fetchApprovedKbAdditionsApi, type TeacherKbCandidateItem } from "@/lib/apiClient";
import { saveVaultReference, VAULT_UPDATED_EVENT } from "@/lib/vaultClipClient";
import {
  AI_BOOKS_KNOWLEDGE_BASE,
  AUTO_TAXONOMY_DEFINITIONS,
  BOOK_CATEGORY_LIST,
  deriveAutoTaxonomyTags,
  getBookGithubUrl,
  type AutoTaxonomyTag,
  type BookCategory,
  type KnowledgeBookItem,
} from "@/data/aiBooksKnowledgeBase";
import {
  COURSE_LAST_REVIEWED_AT,
  COURSE_RESOURCES,
  type CourseResource,
  type CourseVerificationStatus,
  type ResourceSourceType,
} from "@/data/courseCurriculum";
import {
  ENGINEERING_MODULE_CODES,
  KB_GOVERNANCE_RULES,
  KNOWLEDGE_CATEGORY_LABELS,
  KNOWLEDGE_STATUS_LABELS,
  searchEngineeringKnowledgeBase,
  TEAM_KNOWLEDGE_BASE,
  type KnowledgeCategory,
  type KnowledgeModuleCode,
  type KnowledgeValidationStatus,
  type TeamKnowledgeEntry,
} from "@/data/teamKnowledgeBase";
import {
  RUNTIME_KB_WORKSHOP_RULES,
  RUNTIME_PIPELINE_STAGE_LABELS,
  RUNTIME_WORKSHOP_KNOWLEDGE_BASE,
  RUNTIME_WORKSHOP_MODULE_CODES,
  searchRuntimeKnowledgeBase,
  type RuntimeKnowledgeEntry,
  type RuntimePipelineStage,
} from "@/data/runtimeKnowledgeBase";
import { stopRevealKey, stopRevealWheel } from "@/components/sandboxes/revealEvents";

type ModuleFilter = "ALL" | KnowledgeModuleCode;
type SidebarTab = "books" | "team-kb" | "runtime-kb" | "sources";

const SOURCE_TYPE_LABELS: Record<ResourceSourceType, string> = {
  "official-course": "官方课程",
  "official-doc": "官方文档与工具",
  "engineering-repo": "工程实践仓库",
  "security-eval": "安全与评测",
  paper: "书籍与文献仓库",
};

interface KnowledgeBaseSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function KnowledgeBaseSidebar({ isOpen, onClose }: KnowledgeBaseSidebarProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>("books");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<BookCategory | "ALL">("ALL");
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>("ALL");
  const [tagFilter, setTagFilter] = useState<AutoTaxonomyTag | "ALL">("ALL");
  const [sourceTypeFilter, setSourceTypeFilter] = useState<ResourceSourceType | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<CourseVerificationStatus | "ALL">("ALL");
  const [kbCategoryFilter, setKbCategoryFilter] = useState<KnowledgeCategory | "ALL">("ALL");
  const [kbStatusFilter, setKbStatusFilter] = useState<KnowledgeValidationStatus | "ALL">("ALL");
  const [runtimeStageFilter, setRuntimeStageFilter] = useState<RuntimePipelineStage | "ALL">("ALL");
  const [expandedBookId, setExpandedBookId] = useState<string | null>(null);
  const [expandedResourceId, setExpandedResourceId] = useState<string | null>(null);
  const [expandedKbId, setExpandedKbId] = useState<string | null>(null);
  const [copiedKbId, setCopiedKbId] = useState<string | null>(null);
  const [expandAllDetails, setExpandAllDetails] = useState(false);

  useEffect(() => {
    const handleOpenResources = (event: Event) => {
      const custom = event as CustomEvent<{ moduleCode?: ModuleFilter }>;
      setActiveTab("sources");
      if (custom.detail?.moduleCode) {
        setModuleFilter(custom.detail.moduleCode);
      }
      setSearchQuery("");
      setSourceTypeFilter("ALL");
      setStatusFilter("ALL");
    };
    const handleOpenTeamKb = (event: Event) => {
      const custom = event as CustomEvent<{
        moduleCode?: ModuleFilter;
        category?: KnowledgeCategory;
      }>;
      const targetMod = custom.detail?.moduleCode ?? "ALL";
      const isRuntimeTarget =
        targetMod !== "ALL" && RUNTIME_WORKSHOP_MODULE_CODES.includes(targetMod);
      setActiveTab(isRuntimeTarget ? "runtime-kb" : "team-kb");
      setModuleFilter(targetMod);
      setKbCategoryFilter(custom.detail?.category ?? "ALL");
      setRuntimeStageFilter("ALL");
      setKbStatusFilter("ALL");
      setSearchQuery("");
    };
    window.addEventListener("course:open-resources", handleOpenResources);
    window.addEventListener("course:open-team-kb", handleOpenTeamKb);
    return () => {
      window.removeEventListener("course:open-resources", handleOpenResources);
      window.removeEventListener("course:open-team-kb", handleOpenTeamKb);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  const bookTagsMap = useMemo(() => {
    const map: Record<string, AutoTaxonomyTag[]> = {};
    for (const item of AI_BOOKS_KNOWLEDGE_BASE) {
      map[item.id] = deriveAutoTaxonomyTags(item);
    }
    return map;
  }, []);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return AI_BOOKS_KNOWLEDGE_BASE.filter((item) => {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
      if (moduleFilter !== "ALL" && !item.targetModules.includes(moduleFilter)) return false;
      const itemTags = bookTagsMap[item.id] || [];
      if (tagFilter !== "ALL" && !itemTags.includes(tagFilter)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.authorOrSource.toLowerCase().includes(q) ||
        item.coreTakeaways.toLowerCase().includes(q) ||
        item.courseApplication.toLowerCase().includes(q) ||
        itemTags.some((t) => t.toLowerCase().includes(q)) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, categoryFilter, moduleFilter, tagFilter, bookTagsMap]);

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COURSE_RESOURCES.filter((res) => {
      if (sourceTypeFilter !== "ALL" && res.sourceType !== sourceTypeFilter) return false;
      if (statusFilter !== "ALL" && res.status !== statusFilter) return false;
      if (moduleFilter !== "ALL" && !res.relatedModules.includes(moduleFilter)) return false;
      if (!q) return true;
      return (
        res.title.toLowerCase().includes(q) ||
        res.organization.toLowerCase().includes(q) ||
        res.summary.toLowerCase().includes(q) ||
        res.useInCourse.toLowerCase().includes(q) ||
        res.url.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, sourceTypeFilter, statusFilter, moduleFilter]);

  const filteredTeamKb = useMemo(
    () =>
      searchEngineeringKnowledgeBase({
        query: searchQuery,
        moduleFilter,
        categoryFilter: kbCategoryFilter,
        statusFilter: kbStatusFilter,
      }),
    [searchQuery, kbCategoryFilter, kbStatusFilter, moduleFilter]
  );

  const filteredRuntimeKb = useMemo(
    () =>
      searchRuntimeKnowledgeBase({
        query: searchQuery,
        moduleFilter,
        stageFilter: runtimeStageFilter,
        statusFilter: kbStatusFilter,
      }),
    [searchQuery, runtimeStageFilter, kbStatusFilter, moduleFilter]
  );

  const { session } = useAuth();
  const [savedSourceIds, setSavedSourceIds] = useState<Set<string>>(() => {
    const ids = new Set<string>();
    for (const item of loadLocalPersonalVault()) {
      if (!item.archived && item.sourceType === "teacher_kb" && item.sourceId) {
        ids.add(item.sourceId);
      }
    }
    return ids;
  });
  const [approvedAdditions, setApprovedAdditions] = useState<TeacherKbCandidateItem[]>([]);

  useEffect(() => {
    void fetchApprovedKbAdditionsApi()
      .then((res) => setApprovedAdditions(res.items))
      .catch(() => {});
    const onVaultUpdated = () => {
      const ids = new Set<string>();
      for (const item of loadLocalPersonalVault()) {
        if (!item.archived && item.sourceType === "teacher_kb" && item.sourceId) {
          ids.add(item.sourceId);
        }
      }
      setSavedSourceIds(ids);
    };
    window.addEventListener(VAULT_UPDATED_EVENT, onVaultUpdated);
    return () => window.removeEventListener(VAULT_UPDATED_EVENT, onVaultUpdated);
  }, []);

  const handleSaveEntryToVault = (params: {
    sourceId: string;
    title: string;
    moduleCode: string;
    tags: string[];
    version: string;
    snapshot: string;
  }) => {
    void saveVaultReference(
      {
        idPrefix: "kb",
        title: params.title,
        entryKind: "clip",
        moduleCode: params.moduleCode || "M1",
        tags: params.tags,
        sourceType: "teacher_kb",
        sourceId: params.sourceId,
        sourceTitle: params.title,
        sourceUrl: `/app?view=knowledge&entry=${params.sourceId}`,
        sourceVersion: params.version,
        sourceSnapshot: params.snapshot,
      },
      { isSignedIn: Boolean(session) }
    );
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("ALL");
    setModuleFilter("ALL");
    setTagFilter("ALL");
    setSourceTypeFilter("ALL");
    setStatusFilter("ALL");
    setKbCategoryFilter("ALL");
    setKbStatusFilter("ALL");
    setRuntimeStageFilter("ALL");
  };

  const handleCopyKbSnippet = async (entry: TeamKnowledgeEntry | RuntimeKnowledgeEntry) => {
    try {
      await navigator.clipboard.writeText(entry.copyableSnippet);
      setCopiedKbId(entry.id);
      window.setTimeout(() => setCopiedKbId((prev) => (prev === entry.id ? null : prev)), 1800);
    } catch {
      setCopiedKbId(null);
    }
  };

  const handleJumpModule = (modCode: string) => {
    window.dispatchEvent(
      new CustomEvent("reveal:jump-module", {
        detail: { moduleId: modCode.toLowerCase(), v: 0 },
      })
    );
  };

  const handleOpenLab05 = () => {
    window.dispatchEvent(
      new CustomEvent("reveal:jump-lab", {
        detail: { labId: "book-kb" },
      })
    );
    onClose();
  };

  return (
    <aside
      aria-label="AI 书籍与课程来源索引侧栏"
      aria-hidden={!isOpen}
      onWheel={stopRevealWheel}
      className={`fixed top-0 right-0 bottom-0 z-50 w-[420px] max-w-[92vw] bg-white/98 backdrop-blur-md border-l border-slate-200 shadow-2xl text-slate-900 flex flex-col transition-transform duration-200 ease-out ${
        isOpen ? "translate-x-0 pointer-events-auto" : "translate-x-full pointer-events-none"
      }`}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 bg-white">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <BookOpen className="w-4 h-4 text-sky-600 shrink-0" />
            <span className="truncate">知识库与课程来源索引</span>
          </div>
          <div className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
            {activeTab === "books"
              ? `书库 ${AI_BOOKS_KNOWLEDGE_BASE.length} 册 · 显示 ${filteredBooks.length} 册`
              : activeTab === "team-kb"
              ? `工程规范 ${TEAM_KNOWLEDGE_BASE.length} 条${
                  approvedAdditions.length > 0 ? ` + ${approvedAdditions.length} 条增补` : ""
                } · 显示 ${filteredTeamKb.length} 条`
              : activeTab === "runtime-kb"
              ? `链路 B 运行时工作坊 ${RUNTIME_WORKSHOP_KNOWLEDGE_BASE.length} 项 · 显示 ${filteredRuntimeKb.length} 项`
              : `官方与开源来源 ${COURSE_RESOURCES.length} 项 · 显示 ${filteredResources.length} 项`}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleOpenLab05}
            onKeyDown={stopRevealKey}
            className="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[11px] font-medium text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-sky-600"
            title="前往 Lab 05 知识库智能备课工作台"
          >
            <Sparkles className="w-3 h-3" />
            <span>Lab 05 备课</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            onKeyDown={stopRevealKey}
            aria-label="收起知识库侧栏"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="px-3 pt-2.5 pb-2 border-b border-slate-200 bg-slate-50 shrink-0">
        <div
          className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/70 border border-slate-200"
          role="tablist"
          aria-label="知识库视图切换"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "books"}
            onClick={() => setActiveTab("books")}
            onKeyDown={stopRevealKey}
            className={`px-2 py-1.5 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
              activeTab === "books"
                ? "bg-white text-slate-900 shadow-sm font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            书籍论文 ({AI_BOOKS_KNOWLEDGE_BASE.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "team-kb"}
            onClick={() => {
              setActiveTab("team-kb");
              if (moduleFilter !== "ALL" && !ENGINEERING_MODULE_CODES.includes(moduleFilter)) {
                setModuleFilter("ALL");
              }
            }}
            onKeyDown={stopRevealKey}
            className={`px-2 py-1.5 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
              activeTab === "team-kb"
                ? "bg-violet-700 text-white font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            链路A·工程KB ({TEAM_KNOWLEDGE_BASE.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "runtime-kb"}
            onClick={() => {
              setActiveTab("runtime-kb");
              if (moduleFilter !== "ALL" && !RUNTIME_WORKSHOP_MODULE_CODES.includes(moduleFilter)) {
                setModuleFilter("ALL");
              }
            }}
            onKeyDown={stopRevealKey}
            className={`px-2 py-1.5 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
              activeTab === "runtime-kb"
                ? "bg-emerald-700 text-white font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            链路B·运行时 ({RUNTIME_WORKSHOP_KNOWLEDGE_BASE.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "sources"}
            onClick={() => setActiveTab("sources")}
            onKeyDown={stopRevealKey}
            className={`px-2 py-1.5 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
              activeTab === "sources"
                ? "bg-sky-700 text-white font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            来源索引 ({COURSE_RESOURCES.length})
          </button>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="p-3 border-b border-slate-200 space-y-2 shrink-0 bg-slate-50/70">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={stopRevealKey}
            placeholder={
              activeTab === "books"
                ? "检索书名、作者、arXiv 或 Cursor 主题..."
                : activeTab === "team-kb"
                ? "检索链路 A 工程规则、模板、ADR 或片段..."
                : activeTab === "runtime-kb"
                ? "检索链路 B ACL、Citation、Tombstone 或 Eval..."
                : "检索官方课程、组织、开源仓库或课程用法..."
            }
            aria-label={
              activeTab === "books"
                ? "检索知识库书籍"
                : activeTab === "team-kb"
                ? "检索研发工程知识库"
                : activeTab === "runtime-kb"
                ? "检索运行时领域知识库工坊"
                : "检索课程来源索引"
            }
            className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              onKeyDown={stopRevealKey}
              aria-label="清空检索词"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "books" ? (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as BookCategory | "ALL")}
              onKeyDown={stopRevealKey}
              aria-label="按分类筛选"
              className="flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-[11px] text-slate-800 focus:outline-none focus:border-sky-600 cursor-pointer"
            >
              {BOOK_CATEGORY_LIST.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-white text-slate-900">
                  {cat.label}
                </option>
              ))}
            </select>
          ) : activeTab === "team-kb" ? (
            <select
              value={kbCategoryFilter}
              onChange={(e) => setKbCategoryFilter(e.target.value as KnowledgeCategory | "ALL")}
              onKeyDown={stopRevealKey}
              aria-label="按团队知识类型筛选"
              className="flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-[11px] text-slate-800 focus:outline-none focus:border-sky-600 cursor-pointer"
            >
              <option value="ALL" className="bg-white text-slate-900">
                全部 9 类工程知识
              </option>
              {(Object.keys(KNOWLEDGE_CATEGORY_LABELS) as KnowledgeCategory[]).map((cat) => (
                <option key={cat} value={cat} className="bg-white text-slate-900">
                  {KNOWLEDGE_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          ) : activeTab === "runtime-kb" ? (
            <select
              value={runtimeStageFilter}
              onChange={(e) => setRuntimeStageFilter(e.target.value as RuntimePipelineStage | "ALL")}
              onKeyDown={stopRevealKey}
              aria-label="按运行时管线阶段筛选"
              className="flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-[11px] text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
            >
              <option value="ALL" className="bg-white text-slate-900">
                全部 6 个运行时管线阶段
              </option>
              {(Object.keys(RUNTIME_PIPELINE_STAGE_LABELS) as RuntimePipelineStage[]).map((st) => (
                <option key={st} value={st} className="bg-white text-slate-900">
                  {RUNTIME_PIPELINE_STAGE_LABELS[st]}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={sourceTypeFilter}
              onChange={(e) => setSourceTypeFilter(e.target.value as ResourceSourceType | "ALL")}
              onKeyDown={stopRevealKey}
              aria-label="按来源类型筛选"
              className="flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-[11px] text-slate-800 focus:outline-none focus:border-sky-600 cursor-pointer"
            >
              <option value="ALL" className="bg-white text-slate-900">
                全部来源类型
              </option>
              {(Object.keys(SOURCE_TYPE_LABELS) as ResourceSourceType[]).map((st) => (
                <option key={st} value={st} className="bg-white text-slate-900">
                  {SOURCE_TYPE_LABELS[st]}
                </option>
              ))}
            </select>
          )}

          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value as ModuleFilter)}
            onKeyDown={stopRevealKey}
            aria-label="按课程模块筛选"
            className="w-24 shrink-0 px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-[11px] font-mono text-slate-800 focus:outline-none focus:border-sky-600 cursor-pointer"
          >
            <option value="ALL" className="bg-white text-slate-900">
              全部模块
            </option>
            {(activeTab === "team-kb"
              ? ENGINEERING_MODULE_CODES
              : activeTab === "runtime-kb"
              ? RUNTIME_WORKSHOP_MODULE_CODES
              : (["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11", "M12", "M13-Gov", "M13-Eng"] as const)
            ).map((m) => (
              <option key={m} value={m} className="bg-white text-slate-900">
                {m}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setExpandAllDetails((prev) => !prev)}
            onKeyDown={stopRevealKey}
            className={`px-2 py-1.5 rounded-lg text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              expandAllDetails
                ? "bg-sky-700 text-white border-sky-700 font-semibold"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
            }`}
          >
            {expandAllDetails ? "收起详情" : "全部展开"}
          </button>
        </div>

        {activeTab === "books" ? (
          <div className="flex items-center gap-1 flex-wrap pt-0.5">
            <button
              type="button"
              onClick={() => setTagFilter("ALL")}
              onKeyDown={stopRevealKey}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tagFilter === "ALL"
                  ? "bg-sky-700 text-white font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/70"
              }`}
            >
              全部标签
            </button>
            {AUTO_TAXONOMY_DEFINITIONS.map((def) => (
              <button
                key={def.id}
                type="button"
                onClick={() => setTagFilter((prev) => (prev === def.id ? "ALL" : def.id))}
                onKeyDown={stopRevealKey}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tagFilter === def.id
                    ? "bg-violet-700 text-white font-semibold"
                    : "bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                {def.label}
              </button>
            ))}
          </div>
        ) : activeTab === "team-kb" || activeTab === "runtime-kb" ? (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1 flex-wrap">
              {(
                [
                  { id: "ALL", label: "全部状态" },
                  { id: "verified", label: "已验证" },
                  { id: "hypothesis", label: "待验证假设" },
                  { id: "deprecated", label: "已废弃实践" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setKbStatusFilter(item.id)}
                  onKeyDown={stopRevealKey}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    kbStatusFilter === item.id
                      ? "bg-sky-700 text-white font-semibold"
                      : "bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {(moduleFilter !== "ALL" ||
              kbCategoryFilter !== "ALL" ||
              runtimeStageFilter !== "ALL" ||
              kbStatusFilter !== "ALL" ||
              searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={handleResetFilters}
                onKeyDown={stopRevealKey}
                className="text-[11px] text-sky-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                清空筛选
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: "ALL", label: "全部核验态" },
                  { id: "verified", label: "来源已核对" },
                  { id: "needs-review", label: "随版本待复核" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatusFilter(item.id)}
                  onKeyDown={stopRevealKey}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === item.id
                      ? "bg-sky-700 text-white font-semibold"
                      : "bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {(moduleFilter !== "ALL" ||
              sourceTypeFilter !== "ALL" ||
              statusFilter !== "ALL" ||
              searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={handleResetFilters}
                onKeyDown={stopRevealKey}
                className="text-[11px] text-sky-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                清空筛选
              </button>
            )}
          </div>
        )}
      </div>

      {/* Scrollable Catalog */}
      <div onWheel={stopRevealWheel} className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50/40">
        {activeTab === "team-kb" && (
          <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-2.5 text-[11px] text-slate-700 leading-relaxed space-y-1">
            <div className="flex items-center justify-between gap-2 font-medium text-slate-900">
              <span>链路 A · 团队工程知识库与仓库映射</span>
              <span className="font-mono text-[10px] text-violet-700">
                {KB_GOVERNANCE_RULES.repoRootPath}
              </span>
            </div>
            <p className="text-slate-700">{KB_GOVERNANCE_RULES.personalVsTeamBoundary}</p>
            <p className="text-slate-600">
              用后闭环：{KB_GOVERNANCE_RULES.postUseActions.join(" / ")}
            </p>
          </div>
        )}

        {activeTab === "runtime-kb" && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 text-[11px] text-slate-700 leading-relaxed space-y-1">
            <div className="flex items-center justify-between gap-2 font-medium text-slate-900">
              <span>链路 B · Agent 运行时领域知识库工坊</span>
              <span className="font-mono text-[10px] text-emerald-700">
                {RUNTIME_KB_WORKSHOP_RULES.repoRootPath}
              </span>
            </div>
            <p className="text-slate-700">{RUNTIME_KB_WORKSHOP_RULES.separationBoundary}</p>
            <p className="text-amber-800">{RUNTIME_KB_WORKSHOP_RULES.simulationNotice}</p>
          </div>
        )}

        {activeTab === "sources" && (
          <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-[11px] text-slate-700 leading-relaxed space-y-1">
            <div className="flex items-center gap-1.5 font-medium text-slate-900">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>版权归属与核验原则（最近核验：{COURSE_LAST_REVIEWED_AT}）</span>
            </div>
            <p className="text-slate-600">
              本索引仅做第一手链接归属、方法提炼与模块映射，不代表任何外部机构授权或背书；离线环境未逐仓库抓取 SPDX 原文的条目一律标为“许可证：待核验”。
            </p>
          </div>
        )}

        {activeTab === "books" ? (
          filteredBooks.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center px-4 text-xs text-slate-500 space-y-2">
              <BookOpen className="w-6 h-6 opacity-50" />
              <p>未找到匹配的书籍或论文。</p>
              <button
                type="button"
                onClick={handleResetFilters}
                onKeyDown={stopRevealKey}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs cursor-pointer transition-colors"
              >
                重置筛选条件
              </button>
            </div>
          ) : (
            filteredBooks.map((book: KnowledgeBookItem) => {
              const isExpanded = expandAllDetails || expandedBookId === book.id;
              return (
                <div
                  key={book.id}
                  className={`rounded-xl border transition-colors ${
                    isExpanded
                      ? "bg-white border-sky-300 shadow-sm"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedBookId((prev) => (prev === book.id ? null : book.id))
                    }
                    onKeyDown={stopRevealKey}
                    aria-expanded={isExpanded}
                    className="w-full p-2.5 text-left flex items-start justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 leading-snug">
                        {book.title}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap tabular-nums">
                        <span>{book.authorOrSource}</span>
                        <span aria-hidden="true">·</span>
                        <span>{book.sizeMB.toFixed(1)} MB</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-700 font-semibold">{book.targetModules.join("/")}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-600">
                          {(bookTagsMap[book.id] || []).join(" / ")}
                        </span>
                      </div>
                    </div>
                    <span className="text-slate-400 mt-0.5 shrink-0">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-2.5 pb-2.5 pt-1.5 border-t border-slate-200 space-y-2 text-[11px]">
                      <p className="text-slate-700 leading-relaxed">
                        <span className="font-mono text-slate-500">核心提炼：</span>
                        {book.coreTakeaways}
                      </p>
                      <p className="text-slate-800 leading-relaxed">
                        <span className="font-mono text-sky-700 font-semibold">课程应用：</span>
                        {book.courseApplication}
                      </p>
                      <div className="flex items-center gap-1 flex-wrap">
                        {(bookTagsMap[book.id] || []).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setTagFilter((prev) => (prev === tag ? "ALL" : tag))}
                            onKeyDown={stopRevealKey}
                            className={`px-1.5 py-0.5 rounded font-medium cursor-pointer transition-colors ${
                              tagFilter === tag
                                ? "bg-violet-700 text-white"
                                : "bg-slate-100 hover:bg-violet-100 text-slate-700"
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1 flex-wrap">
                          {book.targetModules.map((mod) => (
                            <button
                              key={mod}
                              type="button"
                              onClick={() => handleJumpModule(mod)}
                              onKeyDown={stopRevealKey}
                              className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 hover:bg-sky-700 hover:text-white hover:border-sky-700 font-mono text-slate-700 transition-colors cursor-pointer"
                            >
                              {mod}
                            </button>
                          ))}
                        </div>
                        <a
                          href={getBookGithubUrl(book)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-sky-700 font-semibold hover:underline whitespace-nowrap shrink-0"
                        >
                          <span>{book.externalUrl ? "arXiv PDF" : "GitHub PDF"}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )
        ) : activeTab === "team-kb" ? (
          filteredTeamKb.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center px-4 text-xs text-slate-500 space-y-2">
              <BookOpen className="w-6 h-6 opacity-50" />
              <p>未找到匹配的团队工程知识条目。</p>
              <button
                type="button"
                onClick={handleResetFilters}
                onKeyDown={stopRevealKey}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs cursor-pointer transition-colors"
              >
                重置筛选条件
              </button>
            </div>
          ) : (
            filteredTeamKb.map((entry: TeamKnowledgeEntry) => {
              const isExpanded = expandAllDetails || expandedKbId === entry.id;
              const statusTone =
                entry.validationStatus === "deprecated"
                  ? "text-rose-700 font-semibold"
                  : entry.validationStatus === "hypothesis"
                  ? "text-amber-700 font-semibold"
                  : "text-emerald-700 font-semibold";
              return (
                <div
                  key={entry.id}
                  className={`rounded-xl border transition-colors ${
                    entry.validationStatus === "deprecated"
                      ? "bg-rose-50/60 border-rose-200"
                      : isExpanded
                      ? "bg-white border-violet-300 shadow-sm"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedKbId((prev) => (prev === entry.id ? null : entry.id))}
                    onKeyDown={stopRevealKey}
                    aria-expanded={isExpanded}
                    className="w-full p-2.5 text-left flex items-start justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 leading-snug">
                        {entry.title}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap tabular-nums">
                        <span className="text-violet-700 font-semibold">
                          {KNOWLEDGE_CATEGORY_LABELS[entry.category]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`inline-flex items-center gap-1 ${statusTone}`}>
                          {entry.validationStatus === "verified" ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : entry.validationStatus === "hypothesis" ? (
                            <FlaskConical className="w-3 h-3" />
                          ) : (
                            <AlertTriangle className="w-3 h-3" />
                          )}
                          <span>{KNOWLEDGE_STATUS_LABELS[entry.validationStatus]}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.version}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.updatedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-700">{entry.modules.join("/")}</span>
                      </div>
                    </div>
                    <span className="text-slate-400 mt-0.5 shrink-0">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-2.5 pb-2.5 pt-1.5 border-t border-slate-200 space-y-2 text-[11px]">
                      <div className="text-slate-500 font-mono">
                        维护人：{entry.owner} · 适用范围：{entry.scope}
                      </div>
                      <p className="text-slate-800 leading-relaxed">{entry.summary}</p>
                      <p className="text-slate-700 leading-relaxed">
                        <span className="font-mono text-sky-700 font-semibold">何时使用：</span>
                        {entry.whenToUse}
                      </p>
                      <p
                        className={`leading-relaxed ${
                          entry.validationStatus === "deprecated"
                            ? "text-rose-700"
                            : "text-amber-800"
                        }`}
                      >
                        <span className="font-mono font-semibold">警示与边界：</span>
                        {entry.antiPatternOrWarning}
                      </p>
                      <p className="text-slate-700 leading-relaxed">
                        <span className="font-mono text-slate-500">迁移与裁剪：</span>
                        {entry.migrationNotes}
                      </p>
                      <p className="text-slate-700 leading-relaxed">
                        <span className="font-mono text-emerald-700 font-semibold">用后反馈：</span>
                        {entry.feedbackLoop}
                      </p>

                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-2 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-slate-500 truncate">
                            仓库文件：{entry.repoPath}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleSaveEntryToVault({
                                  sourceId: entry.id,
                                  title: entry.title,
                                  moduleCode: entry.modules[0] || "M1",
                                  tags: [KNOWLEDGE_CATEGORY_LABELS[entry.category], ...entry.modules.slice(0, 2)],
                                  version: entry.version,
                                  snapshot: `${entry.summary}\n\n适用场景：${entry.whenToUse}\n避坑警告：${entry.antiPatternOrWarning}`,
                                })
                              }
                              onKeyDown={stopRevealKey}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono text-[10px] cursor-pointer whitespace-nowrap ${
                                savedSourceIds.has(entry.id)
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                  : "bg-sky-50 border-sky-200 hover:bg-sky-100 text-sky-700"
                              }`}
                            >
                              {savedSourceIds.has(entry.id) ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>已收藏</span>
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
                              onClick={() => void handleCopyKbSnippet(entry)}
                              onKeyDown={stopRevealKey}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-mono text-[10px] cursor-pointer whitespace-nowrap shrink-0"
                            >
                              {copiedKbId === entry.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>已复制</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-sky-600" />
                                  <span>复制片段</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                        <pre className="font-mono text-[10px] text-slate-800 whitespace-pre-wrap leading-relaxed">
                          {entry.copyableSnippet}
                        </pre>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-1 flex-wrap">
                          {entry.modules.map((mod) => (
                            <button
                              key={mod}
                              type="button"
                              onClick={() => handleJumpModule(mod)}
                              onKeyDown={stopRevealKey}
                              className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 hover:bg-sky-700 hover:text-white hover:border-sky-700 font-mono text-slate-700 transition-colors cursor-pointer"
                            >
                              {mod}
                            </button>
                          ))}
                        </div>
                        <span className="text-[10px] text-slate-500 truncate">
                          来源：{entry.source}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )
        ) : activeTab === "runtime-kb" ? (
          filteredRuntimeKb.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center px-4 text-xs text-slate-500 space-y-2">
              <BookOpen className="w-6 h-6 opacity-50" />
              <p>未找到匹配的运行时领域知识库工坊条目。</p>
              <button
                type="button"
                onClick={handleResetFilters}
                onKeyDown={stopRevealKey}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs cursor-pointer transition-colors"
              >
                重置筛选条件
              </button>
            </div>
          ) : (
            filteredRuntimeKb.map((entry: RuntimeKnowledgeEntry) => {
              const isExpanded = expandAllDetails || expandedKbId === entry.id;
              return (
                <div
                  key={entry.id}
                  className={`rounded-xl border transition-colors ${
                    isExpanded
                      ? "bg-white border-emerald-300 shadow-sm"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedKbId((prev) => (prev === entry.id ? null : entry.id))}
                    onKeyDown={stopRevealKey}
                    aria-expanded={isExpanded}
                    className="w-full p-2.5 text-left flex items-start justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 leading-snug">
                        {entry.title}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap tabular-nums">
                        <span className="text-emerald-700 font-semibold">
                          {RUNTIME_PIPELINE_STAGE_LABELS[entry.pipelineStage]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{KNOWLEDGE_STATUS_LABELS[entry.validationStatus]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.version}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-700">{entry.modules.join("/")}</span>
                      </div>
                    </div>
                    <span className="text-slate-400 mt-0.5 shrink-0">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-2.5 pb-2.5 pt-1.5 border-t border-slate-200 space-y-2 text-[11px]">
                      <div className="text-slate-500 font-mono">
                        维护人：{entry.owner} · 适用范围：{entry.scope}
                      </div>
                      <p className="text-slate-800 leading-relaxed">{entry.summary}</p>
                      <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                        <span className="font-mono text-emerald-700 font-semibold">客观验收门禁：</span>
                        {entry.evalGate}
                      </div>
                      <p className="text-amber-800 leading-relaxed">
                        <span className="font-mono font-semibold">风险边界：</span>
                        {entry.antiPatternOrWarning}
                      </p>
                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-2 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-slate-500 truncate">
                            参考实现：{entry.repoPath}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleSaveEntryToVault({
                                  sourceId: entry.id,
                                  title: entry.title,
                                  moduleCode: entry.modules[0] || "M11",
                                  tags: ["运行时工作坊", RUNTIME_PIPELINE_STAGE_LABELS[entry.pipelineStage]],
                                  version: entry.version,
                                  snapshot: `${entry.summary}\n\n适用场景：${entry.whenToUse}\n验收门禁：${entry.evalGate}`,
                                })
                              }
                              onKeyDown={stopRevealKey}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono text-[10px] cursor-pointer whitespace-nowrap ${
                                savedSourceIds.has(entry.id)
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                  : "bg-sky-50 border-sky-200 hover:bg-sky-100 text-sky-700"
                              }`}
                            >
                              {savedSourceIds.has(entry.id) ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>已收藏</span>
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
                              onClick={() => void handleCopyKbSnippet(entry)}
                              onKeyDown={stopRevealKey}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-mono text-[10px] cursor-pointer whitespace-nowrap shrink-0"
                            >
                              {copiedKbId === entry.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>已复制</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-emerald-600" />
                                  <span>复制契约</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                        <pre className="font-mono text-[10px] text-slate-800 whitespace-pre-wrap leading-relaxed">
                          {entry.copyableSnippet}
                        </pre>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-1 flex-wrap">
                          {entry.modules.map((mod) => (
                            <button
                              key={mod}
                              type="button"
                              onClick={() => handleJumpModule(mod)}
                              onKeyDown={stopRevealKey}
                              className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 hover:bg-emerald-700 hover:text-white hover:border-emerald-700 font-mono text-emerald-800 transition-colors cursor-pointer"
                            >
                              {mod}
                            </button>
                          ))}
                        </div>
                        <span className="text-[10px] text-slate-500 truncate">
                          来源：{entry.source}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )
        ) : filteredResources.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center px-4 text-xs text-slate-500 space-y-2">
            <BookOpen className="w-6 h-6 opacity-50" />
            <p>未找到匹配的课程来源记录。</p>
            <button
              type="button"
              onClick={handleResetFilters}
              onKeyDown={stopRevealKey}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs cursor-pointer transition-colors"
            >
              重置筛选条件
            </button>
          </div>
        ) : (
          filteredResources.map((res: CourseResource) => {
            const isExpanded = expandAllDetails || expandedResourceId === res.id;
            return (
              <div
                key={res.id}
                className={`rounded-xl border transition-colors ${
                  isExpanded
                    ? "bg-white border-sky-300 shadow-sm"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedResourceId((prev) => (prev === res.id ? null : res.id))
                  }
                  onKeyDown={stopRevealKey}
                  aria-expanded={isExpanded}
                  className="w-full p-2.5 text-left flex items-start justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-900 leading-snug">
                      {res.title}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap tabular-nums">
                      <span>{res.organization}</span>
                      <span aria-hidden="true">·</span>
                      <span>{SOURCE_TYPE_LABELS[res.sourceType]}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          res.status === "needs-review" ? "text-amber-700 font-semibold" : "text-emerald-700 font-semibold"
                        }
                      >
                        {res.status === "needs-review" ? "随版本待复核" : "来源已核对"}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-500">
                        许可证：{res.licenseVerified ? res.license : "待核验"}
                      </span>
                    </div>
                  </div>
                  <span className="text-slate-400 mt-0.5 shrink-0">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isExpanded && (
                  <div className="px-2.5 pb-2.5 pt-1.5 border-t border-slate-200 space-y-2 text-[11px]">
                    <p className="text-slate-700 leading-relaxed">
                      <span className="font-mono text-slate-500">来源摘要：</span>
                      {res.summary}
                    </p>
                    <p className="text-slate-800 leading-relaxed">
                      <span className="font-mono text-sky-700 font-semibold">课程用途：</span>
                      {res.useInCourse}
                    </p>
                    {res.cautions && (
                      <p className="text-amber-800 leading-relaxed">
                        <span className="font-mono font-semibold">核验提醒：</span>
                        {res.cautions}
                      </p>
                    )}
                    <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                      核验日期：{res.reviewedAt} · 关联模块：{res.relatedModules.join(" / ")}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1 flex-wrap">
                        {res.relatedModules.map((mod) => (
                          <button
                            key={mod}
                            type="button"
                            onClick={() => handleJumpModule(mod)}
                            onKeyDown={stopRevealKey}
                            className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 hover:bg-sky-700 hover:text-white hover:border-sky-700 font-mono text-slate-700 transition-colors cursor-pointer"
                          >
                            {mod}
                          </button>
                        ))}
                      </div>
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-sky-700 font-semibold hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>原始出处</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
