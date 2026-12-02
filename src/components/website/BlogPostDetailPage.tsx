import { isValidElement, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft,
  ArrowUpRight,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  History,
  Link2,
  ListTree,
  MessageSquare,
  PlayCircle,
  Send,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import {
  AUTHOR_PROFILE_CONFIG,
  BLOG_POSTS,
  getBlogPostBySlug,
  type BlogPostRecord,
} from "@/data/blogPosts";
import {
  auditBlogSeoAndGeo,
  autoEnrichPostSeoAndGeo,
  buildPostCitationText,
  computeBlogBacklinks,
  exportBlogPostAsMarkdownWithFrontmatter,
  extractBlogToc,
  loadLocalPreviewBlogPosts,
  slugifyHeadingAnchor,
  type BlogBacklinkItem,
  type BlogHeadingTocItem,
} from "@/data/blogSeoAndImport";
import {
  createVaultClientId,
  savePendingVaultClip,
  upsertLocalVaultItem,
} from "@/data/personalVaultStore";
import type { ProjectIntakePrefillPayload } from "@/data/projectCustomStore";
import {
  fetchBlogPostDetailApi,
  postBlogCommentApi,
  upsertPersonalVaultItemApi,
  type BlogCommentItem,
} from "@/lib/apiClient";
import { isUserSignedIn } from "@/lib/authTokenStore";
import BlogImportStudioModal from "./BlogImportStudioModal";
import WebsiteNavbar, { type WebsitePageRoute } from "./WebsiteNavbar";

interface BlogPostDetailPageProps {
  slug: string;
  preview?: boolean;
  onBackToBlog: () => void;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onEnterPersonalVault: () => void;
  onStartCustomProject?: (prefill?: ProjectIntakePrefillPayload) => void;
  onOpenBilling: () => void;
  onOpenCohortPanel?: () => void;
  onOpenInstructorCockpit?: () => void;
  onOpenAdminConsole?: () => void;
  onPostLoaded?: (post: BlogPostRecord) => void;
  onOpenOtherBlogPost?: (slug: string, preview?: boolean) => void;
}

function extractNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node) && node.props?.children) {
    return extractNodeText(node.props.children);
  }
  return "";
}

function preprocessWikilinks(markdown: string, allKnownPosts: BlogPostRecord[]): string {
  return markdown.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, targetRaw: string, alias?: string) => {
    const target = targetRaw.trim();
    const label = (alias || target).trim();
    const matchedPost = allKnownPosts.find(
      (p) => p.slug === target || p.title.toLowerCase().includes(target.toLowerCase())
    );
    if (matchedPost) {
      return `[${label}](/blog/${encodeURIComponent(matchedPost.slug)})`;
    }
    return `[${label}](/blog?q=${encodeURIComponent(target)})`;
  });
}

