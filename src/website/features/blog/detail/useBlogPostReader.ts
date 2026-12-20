import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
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
  exportBlogPostAsMarpSlides,
  extractBlogToc,
  loadLocalPreviewBlogPosts,
  type BlogBacklinkItem,
  type BlogHeadingTocItem,
} from "@/data/blogSeoAndImport";
import {
  fetchBlogPostDetailApi,
  fetchBlogPostsApi,
  postBlogCommentApi,
  type BlogCommentItem,
} from "@/lib/apiClient";
import { isUserSignedIn } from "@/lib/authTokenStore";
import { saveVaultReference } from "@/lib/vaultClipClient";
import { trackBlogEvent } from "@/website/features/blog/blogEventsClient";

export function useBlogPostReader({
  slug,
  preview,
  onPostLoaded,
}: {
  slug: string;
  preview: boolean;
  onPostLoaded?: (post: BlogPostRecord) => void;
}) {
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
  const [remotePosts, setRemotePosts] = useState<BlogPostRecord[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [copiedCitation, setCopiedCitation] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);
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
    fetchBlogPostsApi({ includeDrafts: false })
      .then((res) => {
        if (active && Array.isArray(res.posts)) {
          setRemotePosts(res.posts);
        }
      })
      .catch(() => {
        // Keep seeded + local preview pool on offline/fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const localMatch = loadLocalPreviewBlogPosts().find((p) => p.slug === slug);
    const immediate = getBlogPostBySlug(slug, preview) || localMatch;

    if (immediate) {
      const enrichedImmediate = autoEnrichPostSeoAndGeo(immediate);
      setPost(enrichedImmediate);
      setToc(extractBlogToc(enrichedImmediate.bodyMarkdown));
      setBacklinks(
        computeBlogBacklinks(enrichedImmediate, [
          ...BLOG_POSTS.filter((p) => p.status === "published"),
          ...loadLocalPreviewBlogPosts(),
        ])
      );
      setErrorMsg(null);
    } else {
      setPost(null);
      setToc([]);
      setBacklinks([]);
      setErrorMsg(null);
    }
    setComments([]);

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

  const viewTrackedSlugRef = useRef<string | null>(null);
  useEffect(() => {
    if (!post || post.status !== "published") return;
    if (viewTrackedSlugRef.current === post.slug) return;
    viewTrackedSlugRef.current = post.slug;
    const params =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const utmSource = params?.get("utm_source") || undefined;
    trackBlogEvent({
      slug: post.slug,
      eventType: "view",
      ...(utmSource ? { utmSource } : {}),
    });
  }, [post]);

  const allKnownPosts = useMemo(() => {
    const map = new Map<string, BlogPostRecord>();
    for (const p of BLOG_POSTS.filter((item) => item.status === "published")) {
      map.set(p.slug, p);
    }
    for (const rp of remotePosts) {
      map.set(rp.slug, rp);
    }
    for (const lp of loadLocalPreviewBlogPosts()) {
      map.set(lp.slug, lp);
    }
    if (post) map.set(post.slug, post);
    return Array.from(map.values());
  }, [post, remotePosts]);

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

  const seoAudit = useMemo(() => (post ? auditBlogSeoAndGeo(post) : null), [post]);

  const handleSaveToVault = async () => {
    if (!post) return;
    setSavingToVault(true);
    setSavedNotice(null);

    try {
      const signedIn = isUserSignedIn();
      const res = await saveVaultReference(
        {
          idPrefix: "blog",
          title: `专栏笔记 · ${post.title}`,
          entryKind: post.contentType === "qa" ? "qa" : "clip",
          moduleCode: post.relatedModuleIds[0]?.toUpperCase() || "M1",
          tags: post.tags.slice(0, 6),
          personalNotes: post.geoDirectAnswer ? `核心结论：${post.geoDirectAnswer}` : "",
          personalQuestions: "",
          sourceType: "blog",
          sourceId: post.slug,
          sourceTitle: post.title,
          sourceUrl: `/blog/${post.slug}`,
          sourceVersion: post.version,
          sourceSnapshot: `${post.summary}\n\n${post.bodyMarkdown.slice(0, 700)}`,
        },
        { isSignedIn: signedIn }
      );
      trackBlogEvent({ slug: post.slug, eventType: "vault_save" });

      if (res.status === "already_exists") {
        setSavedNotice("这篇文章已在「我的知识库」中，点击右侧即可打开查看或继续补充笔记。");
      } else if (!signedIn) {
        setSavedNotice("已保存在本机浏览器，登录后可跨设备永久同步到你的「我的知识库」。");
      } else if (res.synced) {
        setSavedNotice("已保存到「我的知识库」，并保留版本与原文快照。可随时编辑个人理解或导出。");
      } else {
        setSavedNotice("已写入本地「我的知识库」缓存，稍后将自动同步至云端。");
      }
    } finally {
      setSavingToVault(false);
    }
  };

  const buildShareUrl = (utmMedium = "copy") => {
    if (!post) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = new URL(`${origin}/blog/${encodeURIComponent(post.slug)}`);
    url.searchParams.set("utm_source", "share");
    url.searchParams.set("utm_medium", utmMedium);
    url.searchParams.set("utm_campaign", post.slug);
    return url.toString();
  };

  const handleCopyShareLink = async () => {
    if (!post) return;
    await navigator.clipboard?.writeText(buildShareUrl("copy")).catch(() => null);
    trackBlogEvent({
      slug: post.slug,
      eventType: "share_copy",
      utmSource: "share",
    });
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleCopyQuoteCard = async () => {
    if (!post) return;
    const quote = (post.geoDirectAnswer || post.summary || post.title).trim();
    const text = [`「${quote}」`, "", `— ${post.title}`, buildShareUrl("quote")].join("\n");
    await navigator.clipboard?.writeText(text).catch(() => null);
    trackBlogEvent({
      slug: post.slug,
      eventType: "share_copy",
      utmSource: "quote",
    });
    setCopiedQuote(true);
    setTimeout(() => setCopiedQuote(false), 2000);
  };

  const handleCopyCitation = async () => {
    if (!post) return;
    const canonical =
      typeof window !== "undefined"
        ? `${window.location.origin}/blog/${encodeURIComponent(post.slug)}`
        : `/blog/${post.slug}`;
    const text = buildPostCitationText(post, canonical);
    await navigator.clipboard?.writeText(text).catch(() => null);
    trackBlogEvent({
      slug: post.slug,
      eventType: "share_copy",
      utmSource: "citation",
    });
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

  const handleDownloadMarpSlides = () => {
    if (!post) return;
    const md = exportBlogPostAsMarpSlides(post);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${post.slug}.slides.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveCommentReplyToVault = async (comment: BlogCommentItem) => {
    if (!post) return;
    const res = await saveVaultReference(
      {
        idPrefix: "reply",
        title: `作者答疑摘录 · ${post.title.slice(0, 24)}`,
        entryKind: "qa",
        moduleCode: post.relatedModuleIds[0]?.toUpperCase() || "M1",
        tags: [...post.tags.slice(0, 4), "作者回复"],
        personalNotes: "",
        personalQuestions: "",
        sourceType: "blog",
        sourceId: `${post.slug}#comment-${comment.id}`,
        sourceTitle: `${post.title}（${comment.isAuthorReply ? "作者回复" : "讨论区"}）`,
        sourceUrl: `/blog/${post.slug}`,
        sourceVersion: post.version,
        sourceSnapshot: `${comment.authorName}：${comment.content}`,
      },
      { isSignedIn: isUserSignedIn() }
    );
    setSavedNotice(
      res.status === "already_exists"
        ? "该条讨论回复已在「我的知识库」中。"
        : "已将该条讨论回复保存进「我的知识库」。"
    );
  };

  const handleSubmitComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!post || !commentText.trim()) return;
    if (!isUserSignedIn()) {
      window.dispatchEvent(
        new CustomEvent("app:open-login", {
          detail: {
            returnTo: `/blog/${encodeURIComponent(post.slug)}`,
            resume: { type: "openBlogPost", slug: post.slug },
          },
        })
      );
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

  const applySavedPost = (savedPost: BlogPostRecord) => {
    setPost(savedPost);
    setToc(extractBlogToc(savedPost.bodyMarkdown));
    onPostLoadedRef.current?.(savedPost);
  };

  return {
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
  };
}
