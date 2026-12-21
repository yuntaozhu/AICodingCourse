import { and, desc, eq } from "drizzle-orm";
import {
  AUTHOR_PROFILE_CONFIG,
  BLOG_POSTS,
  getBlogPostBySlug,
  getPublishedBlogPosts,
  type BlogContentType,
  type BlogEditorialKind,
  type BlogEvidenceChainItem,
  type BlogFaqItem,
  type BlogMaturityStage,
  type BlogPostRecord,
  type BlogPostStatus,
  type BlogSocialLinks,
  type BlogVideoEmbed,
} from "../../data/blogPosts.ts";
import {
  auditBlogSeoAndGeo,
  autoEnrichPostSeoAndGeo,
  computeBlogBacklinks,
  extractBlogToc,
  type BlogSeoAuditReport,
} from "../../data/blogSeoAndImport.ts";
import { db, hasPostgresCredentials, withDbRetry } from "../../db/index.ts";
import { blogComments, blogPosts, teacherKbCandidates } from "../../db/schema.ts";
import { checkAndRunGuardedAiCall } from "./aiService.ts";
import {
  extractPlainTextFromHtml,
  validateSafeExternalHttpUrl,
} from "./blogCrawlerService.ts";

export {
  extractMarkdownFromHtmlDocument,
  importBlogPostFromExternalUrl,
  isPrivateOrReservedIp,
  validateSafeExternalHttpUrl,
} from "./blogCrawlerService.ts";

export {
  buildBlogOgSvg,
  buildBlogPostMarkdownTwin,
  buildBlogPostServerHtml,
  buildBlogPostShareHtml,
  buildJsonFeed,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildRssXml,
  buildSitemapXml,
  markdownToSafeHtml,
} from "./blogDiscoveryService.ts";

function mapDbRowToBlogPostRecord(row: typeof blogPosts.$inferSelect): BlogPostRecord {
  const contentType: BlogContentType =
    row.contentType === "video" || row.contentType === "qa" ? row.contentType : "article";
  const status: BlogPostStatus =
    row.status === "published" || row.status === "preview" ? row.status : "draft";
  const sourceOrigin: BlogPostRecord["sourceOrigin"] =
    row.sourceOrigin === "seed" ||
      row.sourceOrigin === "imported_md" ||
      row.sourceOrigin === "imported_url"
      ? row.sourceOrigin
      : "manual";
  const editorialKind: BlogEditorialKind =
    row.editorialKind === "curated_til" || row.editorialKind === "evergreen_synthesis"
      ? row.editorialKind
      : "empirical";
  const maturityStage: BlogMaturityStage =
    row.maturityStage === "seedling" || row.maturityStage === "growing"
      ? row.maturityStage
      : "evergreen";

  const record: BlogPostRecord = {
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    summary: row.summary,
    contentType,
    status,
    version: row.version,
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    readingMinutes: row.readingMinutes,
    series: row.series || undefined,
    coverImageUrl: row.coverImageUrl || undefined,
    changelog: row.changelogJson || [],
    tags: row.tagsJson || [],
    relatedModuleIds: row.relatedModuleIdsJson || [],
    relatedCaseIds: row.relatedCaseIdsJson || [],
    videoEmbed: (row.videoEmbedJson as unknown as BlogVideoEmbed | null) || undefined,
    socialLinks: (row.socialLinksJson as BlogSocialLinks | null) || undefined,
    seoTitle: row.seoTitle || undefined,
    seoDescription: row.seoDescription || undefined,
    seoKeywords: row.seoKeywordsJson?.length ? row.seoKeywordsJson : undefined,
    geoDirectAnswer: row.geoDirectAnswer || undefined,
    geoKeyTakeaways: row.geoKeyTakeawaysJson?.length ? row.geoKeyTakeawaysJson : undefined,
    faqItems: row.faqJson?.length ? row.faqJson : undefined,
    wikilinks: row.wikilinksJson?.length ? row.wikilinksJson : undefined,
    sourceOrigin,
    sourceExternalUrl: row.sourceExternalUrl || undefined,
    editorialKind,
    maturityStage,
    evidenceChain: (row.evidenceChainJson as BlogEvidenceChainItem[] | null)?.length
      ? (row.evidenceChainJson as BlogEvidenceChainItem[])
      : undefined,
    explorableModelId: row.explorableModelId || undefined,
    bodyMarkdown: row.bodyMarkdown,
  };
  return autoEnrichPostSeoAndGeo(record);
}

