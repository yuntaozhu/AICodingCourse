import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Download,
  Edit3,
  FileText,
  FileUp,
  HelpCircle,
  PlayCircle,
  Rss,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import {
  AUTHOR_PROFILE_CONFIG,
  getPublishedBlogPosts,
  type BlogContentType,
  type BlogPostRecord,
} from "@/data/blogPosts";
import {
  auditBlogSeoAndGeo,
  deleteLocalPreviewBlogPost,
  loadLocalPreviewBlogPosts,
} from "@/data/blogSeoAndImport";
import type { ProjectIntakePrefillPayload } from "@/data/projectCustomStore";
import { deleteBlogPostApi, fetchBlogPostsApi } from "@/lib/apiClient";
import BlogImportStudioModal from "./BlogImportStudioModal";
import WebsiteNavbar, { type WebsitePageRoute } from "./WebsiteNavbar";

interface BlogHubPageProps {
  onNavigatePage: (page: WebsitePageRoute) => void;
  onOpenBlogPost: (slug: string, preview?: boolean) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onEnterPersonalVault: () => void;
  onEnterProjects?: () => void;
  onStartCustomProject?: (prefill?: ProjectIntakePrefillPayload) => void;
  onOpenBilling: () => void;
  onOpenCohortPanel?: () => void;
  onOpenInstructorCockpit?: () => void;
  onOpenAdminConsole?: () => void;
}

const CONTENT_TYPE_LABELS: Record<"all" | BlogContentType, string> = {
  all: "全部内容",
  article: "图文专栏",
  video: "视频讲解",
  qa: "专题答疑",
};

function renderTypeIcon(contentType: BlogContentType) {
  if (contentType === "video") return <PlayCircle className="h-3.5 w-3.5" />;
  if (contentType === "qa") return <HelpCircle className="h-3.5 w-3.5" />;
  return <FileText className="h-3.5 w-3.5" />;
}

