import dns from "node:dns/promises";
import net from "node:net";
import { and, desc, eq } from "drizzle-orm";
import {
  AUTHOR_PROFILE_CONFIG,
  BLOG_POSTS,
  getBlogPostBySlug,
  getPublishedBlogPosts,
  type BlogContentType,
  type BlogFaqItem,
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
  parseMarkdownWithFrontmatter,
  type BlogSeoAuditReport,
} from "../../data/blogSeoAndImport.ts";
import { db, withDbRetry } from "../../db/index.ts";
import { blogComments, blogPosts, teacherKbCandidates } from "../../db/schema.ts";
import { checkAndRunGuardedAiCall } from "./aiService.ts";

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
    bodyMarkdown: row.bodyMarkdown,
  };
  return autoEnrichPostSeoAndGeo(record);
}

export async function getAllBlogPostsMerged(): Promise<BlogPostRecord[]> {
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
    return Array.from(bySlug.values()).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
  } catch {
    return BLOG_POSTS.map((p) => autoEnrichPostSeoAndGeo(p));
  }
}

export function listBlogPostsForViewer(options: {
  isStaff: boolean;
  includeDrafts?: boolean;
  contentType?: BlogContentType;
  series?: string;
  tag?: string;
  query?: string;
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
  return list;
}

export async function listMergedBlogPostsForViewer(options: {
  isStaff: boolean;
  includeDrafts?: boolean;
  contentType?: BlogContentType;
  series?: string;
  tag?: string;
  query?: string;
}): Promise<BlogPostRecord[]> {
  const allPosts = await getAllBlogPostsMerged();
  return listBlogPostsForViewer({
    ...options,
    sourcePosts: allPosts,
  });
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
          updatedAtTs: new Date(),
        },
      })
      .returning()
  );

  return mapDbRowToBlogPostRecord(saved);
}

export async function deleteBlogPostFromDb(slug: string): Promise<boolean> {
  const deleted = await withDbRetry(() =>
    db.delete(blogPosts).where(eq(blogPosts.slug, slug)).returning({ id: blogPosts.id })
  );
  return deleted.length > 0;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

export function extractMarkdownFromHtmlDocument(
  html: string,
  sourceUrl: string
): {
  title: string;
  description: string;
  coverImageUrl?: string;
  bodyMarkdown: string;
} {
  const titleMatch =
    html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
  const imgMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);

  const rawTitle = decodeHtmlEntities((titleMatch?.[1] || "").replace(/<[^>]+>/g, " ").trim());
  const rawDesc = decodeHtmlEntities((descMatch?.[1] || "").replace(/<[^>]+>/g, " ").trim());
  const coverImageUrl = imgMatch?.[1]?.trim();

  const articleMatch =
    html.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
    html.match(/<main[^>]*>([\s\S]*?)<\/main>/i) ||
    html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);

  let section = articleMatch ? articleMatch[1] : html;
  section = section
    .replace(/<(script|style|noscript|svg|nav|footer|aside|header|form)[^>]*>[\s\S]*?<\/\1>/gi, "\n")
    .replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, (_m, code: string) => {
      const cleanCode = decodeHtmlEntities(code.replace(/<[^>]+>/g, ""));
      return `\n\n\`\`\`\n${cleanCode.trim()}\n\`\`\`\n\n`;
    })
    .replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (_m, code: string) => {
      const cleanCode = decodeHtmlEntities(code.replace(/<[^>]+>/g, ""));
      return `\n\n\`\`\`\n${cleanCode.trim()}\n\`\`\`\n\n`;
    })
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_m, t: string) => `\n\n# ${decodeHtmlEntities(t.replace(/<[^>]+>/g, "")).trim()}\n\n`)
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_m, t: string) => `\n\n## ${decodeHtmlEntities(t.replace(/<[^>]+>/g, "")).trim()}\n\n`)
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_m, t: string) => `\n\n### ${decodeHtmlEntities(t.replace(/<[^>]+>/g, "")).trim()}\n\n`)
    .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, (_m, t: string) => `\n\n#### ${decodeHtmlEntities(t.replace(/<[^>]+>/g, "")).trim()}\n\n`)
    .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_m, t: string) => {
      const inner = decodeHtmlEntities(t.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
      return inner ? `\n\n> ${inner}\n\n` : "";
    })
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, t: string) => {
      const inner = decodeHtmlEntities(t.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
      return inner ? `\n- ${inner}` : "";
    })
    .replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, t: string) => {
      const label = decodeHtmlEntities(t.replace(/<[^>]+>/g, "")).trim();
      if (!label) return "";
      if (href.startsWith("http://") || href.startsWith("https://")) {
        return `[${label}](${href})`;
      }
      return label;
    })
    .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, (_m, _tag: string, t: string) => `**${decodeHtmlEntities(t.replace(/<[^>]+>/g, "")).trim()}**`)
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_m, t: string) => `\`${decodeHtmlEntities(t.replace(/<[^>]+>/g, "")).trim()}\``)
    .replace(/<\/?(p|div|section|br|tr|ul|ol)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  const markdown = decodeHtmlEntities(section)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 28_000);

  return {
    title: rawTitle || `导入文章 (${new URL(sourceUrl).hostname})`,
    description: rawDesc,
    coverImageUrl:
      coverImageUrl && (coverImageUrl.startsWith("https://") || coverImageUrl.startsWith("http://"))
        ? coverImageUrl
        : undefined,
    bodyMarkdown:
      markdown.length >= 20
        ? markdown
        : `${rawDesc || "外部网页导入内容"}\n\n来源地址：${sourceUrl}`,
  };
}