const MERGED_BLOG_CACHE_TTL_MS = 15_000;
let mergedBlogCache: { posts: BlogPostRecord[]; expiresAt: number } | null = null;
let inflightMergedPromise: Promise<BlogPostRecord[]> | null = null;

export function invalidateBlogPostsCache(): void {
  mergedBlogCache = null;
}

export async function getAllBlogPostsMerged(): Promise<BlogPostRecord[]> {
  const now = Date.now();
  if (mergedBlogCache && now < mergedBlogCache.expiresAt) {
    return mergedBlogCache.posts;
  }
  if (inflightMergedPromise) {
    return inflightMergedPromise;
  }

  inflightMergedPromise = (async () => {
    if (!hasPostgresCredentials()) {
      const posts = BLOG_POSTS.map((p) => autoEnrichPostSeoAndGeo(p));
      mergedBlogCache = { posts, expiresAt: Date.now() + MERGED_BLOG_CACHE_TTL_MS };
      return posts;
    }
    try {
      const dbRows = await withDbRetry(() =>
        db.select().from(blogPosts).orderBy(desc(blogPosts.updatedAt), desc(blogPosts.id))
      );
      const bySlug = new Map<string, BlogPostRecord>();
      for (const seed of BLOG_POSTS) {
        bySlug.set(seed.slug, autoEnrichPostSeoAndGeo(seed));
      }
      for (const row of dbRows) {
        bySlug.set(row.slug, mapDbRowToBlogPostRecord(row));
      }
      const posts = Array.from(bySlug.values()).sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt)
      );
      mergedBlogCache = { posts, expiresAt: Date.now() + MERGED_BLOG_CACHE_TTL_MS };
      return posts;
    } catch (err) {
      console.warn("[blogService] getAllBlogPostsMerged DB fallback:", err);
      return BLOG_POSTS.map((p) => autoEnrichPostSeoAndGeo(p));
    } finally {
      inflightMergedPromise = null;
    }
  })();

  return inflightMergedPromise;
}

export function listBlogPostsForViewer(options: {
  isStaff: boolean;
  includeDrafts?: boolean;
  contentType?: BlogContentType;
  series?: string;
  tag?: string;
  query?: string;
  editorialKind?: BlogEditorialKind;
  sourcePosts?: BlogPostRecord[];
}): BlogPostRecord[] {
  const pool = options.sourcePosts ?? BLOG_POSTS;
  const allowDrafts = Boolean(options.isStaff && options.includeDrafts);
  let list = allowDrafts
    ? [...pool]
    : pool.filter((p) => p.status === "published");

  if (!options.sourcePosts && !allowDrafts) {
    list = getPublishedBlogPosts();
  }

  if (options.contentType) {
    list = list.filter((p) => p.contentType === options.contentType);
  }
  if (options.series) {
    const sLower = options.series.trim().toLowerCase();
    list = list.filter((p) => (p.series || "").toLowerCase() === sLower);
  }
  if (options.tag) {
    const tagLower = options.tag.trim().toLowerCase();
    list = list.filter((p) => p.tags.some((t) => t.toLowerCase().includes(tagLower)));
  }
  if (options.query) {
    const q = options.query.trim().toLowerCase();
    list = list.filter((p) =>
      `${p.title} ${p.subtitle} ${p.summary} ${p.series || ""} ${p.geoDirectAnswer || ""} ${p.tags.join(" ")}`
        .toLowerCase()
        .includes(q)
    );
  }
  if (options.editorialKind) {
    list = list.filter((p) => (p.editorialKind || "empirical") === options.editorialKind);
  }
  return list;
}

