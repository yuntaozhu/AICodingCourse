import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  CheckCircle2,
  Download,
  FileUp,
  Layers,
  LayoutGrid,
  Rss,
  Search,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { AUTHOR_PROFILE_CONFIG } from "@/data/blogAuthorAndFeatured";
import type {
  BlogContentType,
  BlogEditorialKind,
  BlogPostRecord,
} from "@/data/blogPosts";
import {
  downloadBlogSubscribersCsvApi,
  fetchBlogPostsApi,
  upsertBlogPostApi,
} from "@/lib/apiClient";
import BlogSubscribeCard from "@/website/features/blog/BlogSubscribeCard";
import BlogFeaturedLeadCard from "@/website/features/blog/hub/BlogFeaturedLeadCard";
import BlogReadingPathComposer from "@/website/features/blog/hub/BlogReadingPathComposer";
import BlogQuickSearchModal from "@/website/features/blog/detail/BlogQuickSearchModal";
import BlogImportStudioModal from "@/website/features/blog/import-studio/BlogImportStudioModal";
import BlogHubPostCard from "@/website/features/blog/hub/BlogHubPostCard";
import { useBlogHubPosts } from "@/website/features/blog/hub/useBlogHubPosts";
import { useCatalogFilter } from "@/website/shared/hooks/useCatalogFilter";
import { writeStoredBlogHubSearch } from "@/website/shell/routeRegistry";
import { listOntologySlugsInBrowser } from "@/data/ontology/loader";
import { useWebsiteActions } from "@/website/shell/websiteActionsCore";

const HUB_ONTOLOGY_SLUGS = new Set(listOntologySlugsInBrowser());

const CONTENT_TYPE_LABELS: Record<"all" | BlogContentType, string> = {
  all: "全部内容",
  article: "图文专栏",
  video: "视频讲解",
  qa: "专题答疑",
};

const EDITORIAL_KIND_LABELS: Record<"all" | BlogEditorialKind, string> = {
  all: "全部体裁",
  empirical: "一手实证",
  curated_til: "工程笔记",
  evergreen_synthesis: "常青综合",
};

