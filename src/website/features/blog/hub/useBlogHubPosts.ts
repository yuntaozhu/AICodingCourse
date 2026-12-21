import { useCallback, useEffect, useMemo, useState } from "react";
import { type BlogPostRecord } from "@/data/blogPosts";
import { getPublishedBlogSummaries } from "@/data/blogLoader";
import {
  deleteLocalPreviewBlogPost,
  loadLocalPreviewBlogPosts,
} from "@/data/blogSeoAndImport";
import { deleteBlogPostApi, fetchBlogPostsApi } from "@/lib/apiClient";

export function useBlogHubPosts({
  isStaff,
  includeDrafts,
}: {
  isStaff: boolean;
  includeDrafts: boolean;
}) {
  const [serverPosts, setServerPosts] = useState<BlogPostRecord[]>(() =>
    getPublishedBlogSummaries()
  );
  const [localPreviewPosts, setLocalPreviewPosts] = useState<BlogPostRecord[]>(() =>
    loadLocalPreviewBlogPosts()
  );
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchAndSetPosts = useCallback(
    async (withDrafts: boolean, isCancelled?: () => boolean) => {
      setLoading(true);
      try {
        const res = await fetchBlogPostsApi({ includeDrafts: isStaff && withDrafts });
        if (!isCancelled?.() && Array.isArray(res.posts)) {
          setServerPosts(res.posts);
        }
      } catch {
        // Offline / fallback cleanly to seed published posts
      } finally {
        if (!isCancelled?.()) {
          setLoading(false);
        }
      }
    },
    [isStaff]
  );

  const loadPosts = useCallback(
    (withDrafts = includeDrafts) => {
      void fetchAndSetPosts(withDrafts);
    },
    [fetchAndSetPosts, includeDrafts]
  );

  useEffect(() => {
    let active = true;
    void fetchAndSetPosts(includeDrafts, () => !active);
    return () => {
      active = false;
    };
  }, [fetchAndSetPosts, includeDrafts]);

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
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const tag of post.tags) {
        const key = tag.trim();
        if (!key) continue;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN"))
      .map(([tag]) => tag);
  }, [posts]);

  const refreshPosts = useCallback(() => {
    setLocalPreviewPosts(loadLocalPreviewBlogPosts());
    loadPosts(includeDrafts);
  }, [loadPosts, includeDrafts]);

  const handleDeletePost = useCallback(
    async (post: BlogPostRecord) => {
      setActionError(null);
      if (localSlugSet.has(post.slug) && !serverPosts.some((s) => s.slug === post.slug)) {
        setLocalPreviewPosts(deleteLocalPreviewBlogPost(post.slug));
        return;
      }
      if (!isStaff) return;
      try {
        await deleteBlogPostApi(post.slug);
        loadPosts(includeDrafts);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : "删除文章失败，请稍后重试。");
      }
    },
    [localSlugSet, serverPosts, isStaff, loadPosts, includeDrafts]
  );

  const isLocalPreviewPost = useCallback(
    (slug: string) =>
      localSlugSet.has(slug) && !serverPosts.some((s) => s.slug === slug),
    [localSlugSet, serverPosts]
  );

  return {
    posts,
    loading,
    actionError,
    clearActionError: () => setActionError(null),
    allSeries,
    allTags,
    refreshPosts,
    handleDeletePost,
    isLocalPreviewPost,
  };
}
