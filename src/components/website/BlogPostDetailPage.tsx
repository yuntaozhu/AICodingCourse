import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  History,
  MessageSquare,
  PlayCircle,
  Send,
  Sparkles,
} from "lucide-react";
import {
  AUTHOR_PROFILE_CONFIG,
  getBlogPostBySlug,
  type BlogPostRecord,
} from "@/data/blogPosts";
import {
  createVaultClientId,
  savePendingVaultClip,
  upsertLocalVaultItem,
} from "@/data/personalVaultStore";
import {
  fetchBlogPostDetailApi,
  postBlogCommentApi,
  upsertPersonalVaultItemApi,
  type BlogCommentItem,
} from "@/lib/apiClient";
import { isUserSignedIn } from "@/lib/authTokenStore";
import WebsiteNavbar, { type WebsitePageRoute } from "./WebsiteNavbar";

interface BlogPostDetailPageProps {
  slug: string;
  preview?: boolean;
  onBackToBlog: () => void;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onEnterPersonalVault: () => void;
  onOpenBilling: () => void;
  onOpenCohortPanel?: () => void;
  onOpenInstructorCockpit?: () => void;
  onOpenAdminConsole?: () => void;
  onPostLoaded?: (post: BlogPostRecord) => void;
}

export default function BlogPostDetailPage({
  slug,
  preview = false,
  onBackToBlog,
  onNavigatePage,
  onEnterWorkspace,
  onEnterPersonalVault,
  onOpenBilling,
  onOpenCohortPanel,
  onOpenInstructorCockpit,
  onOpenAdminConsole,
  onPostLoaded,
}: BlogPostDetailPageProps) {
  const [post, setPost] = useState<BlogPostRecord | null>(() =>
    getBlogPostBySlug(slug, preview) || null
  );
  const [comments, setComments] = useState<BlogCommentItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showChangelog, setShowChangelog] = useState(false);

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [savingToVault, setSavingToVault] = useState(false);

  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  const onPostLoadedRef = useRef(onPostLoaded);
  useEffect(() => {
    onPostLoadedRef.current = onPostLoaded;
  }, [onPostLoaded]);

  useEffect(() => {
    let active = true;
    fetchBlogPostDetailApi(slug, preview)
      .then((res) => {
        if (!active) return;
        setErrorMsg(null);
        setPost(res.post);
        setComments(res.comments || []);
        onPostLoadedRef.current?.(res.post);
      })
      .catch((err) => {
        if (!active) return;
        const fallback = getBlogPostBySlug(slug, false);
        if (fallback) {
          setErrorMsg(null);
          setPost(fallback);
          onPostLoadedRef.current?.(fallback);
        } else {
          setPost(null);
          setErrorMsg(err instanceof Error ? err.message : "加载文章失败或暂无预览权限。");
        }
      });
    return () => {
      active = false;
    };
  }, [slug, preview]);

  const handleSaveToVault = async () => {
    if (!post) return;
    setSavingToVault(true);
    setSavedNotice(null);

    const payload = {
      title: `专栏笔记 · ${post.title}`,
      entryKind: post.contentType === "qa" ? ("qa" as const) : ("clip" as const),
      moduleCode: post.relatedModuleIds[0]?.toUpperCase() || "M1",
      tags: post.tags.slice(0, 6),
      personalNotes: "",
      personalQuestions: "",
      sourceType: "blog" as const,
      sourceId: post.slug,
      sourceTitle: post.title,
      sourceUrl: `/blog/${post.slug}`,
      sourceVersion: post.version,
      sourceSnapshot: `${post.summary}\n\n${post.bodyMarkdown.slice(0, 700)}`,
    };

    // Always save locally immediately so local-first vault owns a copy
    const localItem = {
      id: createVaultClientId("blog"),
      ...payload,
      wikilinks: [],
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
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToBlog}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回专栏列表
          </button>

          {post && post.status !== "published" && (
            <span className="border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 text-xs font-mono text-amber-300">
              草稿 / 内部预览态（未对公众开放）
            </span>
          )}
        </div>

        {errorMsg || !post ? (
          <div className="rounded-lg border border-white/[0.08] bg-[#0b0f19] p-10 text-center">
            <h1 className="text-xl font-bold text-white">无法查看该内容</h1>
            <p className="mt-2 text-sm text-slate-400">
              {errorMsg || "未找到对应文章或该文章处于草稿状态。"}
            </p>
            <button
              type="button"
              onClick={onBackToBlog}
              className="mt-5 rounded-md bg-[#00d2ff] px-4 py-2 text-xs font-semibold text-slate-950"
            >
              回到专栏首页
            </button>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            {/* Primary 68ch Reading Column */}
            <article className="min-w-0">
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

                <h1 className="mt-3 max-w-[30ch] text-2xl font-bold leading-tight text-white sm:text-3xl">
                  {post.title}
                </h1>
                <p className="mt-2.5 max-w-[68ch] text-base text-slate-300">{post.subtitle}</p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSaveToVault}
                    disabled={savingToVault}
                    className="inline-flex items-center gap-2 rounded-md bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-300 disabled:opacity-60"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    {savingToVault ? "正在保存..." : "一键保存到我的知识库"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowChangelog((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0b0f19] px-3 py-2 text-xs text-slate-300 hover:border-white/25 hover:text-white"
                  >
                    <History className="h-3.5 w-3.5 text-[#00d2ff]" />
                    版本修订记录 ({post.changelog.length})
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
                      className="font-semibold text-emerald-300 underline hover:text-white"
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

              {/* Markdown Body */}
              <div className="prose prose-invert prose-slate mt-8 max-w-[68ch] text-base leading-[1.78] prose-headings:text-white prose-h2:mt-8 prose-h2:text-xl prose-h2:font-bold prose-h3:text-lg prose-p:text-slate-300 prose-li:text-slate-300 prose-strong:text-white prose-code:rounded prose-code:bg-white/[0.06] prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[#00d2ff]">
                <ReactMarkdown>{post.bodyMarkdown}</ReactMarkdown>
              </div>

              {/* Bottom Save CTA */}
              <section className="mt-10 rounded-lg border border-emerald-400/25 bg-[#0b0f19] p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-bold text-white">把这篇内容变成你自己的知识资产</h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      保存时系统会把原文摘要与版本号（{post.version}）锁在只读快照区，你可以放心写自己的理解和待解问题。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveToVault}
                    disabled={savingToVault}
                    className="inline-flex shrink-0 items-center gap-2 rounded-md bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-300"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    保存到我的知识库
                  </button>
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
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#00d2ff] px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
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
                            className="inline-flex items-center gap-1 text-[11px] text-emerald-300 hover:text-emerald-200"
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

            {/* Right Sidebar: Author Card, Chinese Social Links, Related Courses */}
            <aside className="space-y-6">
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

                {post.socialLinks && (
                  <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-4">
                    <div className="text-xs font-semibold text-slate-200">国内社媒同款内容</div>
                    {post.socialLinks.bilibili && (
                      <a
                        href={post.socialLinks.bilibili}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded border border-white/[0.08] bg-[#05070e] px-3 py-2 text-xs text-slate-300 hover:border-[#00d2ff]/50"
                      >
                        <span>Bilibili 视频讲解</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#00d2ff]" />
                      </a>
                    )}
                    {post.socialLinks.xiaohongshu && (
                      <a
                        href={post.socialLinks.xiaohongshu}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded border border-white/[0.08] bg-[#05070e] px-3 py-2 text-xs text-slate-300 hover:border-[#00d2ff]/50"
                      >
                        <span>小红书图解卡片</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#00d2ff]" />
                      </a>
                    )}
                    {post.socialLinks.github && (
                      <a
                        href={post.socialLinks.github}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded border border-white/[0.08] bg-[#05070e] px-3 py-2 text-xs text-slate-300 hover:border-[#00d2ff]/50"
                      >
                        <span>GitHub 课程仓库</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#00d2ff]" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-white/[0.08] bg-[#0b0f19] p-5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  继续实操：对应课程与案例
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  读完观点后，建议直接进入关联模块做沙盘验证，或打开「我的知识库」记录自己的思路。
                </p>
                <div className="mt-4 space-y-2">
                  {post.relatedModuleIds.map((modId) => (
                    <button
                      key={modId}
                      type="button"
                      onClick={() => onEnterWorkspace(modId)}
                      className="flex w-full items-center justify-between rounded-md border border-white/[0.1] bg-[#05070e] px-3 py-2 text-left text-xs font-medium text-slate-200 hover:border-[#00d2ff]/50 hover:text-white"
                    >
                      <span>进入模块 {modId.toUpperCase()} 学习</span>
                      <span className="text-[#00d2ff]">→</span>
                    </button>
                  ))}
                  {post.relatedCaseIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onNavigatePage("cases")}
                      className="flex w-full items-center justify-between rounded-md border border-white/[0.1] bg-[#05070e] px-3 py-2 text-left text-xs font-medium text-slate-200 hover:border-emerald-400/50 hover:text-white"
                    >
                      <span>查看关联实证案例（Cases）</span>
                      <span className="text-emerald-400">→</span>
                    </button>
                  )}
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
