import type {
  BlogContentType,
  BlogFaqItem,
  BlogPostRecord,
  BlogPostStatus,
} from "./blogPosts";

export interface BlogHeadingTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogBacklinkItem {
  slug: string;
  title: string;
  contentType: BlogContentType;
  updatedAt: string;
  reasons: string[];
}

export interface BlogSeoAuditCheck {
  key: string;
  label: string;
  passed: boolean;
  detail: string;
  suggestion?: string;
}

export interface BlogSeoAuditReport {
  passedCount: number;
  totalCount: number;
  readyForPublish: boolean;
  checks: BlogSeoAuditCheck[];
}

export const LOCAL_PREVIEW_BLOG_STORAGE_KEY = "aicoding_local_preview_blog_posts_v1";

export function slugifyBlogText(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/['"`]/g, "")
    .replace(/[^a-z0-9\u4e00-\u9fa5\s-]/g, " ")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (!cleaned) {
    return `post-${Date.now().toString(36)}`;
  }
  const asciiOnly = cleaned.replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (asciiOnly.length >= 4) {
    return asciiOnly.slice(0, 72);
  }
  return cleaned.slice(0, 72);
}

export function slugifyHeadingAnchor(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "section";
}

export function extractBlogToc(bodyMarkdown: string): BlogHeadingTocItem[] {
  const lines = bodyMarkdown.split(/\r?\n/);
  const items: BlogHeadingTocItem[] = [];
  const usedIds = new Map<string, number>();
  let inCodeFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;
    const match = trimmed.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const cleanText = match[2]
      .replace(/\[\[([^\]]+)\]\]/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .trim();
    if (!cleanText) continue;
    let id = slugifyHeadingAnchor(cleanText);
    const seen = usedIds.get(id) ?? 0;
    usedIds.set(id, seen + 1);
    if (seen > 0) {
      id = `${id}-${seen + 1}`;
    }
    items.push({ id, text: cleanText, level });
  }
  return items;
}

export function extractWikilinksFromMarkdown(markdown: string): string[] {
  const found = new Set<string>();
  const regex = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(markdown)) !== null) {
    const token = match[1].trim();
    if (token) found.add(token);
  }
  return Array.from(found).slice(0, 20);
}