export function toBlogPostSummary(post: BlogPostRecord): BlogPostRecord {
  return {
    ...post,
    bodyMarkdown: "",
    previousVersions: undefined,
  };
}

export async function listMergedBlogPostsForViewer(options: {
  isStaff: boolean;
  includeDrafts?: boolean;
  contentType?: BlogContentType;
  series?: string;
  tag?: string;
  query?: string;
  editorialKind?: BlogEditorialKind;
  includeBody?: boolean;
}): Promise<BlogPostRecord[]> {
  const allPosts = await getAllBlogPostsMerged();
  const filtered = listBlogPostsForViewer({
    ...options,
    sourcePosts: allPosts,
  });
  return options.includeBody ? filtered : filtered.map(toBlogPostSummary);
}

export function getBlogAuthorProfile() {
  return AUTHOR_PROFILE_CONFIG;
}

export function getBlogPostDetailForViewer(options: {
  slug: string;
  isStaff: boolean;
  previewRequested?: boolean;
  sourcePosts?: BlogPostRecord[];
}): {
  found: boolean;
  forbidden?: boolean;
  post?: BlogPostRecord;
} {
  const pool = options.sourcePosts ?? BLOG_POSTS;
  const raw = pool.find((p) => p.slug === options.slug);
  if (!raw) return { found: false };
  if (raw.status !== "published" && !options.isStaff) {
    return { found: true, forbidden: true };
  }
  if (!options.sourcePosts) {
    const post = getBlogPostBySlug(options.slug, options.isStaff && (options.previewRequested ?? true));
    if (!post) return { found: false };
    return { found: true, post };
  }
  if (raw.status !== "published" && !(options.isStaff && (options.previewRequested ?? true))) {
    return { found: false };
  }
  return { found: true, post: raw };
}

export async function getMergedBlogPostDetailForViewer(options: {
  slug: string;
  isStaff: boolean;
  previewRequested?: boolean;
}) {
  const allPosts = await getAllBlogPostsMerged();
  const detail = getBlogPostDetailForViewer({
    ...options,
    sourcePosts: allPosts,
  });
  if (!detail.found || detail.forbidden || !detail.post) {
    return detail;
  }
  const visiblePool = allPosts.filter((p) => options.isStaff || p.status === "published");
  return {
    ...detail,
    toc: extractBlogToc(detail.post.bodyMarkdown),
    backlinks: computeBlogBacklinks(detail.post, visiblePool),
    seoAudit: auditBlogSeoAndGeo(detail.post),
  };
}

