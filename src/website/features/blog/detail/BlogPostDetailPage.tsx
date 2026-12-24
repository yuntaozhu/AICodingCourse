import { Suspense, lazy, useEffect, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Edit3,
  ListTree,
  Moon,
  Search,
  Sun,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import type { BlogPostRecord } from "@/data/blogPosts";
import { loadOntologyBySlug } from "@/data/ontology/loader";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import type { ProjectIntakePrefillPayload } from "@/data/projectCustomStore";
import AiContextExportBar from "@/website/features/blog/ontology/AiContextExportBar";
import SemanticDomMirror from "@/website/features/blog/ontology/SemanticDomMirror";

const OntologyProjection = lazy(
  () => import("@/website/features/blog/ontology/OntologyProjection")
);
import { moderateInstructorBlogCommentApi } from "@/lib/apiClient";
import BlogCommentSection from "@/website/features/blog/detail/BlogCommentSection";
import BlogArticleMindmap from "@/website/features/blog/detail/BlogArticleMindmap";
import BlogMarkdownRenderer from "@/website/features/blog/detail/BlogMarkdownRenderer";
import BlogQuickSearchModal from "@/website/features/blog/detail/BlogQuickSearchModal";
import BlogPostBottomSections from "@/website/features/blog/detail/BlogPostBottomSections";
import BlogPostHeader from "@/website/features/blog/detail/BlogPostHeader";
import BlogPostRightSidebar from "@/website/features/blog/detail/BlogPostRightSidebar";
import BlogPostTocSidebar from "@/website/features/blog/detail/BlogPostTocSidebar";
import BlogVideoWorkbench from "@/website/features/blog/detail/BlogVideoWorkbench";
import { useArticleTocAndProgress } from "@/website/features/blog/detail/useArticleTocAndProgress";
import { useBlogPostReader } from "@/website/features/blog/detail/useBlogPostReader";
import BlogImportStudioModal from "@/website/features/blog/import-studio/BlogImportStudioModal";
import MountBar from "@/website/features/blog/packs/MountBar";
import ProjectIntakeWidget from "@/website/shared/widgets/ProjectIntakeWidget";
import BlogSubscribeCard from "@/website/features/blog/BlogSubscribeCard";
import { trackBlogEvent } from "@/website/features/blog/blogEventsClient";
import NativeDialog from "@/website/shared/ui/NativeDialog";
import { useWebsiteActions } from "@/website/shell/websiteActionsCore";

interface BlogPostDetailPageProps {
  slug: string;
  preview?: boolean;
  onPostLoaded?: (post: BlogPostRecord) => void;
}

export default function BlogPostDetailPage({
  slug,
  preview = false,
  onPostLoaded,
}: BlogPostDetailPageProps) {
  const {
    navigatePage: onNavigatePage,
    enterWorkspace: onEnterWorkspace,
    enterPersonalVault: onEnterPersonalVault,
    openBlogPost: onOpenOtherBlogPost,
  } = useWebsiteActions();
  const onBackToBlog = () => onNavigatePage("blog");
  const { session } = useAuth();
  const isStaff = Boolean(session?.isAdmin || session?.isInstructorOrTa);

  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [intakePrefill, setIntakePrefill] = useState<ProjectIntakePrefillPayload | null>(null);
  const [ontology, setOntology] = useState<KnowledgeOntology | null>(null);
  const [ontologyViewMode, setOntologyViewMode] = useState<"interactive" | "article">(
    "interactive"
  );

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setOntology(null);
    });
    loadOntologyBySlug(slug)
      .then((loaded) => {
        if (!cancelled) {
          setOntology(loaded);
          if (loaded) setOntologyViewMode("interactive");
        }
      })
      .catch(() => {
        if (!cancelled) setOntology(null);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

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

  const {
    post,
    toc,
    backlinks,
    comments,
    errorMsg,
    copiedCitation,
    copiedShare,
    copiedQuote,
    savedNotice,
    savingToVault,
    commentText,
    setCommentText,
    submittingComment,
    commentError,
    allKnownPosts,
    adjacentPosts,
    seoAudit,
    handleSaveToVault,
    handleCopyCitation,
    handleCopyShareLink,
    handleCopyQuoteCard,
    handleDownloadMarkdown,
    handleDownloadMarpSlides,
    handleSaveCommentReplyToVault,
    handleSubmitComment,
    applySavedPost,
    setComments,
  } = useBlogPostReader({ slug, preview, onPostLoaded });

  const [readingTheme, setReadingTheme] = useState<"paper" | "obsidian">(() => {
    try {
      const saved = window.localStorage.getItem("cc_blog_reading_theme");
      return saved === "obsidian" ? "obsidian" : "paper";
    } catch {
      return "paper";
    }
  });

  const toggleReadingTheme = () => {
    setReadingTheme((prev) => {
      const next = prev === "paper" ? "obsidian" : "paper";
      try {
        window.localStorage.setItem("cc_blog_reading_theme", next);
      } catch {
        /* ignore storage errors */
      }
      return next;
    });
  };

  const handleModerateComment = async (
    commentId: number,
    status: "visible" | "hidden" | "pending_federation"
  ) => {
    try {
      const res = await moderateInstructorBlogCommentApi(commentId, status);
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, status: res.comment.status } : c))
      );
    } catch {
      /* staff toast optional; keep silent to avoid blocking reading */
    }
  };

  const openInlineIntake = (prefill?: ProjectIntakePrefillPayload) => {
    if (post?.slug) {
      trackBlogEvent({ slug: post.slug, eventType: "project_start" });
    }
    setIntakePrefill(
      prefill ||
        (post
          ? {
              projectGoal: `参考《${post.title}》的方法，我想做一个：`,
              expectedOutcome: post.geoDirectAnswer || "",
              sourceArticleSlug: post.slug,
              sourceArticleTitle: post.title,
              suggestedModuleIds: post.relatedModuleIds,
            }
          : null)
    );
    setIntakeOpen(true);
  };

  const { readingProgress, activeHeadingId } = useArticleTocAndProgress(toc);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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

  const isObsidian = readingTheme === "obsidian";

  useEffect(() => {
    if (!post || post.status !== "published" || readingProgress < 50) return;
    try {
      const raw = window.localStorage.getItem("cc_blog_read_slugs");
      const list: string[] = raw ? (JSON.parse(raw) as string[]) : [];
      if (!list.includes(post.slug)) {
        window.localStorage.setItem("cc_blog_read_slugs", JSON.stringify([...list, post.slug]));
      }
    } catch {
      // ignore storage errors
    }
  }, [post, readingProgress]);

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isObsidian ? "bg-[#050507] text-slate-200" : "bg-[#FAF9F6] text-slate-900"
      }`}
    >
      <BlogQuickSearchModal open={quickSearchOpen} onClose={() => setQuickSearchOpen(false)} />
      {/* 2px Fixed Top Reading Progress Bar */}
      <div
        className={`fixed left-0 right-0 top-0 z-50 h-0.5 ${isObsidian ? "bg-white/10" : "bg-slate-200"}`}
        aria-hidden="true"
      >
        <div
          className={`reading-progress-scroll h-full transition-[width] duration-150 ${
            isObsidian ? "bg-[#bef264]" : "bg-sky-700"
          }`}
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      <main className="mx-auto max-w-[1480px] px-4 pb-24 pt-10 sm:px-6 sm:pt-12">
        <div
          className={`mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${
            isObsidian ? "border-white/10" : "border-slate-200"
          }`}
        >
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <button
              type="button"
              onClick={onBackToBlog}
              className={`inline-flex items-center gap-1.5 font-medium cursor-pointer ${
                isObsidian ? "text-slate-300 hover:text-white" : "text-slate-700 hover:text-slate-950"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回专栏列表
            </button>
            {post?.series && (
              <>
                <span>/</span>
                <span className={`font-mono font-semibold ${isObsidian ? "text-[#bef264]" : "text-sky-700"}`}>
                  {post.series}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setQuickSearchOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono cursor-pointer transition-colors ${
                isObsidian
                  ? "border-white/15 bg-white/[0.06] text-slate-200 hover:border-[#bef264]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-sky-400"
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              <span>检索 ⌘K</span>
            </button>
            <button
              type="button"
              onClick={toggleReadingTheme}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono cursor-pointer transition-colors ${
                isObsidian
                  ? "border-white/15 bg-white/[0.06] text-white hover:border-[#bef264]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-sky-400"
              }`}
            >
              {isObsidian ? <Sun className="h-3.5 w-3.5 text-[#bef264]" /> : <Moon className="h-3.5 w-3.5 text-slate-600" />}
              <span>{isObsidian ? "切换纸感浅色" : "切换黑曜石深色"}</span>
            </button>
            {post && post.status !== "published" && (
              <span className="rounded border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-mono text-amber-800">
                草稿 / 内部预览态（未对公众开放）
              </span>
            )}
            {post && isStaff && (
              <button
                type="button"
                onClick={() => setEditorOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 hover:border-sky-400 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                编辑本文 &amp; SEO/GEO
              </button>
            )}
          </div>
        </div>

        {errorMsg || !post ? (
          <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <h1 className="text-xl font-bold text-slate-900">无法查看该内容</h1>
            <p className="mt-2 text-sm text-slate-600">
              {errorMsg || "未找到对应文章或该文章处于草稿状态。"}
            </p>
            <button
              type="button"
              onClick={onBackToBlog}
              className="mt-5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer"
            >
              回到专栏首页
            </button>
          </div>
        ) : (
          <div
            className={`grid gap-5 lg:gap-6 lg:grid-cols-[minmax(0,1fr)_220px] xl:grid-cols-[200px_minmax(0,1.55fr)_220px] items-start ${
              isObsidian ? "blog-obsidian-shell" : ""
            }`}
          >
            {/* Left Sticky Interactive TOC */}
            <BlogPostTocSidebar
              readingProgress={readingProgress}
              hasGeoDirectAnswer={Boolean(post.geoDirectAnswer)}
              toc={toc}
              activeHeadingId={activeHeadingId}
              faqCount={post.faqItems?.length ?? 0}
              backlinksCount={backlinks.length}
              isObsidian={isObsidian}
            />

            {/* Primary reading column — wider share of the row */}
            <article
              className={`w-full min-w-0 rounded-2xl border p-6 sm:p-8 lg:px-12 lg:py-10 shadow-sm transition-colors ${
                isObsidian
                  ? "border-white/12 bg-[#0B0D14] text-slate-200"
                  : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <BlogPostHeader
                post={post}
                savingToVault={savingToVault}
                copiedCitation={copiedCitation}
                copiedShare={copiedShare}
                copiedQuote={copiedQuote}
                savedNotice={savedNotice}
                onSaveToVault={handleSaveToVault}
                onCopyCitation={() => void handleCopyCitation()}
                onCopyShareLink={() => void handleCopyShareLink()}
                onCopyQuoteCard={() => void handleCopyQuoteCard()}
                onDownloadMarkdown={handleDownloadMarkdown}
                onDownloadMarpSlides={handleDownloadMarpSlides}
                onEnterPersonalVault={onEnterPersonalVault}
              />

              {/* GEO Direct Answer & Key Takeaways Box */}
              {post.geoDirectAnswer && (
                <section
                  id="geo-direct-answer"
                  className="mt-6 rounded-xl border border-sky-200 bg-sky-50/70 p-5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-sky-200 pb-2.5">
                    <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-sky-700">
                      核心结论速览 · Direct Answer (GEO)
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">可引用工程摘要</span>
                  </div>
                  <p className="mt-3 text-[15px] leading-[1.75] text-slate-800">
                    {post.geoDirectAnswer}
                  </p>
                  {post.geoKeyTakeaways && post.geoKeyTakeaways.length > 0 && (
                    <ul className="mt-3 space-y-1.5 border-t border-sky-200 pt-3 text-[13px] text-slate-700">
                      {post.geoKeyTakeaways.map((takeaway, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="font-mono text-emerald-700 font-semibold tabular-nums">
                            0{idx + 1}.
                          </span>
                          <span>{takeaway}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {/* 一文一包挂载条（仅关联了透明经验包的文章显示） */}
              <MountBar postSlug={post.slug} />

              {/* 本体双轨入口：AI 原生导出栏 + 交互推演视图 / 全文阅读视图切换 */}
              {ontology && (
                <div className="mt-5 space-y-3">
                  <SemanticDomMirror
                    ontology={ontology}
                    canonicalUrl={
                      typeof window !== "undefined"
                        ? `${window.location.origin}/blog/${encodeURIComponent(post.slug)}`
                        : `/blog/${encodeURIComponent(post.slug)}`
                    }
                  />
                  <AiContextExportBar
                    ontology={ontology}
                    title={post.title}
                    slug={post.slug}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setOntologyViewMode("interactive")}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          ontologyViewMode === "interactive"
                            ? "bg-slate-900 text-white shadow-sm"
                            : "text-slate-600 hover:bg-white"
                        }`}
                      >
                        交互推演视图（图谱 + 滚动叙事）
                      </button>
                      <button
                        type="button"
                        onClick={() => setOntologyViewMode("article")}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          ontologyViewMode === "article"
                            ? "bg-slate-900 text-white shadow-sm"
                            : "text-slate-600 hover:bg-white"
                        }`}
                      >
                        全文精读视图（Markdown + 局部图谱）
                      </button>
                    </div>
                    <span className="px-2 text-[11px] text-slate-500">
                      同一本体数据源同步渲染
                    </span>
                  </div>
                </div>
              )}

              {ontology && ontologyViewMode === "interactive" ? (
                <Suspense
                  fallback={
                    <div className="my-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-xs text-slate-500 animate-pulse">
                      正在按需加载本体推演视图…
                    </div>
                  }
                >
                  <OntologyProjection
                    ontology={ontology}
                    title={post.title}
                    canonicalUrl={
                      typeof window !== "undefined"
                        ? `${window.location.origin}/blog/${encodeURIComponent(post.slug)}`
                        : `/blog/${encodeURIComponent(post.slug)}`
                    }
                    lens="full"
                    showExportBar={false}
                  />
                </Suspense>
              ) : (
                <>
              {/* Markmap 风格文章结构导图 */}
              <BlogArticleMindmap
                title={post.title}
                headings={toc}
                onJumpToHeading={scrollToHeading}
              />

              {/* Mobile & Tablet Inline TOC Accordion */}
              {toc.length > 0 && (
                <div className="xl:hidden mt-5 rounded-xl border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setMobileTocOpen((v) => !v)}
                    className="flex w-full items-center justify-between px-4 py-3 text-xs font-medium text-slate-800 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ListTree className="h-3.5 w-3.5 text-sky-700" />
                      文章结构目录（{toc.length} 节）
                    </span>
                    {mobileTocOpen ? (
                      <ChevronUp className="h-4 w-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-500" />
                    )}
                  </button>
                  {mobileTocOpen && (
                    <nav className="border-t border-slate-200 px-4 py-3 space-y-1.5 text-xs">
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
                          className={`block rounded px-2 py-1 text-slate-700 hover:bg-white hover:text-sky-700 ${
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
                <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img
                    src={post.coverImageUrl}
                    alt={post.title}
                    className="max-h-80 w-full object-cover"
                  />
                </div>
              )}

              {/* 直播与视频结构化工作台 */}
              {post.videoEmbed && (
                <BlogVideoWorkbench
                  videoEmbed={post.videoEmbed}
                  bodyMarkdown={post.bodyMarkdown}
                />
              )}

              {/* Markdown Body with Crisp 68ch Editorial Typography */}
              <div className={`blog-reading-prose mt-6 ${isObsidian ? "blog-obsidian" : ""}`}>
                <BlogMarkdownRenderer
                  markdown={post.bodyMarkdown}
                  allKnownPosts={allKnownPosts}
                  unmatchedHrefBase="/blog?q="
                  isObsidian={isObsidian}
                  ontology={ontology}
                  postTitle={post.title}
                  onNavigatePage={onNavigatePage}
                  onOpenPostBySlug={handleOpenPostBySlug}
                />
              </div>
              </>
              )}

              {/* 回看校准 · 噪音过滤 · AI 协同透明声明 */}
              <section className="mt-8 rounded-xl border border-slate-200 bg-slate-50/80 p-5 space-y-3">
                <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                  校准记录与协同声明
                </div>
                {post.calibrationReview ? (
                  <div className="grid sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                    <div className="rounded-lg border border-slate-200 bg-white p-3">
                      <div className="font-semibold text-slate-800 mb-1">回看校准</div>
                      <p className="text-slate-600">{post.calibrationReview.prevObservation}</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3">
                      <div className="font-semibold text-slate-800 mb-1">噪音过滤</div>
                      <p className="text-slate-600">{post.calibrationReview.noiseFiltered}</p>
                    </div>
                  </div>
                ) : null}
                <p className="text-xs leading-relaxed text-slate-600">
                  {post.calibrationReview?.aiTransparencyNote ||
                    "协同透明声明：本文核心观点、实验数据与结论均由主讲人实地验证；知识库检索整理与格式校验过程由本地 AI 工具辅助，最终内容经人工逐条审定发布。"}
                </p>
              </section>

              {/* Structured FAQ Section */}
              {post.faqItems && post.faqItems.length > 0 && (
                <section
                  id="faq-section"
                  className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-6"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <h2 className="text-base font-bold text-slate-900">
                      常见问题与关键答疑（FAQ）
                    </h2>
                    <span className="font-mono text-[11px] text-slate-500">
                      Schema.org FAQPage 同步
                    </span>
                  </div>
                  <div className="mt-4 space-y-4">
                    {post.faqItems.map((item, idx) => (
                      <div key={idx} className="border-b border-slate-200 pb-3 last:border-b-0 last:pb-0">
                        <div className="text-sm font-semibold text-slate-900">
                          Q{idx + 1}. {item.question}
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          {item.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <BlogPostBottomSections
                post={post}
                backlinks={backlinks}
                adjacentPosts={adjacentPosts}
                savingToVault={savingToVault}
                onOpenPostBySlug={handleOpenPostBySlug}
                onSaveToVault={handleSaveToVault}
                onStartCustomProject={openInlineIntake}
                onNavigatePage={onNavigatePage}
              />

              {post.status === "published" && (
                <div className="mt-8">
                  <BlogSubscribeCard sourceSlug={post.slug} />
                </div>
              )}

              {/* Reader Comments & Author Replies */}
              <BlogCommentSection
                postStatus={post.status}
                comments={comments}
                commentText={commentText}
                submittingComment={submittingComment}
                commentError={commentError}
                isStaff={isStaff}
                onCommentTextChange={setCommentText}
                onSubmitComment={handleSubmitComment}
                onSaveCommentReplyToVault={handleSaveCommentReplyToVault}
                onModerateComment={
                  isStaff ? (id, status) => void handleModerateComment(id, status) : undefined
                }
              />
            </article>

            {/* Right Sidebar: Author Card, Related Courses, SEO/GEO Metadata Card */}
            <BlogPostRightSidebar
              post={post}
              seoAudit={seoAudit}
              isObsidian={isObsidian}
              onStartCustomProject={openInlineIntake}
              onNavigatePage={onNavigatePage}
              onEnterWorkspace={onEnterWorkspace}
              onRelatedModuleClick={(modId) =>
                trackBlogEvent({ slug: post.slug, eventType: "module_click", utmSource: modId })
              }
            />
          </div>
        )}
      </main>

      {post && readingProgress >= 80 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">读到这里了：分享、订阅、存库或带着文章做项目。</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleCopyShareLink()}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-sky-400 cursor-pointer"
              >
                分享
              </button>
              {post.status === "published" && (
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById("blog-subscribe-card")?.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    })
                  }
                  className="rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-800 cursor-pointer"
                >
                  订阅
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveToVault}
                className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 cursor-pointer"
              >
                存库
              </button>
              <button
                type="button"
                onClick={() => openInlineIntake()}
                className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                做项目
              </button>
            </div>
          </div>
        </div>
      )}

      <NativeDialog
        open={intakeOpen}
        onClose={() => setIntakeOpen(false)}
        ariaLabel="用这篇文章的思路做你的项目"
        className="w-[min(920px,94vw)] max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <h2 className="text-sm font-bold text-slate-900">用这篇文章的思路做你的项目</h2>
          <button
            type="button"
            onClick={() => setIntakeOpen(false)}
            className="rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:border-slate-400 cursor-pointer"
          >
            关闭
          </button>
        </div>
        <div className="p-4">
          <ProjectIntakeWidget
            compact
            initialPrefill={intakePrefill}
            onEnterWorkspace={onEnterWorkspace}
          />
        </div>
      </NativeDialog>

      {post && (
        <BlogImportStudioModal
          open={editorOpen}
          isStaff={isStaff}
          initialPost={post}
          onClose={() => setEditorOpen(false)}
          onImportedOrSaved={(savedPosts) => {
            if (savedPosts[0]) {
              applySavedPost(savedPosts[0]);
            }
            setEditorOpen(false);
          }}
        />
      )}
    </div>
  );
}