export function estimateReadingMinutes(bodyMarkdown: string): number {
  const plain = bodyMarkdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*`[\]()_-]/g, " ")
    .trim();
  if (!plain) return 1;
  const cjkCount = (plain.match(/[\u4e00-\u9fff]/g) || []).length;
  const latinWords = plain
    .replace(/[\u4e00-\u9fff]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.round((cjkCount / 360 + latinWords / 220) * 10) / 10;
  return Math.max(1, Math.min(45, Math.ceil(minutes)));
}

export function extractFaqItemsFromMarkdown(bodyMarkdown: string): BlogFaqItem[] {
  const lines = bodyMarkdown.split(/\r?\n/);
  const faqs: BlogFaqItem[] = [];
  let activeQuestion: string | null = null;
  let buffer: string[] = [];

  const flush = () => {
    if (!activeQuestion) return;
    const answer = buffer
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
      .slice(0, 420);
    if (answer.length >= 12) {
      faqs.push({ question: activeQuestion.slice(0, 140), answer });
    }
    activeQuestion = null;
    buffer = [];
  };

  let inFence = false;
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inFence = !inFence;
      if (activeQuestion) buffer.push(line);
      continue;
    }
    if (!inFence) {
      const heading = line.trim().match(/^#{2,3}\s+(.+)$/);
      if (heading) {
        const headingText = heading[1].trim();
        const looksLikeQuestion =
          /^Q\d*[：:]/i.test(headingText) ||
          /[？?]$/.test(headingText) ||
          /^(为什么|如何|怎么|怎样|什么|何时|是否)/.test(headingText);
        flush();
        if (looksLikeQuestion) {
          activeQuestion = headingText.replace(/^Q\d*[：:]\s*/i, "").trim();
        }
        continue;
      }
    }
    if (activeQuestion) {
      if (line.trim() === "---") {
        flush();
      } else {
        buffer.push(line);
      }
    }
  }
  flush();
  return faqs.slice(0, 6);
}

function stripMarkdownFormatting(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a: string, b?: string) => b || a)
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_`~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function autoEnrichPostSeoAndGeo(post: BlogPostRecord): BlogPostRecord {
  const cleanTitle = post.title.trim();
  const body = post.bodyMarkdown || "";
  const toc = extractBlogToc(body);
  const plainParagraphs = body
    .split(/\n\s*\n/)
    .map((p) => stripMarkdownFormatting(p))
    .filter((p) => p.length >= 28 && !p.startsWith("---"));

  const firstGoodParagraph = plainParagraphs[0] || post.summary || post.subtitle || cleanTitle;

  const seoTitle =
    post.seoTitle && post.seoTitle.trim().length >= 12
      ? post.seoTitle.trim().slice(0, 68)
      : cleanTitle.slice(0, 60);

  const rawDesc =
    (post.seoDescription && post.seoDescription.trim()) ||
    post.summary.trim() ||
    firstGoodParagraph;
  const seoDescription =
    rawDesc.length >= 90
      ? rawDesc.slice(0, 160)
      : `${rawDesc}${post.subtitle ? ` — ${post.subtitle}` : ""}。附结构化实践清单与课程模块关联。`.slice(
          0,
          160
        );

  const seoKeywords =
    post.seoKeywords && post.seoKeywords.length > 0
      ? post.seoKeywords.slice(0, 10)
      : Array.from(
          new Set([
            ...post.tags,
            ...(post.series ? [post.series] : []),
            ...post.relatedModuleIds.map((m) => m.toUpperCase()),
            "AI Coding",
          ])
        ).slice(0, 8);

  const geoDirectAnswer =
    post.geoDirectAnswer && post.geoDirectAnswer.trim().length >= 24
      ? post.geoDirectAnswer.trim()
      : (post.summary.trim().length >= 40 ? post.summary.trim() : firstGoodParagraph).slice(0, 320);

  let geoKeyTakeaways = (post.geoKeyTakeaways || []).map((t) => t.trim()).filter(Boolean);
  if (geoKeyTakeaways.length < 2) {
    const bulletLines = body
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line))
      .map((line) => stripMarkdownFormatting(line.replace(/^([-*]|\d+\.)\s+/, "")))
      .filter((line) => line.length >= 12 && line.length <= 160);

    const headingFallback = toc.map((h) => h.text);
    const merged = Array.from(new Set([...geoKeyTakeaways, ...bulletLines, ...headingFallback]));
    geoKeyTakeaways = merged.slice(0, 4);
  }

  let faqItems = (post.faqItems || []).filter(
    (item) => item.question.trim().length >= 4 && item.answer.trim().length >= 8
  );
  if (faqItems.length === 0) {
    faqItems = extractFaqItemsFromMarkdown(body);
  }
  if (faqItems.length === 0 && cleanTitle) {
    faqItems = [
      {
        question: `这篇「${cleanTitle.slice(0, 28)}」核心解决什么工程问题？`,
        answer: geoDirectAnswer.slice(0, 240),
      },
      {
        question: "读者如何在本地课程与个人知识库中实际落地？",
        answer: `建议先点击「保存到我的知识库」留存只读版本快照（${post.version}），再进入关联模块 ${
          post.relatedModuleIds.length > 0
            ? post.relatedModuleIds.map((m) => m.toUpperCase()).join(" / ")
            : "M1"
        } 的实战沙盘进行边界验证。`,
      },
    ];
  }

  const wikilinks = Array.from(
    new Set([...(post.wikilinks || []), ...extractWikilinksFromMarkdown(body)])
  ).slice(0, 20);

  const editorialKind = post.editorialKind || "empirical";
  const maturityStage = post.maturityStage || "evergreen";
  const changelog = Array.isArray(post.changelog) ? post.changelog : [];
  let evidenceChain = (post.evidenceChain || []).filter((e) => e.label.trim().length >= 1);
  if (evidenceChain.length === 0 && (post.sourceOrigin === "seed" || changelog.length > 0)) {
    evidenceChain = [
      {
        type: "failure_log",
        label: "版本修改日志与作者修订记录",
        note: (changelog[0] || `${post.version} · ${post.updatedAt}`).slice(0, 200),
      },
    ];
    if (post.sourceExternalUrl) {
      evidenceChain.push({
        type: "repo",
        label: "可核验外部来源",
        url: post.sourceExternalUrl,
        note: "原文外链",
      });
    }
  }

  return {
    ...post,
    changelog,
    readingMinutes: post.readingMinutes > 0 ? post.readingMinutes : estimateReadingMinutes(body),
    seoTitle,
    seoDescription,
    seoKeywords,
    geoDirectAnswer,
    geoKeyTakeaways,
    faqItems,
    wikilinks,
    editorialKind,
    maturityStage,
    evidenceChain,
  };
}

function unquoteScalar(val: string): string {
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  return trimmed;
}

function parseInlineArray(raw: string): string[] {
  const trimmed = raw.trim();
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return trimmed
      .slice(1, -1)
      .split(",")
      .map((s) => unquoteScalar(s))
      .filter(Boolean);
  }
  return trimmed
    .split(/[,，]/)
    .map((s) => unquoteScalar(s))
    .filter(Boolean);
}