export async function upsertBlogPostToDb(
  rawPost: BlogPostRecord,
  createdByUserId: number
): Promise<BlogPostRecord> {
  const enriched = autoEnrichPostSeoAndGeo({
    ...rawPost,
    updatedAt: rawPost.updatedAt || new Date().toISOString().slice(0, 10),
    publishedAt: rawPost.publishedAt || new Date().toISOString().slice(0, 10),
  });

  const [saved] = await withDbRetry(() =>
    db
      .insert(blogPosts)
      .values({
        slug: enriched.slug.slice(0, 120),
        title: enriched.title.slice(0, 220),
        subtitle: (enriched.subtitle || "").slice(0, 300),
        summary: (enriched.summary || "").slice(0, 800),
        contentType: enriched.contentType,
        status: enriched.status,
        version: (enriched.version || "v1.0").slice(0, 40),
        publishedAt: enriched.publishedAt.slice(0, 32),
        updatedAt: enriched.updatedAt.slice(0, 32),
        readingMinutes: Math.max(1, Math.min(90, Math.round(enriched.readingMinutes || 5))),
        series: (enriched.series || "").slice(0, 120),
        coverImageUrl: (enriched.coverImageUrl || "").slice(0, 600),
        changelogJson: enriched.changelog.slice(0, 20),
        tagsJson: enriched.tags.slice(0, 12),
        relatedModuleIdsJson: enriched.relatedModuleIds.slice(0, 12),
        relatedCaseIdsJson: enriched.relatedCaseIds.slice(0, 12),
        videoEmbedJson: enriched.videoEmbed ? ({ ...enriched.videoEmbed } as Record<string, unknown>) : null,
        socialLinksJson: (enriched.socialLinks as Record<string, string> | undefined) ?? null,
        seoTitle: (enriched.seoTitle || "").slice(0, 140),
        seoDescription: (enriched.seoDescription || "").slice(0, 320),
        seoKeywordsJson: (enriched.seoKeywords || []).slice(0, 12),
        geoDirectAnswer: (enriched.geoDirectAnswer || "").slice(0, 800),
        geoKeyTakeawaysJson: (enriched.geoKeyTakeaways || []).slice(0, 8),
        faqJson: (enriched.faqItems || []).slice(0, 10),
        wikilinksJson: (enriched.wikilinks || []).slice(0, 24),
        bodyMarkdown: enriched.bodyMarkdown,
        sourceOrigin: enriched.sourceOrigin || "manual",
        sourceExternalUrl: (enriched.sourceExternalUrl || "").slice(0, 600),
        editorialKind: enriched.editorialKind || "empirical",
        maturityStage: enriched.maturityStage || "evergreen",
        evidenceChainJson: (enriched.evidenceChain || []).slice(0, 20),
        explorableModelId: (enriched.explorableModelId || "").slice(0, 120),
        createdByUserId,
        updatedAtTs: new Date(),
      })
      .onConflictDoUpdate({
        target: blogPosts.slug,
        set: {
          title: enriched.title.slice(0, 220),
          subtitle: (enriched.subtitle || "").slice(0, 300),
          summary: (enriched.summary || "").slice(0, 800),
          contentType: enriched.contentType,
          status: enriched.status,
          version: (enriched.version || "v1.0").slice(0, 40),
          publishedAt: enriched.publishedAt.slice(0, 32),
          updatedAt: enriched.updatedAt.slice(0, 32),
          readingMinutes: Math.max(1, Math.min(90, Math.round(enriched.readingMinutes || 5))),
          series: (enriched.series || "").slice(0, 120),
          coverImageUrl: (enriched.coverImageUrl || "").slice(0, 600),
          changelogJson: enriched.changelog.slice(0, 20),
          tagsJson: enriched.tags.slice(0, 12),
          relatedModuleIdsJson: enriched.relatedModuleIds.slice(0, 12),
          relatedCaseIdsJson: enriched.relatedCaseIds.slice(0, 12),
          videoEmbedJson: enriched.videoEmbed ? ({ ...enriched.videoEmbed } as Record<string, unknown>) : null,
          socialLinksJson: (enriched.socialLinks as Record<string, string> | undefined) ?? null,
          seoTitle: (enriched.seoTitle || "").slice(0, 140),
          seoDescription: (enriched.seoDescription || "").slice(0, 320),
          seoKeywordsJson: (enriched.seoKeywords || []).slice(0, 12),
          geoDirectAnswer: (enriched.geoDirectAnswer || "").slice(0, 800),
          geoKeyTakeawaysJson: (enriched.geoKeyTakeaways || []).slice(0, 8),
          faqJson: (enriched.faqItems || []).slice(0, 10),
          wikilinksJson: (enriched.wikilinks || []).slice(0, 24),
          bodyMarkdown: enriched.bodyMarkdown,
          sourceOrigin: enriched.sourceOrigin || "manual",
          sourceExternalUrl: (enriched.sourceExternalUrl || "").slice(0, 600),
          editorialKind: enriched.editorialKind || "empirical",
          maturityStage: enriched.maturityStage || "evergreen",
          evidenceChainJson: (enriched.evidenceChain || []).slice(0, 20),
          explorableModelId: (enriched.explorableModelId || "").slice(0, 120),
          updatedAtTs: new Date(),
        },
      })
      .returning()
  );

  invalidateBlogPostsCache();
  return mapDbRowToBlogPostRecord(saved);
}