export default function BlogHubPage({
  onNavigatePage,
  onOpenBlogPost,
  onEnterWorkspace,
  onEnterPersonalVault,
  onEnterProjects,
  onStartCustomProject,
  onOpenBilling,
  onOpenCohortPanel,
  onOpenInstructorCockpit,
  onOpenAdminConsole,
}: BlogHubPageProps) {
  const { session } = useAuth();
  const isStaff = Boolean(session?.isAdmin || session?.isInstructorOrTa);

  const [serverPosts, setServerPosts] = useState<BlogPostRecord[]>(() => getPublishedBlogPosts());
  const [localPreviewPosts, setLocalPreviewPosts] = useState<BlogPostRecord[]>(() =>
    loadLocalPreviewBlogPosts()
  );
  const [includeDrafts, setIncludeDrafts] = useState<boolean>(false);

  const [contentFilter, setContentFilter] = useState<"all" | BlogContentType>(() => {
    if (typeof window === "undefined") return "all";
    const t = new URLSearchParams(window.location.search).get("type");
    return t === "article" || t === "video" || t === "qa" ? t : "all";
  });
  const [selectedSeries, setSelectedSeries] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [query, setQuery] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("q") || "";
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const t = params.get("type");
      setContentFilter(t === "article" || t === "video" || t === "qa" ? t : "all");
      setQuery(params.get("q") || "");
    };
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const [studioOpen, setStudioOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPostRecord | null>(null);

  const loadPosts = (withDrafts = includeDrafts) => {
    setLoading(true);
    fetchBlogPostsApi({ includeDrafts: isStaff && withDrafts })
      .then((res) => {
        if (Array.isArray(res.posts)) {
          setServerPosts(res.posts);
        }
      })
      .catch(() => {
        // Offline / fallback cleanly to seed published posts
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    let active = true;
    fetchBlogPostsApi({ includeDrafts: isStaff && includeDrafts })
      .then((res) => {
        if (active && Array.isArray(res.posts)) {
          setServerPosts(res.posts);
        }
      })
      .catch(() => {
        // Keep seeded fallback
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isStaff, includeDrafts]);

  const localSlugSet = useMemo(
    () => new Set(localPreviewPosts.map((p) => p.slug)),
    [localPreviewPosts]
  );

  const posts = useMemo(() => {
    const bySlug = new Map<string, BlogPostRecord>();
    for (const p of serverPosts) {
      bySlug.set(p.slug, p);
    }
    for (const lp of localPreviewPosts) {
      if (!bySlug.has(lp.slug)) {
        bySlug.set(lp.slug, lp);
      }
    }
    return Array.from(bySlug.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [serverPosts, localPreviewPosts]);

  const allSeries = useMemo(() => {
    const set = new Set<string>();
    for (const post of posts) {
      if (post.series?.trim()) set.add(post.series.trim());
    }
    return Array.from(set);
  }, [posts]);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const post of posts) {
      for (const tag of post.tags) tagSet.add(tag);
    }
    return Array.from(tagSet);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (contentFilter !== "all" && post.contentType !== contentFilter) return false;
      if (selectedSeries !== "all" && (post.series || "") !== selectedSeries) return false;
      if (selectedTag !== "all" && !post.tags.includes(selectedTag)) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${post.title} ${post.subtitle} ${post.summary} ${post.series || ""} ${
          post.geoDirectAnswer || ""
        } ${post.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, contentFilter, selectedSeries, selectedTag, query]);

  const isDefaultUnfiltered =
    contentFilter === "all" &&
    selectedSeries === "all" &&
    selectedTag === "all" &&
    !query.trim() &&
    filteredPosts.length > 0;

  const featuredPost = isDefaultUnfiltered ? filteredPosts[0] : null;
  const gridPosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;

  const handleOpenCreateOrImport = (targetPost?: BlogPostRecord | null) => {
    setEditingPost(targetPost ?? null);
    setStudioOpen(true);
  };

  const handleImportedOrSaved = (_savedPosts: BlogPostRecord[], openSlug?: string) => {
    setLocalPreviewPosts(loadLocalPreviewBlogPosts());
    loadPosts(includeDrafts);
    setStudioOpen(false);
    setEditingPost(null);
    if (openSlug && isStaff) {
      const target = _savedPosts.find((p) => p.slug === openSlug);
      onOpenBlogPost(openSlug, target ? target.status !== "published" : false);
    } else if (openSlug && !isStaff) {
      onOpenBlogPost(openSlug, false);
    }
  };

  const handleDeletePost = async (post: BlogPostRecord) => {
    if (localSlugSet.has(post.slug) && !serverPosts.some((s) => s.slug === post.slug)) {
      setLocalPreviewPosts(deleteLocalPreviewBlogPost(post.slug));
      return;
    }
    if (!isStaff) return;
    await deleteBlogPostApi(post.slug).catch(() => null);
    loadPosts(includeDrafts);
  };

  const handleExportBlogBundleJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      author: AUTHOR_PROFILE_CONFIG.displayName,
      posts: filteredPosts,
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <WebsiteNavbar
        activePage="blog"
        onNavigatePage={onNavigatePage}
        onEnterWorkspace={onEnterWorkspace}
        onEnterPersonalVault={onEnterPersonalVault}
        onEnterProjects={onEnterProjects}
        onOpenBilling={onOpenBilling}
        onOpenCohortPanel={onOpenCohortPanel}
        onOpenInstructorCockpit={onOpenInstructorCockpit}
        onOpenAdminConsole={onOpenAdminConsole}
      />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-12">
        {/* Editorial Masthead */}
        <header className="border-b border-slate-200 pb-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="text-xs font-mono font-semibold uppercase tracking-[0.18em] text-sky-700">
                Coding Everything · Editorial Column &amp; Digital Garden
              </div>
              <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                主讲人公开专栏与案例实录
              </h1>
              <p className="mt-2.5 max-w-[66ch] text-[15px] sm:text-base leading-[1.75] text-slate-600">
                围绕「通过 AI Coding 驾驭 AI」，写清工程边界、反平滑拟合与领域实证。读到的好方法可以一键存进「我的知识库」，也可以直接提交你想做的项目，定制自己的学习路径。
              </p>
              <p className="mt-2 text-xs text-slate-500 font-medium">
                {AUTHOR_PROFILE_CONFIG.displayName} · {AUTHOR_PROFILE_CONFIG.roleTitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onEnterWorkspace("m1")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                免费体验 M1（活体沙盒样板）
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onStartCustomProject
                    ? onStartCustomProject()
                    : onNavigatePage("home")
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                提交项目定制路径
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
        </header>

        {/* Featured Lead Monograph Split */}
        {featuredPost && (
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="grid lg:grid-cols-[1.35fr_1fr]">
              <div className="flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-500 tabular-nums">
                    <span className="text-sky-700 font-semibold">主讲人精选置顶</span>
                    {featuredPost.series && (
                      <>
                        <span>·</span>
                        <span className="text-slate-800 font-medium">{featuredPost.series}</span>
                      </>
                    )}
                    <span>·</span>
                    <span>{featuredPost.version}</span>
                    <span>·</span>
                    <span>更新于 {featuredPost.updatedAt}</span>
                    <span>·</span>
                    <span>{featuredPost.readingMinutes} 分钟</span>
                  </div>

                  <h2 className="mt-3 text-2xl font-bold leading-snug text-slate-900 sm:text-[26px]">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBlogPost(featuredPost.slug, featuredPost.status !== "published")
                      }
                      className="text-left hover:text-sky-700 transition-colors cursor-pointer"
                    >
                      {featuredPost.title}
                    </button>
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">{featuredPost.subtitle}</p>

                  {featuredPost.geoDirectAnswer && (
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 font-semibold">
                        核心结论速览 · Direct Answer
                      </div>
                      <p className="mt-1.5 text-sm leading-[1.7] text-slate-800">
                        {featuredPost.geoDirectAnswer}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBlogPost(featuredPost.slug, featuredPost.status !== "published")
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap cursor-pointer"
                    >
                      阅读全文与双向笔记
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {featuredPost.relatedModuleIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onEnterWorkspace(featuredPost.relatedModuleIds[0])}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-white whitespace-nowrap cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
                        直达模块 {featuredPost.relatedModuleIds.map((m) => m.toUpperCase()).join("/")}
                      </button>
                    )}
                  </div>
                  <div className="text-xs font-mono text-slate-500">
                    {featuredPost.tags.slice(0, 4).join(" · ")}
                  </div>
                </div>
              </div>

              {/* Editorial Architectural Summary Plate */}
              <div className="flex flex-col justify-between border-t border-slate-200 bg-slate-50 p-6 lg:border-l lg:border-t-0">
                {featuredPost.coverImageUrl || featuredPost.videoEmbed?.coverImageUrl ? (
                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <img
                      src={featuredPost.coverImageUrl || featuredPost.videoEmbed?.coverImageUrl}
                      alt={featuredPost.title}
                      className="h-52 w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-sky-700">
                      Key Engineering Takeaways
                    </div>
                    <ul className="mt-3 space-y-2.5">
                      {(featuredPost.geoKeyTakeaways || []).slice(0, 3).map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-[13px] leading-[1.6] text-slate-700"
                        >
                          <span className="mt-0.5 font-mono text-sky-700 font-semibold tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-200 pt-4 text-center font-mono text-[11px] tabular-nums">
                  <div className="rounded-lg border border-slate-200 bg-white py-2">
                    <div className="text-slate-500">FAQ 问答</div>
                    <div className="mt-0.5 font-semibold text-slate-900">
                      {featuredPost.faqItems?.length || 0} 组
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white py-2">
                    <div className="text-slate-500">概念链接</div>
                    <div className="mt-0.5 font-semibold text-slate-900">
                      {featuredPost.wikilinks?.length || 0} 条
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white py-2">
                    <div className="text-slate-500">关联案例</div>
                    <div className="mt-0.5 font-semibold text-emerald-700">
                      {featuredPost.relatedCaseIds.length} 项
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Filter, Series & Search Toolbar */}
        <section className="mt-8 flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "article", "video", "qa"] as const).map((typeKey) => (
              <button
                key={typeKey}
                type="button"
                onClick={() => setContentFilter(typeKey)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  contentFilter === typeKey
                    ? "border-sky-700 bg-sky-700 text-white font-semibold"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950"
                }`}
              >
                {CONTENT_TYPE_LABELS[typeKey]}
              </button>
            ))}

            {allSeries.length > 0 && (
              <select
                aria-label="按专栏系列筛选"
                value={selectedSeries}
                onChange={(e) => setSelectedSeries(e.target.value)}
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

        {/* Tag Filters */}
        {(posts.length >= 6 || selectedTag !== "all") && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTag("all")}
              className={`text-xs px-2.5 py-1 rounded-md border cursor-pointer transition-colors ${
                selectedTag === "all"
                  ? "border-emerald-300 text-emerald-800 bg-emerald-50 font-medium"
                  : "border-slate-200 bg-white text-slate-600 hover:text-slate-950"
              }`}
            >
              全部标签
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag === selectedTag ? "all" : tag)}
                className={`text-xs px-2.5 py-1 rounded-md border cursor-pointer transition-colors ${
                  selectedTag === tag
                    ? "border-emerald-300 text-emerald-800 bg-emerald-50 font-medium"
                    : "border-slate-200 bg-white text-slate-600 hover:text-slate-950"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* Feed Grid */}
        <section className="mt-8 grid gap-6 md:grid-cols-2">
          {gridPosts.map((post) => {
            const isLocalPreview =
              localSlugSet.has(post.slug) && !serverPosts.some((s) => s.slug === post.slug);
            const seoAudit = isStaff || isLocalPreview ? auditBlogSeoAndGeo(post) : null;

            return (
              <article
                key={post.slug}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-sky-300"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 tabular-nums">
                    <span className="inline-flex items-center gap-1.5 text-sky-700 font-semibold">
                      {renderTypeIcon(post.contentType)}
                      {CONTENT_TYPE_LABELS[post.contentType]}
                      {post.series ? ` · ${post.series}` : ""}
                    </span>
                    <span>
                      {post.version} · {post.updatedAt} · {post.readingMinutes} 分钟
                    </span>
                  </div>

                  {(post.status !== "published" || isLocalPreview) && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      {post.status !== "published" && (
                        <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-amber-800">
                          {post.status === "draft" ? "内部草稿（未公开）" : "预览态"}
                        </span>
                      )}
                      {isLocalPreview && (
                        <span className="rounded border border-sky-300 bg-sky-50 px-2 py-0.5 text-sky-800">
                          本地浏览器导入预览
                        </span>
                      )}
                    </div>
                  )}

                  <h2 className="mt-3 text-xl font-bold leading-snug text-slate-900">
                    <button
                      type="button"
                      onClick={() => onOpenBlogPost(post.slug, post.status !== "published")}
                      className="text-left hover:text-sky-700 transition-colors cursor-pointer"
                    >
                      {post.title}
                    </button>
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">{post.subtitle}</p>

                  {post.videoEmbed?.coverImageUrl && (
                    <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                      <img
                        src={post.videoEmbed.coverImageUrl}
                        alt={post.videoEmbed.coverCaption}
                        className="h-44 w-full object-cover"
                      />
                      <div className="flex items-center justify-between border-t border-slate-200 px-3 py-2 text-[11px] text-slate-700">
                        <span className="truncate">{post.videoEmbed.platformLabel}</span>
                        <span className="font-mono text-sky-700 font-semibold tabular-nums">
                          {post.videoEmbed.duration}
                        </span>
                      </div>
                    </div>
                  )}

                  <p className="mt-3 text-[14px] leading-[1.7] text-slate-700">
                    {post.geoDirectAnswer || post.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>关键词：{post.tags.slice(0, 4).join(" · ")}</span>
                    {seoAudit && (
                      <span className="font-mono text-[11px] text-emerald-700 font-semibold tabular-nums">
                        SEO/GEO {seoAudit.passedCount}/{seoAudit.totalCount}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenBlogPost(post.slug, post.status !== "published")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap cursor-pointer"
                      >
                        阅读全文与保存笔记
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>

                      {(isStaff || isLocalPreview) && (
                        <button
                          type="button"
                          onClick={() => handleOpenCreateOrImport(post)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700 hover:border-sky-400 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          编辑/SEO
                        </button>
                      )}

                      {(isLocalPreview || (isStaff && post.sourceOrigin !== "seed")) && (
                        <button
                          type="button"
                          onClick={() => void handleDeletePost(post)}
                          aria-label={`删除 ${post.title}`}
                          className="inline-flex items-center rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {post.relatedModuleIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onEnterWorkspace(post.relatedModuleIds[0])}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-sky-700 cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
                        关联 {post.relatedModuleIds.map((m) => m.toUpperCase()).join("/")}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {!loading && filteredPosts.length === 0 && (
          <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-slate-400" />
            <p className="mt-3 text-sm text-slate-600">没有找到符合筛选条件的公开内容。</p>
            <button
              type="button"
              onClick={() => {
                setContentFilter("all");
                setSelectedSeries("all");
                setSelectedTag("all");
                setQuery("");
              }}
              className="mt-4 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              重置筛选条件
            </button>
          </div>
        )}

        {/* Quiet Machine-Readable Discovery Footer (GEO / SEO) */}
        <footer className="mt-16 border-t border-slate-200 pt-6 text-xs text-slate-500">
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
                href="/api/blog/feed.json"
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