export default function BlogPostDetailPage({
  slug,
  preview = false,
  onBackToBlog,
  onNavigatePage,
  onEnterWorkspace,
  onEnterPersonalVault,
  onStartCustomProject,
  onOpenBilling,
  onOpenCohortPanel,
  onOpenInstructorCockpit,
  onOpenAdminConsole,
  onPostLoaded,
  onOpenOtherBlogPost,
}: BlogPostDetailPageProps) {
  const { session } = useAuth();
  const isStaff = Boolean(session?.isAdmin || session?.isInstructorOrTa);

  const [post, setPost] = useState<BlogPostRecord | null>(() => {
    const seeded = getBlogPostBySlug(slug, preview);
    if (seeded) return autoEnrichPostSeoAndGeo(seeded);
    const localHit = loadLocalPreviewBlogPosts().find((p) => p.slug === slug);
    return localHit ? autoEnrichPostSeoAndGeo(localHit) : null;
  });
  const [toc, setToc] = useState<BlogHeadingTocItem[]>(() =>
    post ? extractBlogToc(post.bodyMarkdown) : []
  );
  const [backlinks, setBacklinks] = useState<BlogBacklinkItem[]>(() =>
    post
      ? computeBlogBacklinks(
          post,
          [...BLOG_POSTS.filter((p) => p.status === "published"), ...loadLocalPreviewBlogPosts()]
        )
      : []
  );
  const [comments, setComments] = useState<BlogCommentItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showChangelog, setShowChangelog] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const [readingProgress, setReadingProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string>("");
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);
  const [copiedCitation, setCopiedCitation] = useState(false);

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [savingToVault, setSavingToVault] = useState(false);

  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

  const onPostLoadedRef = useRef(onPostLoaded);
  useEffect(() => {
    onPostLoadedRef.current = onPostLoaded;
  }, [onPostLoaded]);

  useEffect(() => {
    let active = true;
    const localMatch = loadLocalPreviewBlogPosts().find((p) => p.slug === slug);

    fetchBlogPostDetailApi(slug, preview)
      .then((res) => {
        if (!active) return;
        const enriched = autoEnrichPostSeoAndGeo(res.post);
        setErrorMsg(null);
        setPost(enriched);
        setToc(res.toc && res.toc.length > 0 ? res.toc : extractBlogToc(enriched.bodyMarkdown));
        setBacklinks(res.backlinks || []);
        setComments(res.comments || []);
        onPostLoadedRef.current?.(enriched);
      })
      .catch((err) => {
        if (!active) return;
        const fallback = localMatch || getBlogPostBySlug(slug, false);
        if (fallback) {
          const enriched = autoEnrichPostSeoAndGeo(fallback);
          setErrorMsg(null);
          setPost(enriched);
          setToc(extractBlogToc(enriched.bodyMarkdown));
          setBacklinks(
            computeBlogBacklinks(enriched, [
              ...BLOG_POSTS.filter((p) => p.status === "published"),
              ...loadLocalPreviewBlogPosts(),
            ])
          );
          onPostLoadedRef.current?.(enriched);
        } else {
          setPost(null);
          setErrorMsg(err instanceof Error ? err.message : "加载文章失败或暂无预览权限。");
        }
      });

    return () => {
      active = false;
    };
  }, [slug, preview]);

  // Reading progress & active heading highlight
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setReadingProgress(pct);

      if (toc.length > 0) {
        let current = toc[0].id;
        for (const item of toc) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= 140) {
            current = item.id;
          }
        }
        setActiveHeadingId(current);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [toc]);

  const allKnownPosts = useMemo(() => {
    const map = new Map<string, BlogPostRecord>();
    for (const p of BLOG_POSTS.filter((item) => item.status === "published")) {
      map.set(p.slug, p);
    }
    for (const lp of loadLocalPreviewBlogPosts()) {
      map.set(lp.slug, lp);
    }
    if (post) map.set(post.slug, post);
    return Array.from(map.values());
  }, [post]);

  const adjacentPosts = useMemo(() => {
    if (!post) return { prev: null as BlogPostRecord | null, next: null as BlogPostRecord | null };
    const sorted = [...allKnownPosts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const sameSeries = post.series
      ? sorted.filter((p) => p.series === post.series)
      : sorted;
    const pool = sameSeries.length >= 2 ? sameSeries : sorted;
    const idx = pool.findIndex((p) => p.slug === post.slug);
    if (idx < 0) return { prev: null, next: null };
    return {
      prev: idx > 0 ? pool[idx - 1] : null,
      next: idx < pool.length - 1 ? pool[idx + 1] : null,
    };
  }, [allKnownPosts, post]);

  const renderedMarkdown = useMemo(
    () => (post ? preprocessWikilinks(post.bodyMarkdown, allKnownPosts) : ""),
    [post, allKnownPosts]
  );

  const seoAudit = useMemo(() => (post ? auditBlogSeoAndGeo(post) : null), [post]);

  const handleOpenPostBySlug = (targetSlug: string) => {
    if (onOpenOtherBlogPost) {
      onOpenOtherBlogPost(targetSlug, false);
      return;
    }
    window.dispatchEvent(
      new CustomEvent("app:open-blog-post", {
        detail: { slug: targetSlug, preview: false },
      })
    );
  };

  const handleSaveToVault = async () => {
    if (!post) return;
    setSavingToVault(true);
    setSavedNotice(null);

    const payload = {
      title: `专栏笔记 · ${post.title}`,
      entryKind: post.contentType === "qa" ? ("qa" as const) : ("clip" as const),
      moduleCode: post.relatedModuleIds[0]?.toUpperCase() || "M1",
      tags: post.tags.slice(0, 6),
      personalNotes: post.geoDirectAnswer ? `核心结论：${post.geoDirectAnswer}` : "",
      personalQuestions: "",
      sourceType: "blog" as const,
      sourceId: post.slug,
      sourceTitle: post.title,
      sourceUrl: `/blog/${post.slug}`,
      sourceVersion: post.version,
      sourceSnapshot: `${post.summary}\n\n${post.bodyMarkdown.slice(0, 700)}`,
    };

    const localItem = {
      id: createVaultClientId("blog"),
      ...payload,
      wikilinks: post.wikilinks || [],
      archived: false,
      syncState: "local_only" as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    upsertLocalVaultItem(localItem);

    if (!isUserSignedIn()) {
      savePendingVaultClip({
        ...payload,
        createdAt: new Date().toISOString(),
      });
      setSavedNotice("已先保存在当前浏览器本地，登录后将自动同步到你的云端「我的知识库」。");
      setSavingToVault(false);
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }

    try {
      await upsertPersonalVaultItemApi({
        id: localItem.id,
        ...payload,
      });
      setSavedNotice("已保存到「我的知识库」，并保留版本与原文快照。可随时编辑个人理解或导出 Markdown。");
    } catch {
      setSavedNotice("已写入本地「我的知识库」缓存；请稍后在工作台同步至云端。");
    } finally {
      setSavingToVault(false);
    }
  };

  const handleCopyCitation = async () => {
    if (!post) return;
    const canonical =
      typeof window !== "undefined"
        ? `${window.location.origin}/blog/${encodeURIComponent(post.slug)}`
        : `/blog/${post.slug}`;
    const text = buildPostCitationText(post, canonical);
    await navigator.clipboard?.writeText(text).catch(() => null);
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    if (!post) return;
    const md = exportBlogPostAsMarkdownWithFrontmatter(post);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${post.slug}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveCommentReplyToVault = async (comment: BlogCommentItem) => {
    if (!post) return;
    const payload = {
      title: `作者答疑摘录 · ${post.title.slice(0, 24)}`,
      entryKind: "qa" as const,
      moduleCode: post.relatedModuleIds[0]?.toUpperCase() || "M1",
      tags: [...post.tags.slice(0, 4), "作者回复"],
      personalNotes: "",
      personalQuestions: "",
      sourceType: "blog" as const,
      sourceId: post.slug,
      sourceTitle: `${post.title}（${comment.isAuthorReply ? "作者回复" : "讨论区"}）`,
      sourceUrl: `/blog/${post.slug}`,
      sourceVersion: post.version,
      sourceSnapshot: `${comment.authorName}：${comment.content}`,
    };

    const localId = createVaultClientId("reply");
    upsertLocalVaultItem({
      id: localId,
      ...payload,
      wikilinks: [],
      archived: false,
      syncState: "local_only",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    if (isUserSignedIn()) {
      await upsertPersonalVaultItemApi({ id: localId, ...payload }).catch(() => null);
    }
    setSavedNotice("已将该条讨论回复保存进「我的知识库」。");
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !commentText.trim()) return;
    if (!isUserSignedIn()) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    setSubmittingComment(true);
    setCommentError(null);
    try {
      const res = await postBlogCommentApi(post.slug, {
        content: commentText.trim(),
      });
      setComments((prev) => [res.comment, ...prev]);
      setCommentText("");
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : "提交留言失败。");
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020205] text-slate-100">
      {/* 2px Fixed Top Reading Progress Bar */}
      <div className="fixed left-0 right-0 top-0 z-50 h-0.5 bg-white/[0.06]">
        <div
          className="h-full bg-[#00d2ff] transition-[width] duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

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

      <main className="mx-auto max-w-[1320px] px-4 pb-24 pt-10 sm:px-6 sm:pt-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <button
              type="button"
              onClick={onBackToBlog}
              className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回专栏列表
            </button>
            {post?.series && (
              <>
                <span>/</span>
                <span className="font-mono text-[#00d2ff]">{post.series}</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {post && post.status !== "published" && (
              <span className="border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 text-xs font-mono text-amber-300">
                草稿 / 内部预览态（未对公众开放）
              </span>
            )}
            {post && isStaff && (
              <button
                type="button"
                onClick={() => setEditorOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0b0f19] px-3 py-1.5 text-xs text-slate-200 hover:border-[#00d2ff]/50 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                编辑本文 &amp; SEO/GEO
              </button>
            )}
          </div>
        </div>

        {errorMsg || !post ? (
          <div className="mx-auto max-w-2xl rounded-lg border border-white/[0.08] bg-[#0b0f19] p-10 text-center">
            <h1 className="text-xl font-bold text-white">无法查看该内容</h1>
            <p className="mt-2 text-sm text-slate-400">
              {errorMsg || "未找到对应文章或该文章处于草稿状态。"}
            </p>
            <button
              type="button"
              onClick={onBackToBlog}
              className="mt-5 rounded-md bg-[#00d2ff] px-4 py-2 text-xs font-semibold text-slate-950 cursor-pointer"
            >
              回到专栏首页
            </button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[220px_minmax(0,1fr)_300px] items-start">
            {/* Left Sticky Interactive TOC (Desktop Digital Garden Rail) */}
            <aside className="hidden xl:block sticky top-28 space-y-4">
              <div className="rounded-lg border border-white/[0.08] bg-[#0b0f19] p-4">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-[#00d2ff]">
                    <ListTree className="h-3.5 w-3.5" />
                    文章导航
                  </span>
                  <span className="tabular-nums">{readingProgress}%</span>
                </div>

                <nav className="mt-3 space-y-1 text-xs">
                  {post.geoDirectAnswer && (
                    <a
                      href="#geo-direct-answer"
                      className="block rounded px-2 py-1 text-emerald-300 hover:bg-white/[0.04]"
                    >
                      核心结论速览 (GEO)
                    </a>
                  )}
                  {toc.map((item) => {
                    const isActive = activeHeadingId === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById(item.id)?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          });
                        }}
                        className={`block rounded px-2 py-1 transition-colors ${
                          item.level === 3 ? "pl-4 text-[11px]" : "font-medium"
                        } ${
                          isActive
                            ? "bg-[#00d2ff]/12 text-[#00d2ff]"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {item.text}
                      </a>
                    );
                  })}
                  {post.faqItems && post.faqItems.length > 0 && (
                    <a
                      href="#faq-section"
                      className="block rounded px-2 py-1 text-slate-400 hover:text-slate-200"
                    >
                      常见问题 FAQ ({post.faqItems.length})
                    </a>
                  )}
                  {backlinks.length > 0 && (
                    <a
                      href="#backlinks-network"
                      className="block rounded px-2 py-1 text-slate-400 hover:text-slate-200"
                    >
                      双向链接网络 ({backlinks.length})
                    </a>
                  )}
                </nav>
              </div>
            </aside>

            {/* Primary 68ch Reading Column */}
            <article className="mx-auto w-full max-w-[68ch] min-w-0">
              <header className="border-b border-white/[0.08] pb-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-400 tabular-nums">
                  <span className="text-[#00d2ff]">
                    {post.contentType === "video"
                      ? "视频讲解"
                      : post.contentType === "qa"
                      ? "专题答疑"
                      : "图文专栏"}
                  </span>
                  <span>·</span>
                  <span>版本 {post.version}</span>
                  <span>·</span>
                  <span>更新于 {post.updatedAt}</span>
                  <span>·</span>
                  <span>{post.readingMinutes} 分钟</span>
                </div>

                <h1 className="mt-3 text-2xl font-bold leading-tight text-white sm:text-3xl">
                  {post.title}
                </h1>
                <p className="mt-2.5 text-base leading-relaxed text-slate-300">{post.subtitle}</p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSaveToVault}
                    disabled={savingToVault}
                    className="inline-flex items-center gap-2 rounded-md bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-300 disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    {savingToVault ? "正在保存..." : "一键保存到我的知识库"}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopyCitation()}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0b0f19] px-3 py-2 text-xs text-slate-200 hover:border-[#00d2ff]/50 whitespace-nowrap cursor-pointer"
                  >
                    {copiedCitation ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-300" />
                        已复制引用
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#00d2ff]" />
                        复制规范引用
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadMarkdown}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0b0f19] px-3 py-2 text-xs text-slate-200 hover:border-[#00d2ff]/50 whitespace-nowrap cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-[#00d2ff]" />
                    导出 .md
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowChangelog((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0b0f19] px-3 py-2 text-xs text-slate-300 hover:border-white/25 hover:text-white whitespace-nowrap cursor-pointer"
                  >
                    <History className="h-3.5 w-3.5 text-[#00d2ff]" />
                    修订记录 ({post.changelog.length})
                    {showChangelog ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {savedNotice && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
                    <span className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-300" />
                      {savedNotice}
                    </span>
                    <button
                      type="button"
                      onClick={onEnterPersonalVault}
                      className="font-semibold text-emerald-300 underline hover:text-white cursor-pointer"
                    >
                      打开我的知识库 →
                    </button>
                  </div>
                )}

                {showChangelog && (
                  <div className="mt-4 rounded-md border border-white/[0.08] bg-[#0b0f19] p-4 text-xs text-slate-300">
                    <div className="font-semibold text-white">版本演进摘要</div>
                    <ul className="mt-2 space-y-1.5 list-disc pl-4">
                      {post.changelog.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </header>

              {/* GEO Direct Answer & Key Takeaways Box */}
              {post.geoDirectAnswer && (
                <section
                  id="geo-direct-answer"
                  className="mt-6 rounded-lg border border-[#00d2ff]/25 bg-[#08101c] p-5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#00d2ff]">
                      核心结论速览 · Direct Answer (GEO)
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      可引用工程摘要
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-100">
                    {post.geoDirectAnswer}
                  </p>
                  {post.geoKeyTakeaways && post.geoKeyTakeaways.length > 0 && (
                    <ul className="mt-3 space-y-1.5 border-t border-white/[0.06] pt-3 text-xs text-slate-300">
                      {post.geoKeyTakeaways.map((takeaway, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="font-mono text-emerald-300 tabular-nums">
                            0{idx + 1}.
                          </span>
                          <span>{takeaway}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {/* Mobile & Tablet Inline TOC Accordion */}
              {toc.length > 0 && (
                <div className="xl:hidden mt-5 rounded-lg border border-white/[0.08] bg-[#0b0f19]">
                  <button
                    type="button"
                    onClick={() => setMobileTocOpen((v) => !v)}
                    className="flex w-full items-center justify-between px-4 py-3 text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ListTree className="h-3.5 w-3.5 text-[#00d2ff]" />
                      文章结构目录（{toc.length} 节）
                    </span>
                    {mobileTocOpen ? (
                      <ChevronUp className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    )}
                  </button>
                  {mobileTocOpen && (
                    <nav className="border-t border-white/[0.08] px-4 py-3 space-y-1.5 text-xs">
                      {toc.map((item) => (
                        <a
                          key={item.id}
                          href={`#${item.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            setMobileTocOpen(false);
                            document.getElementById(item.id)?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                          }}
                          className={`block rounded px-2 py-1 text-slate-300 hover:bg-white/[0.04] hover:text-[#00d2ff] ${
                            item.level === 3 ? "pl-5 text-[11px]" : "font-medium"
                          }`}
                        >
                          {item.text}
                        </a>
                      ))}
                    </nav>
                  )}
                </div>
              )}

              {/* Cover Image for non-video articles */}
              {!post.videoEmbed && post.coverImageUrl && (
                <div className="mt-6 overflow-hidden rounded-lg border border-white/[0.1] bg-[#0b0f19]">
                  <img
                    src={post.coverImageUrl}
                    alt={post.title}
                    className="max-h-80 w-full object-cover opacity-90"
                  />
                </div>
              )}

              {/* Video Player Card */}
              {post.videoEmbed && (
                <section className="mt-6 overflow-hidden rounded-lg border border-white/[0.1] bg-[#0b0f19]">
                  {post.videoEmbed.coverImageUrl && (
                    <div className="relative bg-[#05070e]">
                      <img
                        src={post.videoEmbed.coverImageUrl}
                        alt={post.videoEmbed.coverCaption}
                        className="max-h-80 w-full object-cover opacity-85"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono text-[#00d2ff]">
                        <PlayCircle className="h-4 w-4" />
                        {post.videoEmbed.platformLabel} · 时长 {post.videoEmbed.duration}
                      </div>
                      <p className="mt-1 text-sm text-slate-200">{post.videoEmbed.coverCaption}</p>
                    </div>
                    <a
                      href={post.videoEmbed.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#00d2ff]/40 bg-[#00d2ff]/10 px-3 py-2 text-xs font-medium text-[#00d2ff] hover:bg-[#00d2ff]/20"
                    >
                      前往视频平台观看完整高清版
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </section>
              )}

              {/* Markdown Body with Explicit Editorial Typography, Heading Anchors, Wikilinks & Code Copy */}
              <div className="mt-8 max-w-none text-slate-300">
                <ReactMarkdown
                  components={{
                    h2: ({ children }) => {
                      const id = slugifyHeadingAnchor(extractNodeText(children));
                      return (
                        <h2
                          id={id}
                          className="mt-10 mb-4 scroll-mt-24 border-b border-white/[0.08] pb-2.5 text-xl font-bold tracking-tight text-white"
                        >
                          {children}
                        </h2>
                      );
                    },
                    h3: ({ children }) => {
                      const id = slugifyHeadingAnchor(extractNodeText(children));
                      return (
                        <h3
                          id={id}
                          className="mt-7 mb-3 scroll-mt-24 text-lg font-semibold text-slate-100"
                        >
                          {children}
                        </h3>
                      );
                    },
                    h4: ({ children }) => (
                      <h4 className="mt-5 mb-2 text-base font-semibold text-slate-200">
                        {children}
                      </h4>
                    ),
                    p: ({ children }) => (
                      <p className="my-4 text-[15.5px] leading-[1.85] text-slate-300">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="my-4 ml-5 list-disc space-y-2 text-[15.5px] leading-[1.8] text-slate-300 marker:text-[#00d2ff]">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="my-4 ml-5 list-decimal space-y-2 text-[15.5px] leading-[1.8] text-slate-300 marker:font-mono marker:text-[#00d2ff]">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => <li className="pl-1 leading-[1.8]">{children}</li>,
                    strong: ({ children }) => (
                      <strong className="font-semibold text-white">{children}</strong>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="my-5 rounded-r-md border-l-2 border-[#00d2ff]/60 bg-[#08101c] px-4 py-3 text-sm leading-relaxed text-slate-200">
                        {children}
                      </blockquote>
                    ),
                    hr: () => <hr className="my-8 border-white/[0.08]" />,
                    table: ({ children }) => (
                      <div className="my-6 overflow-x-auto rounded-lg border border-white/[0.1] bg-[#060911]">
                        <table className="w-full border-collapse text-left text-xs text-slate-300">
                          {children}
                        </table>
                      </div>
                    ),
                    thead: ({ children }) => (
                      <thead className="border-b border-white/[0.1] bg-[#0b0f19] text-slate-100">
                        {children}
                      </thead>
                    ),
                    th: ({ children }) => (
                      <th className="px-3.5 py-2.5 font-semibold">{children}</th>
                    ),
                    td: ({ children }) => (
                      <td className="border-t border-white/[0.06] px-3.5 py-2.5">{children}</td>
                    ),
                    a: ({ href, children }) => {
                      if (href?.startsWith("/blog?q=")) {
                        const qVal = decodeURIComponent(href.slice("/blog?q=".length));
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              if (typeof window !== "undefined") {
                                window.history.pushState(
                                  null,
                                  "",
                                  `/blog?q=${encodeURIComponent(qVal)}`
                                );
                              }
                              onNavigatePage("blog");
                            }}
                            className="inline-flex items-center gap-0.5 border-b border-dashed border-emerald-400/60 text-emerald-300 hover:text-emerald-200 cursor-pointer"
                            title={`在专栏检索「${qVal}」相关文章`}
                          >
                            {children}
                            <ArrowUpRight className="inline h-3 w-3" />
                          </button>
                        );
                      }
                      if (href?.startsWith("/blog/")) {
                        const targetSlug = decodeURIComponent(href.slice("/blog/".length));
                        return (
                          <button
                            type="button"
                            onClick={() => handleOpenPostBySlug(targetSlug)}
                            className="inline-flex items-center gap-0.5 text-[#00d2ff] underline decoration-[#00d2ff]/40 underline-offset-4 hover:text-cyan-200 cursor-pointer"
                          >
                            {children}
                            <ArrowUpRight className="inline h-3 w-3" />
                          </button>
                        );
                      }
                      return (
                        <a
                          href={href}
                          target={href?.startsWith("http") ? "_blank" : undefined}
                          rel={href?.startsWith("http") ? "noreferrer" : undefined}
                          className="text-[#00d2ff] underline underline-offset-4"
                        >
                          {children}
                        </a>
                      );
                    },
                    pre: ({ children }) => {
                      const rawText = extractNodeText(children);
                      const codeKey = rawText.slice(0, 32);
                      return (
                        <div className="not-prose my-5 overflow-hidden rounded-lg border border-white/[0.1] bg-[#060911]">
                          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0b0f19] px-3.5 py-1.5 text-[11px] font-mono text-slate-400">
                            <span>代码 / 规则片段</span>
                            <button
                              type="button"
                              onClick={() => {
                                void navigator.clipboard?.writeText(rawText).catch(() => null);
                                setCopiedCodeKey(codeKey);
                                setTimeout(() => setCopiedCodeKey(null), 1600);
                              }}
                              className="inline-flex items-center gap-1 text-slate-300 hover:text-[#00d2ff] cursor-pointer"
                            >
                              <Copy className="h-3 w-3" />
                              {copiedCodeKey === codeKey ? "已复制" : "复制"}
                            </button>
                          </div>
                          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                            {children}
                          </pre>
                        </div>
                      );
                    },
                    code: ({ className, children }) => {
                      const isBlock = Boolean(className);
                      if (isBlock) {
                        return <code className={className}>{children}</code>;
                      }
                      return (
                        <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[0.88em] text-[#00d2ff]">
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {renderedMarkdown}
                </ReactMarkdown>
              </div>

              {/* Structured FAQ Section (Synced 1:1 with Schema.org FAQPage JSON-LD) */}
              {post.faqItems && post.faqItems.length > 0 && (
                <section
                  id="faq-section"
                  className="mt-10 rounded-lg border border-white/[0.08] bg-[#0b0f19] p-6"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <h2 className="text-base font-bold text-white">
                      常见问题与关键答疑（FAQ）
                    </h2>
                    <span className="font-mono text-[11px] text-slate-400">
                      Schema.org FAQPage 同步
                    </span>
                  </div>
                  <div className="mt-4 space-y-4">
                    {post.faqItems.map((item, idx) => (
                      <div key={idx} className="border-b border-white/[0.06] pb-3 last:border-b-0 last:pb-0">
                        <div className="text-sm font-semibold text-white">
                          Q{idx + 1}. {item.question}
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                          {item.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Digital Garden Backlinks Network */}
              {backlinks.length > 0 && (
                <section
                  id="backlinks-network"
                  className="mt-8 rounded-lg border border-white/[0.08] bg-[#0b0f19] p-6"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <h2 className="inline-flex items-center gap-2 text-base font-bold text-white">
                      <Link2 className="h-4 w-4 text-emerald-400" />
                      数字花园 · 双向链接与延伸阅读（{backlinks.length}）
                    </h2>
                    <span className="font-mono text-[11px] text-slate-400">
                      [[Wikilink]] &amp; 课程关联图谱
                    </span>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {backlinks.map((link) => (
                      <button
                        key={link.slug}
                        type="button"
                        onClick={() => handleOpenPostBySlug(link.slug)}
                        className="flex flex-col justify-between rounded-md border border-white/[0.08] bg-[#05070e] p-4 text-left transition-colors hover:border-[#00d2ff]/50 cursor-pointer"
                      >
                        <div className="font-semibold text-sm leading-snug text-white">
                          {link.title}
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                          <span className="text-emerald-300">{link.reasons.join(" · ")}</span>
                          <span className="tabular-nums">{link.updatedAt}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Previous / Next Series Article Navigation */}
              {(adjacentPosts.prev || adjacentPosts.next) && (
                <nav
                  aria-label="上一篇与下一篇专栏阅读"
                  className="mt-8 grid gap-3 sm:grid-cols-2"
                >
                  {adjacentPosts.prev ? (
                    <button
                      type="button"
                      onClick={() => handleOpenPostBySlug(adjacentPosts.prev!.slug)}
                      className="rounded-lg border border-white/[0.08] bg-[#0b0f19] p-4 text-left transition-colors hover:border-[#00d2ff]/50 cursor-pointer"
                    >
                      <div className="text-[11px] font-mono text-slate-400">← 上一篇</div>
                      <div className="mt-1 line-clamp-2 text-sm font-semibold text-white">
                        {adjacentPosts.prev.title}
                      </div>
                    </button>
                  ) : (
                    <div />
                  )}
                  {adjacentPosts.next && (
                    <button
                      type="button"
                      onClick={() => handleOpenPostBySlug(adjacentPosts.next!.slug)}
                      className="rounded-lg border border-white/[0.08] bg-[#0b0f19] p-4 text-right transition-colors hover:border-[#00d2ff]/50 cursor-pointer"
                    >
                      <div className="text-[11px] font-mono text-slate-400">下一篇 →</div>
                      <div className="mt-1 line-clamp-2 text-sm font-semibold text-white">
                        {adjacentPosts.next.title}
                      </div>
                    </button>
                  )}
                </nav>
              )}

              {/* Bottom Save & Project Conversion CTA */}
              <section className="mt-8 rounded-lg border border-emerald-400/25 bg-[#0b0f19] p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-base font-bold text-white">把这篇方法用到你自己的项目上</h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      你可以先保存到「我的知识库」（锁存原文 {post.version} 只读快照），也可以直接提交你想做的项目，让系统与主讲人帮你拆解所需课程模块。
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onStartCustomProject
                          ? onStartCustomProject({
                              projectGoal: `参考《${post.title}》的方法，我想做一个：`,
                              expectedOutcome: post.geoDirectAnswer || "",
                              sourceArticleSlug: post.slug,
                              sourceArticleTitle: post.title,
                              suggestedModuleIds: post.relatedModuleIds,
                            })
                          : onNavigatePage("home")
                      }
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#00d2ff] px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-300 cursor-pointer"
                    >
                      <Compass className="h-4 w-4" />
                      用这篇文章的思路做你的项目
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveToVault}
                      disabled={savingToVault}
                      className="inline-flex items-center gap-2 rounded-md border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
                    >
                      <BookmarkPlus className="h-4 w-4" />
                      保存到我的知识库
                    </button>
                  </div>
                </div>
              </section>

              {/* Reader Comments & Author Replies */}
              <section className="mt-12 border-t border-white/[0.08] pt-8">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                    <MessageSquare className="h-4 w-4 text-[#00d2ff]" />
                    读者问答与互动回复（{comments.length}）
                  </h2>
                </div>

                {post.status === "published" && (
                  <form onSubmit={handleSubmitComment} className="mt-4 rounded-lg border border-white/[0.08] bg-[#0b0f19] p-4">
                    <label className="block text-xs font-medium text-slate-300">
                      留下你的实践疑问、踩坑记录或对本篇内容的思考
                    </label>
                    <p className="mt-1 text-[11px] leading-relaxed text-amber-200/80">
                      公开讨论区边界：此处留言对所有访客公开且不承诺固定回复时限，请勿粘贴密钥、私有代码库或敏感业务数据；如需针对个人项目的私密实操点评，请在工作台提交「异步指导请求」。
                    </p>
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      rows={3}
                      placeholder={
                        isUserSignedIn()
                          ? "例如：我在复现 Case 07 时遇到 Track ID 对调，请问交叉前的置信阈值设多少合适？"
                          : "登录后即可发表问题或参与讨论（未登录也可免费阅读并本地保存笔记）"
                      }
                      className="mt-2 w-full rounded-md border border-white/[0.1] bg-[#05070e] p-3 text-sm text-white placeholder:text-slate-500 focus:border-[#00d2ff] focus:outline-none"
                    />
                    {commentError && (
                      <p className="mt-2 text-xs text-rose-400">{commentError}</p>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">
                        优质问答与作者回复支持一键存回个人知识库
                      </span>
                      <button
                        type="submit"
                        disabled={submittingComment}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#00d2ff] px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-50 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {isUserSignedIn()
                          ? submittingComment
                            ? "发送中..."
                            : "发表留言"
                          : "登录后提问"}
                      </button>
                    </div>
                  </form>
                )}

                <div className="mt-6 space-y-3">
                  {comments.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      暂无公开留言，欢迎成为第一个提出实操问题的学习者。
                    </p>
                  ) : (
                    comments.map((c) => (
                      <div
                        key={c.id}
                        className={`rounded-lg border p-4 ${
                          c.isAuthorReply
                            ? "border-[#00d2ff]/40 bg-[#0b1322]"
                            : "border-white/[0.08] bg-[#0b0f19]"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white">{c.authorName}</span>
                            {c.isAuthorReply && (
                              <span className="border border-[#00d2ff]/50 bg-[#00d2ff]/12 px-1.5 py-0.5 text-[10px] font-mono text-[#00d2ff]">
                                作者回复
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {new Date(c.createdAt).toLocaleString("zh-CN")}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                          {c.content}
                        </p>
                        <div className="mt-3 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleSaveCommentReplyToVault(c)}
                            className="inline-flex items-center gap-1 text-[11px] text-emerald-300 hover:text-emerald-200 cursor-pointer"
                          >
                            <BookmarkPlus className="h-3 w-3" />
                            收藏这条讨论到我的知识库
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </article>

            {/* Right Sidebar: Author Card, Related Courses, SEO/GEO Metadata Card */}
            <aside className="space-y-6 lg:sticky lg:top-28">
              <div className="rounded-lg border border-white/[0.08] bg-[#0b0f19] p-5">
                <div className="text-xs font-mono uppercase tracking-wider text-[#00d2ff]">
                  主讲人专栏
                </div>
                <div className="mt-2 text-base font-bold text-white">
                  {AUTHOR_PROFILE_CONFIG.displayName}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {AUTHOR_PROFILE_CONFIG.tagline}
                </p>

                {post.socialLinks?.github && (
                  <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-4">
                    <div className="text-xs font-semibold text-slate-200">配套规范仓库</div>
                    <a
                      href={post.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded border border-white/[0.08] bg-[#05070e] px-3 py-2 text-xs text-slate-300 hover:border-[#00d2ff]/50"
                    >
                      <span>GitHub 课程仓库</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#00d2ff]" />
                    </a>
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-white/[0.08] bg-[#0b0f19] p-5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  继续实操：定制你的项目或免费试学
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  先零门槛体验 M1 沙盘，或直接提交你想做的项目，获取系统初步拆解与老师确认路线。
                </p>
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    onClick={() =>
                      onStartCustomProject
                        ? onStartCustomProject({
                            projectGoal: `参考《${post.title}》的方法，我想做一个：`,
                            expectedOutcome: post.geoDirectAnswer || "",
                            sourceArticleSlug: post.slug,
                            sourceArticleTitle: post.title,
                            suggestedModuleIds: post.relatedModuleIds,
                          })
                        : onNavigatePage("home")
                    }
                    className="flex w-full items-center justify-between rounded-md bg-[#00d2ff] px-3 py-2.5 text-left text-xs font-semibold text-slate-950 hover:bg-cyan-300 cursor-pointer"
                  >
                    <span>用这篇文章的思路做你的项目</span>
                    <span>→</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace("m1")}
                    className="flex w-full items-center justify-between rounded-md border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-left text-xs font-medium text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
                  >
                    <span>零门槛先体验 M1 沙盘（免费）</span>
                    <span>→</span>
                  </button>
                  {post.relatedModuleIds.map((modId) => (
                    <button
                      key={modId}
                      type="button"
                      onClick={() => onEnterWorkspace(modId)}
                      className="flex w-full items-center justify-between rounded-md border border-white/[0.1] bg-[#05070e] px-3 py-2 text-left text-xs font-medium text-slate-200 hover:border-[#00d2ff]/50 hover:text-white cursor-pointer"
                    >
                      <span>进入关联模块 {modId.toUpperCase()}</span>
                      <span className="text-[#00d2ff]">→</span>
                    </button>
                  ))}
                  {post.relatedCaseIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onNavigatePage("cases")}
                      className="flex w-full items-center justify-between rounded-md border border-white/[0.1] bg-[#05070e] px-3 py-2 text-left text-xs font-medium text-slate-200 hover:border-emerald-400/50 hover:text-white cursor-pointer"
                    >
                      <span>查看案例与 14 模块体系 (/cases)</span>
                      <span className="text-emerald-400">→</span>
                    </button>
                  )}
                </div>
              </div>

              {seoAudit && (
                <div className="rounded-lg border border-white/[0.08] bg-[#0b0f19] p-5 text-xs">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Structured SEO / GEO Ready
                  </div>
                  <div className="mt-2 font-semibold text-white tabular-nums">
                    结构化校验通过 {seoAudit.passedCount}/{seoAudit.totalCount} 项
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                    本页已同步输出 OpenGraph、Twitter Card、BlogPosting + BreadcrumbList
                    {post.faqItems?.length ? " + FAQPage" : ""}
                    {post.videoEmbed ? " + VideoObject" : ""} JSON-LD，并在 /llms.txt 与 JSON Feed 开放检索。
                  </p>
                </div>
              )}
            </aside>
          </div>
        )}
      </main>

      {post && (
        <BlogImportStudioModal
          open={editorOpen}
          isStaff={isStaff}
          initialPost={post}
          onClose={() => setEditorOpen(false)}
          onImportedOrSaved={(savedPosts) => {
            if (savedPosts[0]) {
              setPost(savedPosts[0]);
              setToc(extractBlogToc(savedPosts[0].bodyMarkdown));
              onPostLoadedRef.current?.(savedPosts[0]);
            }
            setEditorOpen(false);
          }}
        />
      )}
    </div>
  );
}
