import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FileText,
  HelpCircle,
  PlayCircle,
  Search,
  Sparkles,
} from "lucide-react";
import {
  AUTHOR_PROFILE_CONFIG,
  getPublishedBlogPosts,
  type BlogContentType,
  type BlogPostRecord,
} from "@/data/blogPosts";
import { fetchBlogPostsApi } from "@/lib/apiClient";
import WebsiteNavbar, { type WebsitePageRoute } from "./WebsiteNavbar";

interface BlogHubPageProps {
  onNavigatePage: (page: WebsitePageRoute) => void;
  onOpenBlogPost: (slug: string, preview?: boolean) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onEnterPersonalVault: () => void;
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

export default function BlogHubPage({
  onNavigatePage,
  onOpenBlogPost,
  onEnterWorkspace,
  onEnterPersonalVault,
  onOpenBilling,
  onOpenCohortPanel,
  onOpenInstructorCockpit,
  onOpenAdminConsole,
}: BlogHubPageProps) {
  const [posts, setPosts] = useState<BlogPostRecord[]>(() => getPublishedBlogPosts());
  const [contentFilter, setContentFilter] = useState<"all" | BlogContentType>(() => {
    if (typeof window === "undefined") return "all";
    const t = new URLSearchParams(window.location.search).get("type");
    return t === "article" || t === "video" || t === "qa" ? t : "all";
  });
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchBlogPostsApi()
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res.posts)) setPosts(res.posts);
      })
      .catch(() => {
        // Fallback smoothly to static published posts when offline
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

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
      if (selectedTag !== "all" && !post.tags.includes(selectedTag)) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${post.title} ${post.subtitle} ${post.summary} ${post.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, contentFilter, selectedTag, query]);

  return (
    <div className="min-h-screen bg-[#020205] text-slate-100">
      <WebsiteNavbar
        activePage="blog"
        onNavigatePage={onNavigatePage}
        onEnterWorkspace={onEnterWorkspace}
        onEnterPersonalVault={onEnterPersonalVault}
        onOpenBilling={onOpenBilling}
        onOpenCohortPanel={onOpenCohortPanel}
        onOpenInstructorCockpit={onOpenInstructorCockpit}
        onOpenAdminConsole={onOpenAdminConsole}
      />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6">
        <header className="border-b border-white/[0.08] pb-8">
          <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#00d2ff]">
            Public Column · Articles / Video / Q&amp;A
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            主讲人公开专栏与案例实录
          </h1>
          <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-slate-300">
            持续发布 AI Coding 工程实践、案例复盘视频、读者高频答疑，以及同步在国内社交媒体分享的方法卡片。每一篇公开内容均可一键保存到你自己的「我的知识库」，并在原文版本升级时对比差异。
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {AUTHOR_PROFILE_CONFIG.socialChannels.slice(0, 6).map((ch) => (
              <a
                key={ch.id}
                href={ch.href}
                target={ch.href.startsWith("http") ? "_blank" : undefined}
                rel={ch.href.startsWith("http") ? "noreferrer" : undefined}
                onClick={(e) => {
                  if (ch.href.startsWith("/blog?type=")) {
                    e.preventDefault();
                    const typeVal = ch.href.split("type=")[1] as BlogContentType;
                    setContentFilter(typeVal);
                  } else if (ch.href === "/blog") {
                    e.preventDefault();
                    setContentFilter("article");
                  }
                }}
                className="flex items-center justify-between rounded-md border border-white/[0.08] bg-[#0b0f19] px-3.5 py-2.5 text-left transition-colors hover:border-[#00d2ff]/50"
              >
                <div>
                  <div className="text-xs font-semibold text-white">{ch.label}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{ch.handle}</div>
                </div>
                <span className="text-[11px] font-mono text-[#00d2ff] flex items-center gap-1">
                  {ch.statusLabel}
                  <ExternalLink className="h-3 w-3" />
                </span>
              </a>
            ))}
          </div>
        </header>

        {/* Filter & Search Bar */}
        <section className="mt-8 flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "article", "video", "qa"] as const).map((typeKey) => (
              <button
                key={typeKey}
                type="button"
                onClick={() => setContentFilter(typeKey)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  contentFilter === typeKey
                    ? "border-[#00d2ff] bg-[#00d2ff]/12 text-[#00d2ff]"
                    : "border-white/[0.1] bg-[#0b0f19] text-slate-300 hover:border-white/25 hover:text-white"
                }`}
              >
                {CONTENT_TYPE_LABELS[typeKey]}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索标题、关键词或案例..."
              className="w-full rounded-md border border-white/[0.1] bg-[#0b0f19] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[#00d2ff] focus:outline-none"
            />
          </div>
        </section>

        {/* Tag Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedTag("all")}
            className={`text-xs px-2 py-1 rounded border transition-colors ${
              selectedTag === "all"
                ? "border-emerald-400/50 text-emerald-300 bg-emerald-500/10"
                : "border-white/[0.06] text-slate-400 hover:text-slate-200"
            }`}
          >
            全部标签
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag === selectedTag ? "all" : tag)}
              className={`text-xs px-2 py-1 rounded border transition-colors ${
                selectedTag === tag
                  ? "border-emerald-400/50 text-emerald-300 bg-emerald-500/10"
                  : "border-white/[0.06] text-slate-400 hover:text-slate-200"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Feed Grid */}
        <section className="mt-8 grid gap-6 md:grid-cols-2">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#0b0f19] p-6 transition-colors hover:border-white/20"
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs font-mono text-slate-400 tabular-nums">
                  <span className="inline-flex items-center gap-1.5 text-[#00d2ff]">
                    {post.contentType === "video" ? (
                      <PlayCircle className="h-3.5 w-3.5" />
                    ) : post.contentType === "qa" ? (
                      <HelpCircle className="h-3.5 w-3.5" />
                    ) : (
                      <FileText className="h-3.5 w-3.5" />
                    )}
                    {CONTENT_TYPE_LABELS[post.contentType]}
                  </span>
                  <span>
                    {post.version} · 更新于 {post.updatedAt} · {post.readingMinutes} 分钟阅读
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-bold leading-snug text-white">
                  <button
                    type="button"
                    onClick={() => onOpenBlogPost(post.slug, post.status !== "published")}
                    className="text-left hover:text-[#00d2ff] transition-colors"
                  >
                    {post.title}
                  </button>
                </h2>
                <p className="mt-1.5 text-sm text-slate-400">{post.subtitle}</p>

                {post.videoEmbed?.coverImageUrl && (
                  <div className="mt-4 overflow-hidden rounded-md border border-white/[0.08] bg-[#05070e]">
                    <img
                      src={post.videoEmbed.coverImageUrl}
                      alt={post.videoEmbed.coverCaption}
                      className="h-44 w-full object-cover opacity-90"
                    />
                    <div className="flex items-center justify-between border-t border-white/[0.06] px-3 py-2 text-[11px] text-slate-300">
                      <span className="truncate">{post.videoEmbed.platformLabel}</span>
                      <span className="font-mono text-[#00d2ff] tabular-nums">
                        {post.videoEmbed.duration}
                      </span>
                    </div>
                  </div>
                )}

                <p className="mt-3 text-sm leading-relaxed text-slate-300">{post.summary}</p>
              </div>

              <div className="mt-6 border-t border-white/[0.06] pt-4">
                <div className="text-xs text-slate-400">
                  关键词：{post.tags.join(" · ")}
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenBlogPost(post.slug, post.status !== "published")}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#00d2ff] px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
                  >
                    阅读全文与保存笔记
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  {post.relatedModuleIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onEnterWorkspace(post.relatedModuleIds[0])}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
                      关联模块：{post.relatedModuleIds.map((m) => m.toUpperCase()).join(" / ")}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>

        {!loading && filteredPosts.length === 0 && (
          <div className="mt-12 rounded-lg border border-white/[0.08] bg-[#0b0f19] p-10 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-slate-500" />
            <p className="mt-3 text-sm text-slate-300">没有找到符合筛选条件的公开内容。</p>
            <button
              type="button"
              onClick={() => {
                setContentFilter("all");
                setSelectedTag("all");
                setQuery("");
              }}
              className="mt-4 rounded-md border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.06]"
            >
              重置筛选条件
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