export async function importBlogPostFromExternalUrl(input: {
  url: string;
  status?: BlogPostStatus;
  series?: string;
  attemptLiveFetch?: boolean;
}): Promise<
  | { ok: true; post: BlogPostRecord; fetchedLive: boolean }
  | { ok: false; status: number; error: string }
> {
  const urlCheck = await validateSafeExternalHttpUrl(input.url);
  if (!urlCheck.safe || !urlCheck.normalizedUrl) {
    return { ok: false, status: 400, error: urlCheck.reason || "URL 安全校验未通过。" };
  }

  let fetchedLive = false;
  let parsedPost: BlogPostRecord | null = null;

  if (input.attemptLiveFetch !== false) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(urlCheck.normalizedUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "CodingEverything-Blog-Importer/1.0",
          Accept: "text/markdown, text/plain, text/html;q=0.9",
        },
      });
      clearTimeout(timer);

      if (response.ok) {
        const contentType = response.headers.get("content-type") || "";
        const rawBody = (await response.text()).slice(0, 300_000);
        if (contentType.includes("markdown") || contentType.includes("text/plain")) {
          parsedPost = parseMarkdownWithFrontmatter(rawBody, {
            fallbackFilename: new URL(urlCheck.normalizedUrl).pathname.split("/").pop() || "imported",
            defaultStatus: input.status || "draft",
            sourceOrigin: "imported_url",
            sourceExternalUrl: urlCheck.normalizedUrl,
          });
        } else {
          const extracted = extractMarkdownFromHtmlDocument(rawBody, urlCheck.normalizedUrl);
          parsedPost = parseMarkdownWithFrontmatter(
            `---\ntitle: "${extracted.title.replace(/"/g, "'")}"\nsubtitle: "导入自 ${
              new URL(urlCheck.normalizedUrl).hostname
            }"\nsummary: "${(extracted.description || extracted.title).replace(/"/g, "'").slice(0, 200)}"\n${
              input.series ? `series: "${input.series.replace(/"/g, "'")}"\n` : ""
            }${
              extracted.coverImageUrl ? `coverImageUrl: "${extracted.coverImageUrl}"\n` : ""
            }status: ${input.status || "draft"}\nsourceExternalUrl: "${urlCheck.normalizedUrl}"\n---\n\n${extracted.bodyMarkdown}`,
            {
              defaultStatus: input.status || "draft",
              sourceOrigin: "imported_url",
              sourceExternalUrl: urlCheck.normalizedUrl,
            }
          );
        }
        fetchedLive = true;
      }
    } catch {
      // Fall back cleanly if remote host rejects bots or times out
    }
  }

  if (!parsedPost) {
    const hostname = new URL(urlCheck.normalizedUrl).hostname;
    parsedPost = autoEnrichPostSeoAndGeo({
      slug: `url-import-${hostname.replace(/[^a-z0-9-]/gi, "-")}-${Date.now().toString(36)}`,
      title: `待补充正文：导入自 ${hostname}`,
      subtitle: `来源链接：${urlCheck.normalizedUrl}`,
      summary: "当前环境未能直接抓取远端 HTML 正文（可能因目标站防爬或网络不可达），请粘贴正文 Markdown 后再优化发布。",
      contentType: "article",
      status: input.status || "draft",
      version: "v1.0",
      publishedAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      readingMinutes: 2,
      series: input.series || undefined,
      changelog: ["v1.0：登记外部 URL 导入占位草稿，等待补充正文。"],
      tags: ["外部导入", hostname],
      relatedModuleIds: ["m1"],
      relatedCaseIds: [],
      sourceOrigin: "imported_url",
      sourceExternalUrl: urlCheck.normalizedUrl,
      bodyMarkdown: `## 导入来源说明\n\n目标地址：${urlCheck.normalizedUrl}\n\n> 目标站点暂未返回可读 HTML，请将文章 Markdown 粘贴至编辑区后点击「自动补全 SEO/GEO」并发布。`,
    });
  } else if (input.series && !parsedPost.series) {
    parsedPost.series = input.series;
  }

  return {
    ok: true,
    post: autoEnrichPostSeoAndGeo(parsedPost),
    fetchedLive,
  };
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