export async function deleteBlogPostFromDb(slug: string): Promise<boolean> {
  const deleted = await withDbRetry(() =>
    db.delete(blogPosts).where(eq(blogPosts.slug, slug)).returning({ id: blogPosts.id })
  );
  if (deleted.length > 0) {
    invalidateBlogPostsCache();
  }
  return deleted.length > 0;
}

export async function enrichBlogSeoGeoWithAi(input: {
  userId?: number | null;
  requestId?: string;
  post: BlogPostRecord;
}): Promise<{
  post: BlogPostRecord;
  audit: BlogSeoAuditReport;
  usedAiModel: boolean;
  notice: string;
}> {
  const baseline = autoEnrichPostSeoAndGeo(input.post);
  if (!input.userId) {
    return {
      post: baseline,
      audit: auditBlogSeoAndGeo(baseline),
      usedAiModel: false,
      notice: "已完成确定性 SEO / GEO 结构化提炼与 8 项规则体检（未启用大模型改写）。",
    };
  }

  const aiPrompt = [
    "请作为中文技术专栏 SEO 与 GEO（Generative Engine Optimization）编辑，基于以下文章返回严格 JSON（不要 Markdown 代码块包裹）：",
    `标题：${baseline.title}`,
    `副标题：${baseline.subtitle}`,
    `正文节选：\n${baseline.bodyMarkdown.slice(0, 2600)}`,
    "",
    '返回 JSON 字段：{"seoTitle": "25-58字", "seoDescription": "90-155字", "seoKeywords": ["词1","词2"], "geoDirectAnswer": "60-180字直白核心结论", "geoKeyTakeaways": ["要点1","要点2","要点3"], "faqItems": [{"question":"问题1","answer":"回答1"},{"question":"问题2","answer":"回答2"}]}',
  ].join("\n");

  const aiRes = await checkAndRunGuardedAiCall({
    userId: input.userId,
    requestId: input.requestId,
    endpoint: "/api/blog/seo-optimize",
    systemInstruction:
      "你是严谨的工程技术博客 SEO/GEO 优化助手，绝不夸大排名保证或虚构数据，只输出合法 JSON。",
    prompt: aiPrompt,
    onEmptyFallbackError: "GEMINI_API_KEY_NOT_CONFIGURED",
  });

  if (!aiRes.ok || !aiRes.text) {
    return {
      post: baseline,
      audit: auditBlogSeoAndGeo(baseline),
      usedAiModel: false,
      notice: "当前采用确定性 SEO / GEO 提炼规则生成摘要、要点与 FAQ，未编造额外事实。",
    };
  }

  try {
    const cleaned = aiRes.text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned) as {
      seoTitle?: string;
      seoDescription?: string;
      seoKeywords?: string[];
      geoDirectAnswer?: string;
      geoKeyTakeaways?: string[];
      faqItems?: BlogFaqItem[];
    };

    const merged = autoEnrichPostSeoAndGeo({
      ...baseline,
      seoTitle: parsed.seoTitle?.trim() || baseline.seoTitle,
      seoDescription: parsed.seoDescription?.trim() || baseline.seoDescription,
      seoKeywords:
        Array.isArray(parsed.seoKeywords) && parsed.seoKeywords.length >= 2
          ? parsed.seoKeywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 8)
          : baseline.seoKeywords,
      geoDirectAnswer: parsed.geoDirectAnswer?.trim() || baseline.geoDirectAnswer,
      geoKeyTakeaways:
        Array.isArray(parsed.geoKeyTakeaways) && parsed.geoKeyTakeaways.length >= 2
          ? parsed.geoKeyTakeaways.map((t) => String(t).trim()).filter(Boolean).slice(0, 5)
          : baseline.geoKeyTakeaways,
      faqItems:
        Array.isArray(parsed.faqItems) && parsed.faqItems.length >= 1
          ? parsed.faqItems
            .filter((f) => typeof f?.question === "string" && typeof f?.answer === "string")
            .slice(0, 6)
          : baseline.faqItems,
    });

    return {
      post: merged,
      audit: auditBlogSeoAndGeo(merged),
      usedAiModel: true,
      notice: "已结合大模型与确定性审计规则生成 SEO Meta、GEO 直答摘要及 FAQ Schema。",
    };
  } catch {
    return {
      post: baseline,
      audit: auditBlogSeoAndGeo(baseline),
      usedAiModel: false,
      notice: "AI 输出解析异常，已安全回退为确定性 SEO / GEO 规则提炼结果。",
    };
  }
}