export default function BlogHubPage() {
  const {
    openBlogPost: onOpenBlogPost,
    enterWorkspace: onEnterWorkspace,
    enterPersonalVault,
    navigatePage,
  } = useWebsiteActions();
  const { session } = useAuth();
  const isStaff = Boolean(session?.isAdmin || session?.isInstructorOrTa);

  const [includeDrafts, setIncludeDrafts] = useState<boolean>(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPostRecord | null>(null);
  const [showAllTags, setShowAllTags] = useState(false);
  const [viewMode, setViewMode] = useState<"feed" | "paths">("feed");
  const [visibleCount, setVisibleCount] = useState(12);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);

  const readSlugs = useMemo(() => {
    try {
      const raw = window.localStorage.getItem("cc_blog_read_slugs");
      return new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      return new Set<string>();
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const [onlyOntology, setOnlyOntology] = useState(false);

  const {
    posts,
    loading,
    actionError,
    clearActionError,
    allSeries,
    allTags,
    refreshPosts,
    handleDeletePost,
    isLocalPreviewPost,
  } = useBlogHubPosts({ isStaff, includeDrafts });

  const initialBlogFilters = useMemo(() => {
    const params =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const t = params?.get("type") ?? null;
    const kind = params?.get("kind") ?? null;
    const series = params?.get("series")?.trim() || "all";
    const tag = params?.get("tag")?.trim() || "all";
    return {
      contentType: (t === "article" || t === "video" || t === "qa" ? t : "all") as
        | "all"
        | BlogContentType,
      editorialKind: (kind === "empirical" ||
      kind === "curated_til" ||
      kind === "evergreen_synthesis"
        ? kind
        : "all") as "all" | BlogEditorialKind,
      series,
      tag,
    };
  }, []);

  const syncBlogFromUrl = useCallback((params: URLSearchParams) => {
    const t = params.get("type");
    const kind = params.get("kind");
    return {
      contentType: (t === "article" || t === "video" || t === "qa" ? t : "all") as
        | "all"
        | BlogContentType,
      editorialKind: (kind === "empirical" ||
      kind === "curated_til" ||
      kind === "evergreen_synthesis"
        ? kind
        : "all") as "all" | BlogEditorialKind,
      series: params.get("series")?.trim() || "all",
      tag: params.get("tag")?.trim() || "all",
    };
  }, []);

  const blogPredicate = useCallback(
    (
      post: BlogPostRecord,
      filters: {
        contentType: "all" | BlogContentType;
        editorialKind: "all" | BlogEditorialKind;
        series: string;
        tag: string;
      },
      q: string
    ) => {
      if (onlyOntology && !HUB_ONTOLOGY_SLUGS.has(post.slug)) return false;
      if (filters.contentType !== "all" && post.contentType !== filters.contentType) return false;
      if (
        filters.editorialKind !== "all" &&
        (post.editorialKind || "empirical") !== filters.editorialKind
      ) {
        return false;
      }
      if (filters.series !== "all" && (post.series || "") !== filters.series) return false;
      if (filters.tag !== "all" && !post.tags.includes(filters.tag)) return false;
      if (q) {
        const hay = `${post.title} ${post.subtitle} ${post.summary} ${post.series || ""} ${
          post.geoDirectAnswer || ""
        } ${post.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    },
    []
  );

  const {
    query,
    setQuery: setQueryRaw,
    filters: blogFilters,
    setFilter: setBlogFilterRaw,
    resetAll: resetBlogFiltersRaw,
    filteredItems: filteredPosts,
  } = useCatalogFilter({
    items: posts,
    initialFilters: initialBlogFilters,
    queryParamKey: "q",
    predicate: blogPredicate,
    onSyncFromUrl: syncBlogFromUrl,
  });

  const syncBlogFiltersToUrl = useCallback(
    (next: {
      contentType?: "all" | BlogContentType;
      editorialKind?: "all" | BlogEditorialKind;
      series?: string;
      tag?: string;
      q?: string;
    }) => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams(window.location.search);
      const contentType = next.contentType ?? blogFilters.contentType;
      const editorialKind = next.editorialKind ?? blogFilters.editorialKind;
      const series = next.series ?? blogFilters.series;
      const tag = next.tag ?? blogFilters.tag;
      const q = next.q !== undefined ? next.q : query;
      if (contentType && contentType !== "all") params.set("type", contentType);
      else params.delete("type");
      if (editorialKind && editorialKind !== "all") params.set("kind", editorialKind);
      else params.delete("kind");
      if (series && series !== "all") params.set("series", series);
      else params.delete("series");
      if (tag && tag !== "all") params.set("tag", tag);
      else params.delete("tag");
      if (q.trim()) params.set("q", q.trim());
      else params.delete("q");
      const qs = params.toString();
      writeStoredBlogHubSearch(qs);
      const nextUrl = qs ? `/blog?${qs}` : "/blog";
      window.history.replaceState(null, "", nextUrl);
    },
    [blogFilters.contentType, blogFilters.editorialKind, blogFilters.series, blogFilters.tag, query]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    writeStoredBlogHubSearch(window.location.search.replace(/^\?/, ""));
  }, []);

  const setQuery = useCallback(
    (value: string) => {
      setQueryRaw(value);
      syncBlogFiltersToUrl({ q: value });
    },
    [setQueryRaw, syncBlogFiltersToUrl]
  );

  const setBlogFilter = useCallback(
    <K extends "contentType" | "editorialKind" | "series" | "tag">(
      key: K,
      value: (typeof blogFilters)[K]
    ) => {
      setBlogFilterRaw(key, value);
      if (key === "contentType") {
        syncBlogFiltersToUrl({ contentType: value as "all" | BlogContentType });
      } else if (key === "editorialKind") {
        syncBlogFiltersToUrl({ editorialKind: value as "all" | BlogEditorialKind });
      } else if (key === "series") {
        syncBlogFiltersToUrl({ series: String(value) });
      } else if (key === "tag") {
        syncBlogFiltersToUrl({ tag: String(value) });
      }
    },
    [setBlogFilterRaw, syncBlogFiltersToUrl]
  );

  const resetBlogFilters = useCallback(() => {
    resetBlogFiltersRaw();
    syncBlogFiltersToUrl({
      contentType: "all",
      editorialKind: "all",
      series: "all",
      tag: "all",
      q: "",
    });
  }, [resetBlogFiltersRaw, syncBlogFiltersToUrl]);

  const contentFilter = blogFilters.contentType;
  const editorialFilter = blogFilters.editorialKind;
  const selectedSeries = blogFilters.series;
  const selectedTag = blogFilters.tag;
  const TAG_PREVIEW_LIMIT = 12;
  const visibleTags = useMemo(() => {
    if (showAllTags) return allTags;
    const preview = allTags.slice(0, TAG_PREVIEW_LIMIT);
    if (
      selectedTag !== "all" &&
      !preview.includes(selectedTag) &&
      allTags.includes(selectedTag)
    ) {
      return [...preview, selectedTag];
    }
    return preview;
  }, [allTags, selectedTag, showAllTags]);

  const isDefaultUnfiltered =
    contentFilter === "all" &&
    editorialFilter === "all" &&
    selectedSeries === "all" &&
    selectedTag === "all" &&
    !query.trim() &&
    filteredPosts.length > 0;

  const featuredPost = isDefaultUnfiltered ? filteredPosts[0] : null;
  const gridPosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;
  const paginatedGridPosts = gridPosts.slice(0, visibleCount);
  const seriesGroups = useMemo(() => {
    const map = new Map<string, BlogPostRecord[]>();
    for (const p of filteredPosts) {
      const key = p.series?.trim() || "专栏精选";
      const arr = map.get(key) ?? [];
      arr.push(p);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [filteredPosts]);

  const handleOpenCreateOrImport = (targetPost?: BlogPostRecord | null) => {
    setEditingPost(targetPost ?? null);
    setStudioOpen(true);
  };

  const handleImportedOrSaved = (_savedPosts: BlogPostRecord[], openSlug?: string) => {
    refreshPosts();
    setStudioOpen(false);
    setEditingPost(null);
    if (openSlug && isStaff) {
      const target = _savedPosts.find((p) => p.slug === openSlug);
      onOpenBlogPost(openSlug, target ? target.status !== "published" : false);
    } else if (openSlug && !isStaff) {
      onOpenBlogPost(openSlug, false);
    }
  };

  const handlePromoteToEvergreen = async (post: BlogPostRecord) => {
    if (!isStaff) return;
    const today = new Date().toISOString().slice(0, 10);
    await upsertBlogPostApi({
      ...post,
      editorialKind: "evergreen_synthesis",
      maturityStage: "evergreen",
      updatedAt: today,
      changelog: [
        `升格常青专题 (${today})：由工程笔记并入高密度信任页。`,
        ...(post.changelog || []).slice(0, 19),
      ],
    }).catch(() => null);
    refreshPosts();
  };

  const handleExportBlogBundleJson = async () => {
    let exportPosts = filteredPosts;
    try {
      const res = await fetchBlogPostsApi({
        includeDrafts: isStaff && includeDrafts,
        includeBody: true,
      });
      if (Array.isArray(res.posts) && res.posts.length > 0) {
        const visibleSet = new Set(filteredPosts.map((p) => p.slug));
        exportPosts = res.posts.filter((p) => visibleSet.has(p.slug));
      }
    } catch {
      const { BLOG_POSTS } = await import("@/data/blogPosts");
      const visibleSet = new Set(filteredPosts.map((p) => p.slug));
      exportPosts = BLOG_POSTS.filter((p) => visibleSet.has(p.slug));
    }
    const payload = {
      exportedAt: new Date().toISOString(),
      author: AUTHOR_PROFILE_CONFIG.displayName,
      posts: exportPosts,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `column-blog-bundle-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportSubscribersCsv = () => {
    if (!isStaff) return;
    void downloadBlogSubscribersCsvApi().catch(() => null);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      {/* Phase 1 同源黑曜石专栏宣言头 */}
      <header className="bg-[#050507] text-white border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#bef264]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b00]" />
                <span>Coding Everything · AI Knowledge Sharing</span>
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                公开分享：可带走的 AI 知识
              </h1>
              <p className="mt-3 max-w-[66ch] text-[15px] sm:text-base leading-[1.8] text-white/70">
                把 Agent、知识库、评测与工程边界写成可读的公开笔记。读到有用的方法，可存进「我的知识库」；也可订阅更新，按自己的节奏继续读。
              </p>
              <p className="mt-2.5 text-xs text-white/45 font-mono">
                {AUTHOR_PROFILE_CONFIG.displayName} · {AUTHOR_PROFILE_CONFIG.roleTitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigatePage("packs")}
                className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                可挂载经验包
              </button>
              <button
                type="button"
                onClick={() => navigatePage("concepts")}
                className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                概念词库
              </button>
              <button
                type="button"
                onClick={() => enterPersonalVault()}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-black transition-colors hover:bg-[#bef264] whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                <Bookmark className="h-3.5 w-3.5" />
                打开我的知识库
              </button>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("blog-subscribe-card");
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "center" });
                    return;
                  }
                  window.open("/rss.xml", "_blank", "noopener,noreferrer");
                }}
                className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#bef264] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Rss className="h-3.5 w-3.5" />
                订阅专栏更新
              </button>
              {isStaff && (
                <>
                  <button
                    type="button"
                    onClick={() => setIncludeDrafts((v) => !v)}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      includeDrafts
                        ? "border-amber-300 bg-amber-50 text-amber-800"
                        : "border-slate-200 bg-white text-slate-700 hover:text-slate-950"
                    }`}
                  >
                    {includeDrafts ? "隐藏内部草稿" : "查看草稿 / 预览"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenCreateOrImport(null)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2.5 text-xs font-semibold text-sky-800 transition-colors hover:bg-sky-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileUp className="h-3.5 w-3.5" />
                    导入 Markdown / 撰写
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 与读者共享的知识循环 */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-white/10 pt-6">
            {[
              {
                step: "01 · 公开共享",
                title: `已开放 ${posts.length} 篇工程长文与实证笔记`,
                desc: "不设试读门槛，支持 .md 原文、JSON Feed 与 RSS 自由订阅。",
              },
              {
                step: "02 · 存入外脑",
                title: "一键存进你的「我的知识库」",
                desc: "读到有启发的方法，直接收录并附带只读来源快照，再补充你的个人批注。",
              },
              {
                step: "03 · 二次生长",
                title: "导出为 Obsidian 或 CLAUDE.md",
                desc: "把共享知识转化为你自己的项目规则与双链笔记，在本地持续复用。",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-1"
              >
                <div className="text-[10px] font-mono text-[#bef264]">{item.step}</div>
                <div className="text-xs font-semibold text-white">{item.title}</div>
                <p className="text-[11px] text-white/60 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6">
        {/* Featured Lead Monograph Split */}
        {featuredPost && (
          <BlogFeaturedLeadCard
            featuredPost={featuredPost}
            onOpenBlogPost={onOpenBlogPost}
            onEnterWorkspace={onEnterWorkspace}
          />
        )}

        {/* Filter, Series & Search Toolbar */}
        <section className="mt-8 flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "article", "video", "qa"] as const).map((typeKey) => (
              <button
                key={typeKey}
                type="button"
                onClick={() => setBlogFilter("contentType", typeKey)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  contentFilter === typeKey
                    ? "border-sky-700 bg-sky-700 text-white font-semibold"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950"
                }`}
              >
                {CONTENT_TYPE_LABELS[typeKey]}
              </button>
            ))}
            {(["all", "empirical", "curated_til", "evergreen_synthesis"] as const).map((kindKey) => (
              <button
                key={kindKey}
                type="button"
                onClick={() => setBlogFilter("editorialKind", kindKey)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  editorialFilter === kindKey
                    ? "border-emerald-700 bg-emerald-700 text-white font-semibold"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950"
                }`}
              >
                {EDITORIAL_KIND_LABELS[kindKey]}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setOnlyOntology((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                onlyOntology
                  ? "border-indigo-700 bg-indigo-700 text-white font-semibold"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950"
              }`}
            >
              交互本体（{HUB_ONTOLOGY_SLUGS.size}）
            </button>

            {allSeries.length > 0 && (
              <select
                aria-label="按专栏系列筛选"
                value={selectedSeries}
                onChange={(e) => setBlogFilter("series", e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-sky-600 focus:outline-none"
              >
                <option value="all">全部专栏系列</option>
                {allSeries.map((series) => (
                  <option key={series} value={series}>
                    系列：{series}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索标题、系列、核心结论或标签..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
            />
          </div>
        </section>

        {/* Tag Filters：默认只展示高频标签，避免整页被标签云淹没 */}
        {(posts.length >= 6 || selectedTag !== "all") && allTags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBlogFilter("tag", "all")}
              className={`text-xs px-2.5 py-1 rounded-md border cursor-pointer transition-colors ${
                selectedTag === "all"
                  ? "border-emerald-300 text-emerald-800 bg-emerald-50 font-medium"
                  : "border-slate-200 bg-white text-slate-600 hover:text-slate-950"
              }`}
            >
              全部标签
            </button>
            {visibleTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setBlogFilter("tag", tag === selectedTag ? "all" : tag)}
                className={`text-xs px-2.5 py-1 rounded-md border cursor-pointer transition-colors ${
                  selectedTag === tag
                    ? "border-emerald-300 text-emerald-800 bg-emerald-50 font-medium"
                    : "border-slate-200 bg-white text-slate-600 hover:text-slate-950"
                }`}
              >
                {tag}
              </button>
            ))}
            {allTags.length > 12 && (
              <button
                type="button"
                onClick={() => setShowAllTags((v) => !v)}
                className="text-xs px-2.5 py-1 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-slate-900 cursor-pointer transition-colors"
              >
                {showAllTags ? "收起标签" : `更多标签（${allTags.length - 12}）`}
              </button>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("feed")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                viewMode === "feed"
                  ? "bg-sky-700 text-white"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              全部文章流（{filteredPosts.length}）
            </button>
            <button
              type="button"
              onClick={() => setViewMode("paths")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                viewMode === "paths"
                  ? "bg-sky-700 text-white"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              专题学习路线（{seriesGroups.length}）
            </button>
          </div>
          <button
            type="button"
            onClick={() => setQuickSearchOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-700 hover:border-sky-400 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" />
            <span>全局快速检索 ⌘K</span>
          </button>
        </div>

        <BlogQuickSearchModal open={quickSearchOpen} onClose={() => setQuickSearchOpen(false)} />

        {/* 按项目目标确定性拼装阅读路线（v3.0） */}
        <BlogReadingPathComposer
          posts={posts}
          onOpenPost={(slug) => onOpenBlogPost(slug, false)}
        />

        <div className="mt-6">
          <BlogSubscribeCard compact />
        </div>

        {/* Feed Grid / Learning Paths */}
        {actionError && (
          <div className="mt-6 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
            <span>{actionError}</span>
            <button
              type="button"
              onClick={clearActionError}
              className="ml-4 font-medium underline hover:text-rose-900 cursor-pointer"
            >
              关闭
            </button>
          </div>
        )}
        {viewMode === "paths" ? (
          <section className="mt-8 space-y-6">
            {seriesGroups.map(([seriesName, items]) => {
              const readCount = items.filter((p) => readSlugs.has(p.slug)).length;
              return (
                <div
                  key={seriesName}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <h2 className="text-base font-bold text-slate-900">{seriesName}</h2>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-mono text-slate-600">
                      共 {items.length} 篇 · 已读 {readCount} 篇
                    </span>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {items.map((item, idx) => {
                      const isRead = readSlugs.has(item.slug);
                      return (
                        <button
                          key={item.slug}
                          type="button"
                          onClick={() => onOpenBlogPost(item.slug, false)}
                          className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-left transition hover:border-sky-300 hover:bg-sky-50/50 cursor-pointer"
                        >
                          <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-xs font-bold text-sky-800">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                              <span className="truncate">{item.title}</span>
                              {isRead && (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              )}
                            </div>
                            <div className="mt-1 line-clamp-2 text-xs text-slate-600">
                              {item.geoDirectAnswer || item.summary}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>
        ) : (
          <>
            <section className="deferred-section mt-8 grid gap-6 md:grid-cols-2">
              {paginatedGridPosts.map((post) => (
                <BlogHubPostCard
                  key={post.slug}
                  post={post}
                  isStaff={isStaff}
                  isLocalPreview={isLocalPreviewPost(post.slug)}
                  onOpenBlogPost={onOpenBlogPost}
                  onEditPost={handleOpenCreateOrImport}
                  onDeletePost={(target) => void handleDeletePost(target)}
                  onEnterWorkspace={onEnterWorkspace}
                  onPromoteToEvergreen={(target) => void handlePromoteToEvergreen(target)}
                />
              ))}
            </section>
            {gridPosts.length > paginatedGridPosts.length && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 12)}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 shadow-xs transition hover:border-sky-400 hover:text-sky-800 cursor-pointer"
                >
                  加载更多文章（剩余 {gridPosts.length - paginatedGridPosts.length} 篇）
                </button>
              </div>
            )}
          </>
        )}

        {!loading && filteredPosts.length === 0 && (
          <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-slate-400" />
            <p className="mt-3 text-sm text-slate-600">没有找到符合筛选条件的公开内容。</p>
            <button
              type="button"
              onClick={resetBlogFilters}
              className="mt-4 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              重置筛选条件
            </button>
          </div>
        )}

        {/* Quiet Machine-Readable Discovery Footer (GEO / SEO) */}
        <footer className="deferred-section mt-16 border-t border-slate-200 pt-6 text-xs text-slate-500">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-semibold text-slate-800">订阅与结构化索引（SEO / GEO）</span>
              <span className="ml-2 text-slate-500">
                面向搜索引擎与 AI 知识引擎公开只读文章结构，草稿与学员私有笔记严格隔离。
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
              <a
                href="/llms.txt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-slate-600 hover:text-sky-700"
              >
                /llms.txt
              </a>
              <a
                href="/llms-full.txt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-slate-600 hover:text-sky-700"
              >
                /llms-full.txt
              </a>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-slate-600 hover:text-sky-700"
              >
                /sitemap.xml
              </a>
              <a
                href="/rss.xml"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-slate-600 hover:text-sky-700"
              >
                <Rss className="h-3 w-3" />
                RSS 2.0
              </a>
              <a
                href="/feed.json"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-slate-600 hover:text-sky-700"
              >
                JSON Feed
              </a>
              <button
                type="button"
                onClick={handleExportBlogBundleJson}
                className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:text-emerald-800 cursor-pointer"
              >
                <Download className="h-3 w-3" />
                导出专栏包 (.json)
              </button>
              {isStaff && (
                <button
                  type="button"
                  onClick={handleExportSubscribersCsv}
                  className="inline-flex items-center gap-1 text-amber-800 font-semibold hover:text-amber-900 cursor-pointer"
                >
                  <Download className="h-3 w-3" />
                  导出订阅名单 (.csv)
                </button>
              )}
            </div>
          </div>
        </footer>
      </main>

      <BlogImportStudioModal
        open={studioOpen}
        isStaff={isStaff}
        initialPost={editingPost}
        onClose={() => {
          setStudioOpen(false);
          setEditingPost(null);
        }}
        onImportedOrSaved={handleImportedOrSaved}
      />
    </div>
  );
}