export function parseMarkdownWithFrontmatter(
  rawInput: string,
  options?: {
    fallbackFilename?: string;
    defaultStatus?: BlogPostStatus;
    defaultContentType?: BlogContentType;
    sourceOrigin?: BlogPostRecord["sourceOrigin"];
    sourceExternalUrl?: string;
  }
): BlogPostRecord {
  const normalized = rawInput.replace(/^\uFEFF/, "").trim();
  let frontmatterBlock = "";
  let bodyContent = normalized;

  const fmMatch = normalized.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n([\s\S]*))?$/);
  if (fmMatch) {
    frontmatterBlock = fmMatch[1];
    bodyContent = (fmMatch[2] || "").trim();
  }

  // Strip basic MDX export/import statements cleanly when importing .mdx files
  bodyContent = bodyContent
    .replace(/^(?:import|export\s+(?:const|function|default))\s+[^\n]+(?:\r?\n|$)/gm, "")
    .trim();

  const meta: Record<string, string | string[]> = {};
  if (frontmatterBlock) {
    const fmLines = frontmatterBlock.split(/\r?\n/);
    let currentListKey: string | null = null;
    for (const line of fmLines) {
      const listItem = line.match(/^\s+-\s+(.+)$/);
      if (listItem && currentListKey) {
        const existing = Array.isArray(meta[currentListKey])
          ? (meta[currentListKey] as string[])
          : [];
        existing.push(unquoteScalar(listItem[1]));
        meta[currentListKey] = existing;
        continue;
      }
      const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
      if (!kv) continue;
      const key = kv[1].trim();
      const value = kv[2].trim();
      if (!value) {
        meta[key] = [];
        currentListKey = key;
      } else if (value.startsWith("[") && value.endsWith("]")) {
        meta[key] = parseInlineArray(value);
        currentListKey = null;
      } else {
        meta[key] = unquoteScalar(value);
        currentListKey = null;
      }
    }
  }

  // Extract first H1 from Markdown body if frontmatter title is absent
  let derivedH1 = "";
  const h1Match = bodyContent.match(/^#\s+(.+?)\s*(?:\r?\n|$)/);
  if (h1Match) {
    derivedH1 = h1Match[1].trim();
    if (!meta.title) {
      bodyContent = bodyContent.slice(h1Match[0].length).trim();
    }
  }

  const getStr = (keys: string[], fallback = ""): string => {
    for (const key of keys) {
      const val = meta[key];
      if (typeof val === "string" && val.trim()) return val.trim();
    }
    return fallback;
  };

  const getArr = (keys: string[]): string[] => {
    for (const key of keys) {
      const val = meta[key];
      if (Array.isArray(val) && val.length > 0) return val;
      if (typeof val === "string" && val.trim()) return parseInlineArray(val);
    }
    return [];
  };

  const fallbackName = (options?.fallbackFilename || "imported-article")
    .replace(/\.(md|mdx|markdown|json)$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();

  const title = getStr(["title"], derivedH1 || fallbackName || "未命名专栏文章");
  const slug = getStr(["slug"], slugifyBlogText(title));
  const subtitle = getStr(
    ["subtitle", "description_short"],
    "从 Markdown 知识卡片自动导入并完成 SEO / GEO 结构化增强"
  );
  const firstParagraph =
    bodyContent
      .split(/\n\s*\n/)
      .map((p) => stripMarkdownFormatting(p))
      .find((p) => p.length >= 24) || title;

  const summary = getStr(["summary", "description", "excerpt"], firstParagraph.slice(0, 220));
  const rawType = getStr(["contentType", "type", "category"]);
  const contentType: BlogContentType =
    rawType === "video" || rawType === "qa" || rawType === "article"
      ? rawType
      : options?.defaultContentType || "article";

  const rawStatus = getStr(["status"]);
  const status: BlogPostStatus =
    rawStatus === "published" || rawStatus === "preview" || rawStatus === "draft"
      ? rawStatus
      : options?.defaultStatus || "draft";

  const today = new Date().toISOString().slice(0, 10);
  const publishedAt = getStr(["publishedAt", "date", "published"], today).slice(0, 10);
  const updatedAt = getStr(["updatedAt", "lastmod"], publishedAt).slice(0, 10);
  const version = getStr(["version"], "v1.0");
  const series = getStr(["series", "collection"], "");
  const coverImageUrl = getStr(["coverImageUrl", "cover", "image"], "");

  const tags = getArr(["tags", "keywords", "topics"]);
  const relatedModuleIds = getArr(["relatedModuleIds", "modules"]).map((m) => m.toLowerCase());
  const relatedCaseIds = getArr(["relatedCaseIds", "cases"]);
  const changelog = getArr(["changelog"]);

  const videoUrl = getStr(["videoUrl"]);
  const faqRaw = getArr(["faq", "faqItems"]);
  const parsedFaqs: BlogFaqItem[] = faqRaw
    .map((line) => {
      const parts = line.split(/\s*(?:\||::|->)\s*/);
      if (parts.length >= 2) {
        return { question: parts[0].trim(), answer: parts.slice(1).join(" ").trim() };
      }
      return null;
    })
    .filter((item): item is BlogFaqItem => Boolean(item));

  const record: BlogPostRecord = {
    slug,
    title,
    subtitle,
    summary,
    contentType,
    status,
    version,
    publishedAt,
    updatedAt,
    readingMinutes: estimateReadingMinutes(bodyContent),
    series: series || undefined,
    coverImageUrl: coverImageUrl || undefined,
    changelog: changelog.length > 0 ? changelog : [`${version} (${updatedAt})：导入专栏草稿并生成结构化索引。`],
    tags: tags.length > 0 ? tags : ["AI Coding", "工程实践"],
    relatedModuleIds,
    relatedCaseIds,
    videoEmbed: videoUrl
      ? {
          platform: "external",
          platformLabel: "外部同步视频",
          url: videoUrl,
          duration: getStr(["videoDuration"], "10:00"),
          coverCaption: title,
          coverImageUrl: coverImageUrl || undefined,
        }
      : undefined,
    seoTitle: getStr(["seoTitle", "metaTitle"]) || undefined,
    seoDescription: getStr(["seoDescription", "metaDescription", "description"]) || undefined,
    seoKeywords: getArr(["seoKeywords", "keywords"]),
    geoDirectAnswer: getStr(["geoDirectAnswer", "directAnswer", "tldr"]) || undefined,
    geoKeyTakeaways: getArr(["geoKeyTakeaways", "takeaways", "keyTakeaways"]),
    faqItems: parsedFaqs.length > 0 ? parsedFaqs : undefined,
    wikilinks: getArr(["wikilinks"]),
    sourceOrigin: options?.sourceOrigin || "imported_md",
    sourceExternalUrl: options?.sourceExternalUrl || getStr(["sourceExternalUrl", "canonicalUrl"]) || undefined,
    bodyMarkdown: bodyContent || summary,
  };

  return autoEnrichPostSeoAndGeo(record);
}

function normalizeJsonPostObject(
  item: Record<string, unknown>,
  defaultStatus: BlogPostStatus
): BlogPostRecord | null {
  const title = typeof item.title === "string" ? item.title.trim() : "";
  const bodyMarkdown =
    typeof item.bodyMarkdown === "string"
      ? item.bodyMarkdown
      : typeof item.content === "string"
      ? item.content
      : typeof item.markdown === "string"
      ? item.markdown
      : "";
  if (!title && !bodyMarkdown.trim()) return null;

  const today = new Date().toISOString().slice(0, 10);
  const resolvedTitle = title || "导入的专栏文章";
  const contentType: BlogContentType =
    item.contentType === "video" || item.contentType === "qa" ? item.contentType : "article";
  const status: BlogPostStatus =
    item.status === "published" || item.status === "preview" || item.status === "draft"
      ? item.status
      : defaultStatus;

  const record: BlogPostRecord = {
    slug:
      typeof item.slug === "string" && item.slug.trim()
        ? slugifyBlogText(item.slug)
        : slugifyBlogText(resolvedTitle),
    title: resolvedTitle,
    subtitle:
      typeof item.subtitle === "string" && item.subtitle.trim()
        ? item.subtitle.trim()
        : "从 JSON 档案批量导入的专栏内容",
    summary:
      typeof item.summary === "string" && item.summary.trim()
        ? item.summary.trim()
        : stripMarkdownFormatting(bodyMarkdown).slice(0, 220),
    contentType,
    status,
    version: typeof item.version === "string" && item.version.trim() ? item.version.trim() : "v1.0",
    publishedAt:
      typeof item.publishedAt === "string" && item.publishedAt.trim()
        ? item.publishedAt.slice(0, 10)
        : today,
    updatedAt:
      typeof item.updatedAt === "string" && item.updatedAt.trim()
        ? item.updatedAt.slice(0, 10)
        : today,
    readingMinutes:
      typeof item.readingMinutes === "number" && item.readingMinutes > 0
        ? item.readingMinutes
        : estimateReadingMinutes(bodyMarkdown),
    series: typeof item.series === "string" && item.series.trim() ? item.series.trim() : undefined,
    coverImageUrl:
      typeof item.coverImageUrl === "string" && item.coverImageUrl.trim()
        ? item.coverImageUrl.trim()
        : undefined,
    changelog: Array.isArray(item.changelog)
      ? item.changelog.map(String)
      : [`v1.0 (${today})：JSON 批量导入专栏库。`],
    tags: Array.isArray(item.tags) ? item.tags.map(String).slice(0, 10) : ["AI Coding"],
    relatedModuleIds: Array.isArray(item.relatedModuleIds)
      ? item.relatedModuleIds.map((m) => String(m).toLowerCase())
      : [],
    relatedCaseIds: Array.isArray(item.relatedCaseIds)
      ? item.relatedCaseIds.map(String)
      : [],
    seoTitle: typeof item.seoTitle === "string" ? item.seoTitle : undefined,
    seoDescription: typeof item.seoDescription === "string" ? item.seoDescription : undefined,
    seoKeywords: Array.isArray(item.seoKeywords) ? item.seoKeywords.map(String) : undefined,
    geoDirectAnswer: typeof item.geoDirectAnswer === "string" ? item.geoDirectAnswer : undefined,
    geoKeyTakeaways: Array.isArray(item.geoKeyTakeaways)
      ? item.geoKeyTakeaways.map(String)
      : undefined,
    faqItems: Array.isArray(item.faqItems)
      ? (item.faqItems as BlogFaqItem[]).filter(
          (f) => typeof f?.question === "string" && typeof f?.answer === "string"
        )
      : undefined,
    wikilinks: Array.isArray(item.wikilinks) ? item.wikilinks.map(String) : undefined,
    sourceOrigin: "imported_md",
    sourceExternalUrl:
      typeof item.sourceExternalUrl === "string" ? item.sourceExternalUrl : undefined,
    bodyMarkdown: bodyMarkdown || resolvedTitle,
  };
  return autoEnrichPostSeoAndGeo(record);
}

export function parseImportedBlogBundle(
  filename: string,
  rawContent: string,
  defaultStatus: BlogPostStatus = "draft"
): BlogPostRecord[] {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".json")) {
    const parsed = JSON.parse(rawContent) as unknown;
    const rawList: unknown[] = Array.isArray(parsed)
      ? parsed
      : parsed &&
        typeof parsed === "object" &&
        Array.isArray((parsed as { posts?: unknown[] }).posts)
      ? (parsed as { posts: unknown[] }).posts
      : parsed && typeof parsed === "object"
      ? [parsed]
      : [];
    return rawList
      .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
      .map((obj) => normalizeJsonPostObject(obj, defaultStatus))
      .filter((x): x is BlogPostRecord => Boolean(x));
  }

  return [
    parseMarkdownWithFrontmatter(rawContent, {
      fallbackFilename: filename,
      defaultStatus,
      sourceOrigin: "imported_md",
    }),
  ];
}

