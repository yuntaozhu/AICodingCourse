import type { BlogPostRecord } from "./blogPosts";
import {
  BLOG_BACKLINKS_MAP,
  BLOG_POST_SUMMARIES,
  BLOG_SEED_FILE_MAP,
} from "./blogIndex.generated";
import type { BlogBacklinkItem } from "./blogSeoAndImport";

let seedModules: Record<string, () => Promise<unknown>> = {};
try {
  seedModules = import.meta.glob("./blogSeedFromResource/*.ts");
} catch {
  // Node.js 运行环境（非 Vite）不支持 import.meta.glob，此时回退到动态导入 ./blogPosts
}

export function getPublishedBlogSummaries(): BlogPostRecord[] {
  return BLOG_POST_SUMMARIES;
}

export function getBlogSummaryBySlug(slug: string): BlogPostRecord | undefined {
  return BLOG_POST_SUMMARIES.find((p) => p.slug === slug);
}

export function getPrecomputedBlogBacklinks(slug: string): BlogBacklinkItem[] {
  return BLOG_BACKLINKS_MAP[slug] ?? [];
}

/** 按 slug 动态懒加载单篇文章完整正文，避免首页或单篇阅读打包全部 45 篇正文 */
export async function loadBlogPostBySlug(
  slug: string,
  allowDraft = false
): Promise<BlogPostRecord | null> {
  const seedFile = BLOG_SEED_FILE_MAP[slug];
  if (seedFile) {
    const loader = seedModules[`./blogSeedFromResource/${seedFile}`];
    if (loader) {
      const mod = (await loader()) as Record<string, unknown>;
      for (const value of Object.values(mod)) {
        if (
          value &&
          typeof value === "object" &&
          "slug" in value &&
          (value as { slug?: string }).slug === slug
        ) {
          const post = value as BlogPostRecord;
          if (post.status === "published" || allowDraft) return post;
          return null;
        }
      }
    }
  }

  const { getBlogPostBySlug } = await import("./blogPosts");
  return getBlogPostBySlug(slug, allowDraft) ?? null;
}