// ============================================================
// GEO & SEO Machine Discovery Endpoints (/llms.txt, /sitemap.xml, /robots.txt, /rss.xml, JSON Feed)
// Strictly exposes ONLY published posts — drafts & previews are never leaked!
// ============================================================

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildRobotsTxt(baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return [
    "User-agent: *",
    "Allow: /",
    "Allow: /blog",
    "Allow: /cases",
    "Allow: /teens",
    "Allow: /teams",
    "Allow: /llms.txt",
    "Allow: /llms-full.txt",
    "Disallow: /api/",
    "Disallow: /app",
    "",
    `Sitemap: ${cleanBase}/sitemap.xml`,
    "",
  ].join("\n");
}

export function buildLlmsTxt(baseUrl: string, posts: BlogPostRecord[]): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const published = posts
    .filter((p) => p.status === "published")
    .map((p) => autoEnrichPostSeoAndGeo(p));

  const lines = [
    `# ${AUTHOR_PROFILE_CONFIG.displayName} — 个人教学品牌与 AI 学习工作台`,
    "",
    `> ${AUTHOR_PROFILE_CONFIG.tagline}`,
    "",
    "## 核心入口",
    `- [官网首页](${cleanBase}/): 课程体系、AI Coding 方法论与工作台介绍`,
    `- [公开专栏 Blog](${cleanBase}/blog): 工程长文、视频实录与专题答疑`,
    `- [实证案例库](${cleanBase}/cases): KeyMaster、HiMCM、ECE-Brain、GEO 与 Case 07 壁球 AI 教练`,
    `- [RSS 订阅源](${cleanBase}/rss.xml): 专栏 RSS 2.0 更新流`,
    `- [JSON Feed 订阅源](${cleanBase}/api/blog/feed.json): 含 GEO Direct Answer 的结构化文章流`,
    `- [完整全文索引 llms-full.txt](${cleanBase}/llms-full.txt): 全部公开专栏正文与 FAQ 结构化全文`,
    "",
    "## 公开专栏文章与 GEO 直答摘要",
  ];

  for (const post of published) {
    lines.push(
      `- [${post.title}](${cleanBase}/blog/${encodeURIComponent(post.slug)}) (${post.version}, ${post.updatedAt}): ${
        post.geoDirectAnswer || post.summary
      }`
    );
  }
  lines.push("");
  return lines.join("\n");
}

export function buildLlmsFullTxt(baseUrl: string, posts: BlogPostRecord[]): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const published = posts
    .filter((p) => p.status === "published")
    .map((p) => autoEnrichPostSeoAndGeo(p));

  const sections: string[] = [
    `# ${AUTHOR_PROFILE_CONFIG.displayName} · 公开专栏全量知识索引`,
    `Canonical Base: ${cleanBase}`,
    `Author Role: ${AUTHOR_PROFILE_CONFIG.roleTitle}`,
    "",
  ];

  for (const post of published) {
    sections.push("---");
    sections.push(`# ${post.title}`);
    sections.push(`URL: ${cleanBase}/blog/${encodeURIComponent(post.slug)}`);
    sections.push(`Series: ${post.series || "专栏合集"} | Type: ${post.contentType} | Version: ${post.version} | Updated: ${post.updatedAt}`);
    sections.push(`Tags: ${post.tags.join(", ")}`);
    if (post.geoDirectAnswer) {
      sections.push(`\n## Direct Answer (GEO 速览)\n${post.geoDirectAnswer}`);
    }
    if (post.geoKeyTakeaways && post.geoKeyTakeaways.length > 0) {
      sections.push(`\n## 关键要点\n${post.geoKeyTakeaways.map((t) => `- ${t}`).join("\n")}`);
    }
    sections.push(`\n${post.bodyMarkdown}`);
    if (post.faqItems && post.faqItems.length > 0) {
      sections.push("\n## FAQ 常见问题");
      for (const faq of post.faqItems) {
        sections.push(`- **Q: ${faq.question}**\n  A: ${faq.answer}`);
      }
    }
    sections.push("");
  }
  return sections.join("\n");
}