export async function listCommentsForPost(postSlug: string, includeHidden = false) {
  if (!hasPostgresCredentials()) {
    return [];
  }
  const conditions = includeHidden
    ? eq(blogComments.postSlug, postSlug)
    : and(eq(blogComments.postSlug, postSlug), eq(blogComments.status, "visible"));

  try {
    return await withDbRetry(() =>
      db
        .select({
          id: blogComments.id,
          postSlug: blogComments.postSlug,
          userId: blogComments.userId,
          authorName: blogComments.authorName,
          parentId: blogComments.parentId,
          content: blogComments.content,
          isAuthorReply: blogComments.isAuthorReply,
          status: blogComments.status,
          createdAt: blogComments.createdAt,
        })
        .from(blogComments)
        .where(conditions)
        .orderBy(desc(blogComments.createdAt))
        .limit(100)
    );
  } catch (err) {
    console.warn("[blogService] listCommentsForPost DB fallback:", err);
    return [];
  }
}

export async function listRecentBlogCommentsForStaff(limit = 50) {
  return withDbRetry(() =>
    db
      .select({
        id: blogComments.id,
        postSlug: blogComments.postSlug,
        userId: blogComments.userId,
        authorName: blogComments.authorName,
        content: blogComments.content,
        isAuthorReply: blogComments.isAuthorReply,
        status: blogComments.status,
        createdAt: blogComments.createdAt,
      })
      .from(blogComments)
      .orderBy(desc(blogComments.createdAt))
      .limit(limit)
  );
}

export async function createBlogComment(input: {
  postSlug: string;
  userId: number;
  authorName: string;
  authorEmail: string;
  content: string;
  parentId?: number | null;
  isAuthorReply: boolean;
}) {
  const cleanContent = input.content.replace(/<[^>]+>/g, "").trim();
  const [created] = await withDbRetry(() =>
    db
      .insert(blogComments)
      .values({
        postSlug: input.postSlug,
        userId: input.userId,
        authorName: input.authorName.slice(0, 60),
        authorEmail: input.authorEmail.slice(0, 120),
        parentId: input.parentId ?? null,
        content: cleanContent,
        isAuthorReply: input.isAuthorReply,
        status: "visible",
      })
      .returning()
  );
  return created;
}

export async function setBlogCommentModerationStatus(
  commentId: number,
  status: "visible" | "hidden" | "pending_federation"
) {
  const [updated] = await withDbRetry(() =>
    db
      .update(blogComments)
      .set({ status })
      .where(eq(blogComments.id, commentId))
      .returning()
  );
  return updated ?? null;
}

export async function ingestKbCandidateFromUrl(input: {
  sourceUrl: string;
  manualTitle?: string;
  manualSummary?: string;
  targetTrack: "engineering" | "runtime-domain";
  proposedModules: string[];
  versionTag?: string;
  attemptLiveFetch?: boolean;
}): Promise<
  | { ok: true; candidate: typeof teacherKbCandidates.$inferSelect; fetchedLive: boolean }
  | { ok: false; status: number; error: string }
