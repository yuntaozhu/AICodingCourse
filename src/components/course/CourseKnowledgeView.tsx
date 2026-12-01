import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FlaskConical,
  Globe,
  NotebookPen,
  Search,
  ShieldCheck,
  Terminal,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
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
  type CustomKnowledgeDraft,
} from "@/data/courseWorkspaceStore";
import {
  createVaultClientId,
  upsertLocalVaultItem,
  type PersonalVaultItem,
} from "@/data/personalVaultStore";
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
  fetchUrlAsKbCandidateApi,
  reviewKbCandidateApi,
  upsertPersonalVaultItemApi,
  type TeacherKbCandidateItem,
} from "@/lib/apiClient";

export type KnowledgeSectionFilter = "all" | "rules" | "books";

interface CourseKnowledgeViewProps {
  initialTrack?: KnowledgeBaseTrack;
  initialModuleFilter?: string;
  initialSearchQuery?: string;
  initialSection?: KnowledgeSectionFilter;
  customEntries: CustomKnowledgeDraft[];
  onAddCustomEntry: (entry: Omit<CustomKnowledgeDraft, "id" | "updatedAt">) => void;
  onDeleteCustomEntry: (id: string) => void;
  onOpenPersonalVault?: () => void;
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
  onOpenPersonalVault,
  onJumpToModule,
  onOpenBookLab,
  onOpenRuntimeLab,
}: CourseKnowledgeViewProps) {
  const { session } = useAuth();
  const isStaff = Boolean(session?.isAdmin || session?.isInstructorOrTa);
  const resolvedInitialTrack = inferDefaultTrack(
    initialTrack,
    initialModuleFilter,
    initialSection
  );

  const [activeTrack, setActiveTrack] = useState<KnowledgeBaseTrack>(resolvedInitialTrack);

  // =========================================================================
  // 链路 A：教师权威工程知识库检索（TEAM_KNOWLEDGE_BASE + 已核验外链增补 + 78 册开源书库）
  // =========================================================================
  const [engSectionFilter, setEngSectionFilter] = useState<KnowledgeSectionFilter>(initialSection);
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
  const [showAllBooks, setShowAllBooks] = useState(false);
  const [savedVaultKey, setSavedVaultKey] = useState<string | null>(null);
  const [approvedAdditions, setApprovedAdditions] = useState<TeacherKbCandidateItem[]>([]);

  // Staff-only URL crawler ingestion & review queue
  const [crawlerOpen, setCrawlerOpen] = useState(false);
  const [candidates, setCandidates] = useState<TeacherKbCandidateItem[]>([]);
  const [crawlUrl, setCrawlUrl] = useState("");
  const [crawlTrack, setCrawlTrack] = useState<KnowledgeBaseTrack>("engineering");
  const [crawlModulesText, setCrawlModulesText] = useState("M4, M8");
  const [crawlManualTitle, setCrawlManualTitle] = useState("");
  const [crawlManualSummary, setCrawlManualSummary] = useState("");
  const [crawling, setCrawling] = useState(false);
  const [crawlNotice, setCrawlNotice] = useState<{ ok: boolean; text: string } | null>(null);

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

  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    void fetchApprovedKbAdditionsApi()
      .then((res) => setApprovedAdditions(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isStaff || !crawlerOpen) return;
    void fetchInstructorKbCandidatesApi()
      .then((res) => setCandidates(res.items))
      .catch(() => {});
  }, [isStaff, crawlerOpen]);

  // 链路 A 独立检索管道（绝不混入 runtime-domain 条目）
  const normalizedEngQuery = engSearchQuery.trim().toLowerCase();

  const filteredEngineeringEntries = useMemo(
    () =>
      searchEngineeringKnowledgeBase({
        query: engSearchQuery,
        moduleFilter: engModuleFilter,
        categoryFilter: engCategoryFilter,
        statusFilter: engStatusFilter,
      }),
    [engSearchQuery, engModuleFilter, engCategoryFilter, engStatusFilter]
  );

  const filteredApprovedEngAdditions = useMemo(() => {
    return approvedAdditions.filter((item) => {
      if (item.targetTrack !== "engineering") return false;
      if (engModuleFilter !== "ALL" && !item.proposedModulesJson.includes(engModuleFilter)) {
        return false;
      }
      if (normalizedEngQuery) {
        const hay = `${item.title} ${item.extractedSummary} ${item.sourceUrl}`.toLowerCase();
        if (!hay.includes(normalizedEngQuery)) return false;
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
      if (runtimeSearchQuery.trim()) {
        const q = runtimeSearchQuery.trim().toLowerCase();
        const hay = `${item.title} ${item.extractedSummary} ${item.sourceUrl}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [approvedAdditions, runtimeModuleFilter, runtimeSearchQuery]);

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
        const haystack =
          `${book.title} ${book.authorOrSource} ${book.category} ${book.coreTakeaways} ${book.courseApplication} ${book.keywords.join(" ")} ${book.repoPath}`.toLowerCase();
        if (!haystack.includes(normalizedEngQuery)) return false;
      }
      return true;
    });
  }, [engModuleFilter, engBookCategoryFilter, normalizedEngQuery]);

  // 链路 B 独立检索管道（绝不混入工程规范、个人草稿或 AI-pdf-books）
  const filteredRuntimeEntries = useMemo(
    () =>
      searchRuntimeKnowledgeBase({
        query: runtimeSearchQuery,
        moduleFilter: runtimeModuleFilter,
        stageFilter: runtimeStageFilter,
        statusFilter: runtimeStatusFilter,
      }),
    [runtimeSearchQuery, runtimeModuleFilter, runtimeStageFilter, runtimeStatusFilter]
  );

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
    const now = new Date().toISOString();
    const vaultItem: PersonalVaultItem = {
      id: createVaultClientId("kb"),
      title: params.title,
      entryKind: "clip",
      moduleCode: params.moduleCode || "M1",
      tags: params.tags,
      wikilinks: [],
      personalNotes: "",
      personalQuestions: "",
      sourceType: "teacher_kb",
      sourceId: params.sourceId,
      sourceTitle: params.sourceTitle,
      sourceUrl: params.sourceUrl,
      sourceVersion: params.sourceVersion,
      sourceSnapshot: params.sourceSnapshot,
      archived: false,
      syncState: "local_only",
      createdAt: now,
      updatedAt: now,
    };
    upsertLocalVaultItem(vaultItem);
    setSavedVaultKey(params.key);
    window.setTimeout(
      () => setSavedVaultKey((prev) => (prev === params.key ? null : prev)),
      2000
    );

    if (session) {
      try {
        await upsertPersonalVaultItemApi({
          id: vaultItem.id,
          title: vaultItem.title,
          entryKind: vaultItem.entryKind,
          moduleCode: vaultItem.moduleCode,
          tags: vaultItem.tags,
          personalNotes: vaultItem.personalNotes,
          personalQuestions: vaultItem.personalQuestions,
          sourceType: "teacher_kb",
          sourceId: vaultItem.sourceId,
          sourceTitle: vaultItem.sourceTitle,
          sourceUrl: vaultItem.sourceUrl,
          sourceVersion: vaultItem.sourceVersion,
          sourceSnapshot: vaultItem.sourceSnapshot,
        });
      } catch {
        // local-first retention already complete
      }
    }
  };

  const handleCrawlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crawlUrl.trim()) return;
    setCrawling(true);
    setCrawlNotice(null);
    try {
      const proposedModules = crawlModulesText
        .split(/[,，\s]+/)
        .map((m) => m.trim().toUpperCase())
        .filter(Boolean);
      const res = await fetchUrlAsKbCandidateApi({
        sourceUrl: crawlUrl.trim(),
        targetTrack: crawlTrack,
        proposedModules: proposedModules.length > 0 ? proposedModules : ["M1"],
        manualTitle: crawlManualTitle.trim() || undefined,
        manualSummary: crawlManualSummary.trim() || undefined,
      });
      setCandidates((prev) => [res.candidate, ...prev]);
      setCrawlUrl("");
      setCrawlManualTitle("");
      setCrawlManualSummary("");
      setCrawlNotice({
        ok: true,
        text: res.fetchedLive
          ? "已安全抓取外链页面并入审校队列（需教师批准后才会进入只读教师知识库）。"
          : "外链已入审校队列（外链正文拉取未完整命中，已按人工摘要入队供复核）。",
      });
    } catch (err) {
      setCrawlNotice({
        ok: false,
        text: err instanceof Error ? err.message : "URL 采集校验失败。",
      });
    } finally {
      setCrawling(false);
    }
  };

  const handleReviewCandidate = async (
    candidateId: number,
    reviewStatus: "approved" | "rejected"
  ) => {
    try {
      const res = await reviewKbCandidateApi(candidateId, { reviewStatus });
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? res.candidate : c))
      );
      const approvedRes = await fetchApprovedKbAdditionsApi().catch(() => null);
      if (approvedRes) {
        setApprovedAdditions(approvedRes.items);
      }
    } catch (err) {
      setCrawlNotice({
        ok: false,
        text: err instanceof Error ? err.message : "审校状态更新失败。",
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Authoritative Teacher KB Header & Dual-Track Switcher */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#0b0f19] border border-white/12 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-mono text-slate-400">
              AUTHORITATIVE TEACHER KB (READ-ONLY) · 教师权威课程库 · 个人笔记与修改请前往「我的知识库」
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white">
              教师课程知识库（链路 A 工程规范 vs 链路 B 运行时工作坊）
            </h1>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0"
            role="tablist"
            aria-label="知识库独立检索链路切换"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === "engineering"}
              onClick={() => setActiveTrack("engineering")}
              className={`px-3.5 py-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                activeTrack === "engineering"
                  ? "bg-gemini-purple/25 border-gemini-purple text-white"
                  : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]"
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Terminal className="w-3.5 h-3.5 text-purple-300" />
                <span>链路 A：研发工程知识库</span>
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-0.5 tabular-nums">
                教师核验发布 · 规范 + 已核验外链 + {AI_BOOKS_KNOWLEDGE_BASE.length} 册书库
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === "runtime-domain"}
              onClick={() => setActiveTrack("runtime-domain")}
              className={`px-3.5 py-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                activeTrack === "runtime-domain"
                  ? "bg-emerald-500/20 border-emerald-400 text-white"
                  : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]"
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Cpu className="w-3.5 h-3.5 text-emerald-300" />
                <span>链路 B：Agent 运行时工作坊</span>
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-0.5 tabular-nums">
                给运行中 Agent / RAG · 六步检索与评测 ({RUNTIME_WORKSHOP_KNOWLEDGE_BASE.length} 项契约)
              </div>
            </button>
          </div>
        </div>

        {/* Staff-only KB Crawler Ingestion & Review Panel */}
        {isStaff && (
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-300 inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-gemini-cyan" />
                <span>教师采集通道：通过受控 URL 采集外部技术资料，经人工审核后补充到只读教师库</span>
              </span>
              <button
                type="button"
                onClick={() => setCrawlerOpen((prev) => !prev)}
                className="px-3 py-1.5 rounded-lg bg-gemini-cyan/15 hover:bg-gemini-cyan/25 border border-gemini-cyan/40 text-gemini-cyan font-semibold cursor-pointer whitespace-nowrap"
              >
                {crawlerOpen ? "收起知识采集与审校" : "知识采集与审校"}
              </button>
            </div>

            {crawlerOpen && (
              <div className="p-4 rounded-xl bg-black/45 border border-gemini-cyan/30 space-y-4 text-xs">
                <form onSubmit={handleCrawlSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                    <input
                      type="url"
                      required
                      value={crawlUrl}
                      onChange={(e) => setCrawlUrl(e.target.value)}
                      placeholder="https://...（仅允许公开 HTTPS/HTTP，自动拦截内网地址）"
                      className="sm:col-span-2 px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-white placeholder:text-slate-500"
                    />
                    <select
                      value={crawlTrack}
                      onChange={(e) => setCrawlTrack(e.target.value as KnowledgeBaseTrack)}
                      className="px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-slate-200"
                    >
                      <option value="engineering" className="bg-[#090d16]">
                        链路 A · 工程规范库
                      </option>
                      <option value="runtime-domain" className="bg-[#090d16]">
                        链路 B · 运行时工作坊
                      </option>
                    </select>
                    <input
                      type="text"
                      value={crawlModulesText}
                      onChange={(e) => setCrawlModulesText(e.target.value)}
                      placeholder="适用模块（如 M4, M12）"
                      className="px-3 py-2 rounded-lg bg-white/5 border border-white/15 font-mono text-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={crawlManualTitle}
                      onChange={(e) => setCrawlManualTitle(e.target.value)}
                      placeholder="候选标题（可选，未填时自动提取页面标题）"
                      className="px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-white placeholder:text-slate-500"
                    />
                    <input
                      type="text"
                      value={crawlManualSummary}
                      onChange={(e) => setCrawlManualSummary(e.target.value)}
                      placeholder="补充摘要或要点（可选，用于无法直接抓取正文时的兜底说明）"
                      className="px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-white placeholder:text-slate-500"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400">
                      防 SSRF 校验会拦截 localhost、127.0.0.1、169.254.* 与私有网段。
                    </span>
                    <button
                      type="submit"
                      disabled={crawling}
                      className="px-4 py-2 rounded-lg bg-gemini-cyan text-slate-950 font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      {crawling ? "安全抓取中..." : "采集并进入待审队列"}
                    </button>
                  </div>
                </form>

                {crawlNotice && (
                  <div
                    className={`p-2.5 rounded-lg border ${
                      crawlNotice.ok
                        ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                        : "border-rose-400/35 bg-rose-500/10 text-rose-200"
                    }`}
                  >
                    {crawlNotice.text}
                  </div>
                )}

                {candidates.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-mono text-[11px] text-slate-400">
                      审校队列（共 {candidates.length} 条）
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {candidates.map((cand) => (
                        <div
                          key={cand.id}
                          className="p-3 rounded-xl border border-white/10 bg-white/[0.02] space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                            <span className="text-gemini-cyan">
                              {cand.targetTrack === "runtime-domain" ? "链路 B" : "链路 A"} ·{" "}
                              {cand.proposedModulesJson.join("/")} · {cand.versionTag}
                            </span>
                            <span
                              className={
                                cand.reviewStatus === "approved"
                                  ? "text-emerald-300"
                                  : cand.reviewStatus === "rejected"
                                  ? "text-rose-300"
                                  : "text-amber-300"
                              }
                            >
                              {cand.reviewStatus === "approved"
                                ? "已发布至教师库"
                                : cand.reviewStatus === "rejected"
                                ? "已拒绝"
                                : "待审核"}
                            </span>
                          </div>
                          <div className="font-semibold text-white">{cand.title}</div>
                          <div className="text-[11px] text-slate-400 truncate">{cand.sourceUrl}</div>
                          <p className="text-slate-300 line-clamp-3 leading-relaxed">
                            {cand.extractedSummary}
                          </p>
                          {cand.reviewStatus === "pending" && (
                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => void handleReviewCandidate(cand.id, "rejected")}
                                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-rose-500/20 text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <XCircle className="w-3 h-3" />
                                <span>拒绝</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleReviewCandidate(cand.id, "approved")}
                                className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                <span>批准发布至教师库</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* 链路 A 视图：教师权威研发工程知识库（只读引用，不可直接改写原文）      */}
      {/* =================================================================== */}
      {activeTrack === "engineering" ? (
        <div className="space-y-6" role="tabpanel" aria-label="链路 A 研发工程知识库">
          {/* Header & Engineering Governance Summary */}
          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-gemini-purple/35 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono text-purple-200">
                <BookMarked className="w-4 h-4 text-gemini-purple" />
                <span>
                  链路 A · 教师权威工程库 · 对应仓库 {KB_GOVERNANCE_RULES.repoRootPath} · 集成{" "}
                  {AI_BOOKS_KNOWLEDGE_BASE.length} 册 AI-pdf-books
                </span>
              </div>
              <h2 className="text-xl font-bold text-white">
                开发期工程规范、外链更新增补与 AI-pdf-books 开源书库（只读）
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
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
                className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs sm:text-sm font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                title="仅导出链路 A 教师权威工程规范与参考书目"
              >
                <Download className="w-4 h-4 text-gemini-cyan" />
                <span>导出工程知识 (.md)</span>
              </button>

              {onOpenPersonalVault && (
                <button
                  type="button"
                  onClick={onOpenPersonalVault}
                  className="px-4 py-2.5 rounded-xl bg-gemini-cyan text-slate-950 text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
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
                        ? "bg-gemini-cyan text-slate-950 font-semibold"
                        : "bg-[#0b0f19] border border-white/12 text-slate-300 hover:bg-white/10"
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
                  className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/12 text-slate-300 hover:text-white inline-flex items-center gap-1"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                  <span>AI-pdf-books 源仓库</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                {onOpenBookLab && (
                  <button
                    type="button"
                    onClick={onOpenBookLab}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>进入 Lab 05 AI 备课台</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0b0f19] border border-white/10 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={engSearchQuery}
                  onChange={(e) => setEngSearchQuery(e.target.value)}
                  placeholder="在链路 A（工程规范 / .mdc / ADR / 书库）中检索..."
                  aria-label="搜索研发工程知识库条目"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-gemini-cyan"
                />
              </div>

              <select
                value={engModuleFilter}
                onChange={(e) => setEngModuleFilter(e.target.value)}
                aria-label="按工程模块过滤"
                className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs font-mono text-slate-200 cursor-pointer"
              >
                <option value="ALL" className="bg-[#090d16]">
                  全部工程模块 (M1–M10)
                </option>
                {ENGINEERING_MODULE_CODES.map((m) => (
                  <option key={m} value={m} className="bg-[#090d16]">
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
                  className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-slate-200 cursor-pointer"
                >
                  <option value="ALL" className="bg-[#090d16]">
                    全部 9 类工程知识
                  </option>
                  {(Object.keys(KNOWLEDGE_CATEGORY_LABELS) as KnowledgeCategory[]).map((cat) => (
                    <option key={cat} value={cat} className="bg-[#090d16]">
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
                  className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-slate-200 cursor-pointer"
                >
                  {BOOK_CATEGORY_LIST.map((cat) => (
                    <option key={cat.id} value={cat.id} className="bg-[#090d16]">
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
                          ? "bg-white text-slate-950 font-semibold"
                          : "bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}

              <span className="ml-auto text-xs font-mono text-slate-400 tabular-nums">
                工程规范 {filteredEngineeringEntries.length} · 外链增补{" "}
                {filteredApprovedEngAdditions.length} · 书籍 {filteredEngineeringBooks.length}
              </span>
            </div>
          </div>

          {/* Approved Teacher Crawler Additions (Link A) */}
          {engSectionFilter !== "books" && filteredApprovedEngAdditions.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-gemini-cyan">
                教师审校发布 · 外部工程参考增补（{filteredApprovedEngAdditions.length} 条）
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredApprovedEngAdditions.map((item) => (
                  <article
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#0b0f19] border border-gemini-cyan/25 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-gemini-cyan">
                        <span>
                          外链审校增补 · {item.proposedModulesJson.join("/")} · {item.versionTag}
                        </span>
                        <span className="text-emerald-300">已核验发布</span>
                      </div>
                      <h4 className="text-sm font-bold text-white leading-snug">{item.title}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {item.extractedSummary}
                      </p>
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-mono text-slate-400 hover:text-gemini-cyan inline-flex items-center gap-1"
                      >
                        <span className="truncate">{item.sourceUrl}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </div>
                    <div className="pt-2 border-t border-white/10 flex justify-end">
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gemini-cyan/15 hover:bg-gemini-cyan/25 border border-gemini-cyan/35 text-xs text-gemini-cyan cursor-pointer"
                      >
                        {savedVaultKey === `add-${item.id}` ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>已存入我的库</span>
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
                ))}
              </div>
            </section>
          )}

          {/* Built-in Engineering Team KB Grid */}
          {engSectionFilter !== "books" && filteredEngineeringEntries.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-purple-200">
                  内置团队研发工程规范与踩坑档案（{filteredEngineeringEntries.length} 条）
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEngineeringEntries.map((entry) => {
                  const statusTone =
                    entry.validationStatus === "deprecated"
                      ? "text-rose-300"
                      : entry.validationStatus === "hypothesis"
                      ? "text-amber-300"
                      : "text-emerald-300";

                  return (
                    <article
                      key={entry.id}
                      className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                        entry.validationStatus === "deprecated"
                          ? "bg-rose-500/[0.04] border-rose-400/25"
                          : "bg-[#0b0f19] border-white/12"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                          <span className="text-purple-200">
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

                        <h4 className="text-sm font-bold text-white leading-snug">{entry.title}</h4>
                        <p className="text-xs text-slate-300 leading-relaxed">{entry.summary}</p>

                        <div className="text-[11px] text-slate-400 space-y-1">
                          <div>
                            <span className="text-slate-300 font-medium">适用范围：</span>
                            {entry.scope}
                          </div>
                          <div>
                            <span className="text-slate-300 font-medium">来源与维护：</span>
                            {entry.source} · {entry.owner} · 更新 {entry.updatedAt}
                          </div>
                          <div
                            className={
                              entry.validationStatus === "deprecated"
                                ? "text-rose-300"
                                : "text-amber-300/90"
                            }
                          >
                            <span className="font-medium">注意与警示：</span>
                            {entry.antiPatternOrWarning}
                          </div>
                        </div>

                        <pre className="p-2.5 rounded-xl bg-black/55 border border-white/10 font-mono text-[11px] text-slate-200 whitespace-pre-wrap leading-relaxed">
                          {entry.copyableSnippet}
                        </pre>
                      </div>

                      <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {entry.modules.map((mod) => (
                            <button
                              key={mod}
                              type="button"
                              onClick={() => onJumpToModule(mod.toLowerCase())}
                              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-gemini-cyan hover:text-slate-950 font-mono text-[11px] text-white transition-colors cursor-pointer"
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
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gemini-cyan/15 hover:bg-gemini-cyan/25 border border-gemini-cyan/35 text-xs text-gemini-cyan cursor-pointer whitespace-nowrap"
                          >
                            {savedVaultKey === entry.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span>已存入我的库</span>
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
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer whitespace-nowrap"
                          >
                            {copiedId === entry.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span>已复制</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-gemini-cyan" />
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
                      <h3 className="text-sm font-semibold text-amber-200 flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-amber-300" />
                        <span>
                          AI-pdf-books 开源电子书与论文参考库（当前匹配{" "}
                          {filteredEngineeringBooks.length} / {AI_BOOKS_KNOWLEDGE_BASE.length} 册）
                        </span>
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        归属链路 A 研发工程备课参考，索引 GitHub MinhNguyenDS/AI-pdf-books 全量 73 册 PDF 专著及 5 篇前沿指南。
                      </p>
                    </div>
                    {!isFiltered && filteredEngineeringBooks.length > 18 && (
                      <button
                        type="button"
                        onClick={() => setShowAllBooks(true)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-xs text-amber-200 cursor-pointer"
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
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-300 cursor-pointer"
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

                      return (
                        <article
                          key={book.id}
                          className="p-4 rounded-2xl bg-[#0b0f19] border border-amber-400/20 hover:border-amber-400/40 transition-colors flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-mono tabular-nums">
                              <span className="text-amber-300">{book.category}</span>
                              <span className="text-slate-400">
                                {isRepoBook ? "AI-pdf-books" : "前沿精选"} · {book.sizeMB.toFixed(1)} MB
                              </span>
                            </div>

                            <div>
                              <h4 className="text-sm font-bold text-white leading-snug">
                                {book.title}
                              </h4>
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                {book.authorOrSource}
                              </div>
                            </div>

                            <p className="text-xs text-slate-300 leading-relaxed">
                              {book.coreTakeaways}
                            </p>

                            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/8 text-[11px] text-slate-300 leading-relaxed">
                              <span className="text-gemini-cyan font-medium">课程应用：</span>
                              {book.courseApplication}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-400">
                              {autoTags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-1">
                              {book.targetModules.slice(0, 3).map((mod) => (
                                <button
                                  key={mod}
                                  type="button"
                                  onClick={() => onJumpToModule(mod.toLowerCase())}
                                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-gemini-cyan hover:text-slate-950 font-mono text-[11px] text-white transition-colors cursor-pointer"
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
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gemini-cyan/15 hover:bg-gemini-cyan/25 border border-gemini-cyan/35 text-[11px] text-gemini-cyan cursor-pointer whitespace-nowrap"
                                title="引用保存到我的知识库"
                              >
                                {savedVaultKey === book.id ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span>已存入我的库</span>
                                  </>
                                ) : (
                                  <>
                                    <NotebookPen className="w-3 h-3" />
                                    <span>存入我的知识库</span>
                                  </>
                                )}
                              </button>

                              <a
                                href={bookUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-[11px] text-amber-200"
                              >
                                <span>PDF</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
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
            <div className="p-8 rounded-2xl bg-[#0b0f19] border border-white/10 text-center space-y-3">
              <div className="text-sm font-semibold text-white">
                链路 A（研发工程知识库）当前筛选条件下暂无匹配内容
              </div>
              <p className="text-xs text-slate-400">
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
                className="px-4 py-2 rounded-xl bg-gemini-cyan text-slate-950 font-semibold text-xs hover:opacity-90 cursor-pointer"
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
          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-emerald-400/35 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-300">
                  <Cpu className="w-4 h-4" />
                  <span>
                    链路 B · Agent 运行时工作坊 · 对应骨架 {RUNTIME_KB_WORKSHOP_RULES.repoRootPath}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white">
                  运行时领域知识库工坊：ACL 过滤、混合检索、引用溯源与双层 Eval
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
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
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs sm:text-sm font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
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
                  className="px-3 py-2 rounded-xl bg-black/40 border border-emerald-400/20 text-xs text-slate-200 flex items-center gap-2"
                >
                  <span className="w-5 h-5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{stepText}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
              <span className="text-amber-200/90 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{RUNTIME_KB_WORKSHOP_RULES.simulationNotice}</span>
              </span>

              {onOpenRuntimeLab && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenRuntimeLab("runtime-kb-rag")}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Lab 18 运行时 KB 工坊</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRuntimeLab("agent-workflow-sim")}
                    className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Lab 19 状态机沙盘</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRuntimeLab("gov-trajectory-eval")}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Lab 20 治理轨迹评测</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Runtime Workshop Independent Search & Stage Filters */}
          <div className="p-3.5 rounded-xl bg-[#0b0f19] border border-emerald-400/20 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-emerald-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={runtimeSearchQuery}
                  onChange={(e) => setRuntimeSearchQuery(e.target.value)}
                  placeholder="在链路 B（ACL 过滤 / Citation Grounding / Tombstone / Dual Eval）中检索..."
                  aria-label="搜索运行时工作坊契约"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/5 border border-emerald-400/25 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <select
                value={runtimeModuleFilter}
                onChange={(e) => setRuntimeModuleFilter(e.target.value)}
                aria-label="按 Agent 模块过滤"
                className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs font-mono text-slate-200 cursor-pointer"
              >
                <option value="ALL" className="bg-[#090d16]">
                  全部 Agent 模块 (M11–M13-Eng)
                </option>
                {RUNTIME_WORKSHOP_MODULE_CODES.map((m) => (
                  <option key={m} value={m} className="bg-[#090d16]">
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
                className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-slate-200 cursor-pointer"
              >
                <option value="ALL" className="bg-[#090d16]">
                  全部 6 个运行时阶段
                </option>
                {(Object.keys(RUNTIME_PIPELINE_STAGE_LABELS) as RuntimePipelineStage[]).map(
                  (stage) => (
                    <option key={stage} value={stage} className="bg-[#090d16]">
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
                        ? "bg-emerald-400 text-slate-950 font-semibold"
                        : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <span className="ml-auto text-xs font-mono text-emerald-300 tabular-nums">
                运行时契约 {filteredRuntimeEntries.length} /{" "}
                {RUNTIME_WORKSHOP_KNOWLEDGE_BASE.length}
              </span>
            </div>
          </div>

          {/* Runtime Workshop Entries Grid */}
          {filteredRuntimeEntries.length > 0 ? (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRuntimeEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="p-4 rounded-2xl bg-[#0b0f19] border border-emerald-400/25 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                      <span className="text-emerald-300">
                        链路 B 运行时工作坊 · {RUNTIME_PIPELINE_STAGE_LABELS[entry.pipelineStage]} ·{" "}
                        {entry.modules.join("/")}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{KNOWLEDGE_STATUS_LABELS[entry.validationStatus]}</span>
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white leading-snug">{entry.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{entry.summary}</p>

                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-[11px] text-emerald-100">
                      <span className="font-semibold text-emerald-300">客观验收门禁：</span>
                      {entry.evalGate}
                    </div>

                    <div className="text-[11px] text-slate-400 space-y-1">
                      <div>
                        <span className="text-slate-300 font-medium">适用场景：</span>
                        {entry.scope}
                      </div>
                      <div>
                        <span className="text-slate-300 font-medium">参考实现：</span>
                        <code className="text-slate-200">{entry.repoPath}</code> · {entry.owner} ·
                        更新 {entry.updatedAt}
                      </div>
                      <div className="text-amber-300/90">
                        <span className="font-medium">风险边界：</span>
                        {entry.antiPatternOrWarning}
                      </div>
                    </div>

                    <pre className="p-2.5 rounded-xl bg-black/55 border border-white/10 font-mono text-[11px] text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {entry.copyableSnippet}
                    </pre>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {entry.modules.map((mod) => (
                        <button
                          key={mod}
                          type="button"
                          onClick={() => onJumpToModule(mod.toLowerCase())}
                          className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-400 hover:text-slate-950 font-mono text-[11px] text-emerald-200 transition-colors cursor-pointer"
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gemini-cyan/15 hover:bg-gemini-cyan/25 border border-gemini-cyan/35 text-xs text-gemini-cyan cursor-pointer whitespace-nowrap"
                      >
                        {savedVaultKey === entry.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>已存入我的库</span>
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer whitespace-nowrap"
                      >
                        {copiedId === entry.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>已复制</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-emerald-300" />
                            <span>复制契约</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
              {filteredApprovedRuntimeAdditions.map((item) => (
                <article
                  key={`rt-add-${item.id}`}
                  className="p-4 rounded-2xl bg-[#0b0f19] border border-emerald-400/30 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-emerald-300">
                      <span>
                        外链审校增补 · {item.proposedModulesJson.join("/")} · {item.versionTag}
                      </span>
                      <span>已核验发布</span>
                    </div>
                    <h3 className="text-sm font-bold text-white leading-snug">{item.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.extractedSummary}</p>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono text-slate-400 hover:text-emerald-300 inline-flex items-center gap-1"
                    >
                      <span className="truncate">{item.sourceUrl}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex justify-end">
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
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gemini-cyan/15 hover:bg-gemini-cyan/25 border border-gemini-cyan/35 text-xs text-gemini-cyan cursor-pointer whitespace-nowrap"
                    >
                      {savedVaultKey === `rt-add-${item.id}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>已存入我的库</span>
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
              ))}
            </section>
          ) : (
            <div className="p-8 rounded-2xl bg-[#0b0f19] border border-emerald-400/20 text-center space-y-3">
              <div className="text-sm font-semibold text-white">
                链路 B（Agent 运行时工作坊）当前筛选条件下暂无匹配契约
              </div>
              <p className="text-xs text-slate-400">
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
                className="px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-semibold text-xs hover:opacity-90 cursor-pointer"
              >
                重置链路 B 筛选条件
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