export function buildSitemapXml(baseUrl: string, posts: BlogPostRecord[]): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const today = new Date().toISOString().slice(0, 10);
  const staticUrls = [
    { loc: `${cleanBase}/`, lastmod: today, changefreq: "weekly", priority: "1.0" },
    { loc: `${cleanBase}/blog`, lastmod: today, changefreq: "daily", priority: "0.9" },
    { loc: `${cleanBase}/cases`, lastmod: today, changefreq: "weekly", priority: "0.8" },
    { loc: `${cleanBase}/teens`, lastmod: today, changefreq: "monthly", priority: "0.7" },
    { loc: `${cleanBase}/teams`, lastmod: today, changefreq: "monthly", priority: "0.7" },
    { loc: `${cleanBase}/llms.txt`, lastmod: today, changefreq: "weekly", priority: "0.6" },
  ];

  const published = posts.filter((p) => p.status === "published");
  const postUrls = published.map((post) => ({
    loc: `${cleanBase}/blog/${encodeURIComponent(post.slug)}`,
    lastmod: post.updatedAt || post.publishedAt || today,
    changefreq: "weekly",
    priority: "0.85",
  }));

  const entries = [...staticUrls, ...postUrls]
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    "</urlset>",
    "",
  ].join("\n");
}

export function buildRssXml(baseUrl: string, posts: BlogPostRecord[]): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const published = posts
    .filter((p) => p.status === "published")
    .map((p) => autoEnrichPostSeoAndGeo(p));

  const items = published
    .map((post) => {
      const link = `${cleanBase}/blog/${encodeURIComponent(post.slug)}`;
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${new Date(post.publishedAt || Date.now()).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(post.geoDirectAnswer || post.summary)}</description>`,
        ...post.tags.map((t) => `      <category>${escapeXml(t)}</category>`),
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(AUTHOR_PROFILE_CONFIG.displayName)} · 公开专栏</title>`,
    `    <link>${escapeXml(`${cleanBase}/blog`)}</link>`,
    `    <description>${escapeXml(AUTHOR_PROFILE_CONFIG.tagline)}</description>`,
    `    <language>zh-CN</language>`,
    `    <atom:link href="${escapeXml(`${cleanBase}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

export function buildJsonFeed(baseUrl: string, posts: BlogPostRecord[]) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const published = posts
    .filter((p) => p.status === "published")
    .map((p) => autoEnrichPostSeoAndGeo(p));

  return {
    version: "https://jsonfeed.org/version/1.1",
    title: `${AUTHOR_PROFILE_CONFIG.displayName} · 公开专栏`,
    home_page_url: `${cleanBase}/blog`,
    feed_url: `${cleanBase}/api/blog/feed.json`,
    description: AUTHOR_PROFILE_CONFIG.tagline,
    language: "zh-CN",
    authors: [{ name: AUTHOR_PROFILE_CONFIG.displayName, url: cleanBase }],
    items: published.map((post) => ({
      id: `${cleanBase}/blog/${encodeURIComponent(post.slug)}`,
      url: `${cleanBase}/blog/${encodeURIComponent(post.slug)}`,
      title: post.title,
      summary: post.geoDirectAnswer || post.summary,
      content_text: post.bodyMarkdown,
      date_published: post.publishedAt,
      date_modified: post.updatedAt,
      tags: post.tags,
      _geo: {
        series: post.series || null,
        version: post.version,
        directAnswer: post.geoDirectAnswer || post.summary,
        keyTakeaways: post.geoKeyTakeaways || [],
        faqItems: post.faqItems || [],
        relatedModuleIds: post.relatedModuleIds,
        relatedCaseIds: post.relatedCaseIds,
      },
    })),
  };
}

export function buildBlogPostShareHtml(baseUrl: string, rawPost: BlogPostRecord): string {
  const post = autoEnrichPostSeoAndGeo(rawPost);
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const canonicalUrl = `${cleanBase}/blog/${encodeURIComponent(post.slug)}`;
  const titleText = `${post.title} · Coding Everything 公开专栏`;
  const descText = (post.geoDirectAnswer || post.summary || AUTHOR_PROFILE_CONFIG.tagline).slice(0, 260);
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: descText,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Person",
      name: AUTHOR_PROFILE_CONFIG.displayName,
    },
    mainEntityOfPage: canonicalUrl,
  };
  const safeJsonLd = JSON.stringify(articleSchema).replace(/</g, "\\u003c");

  return [
    "<!doctype html>",
    '<html lang="zh-CN">',
    "<head>",
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `  <title>${escapeXml(titleText)}</title>`,
    `  <meta name="description" content="${escapeXml(descText)}" />`,
    `  <link rel="canonical" href="${escapeXml(canonicalUrl)}" />`,
    '  <meta property="og:type" content="article" />',
    `  <meta property="og:title" content="${escapeXml(titleText)}" />`,
    `  <meta property="og:description" content="${escapeXml(descText)}" />`,
    `  <meta property="og:url" content="${escapeXml(canonicalUrl)}" />`,
    '  <meta name="twitter:card" content="summary_large_image" />',
    `  <meta name="twitter:title" content="${escapeXml(titleText)}" />`,
    `  <meta name="twitter:description" content="${escapeXml(descText)}" />`,
    `  <script type="application/ld+json">${safeJsonLd}</script>`,
    "</head>",
    '<body style="font-family:sans-serif;max-width:720px;margin:40px auto;padding:0 20px;color:#0f172a;line-height:1.7;">',
    `  <h1>${escapeXml(post.title)}</h1>`,
    `  <p>${escapeXml(descText)}</p>`,
    `  <p><a href="${escapeXml(canonicalUrl)}">阅读专栏全文 · Coding Everything</a></p>`,
    "</body>",
    "</html>",
  ].join("\n");
}