function extractInlineBlogSlugs(markdown: string): string[] {
  const matches = markdown.matchAll(/\/blog\/([a-z0-9-]+)(?:[)#?\s]|$)/gi);
  const slugs = new Set<string>();
  for (const m of matches) {
    if (m[1]) slugs.add(m[1].toLowerCase());
  }
  return Array.from(slugs);
}

/** Compute up to 4 most relevant bidirectional backlinks for the article detail footer. */
export function computeBlogBacklinks(
  currentPost: BlogPostRecord,
  allPosts: BlogPostRecord[]
): BlogBacklinkItem[] {
  const currentWikis = new Set(
    [
      ...(currentPost.wikilinks || []),
      ...extractWikilinksFromMarkdown(currentPost.bodyMarkdown),
      ...extractInlineBlogSlugs(currentPost.bodyMarkdown),
    ].map((w) => w.toLowerCase())
  );
  const currentMods = new Set(currentPost.relatedModuleIds.map((m) => m.toLowerCase()));
  const currentCases = new Set(currentPost.relatedCaseIds.map((c) => c.toLowerCase()));

  const results: Array<{ score: number; item: BlogBacklinkItem }> = [];

  for (const candidate of allPosts) {
    if (candidate.slug === currentPost.slug) continue;
    const reasons: string[] = [];
    let score = 0;

    const candWikis = new Set(
      [
        ...(candidate.wikilinks || []),
        ...extractWikilinksFromMarkdown(candidate.bodyMarkdown),
        ...extractInlineBlogSlugs(candidate.bodyMarkdown),
      ].map((w) => w.toLowerCase())
    );

    // Direct slug or title match in wikilinks
    const candTitleLower = candidate.title.toLowerCase();
    const curTitleLower = currentPost.title.toLowerCase();

    if (
      currentWikis.has(candidate.slug.toLowerCase()) ||
      Array.from(currentWikis).some((w) => candTitleLower.includes(w) && w.length >= 2)
    ) {
      reasons.push("本文双向链接提及");
      score += 6;
    }
    if (
      candWikis.has(currentPost.slug.toLowerCase()) ||
      Array.from(candWikis).some((w) => curTitleLower.includes(w) && w.length >= 2)
    ) {
      reasons.push("对方文章反向引用");
      score += 6;
    }

    const sharedWikis = Array.from(currentWikis).filter((w) => candWikis.has(w));
    if (sharedWikis.length > 0) {
      reasons.push(`共享概念 [[${sharedWikis[0]}]]`);
      score += 4;
    }

    if (currentPost.series && candidate.series && currentPost.series === candidate.series) {
      reasons.push(`同系列 · ${currentPost.series}`);
      score += 4;
    }

    const sharedCases = candidate.relatedCaseIds.filter((c) => currentCases.has(c.toLowerCase()));
    if (sharedCases.length > 0) {
      reasons.push(`同实证案例 · ${sharedCases[0]}`);
      score += 3;
    }

    const sharedMods = candidate.relatedModuleIds.filter((m) => currentMods.has(m.toLowerCase()));
    if (sharedMods.length > 0) {
      reasons.push(`共同模块 · ${sharedMods.map((m) => m.toUpperCase()).join("/")}`);
      score += 2;
    }

    if (reasons.length > 0) {
      results.push({
        score,
        item: {
          slug: candidate.slug,
          title: candidate.title,
          contentType: candidate.contentType,
          updatedAt: candidate.updatedAt,
          reasons: Array.from(new Set(reasons)).slice(0, 3),
        },
      });
    }
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((r) => r.item);
}

const HOWTO_PATTERN =
  /(什么是|入门教程|从零开始|手把手|保姆级|完整指南|how\s*to\s+get\s+started|beginner'?s\s+guide)/i;
const STANCE_PATTERN = /(我认为|我们主张|结论是|关键判断|不建议|明确反对|立场是)/;

export function detectHowToEncyclopediaRisk(post: BlogPostRecord): boolean {
  const haystack = `${post.title}\n${post.subtitle}\n${post.summary}\n${post.bodyMarkdown.slice(0, 1200)}`;
  return HOWTO_PATTERN.test(haystack);
}

export function auditBlogSeoAndGeo(post: BlogPostRecord): BlogSeoAuditReport {
  const seoTitle = (post.seoTitle || post.title || "").trim();
  const seoDesc = (post.seoDescription || post.summary || "").trim();
  const toc = extractBlogToc(post.bodyMarkdown || "");
  const geoAnswer = (post.geoDirectAnswer || "").trim();
  const takeaways = (post.geoKeyTakeaways || []).filter((t) => t.trim().length >= 6);
  const faqs = (post.faqItems || []).filter(
    (f) => f.question.trim().length >= 4 && f.answer.trim().length >= 10
  );
  const internalCount = post.relatedModuleIds.length + post.relatedCaseIds.length;
  const keywordsCount = (post.seoKeywords && post.seoKeywords.length > 0 ? post.seoKeywords : post.tags)
    .length;
  const editorialKind = post.editorialKind || "empirical";
  const evidenceCount = (post.evidenceChain || []).filter((e) => e.label.trim().length >= 2).length;
  const hasStance = STANCE_PATTERN.test(`${post.geoDirectAnswer || ""}\n${post.bodyMarkdown.slice(0, 2000)}`);
  const howToRisk = detectHowToEncyclopediaRisk(post);
  const geoLenOk = geoAnswer.length >= 25 && geoAnswer.length <= 220;

  const checks: BlogSeoAuditCheck[] = [
    {
      key: "seo_title",
      label: "SEO 标题长度（18–65 字符）",
      passed: seoTitle.length >= 18 && seoTitle.length <= 65,
      detail: `当前 ${seoTitle.length} 字符`,
      suggestion: "建议控制在 18–65 字符，将核心工程主题置前。",
    },
    {
      key: "seo_description",
      label: "Meta Description 摘要（60–165 字符）",
      passed: seoDesc.length >= 60 && seoDesc.length <= 165,
      detail: `当前 ${seoDesc.length} 字符`,
      suggestion: "用 60–165 字符交代问题场景、解法与可验证产物。",
    },
    {
      key: "heading_structure",
      label: "H2/H3 结构化目录（至少 2 个章节）",
      passed: toc.length >= 2,
      detail: `识别到 ${toc.length} 个章节标题`,
      suggestion: "使用 ## / ### 拆出问题背景、方案步骤与验收清单。",
    },
    {
      key: "geo_direct_answer",
      label: "GEO 直答摘要（独立可引用结论 25–120 字）",
      passed: geoLenOk,
      detail: geoAnswer.length > 0 ? `已填写 ${geoAnswer.length} 字符` : "尚未填写",
      suggestion: "写一段 25–120 字的核心结论，便于搜索与推理 Agent 直接引用。",
    },
    {
      key: "geo_takeaways",
      label: "GEO 关键要点列表（至少 2 条）",
      passed: takeaways.length >= 2,
      detail: `当前 ${takeaways.length} 条要点`,
      suggestion: "提炼 2–4 条可独立引用的关键工程结论或检验门槛。",
    },
    {
      key: "faq_schema",
      label: "结构化 FAQ（同步输出 FAQPage JSON-LD）",
      passed: faqs.length >= 2,
      detail: `当前 ${faqs.length} 组问答`,
      suggestion: "至少保留 2 组常见问题解答，同时提升读者可读性与答案检索命中率。",
    },
    {
      key: "internal_links",
      label: "站内闭环关联（关联课程模块或案例/专题）",
      passed: internalCount >= 1 || Boolean(post.series?.trim()),
      detail: `已关联 ${post.relatedModuleIds.length} 个模块、${post.relatedCaseIds.length} 个案例`,
      suggestion: "绑定至少 1 个课程模块（如 m1）或专题归属，形成阅读到实操闭环。",
    },
    {
      key: "slug_keywords",
      label: "规范 URL Slug 与主题关键词（≥ 2 个）",
      passed: /^[a-z0-9\u4e00-\u9fa5-]{3,80}$/i.test(post.slug) && keywordsCount >= 2,
      detail: `/${post.slug} · ${keywordsCount} 个关键词`,
      suggestion: "保持短连字符 slug 并设置至少 2 个精准关键词。",
    },
    {
      key: "editorial_contract",
      label: "内容契约（实证证据链 / 策展立场句）",
      passed:
        editorialKind === "curated_til"
          ? hasStance || evidenceCount >= 1
          : evidenceCount >= 1 || Boolean(post.sourceExternalUrl?.trim()),
      detail:
        editorialKind === "curated_til"
          ? hasStance
            ? "已识别明确立场句"
            : evidenceCount >= 1
              ? `证据链 ${evidenceCount} 条`
              : "缺少立场句或证据"
          : evidenceCount >= 1
            ? `证据链 ${evidenceCount} 条`
            : post.sourceExternalUrl
              ? "已提供可核验外部来源"
              : "缺少证据链",
      suggestion:
        editorialKind === "curated_til"
          ? "策展 TIL 需写明鲜明立场，或附至少 1 条证据链。"
          : "实证文至少 1 条 evidenceChain（数据/仓库/截图/失败日志/论文）或可核验外链。",
    },
    {
      key: "howto_ban",
      label: "写作红线：禁止纯科普 How-to 百科",
      passed: !howToRisk,
      detail: howToRisk ? "检测到入门教程/是什么模板特征" : "未触发 How-to 红线",
      suggestion: "转为「一手实验复盘」或「策展 TIL」结构，附数据/失败记录或鲜明立场。",
    },
  ];

  const hardFailKeys = new Set(["geo_direct_answer", "editorial_contract", "howto_ban", "internal_links"]);
  const passedCount = checks.filter((c) => c.passed).length;
  const hardOk = checks.filter((c) => hardFailKeys.has(c.key)).every((c) => c.passed);
  return {
    passedCount,
    totalCount: checks.length,
    readyForPublish: hardOk && passedCount >= 7,
    checks,
  };
}

export function buildPostCitationText(post: BlogPostRecord, canonicalUrl: string): string {
  return [
    `${post.title}（${post.version}）`,
    `作者：Immanuel | 更新日期：${post.updatedAt}`,
    `原文链接：${canonicalUrl}`,
    `Markdown 引用：[${post.title}](${canonicalUrl})`,
  ].join("\n");
}

function escapeYamlScalar(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, " ")}"`;
}

export function exportBlogPostAsMarkdownWithFrontmatter(post: BlogPostRecord): string {
  const enriched = autoEnrichPostSeoAndGeo(post);
  const fm: string[] = [
    "---",
    `title: ${escapeYamlScalar(enriched.title)}`,
    `subtitle: ${escapeYamlScalar(enriched.subtitle || "")}`,
    `slug: ${escapeYamlScalar(enriched.slug)}`,
    ...(enriched.series ? [`series: ${escapeYamlScalar(enriched.series)}`] : []),
    `contentType: ${enriched.contentType}`,
    `status: ${enriched.status}`,
    `version: ${escapeYamlScalar(enriched.version)}`,
    `publishedAt: ${enriched.publishedAt}`,
    `updatedAt: ${enriched.updatedAt}`,
    `tags: [${enriched.tags.map(escapeYamlScalar).join(", ")}]`,
    `relatedModuleIds: [${enriched.relatedModuleIds.join(", ")}]`,
    `relatedCaseIds: [${enriched.relatedCaseIds.join(", ")}]`,
    ...(enriched.seoTitle ? [`seoTitle: ${escapeYamlScalar(enriched.seoTitle)}`] : []),
    ...(enriched.seoDescription
      ? [`seoDescription: ${escapeYamlScalar(enriched.seoDescription)}`]
      : []),
    ...(enriched.seoKeywords && enriched.seoKeywords.length > 0
      ? [`seoKeywords: [${enriched.seoKeywords.map(escapeYamlScalar).join(", ")}]`]
      : []),
    ...(enriched.geoDirectAnswer
      ? [`geoDirectAnswer: ${escapeYamlScalar(enriched.geoDirectAnswer)}`]
      : []),
    ...(enriched.sourceExternalUrl
      ? [`sourceExternalUrl: ${escapeYamlScalar(enriched.sourceExternalUrl)}`]
      : []),
  ];

  if (enriched.geoKeyTakeaways && enriched.geoKeyTakeaways.length > 0) {
    fm.push("geoKeyTakeaways:");
    for (const item of enriched.geoKeyTakeaways) {
      fm.push(`  - ${escapeYamlScalar(item)}`);
    }
  }
  if (enriched.faqItems && enriched.faqItems.length > 0) {
    fm.push("faq:");
    for (const faq of enriched.faqItems) {
      fm.push(`  - ${escapeYamlScalar(`${faq.question} | ${faq.answer}`)}`);
    }
  }

  fm.push("---", "");
  return `${fm.join("\n")}\n${enriched.bodyMarkdown.trim()}\n`;
}

/** 导出为 Marp / Slidev 兼容的 Markdown 幻灯片（按 ## 章节自动分页） */
export function exportBlogPostAsMarpSlides(post: BlogPostRecord): string {
  const enriched = autoEnrichPostSeoAndGeo(post);
  const slides: string[] = [
    [
      "---",
      "marp: true",
      "theme: default",
      "paginate: true",
      `title: ${escapeYamlScalar(enriched.title)}`,
      "---",
      "",
      `# ${enriched.title}`,
      enriched.subtitle ? `\n### ${enriched.subtitle}` : "",
      `\n> ${enriched.series || "Coding Everything 公开专栏"} · ${enriched.version} · ${enriched.updatedAt}`,
    ]
      .filter(Boolean)
      .join("\n"),
  ];

  if (enriched.geoDirectAnswer || (enriched.geoKeyTakeaways && enriched.geoKeyTakeaways.length > 0)) {
    const summaryLines: string[] = ["## 核心结论与关键要点"];
    if (enriched.geoDirectAnswer) {
      summaryLines.push("", `> ${enriched.geoDirectAnswer}`);
    }
    if (enriched.geoKeyTakeaways && enriched.geoKeyTakeaways.length > 0) {
      summaryLines.push("", ...enriched.geoKeyTakeaways.map((t) => `- ${t}`));
    }
    slides.push(summaryLines.join("\n"));
  }

  const sections = enriched.bodyMarkdown.split(/\n(?=##\s+)/);
  for (const sec of sections) {
    const trimmed = sec.trim();
    if (!trimmed) continue;
    slides.push(trimmed);
  }

  if (enriched.evidenceChain && enriched.evidenceChain.length > 0) {
    slides.push(
      [
        "## 参考来源与课程联动",
        "",
        ...enriched.evidenceChain.map((e) => `- **${e.label}**${e.url ? ` (${e.url})` : ""}`),
      ].join("\n")
    );
  }

  return slides.join("\n\n---\n\n") + "\n";
}

export const MARKDOWN_FRONTMATTER_STARTER = `---
title: 示例专栏：如何为 Agent 工作流设置硬性 DoD 门禁
subtitle: 从需求规格、允许改动目录到最小回归测试的实战模板
slug: agent-workflow-dod-gate-guide
series: AI Coding 工程边界系列
contentType: article
status: draft
version: v1.0
tags:
  - DoD门禁
  - Agent工作流
  - M5工程自愈
relatedModuleIds: [m4, m5]
relatedCaseIds: [geo]
seoTitle: Agent 工作流 DoD 门禁实战模板：防越界与自动校验
seoDescription: 详解如何在 AI Coding 工作流中定义允许改动目录、静态审计红线与可重复回归测试门禁，避免原型在 70% 阶段失控。
geoDirectAnswer: Agent 工作流的 DoD（完成定义）不能停留在“界面能点”，必须由目录白名单、静态安全检查和确定性测试日志三部分组成，红灯未过禁止进入下一轮对话。
geoKeyTakeaways:
  - 每次任务显式锁定允许改动的目录白名单与禁止修改的敏感文件
  - 将 TypeScript 检查与业务边界单测写入不可绕过的验证命令
  - 遇到报错循环超过 3 次立刻触发回滚或人工接管熔断
---

## 一、为什么聊天式口头约定总会失效？

当上下文超过 20 轮对话后，模型很容易忘记早期约定。通过 [[Plan模式与边界收敛]] 与显式规则文件，可以把约束固化在仓库里。

## Q1：最小可落地的 DoD 清单包含哪些项？

1. **目录边界清晰**：明确列出本次只允许编辑的文件；
2. **确定性检查通过**：类型检查、Lint 与核心单元测试全部绿灯；
3. **版本变更可回溯**：记录修改原因与未覆盖限制说明。
`;

export function loadLocalPreviewBlogPosts(): BlogPostRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_PREVIEW_BLOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((p) => autoEnrichPostSeoAndGeo(p as BlogPostRecord));
  } catch {
    return [];
  }
}

export function saveLocalPreviewBlogPosts(posts: BlogPostRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_PREVIEW_BLOG_STORAGE_KEY, JSON.stringify(posts));
  } catch {
    // Ignore storage quota errors
  }
}

export function upsertLocalPreviewBlogPost(post: BlogPostRecord): BlogPostRecord[] {
  const existing = loadLocalPreviewBlogPosts();
  const enriched = autoEnrichPostSeoAndGeo(post);
  const idx = existing.findIndex((p) => p.slug === enriched.slug);
  const next = idx >= 0 ? existing.map((p, i) => (i === idx ? enriched : p)) : [enriched, ...existing];
  saveLocalPreviewBlogPosts(next);
  return next;
}

export function deleteLocalPreviewBlogPost(slug: string): BlogPostRecord[] {
  const next = loadLocalPreviewBlogPosts().filter((p) => p.slug !== slug);
  saveLocalPreviewBlogPosts(next);
  return next;
}