> {
  const urlCheck = await validateSafeExternalHttpUrl(input.sourceUrl);
  if (!urlCheck.safe || !urlCheck.normalizedUrl) {
    return { ok: false, status: 400, error: urlCheck.reason || "URL 安全校验未通过。" };
  }

  let title = (input.manualTitle || "").trim();
  let extractedSummary = (input.manualSummary || "").trim();
  let fetchMethod: "url_fetch" | "manual_crawler_note" = "manual_crawler_note";
  let fetchedLive = false;

  if (input.attemptLiveFetch !== false && (!title || !extractedSummary)) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(urlCheck.normalizedUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "CodingEverything-KB-Collector/1.0",
          Accept: "text/html, text/plain, text/markdown;q=0.9",
        },
      });
      clearTimeout(timeout);

      if (response.ok) {
        const contentType = response.headers.get("content-type") || "";
        const rawBody = (await response.text()).slice(0, 120_000);
        if (contentType.includes("text/plain") || contentType.includes("markdown")) {
          const lines = rawBody.split("\n").map((l) => l.trim()).filter(Boolean);
          title = title || (lines[0] || "外部文档候选").replace(/^#+\s*/, "").slice(0, 140);
          extractedSummary = extractedSummary || rawBody.replace(/\s+/g, " ").trim().slice(0, 600);
        } else {
          const parsed = extractPlainTextFromHtml(rawBody);
          title = title || parsed.title;
          extractedSummary = extractedSummary || parsed.summary;
        }
        fetchMethod = "url_fetch";
        fetchedLive = true;
      }
    } catch {
      // Fallback to provided summary/title if offline or external site blocks bot requests
    }
  }

  if (!title) {
    title = `外部参考资料 (${new URL(urlCheck.normalizedUrl).hostname})`;
  }
  if (!extractedSummary) {
    extractedSummary =
      "已登记待抓取/审校 URL；当前环境未能直接读取网页正文，请主讲人核实并补充摘要后再批准入库。";
  }

  const [candidate] = await withDbRetry(() =>
    db
      .insert(teacherKbCandidates)
      .values({
        sourceUrl: urlCheck.normalizedUrl!,
        title: title.slice(0, 160),
        extractedSummary: extractedSummary.slice(0, 1000),
        targetTrack: input.targetTrack,
        proposedModulesJson: input.proposedModules.slice(0, 8),
        fetchMethod,
        reviewStatus: "pending",
        versionTag: (input.versionTag || "v1.0").slice(0, 32),
      })
      .returning()
  );

  return { ok: true, candidate, fetchedLive };
}

export async function listKbCandidates(statusFilter?: "pending" | "approved" | "rejected") {
  if (statusFilter) {
    return withDbRetry(() =>
      db
        .select()
        .from(teacherKbCandidates)
        .where(eq(teacherKbCandidates.reviewStatus, statusFilter))
        .orderBy(desc(teacherKbCandidates.createdAt))
        .limit(100)
    );
  }
  return withDbRetry(() =>
    db
      .select()
      .from(teacherKbCandidates)
      .orderBy(desc(teacherKbCandidates.createdAt))
      .limit(100)
  );
}

export async function reviewKbCandidate(input: {
  candidateId: number;
  reviewStatus: "approved" | "rejected";
  reviewedByUserId: number;
  title?: string;
  extractedSummary?: string;
  versionTag?: string;
}) {
  const existing = await withDbRetry(() =>
    db
      .select()
      .from(teacherKbCandidates)
      .where(eq(teacherKbCandidates.id, input.candidateId))
      .limit(1)
  );
  if (existing.length === 0) return null;

  const [updated] = await withDbRetry(() =>
    db
      .update(teacherKbCandidates)
      .set({
        reviewStatus: input.reviewStatus,
        reviewedByUserId: input.reviewedByUserId,
        reviewedAt: new Date(),
        ...(input.title ? { title: input.title.trim().slice(0, 160) } : {}),
        ...(input.extractedSummary
          ? { extractedSummary: input.extractedSummary.trim().slice(0, 1000) }
          : {}),
        ...(input.versionTag ? { versionTag: input.versionTag.trim().slice(0, 32) } : {}),
      })
      .where(eq(teacherKbCandidates.id, input.candidateId))
      .returning()
  );

  return updated ?? null;
}