export async function listCommentsForPost(postSlug: string, includeHidden = false) {
  const conditions = includeHidden
    ? eq(blogComments.postSlug, postSlug)
    : and(eq(blogComments.postSlug, postSlug), eq(blogComments.status, "visible"));

  return withDbRetry(() =>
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
  status: "visible" | "hidden"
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

// ============================================================
// Controlled Teacher KB Ingestion / Crawler Candidate Queue
// Strictly validates URLs against SSRF (no localhost/private/link-local IPs)
// and requires instructor review before becoming visible to learners.
// ============================================================

export function isPrivateOrReservedIp(ip: string): boolean {
  const cleaned = ip.trim().toLowerCase();
  if (!cleaned) return true;
  if (cleaned === "::1" || cleaned === "::" || cleaned.startsWith("fe80:") || cleaned.startsWith("fc") || cleaned.startsWith("fd")) {
    return true;
  }
  const v4Match = cleaned.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  const ipv4 = v4Match ? v4Match[1] : cleaned;
  if (net.isIPv4(ipv4)) {
    const parts = ipv4.split(".").map((n) => Number(n));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
    return false;
  }
  return false;
}

export async function validateSafeExternalHttpUrl(rawUrl: string): Promise<{
  safe: boolean;
  normalizedUrl?: string;
  reason?: string;
}> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { safe: false, reason: "请输入合法的 http(s) URL 地址。" };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { safe: false, reason: "仅允许采集 http:// 或 https:// 协议的公开资料。" };
  }
  if (parsed.username || parsed.password) {
    return { safe: false, reason: "URL 中不得包含认证凭据。" };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".lan")
  ) {
    return { safe: false, reason: "安全拦截：禁止抓取内网域名或本机地址。" };
  }

  if (net.isIP(hostname) && isPrivateOrReservedIp(hostname)) {
    return { safe: false, reason: "安全拦截：禁止抓取私有网段、回环地址或云元数据 IP。" };
  }

  try {
    const records = await dns.lookup(hostname, { all: true });
    if (records.some((r) => isPrivateOrReservedIp(r.address))) {
      return { safe: false, reason: "安全拦截：目标域名解析到内网或保留 IP 地址。" };
    }
  } catch {
    // Allow offline unit tests with valid domain syntax unless it resolves private
  }

  return { safe: true, normalizedUrl: parsed.toString() };
}

function extractPlainTextFromHtml(html: string): { title: string; summary: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const rawTitle = titleMatch ? titleMatch[1] : "";
  const title = rawTitle
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);

  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  const text = withoutScripts
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();

  return {
    title: title || "外部采集资料候选",
    summary: text.slice(0, 600),
  };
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
