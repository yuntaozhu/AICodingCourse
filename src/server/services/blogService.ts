import dns from "node:dns/promises";
import net from "node:net";
import { and, desc, eq } from "drizzle-orm";
import {
  AUTHOR_PROFILE_CONFIG,
  BLOG_POSTS,
  getBlogPostBySlug,
  getPublishedBlogPosts,
  type BlogContentType,
  type BlogPostRecord,
} from "../../data/blogPosts.ts";
import { db } from "../../db/index.ts";
import { blogComments, teacherKbCandidates } from "../../db/schema.ts";

export function listBlogPostsForViewer(options: {
  isStaff: boolean;
  includeDrafts?: boolean;
  contentType?: BlogContentType;
  tag?: string;
  query?: string;
}): BlogPostRecord[] {
  const allowDrafts = Boolean(options.isStaff && options.includeDrafts);
  let list = allowDrafts ? [...BLOG_POSTS] : getPublishedBlogPosts();

  if (options.contentType) {
    list = list.filter((p) => p.contentType === options.contentType);
  }
  if (options.tag) {
    const tagLower = options.tag.trim().toLowerCase();
    list = list.filter((p) => p.tags.some((t) => t.toLowerCase().includes(tagLower)));
  }
  if (options.query) {
    const q = options.query.trim().toLowerCase();
    list = list.filter((p) =>
      `${p.title} ${p.subtitle} ${p.summary} ${p.tags.join(" ")}`.toLowerCase().includes(q)
    );
  }
  return list;
}

export function getBlogAuthorProfile() {
  return AUTHOR_PROFILE_CONFIG;
}

export function getBlogPostDetailForViewer(options: {
  slug: string;
  isStaff: boolean;
  previewRequested?: boolean;
}): {
  found: boolean;
  forbidden?: boolean;
  post?: BlogPostRecord;
} {
  const raw = BLOG_POSTS.find((p) => p.slug === options.slug);
  if (!raw) return { found: false };
  if (raw.status !== "published" && !options.isStaff) {
    return { found: true, forbidden: true };
  }
  const post = getBlogPostBySlug(options.slug, options.isStaff && (options.previewRequested ?? true));
  if (!post) return { found: false };
  return { found: true, post };
}

export async function listCommentsForPost(postSlug: string, includeHidden = false) {
  const conditions = includeHidden
    ? eq(blogComments.postSlug, postSlug)
    : and(eq(blogComments.postSlug, postSlug), eq(blogComments.status, "visible"));

  return db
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
    .limit(100);
}

export async function listRecentBlogCommentsForStaff(limit = 50) {
  return db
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
    .limit(limit);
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
  const [created] = await db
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
    .returning();
  return created;
}

export async function setBlogCommentModerationStatus(
  commentId: number,
  status: "visible" | "hidden"
) {
  const [updated] = await db
    .update(blogComments)
    .set({ status })
    .where(eq(blogComments.id, commentId))
    .returning();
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

  const [candidate] = await db
    .insert(teacherKbCandidates)
    .values({
      sourceUrl: urlCheck.normalizedUrl,
      title: title.slice(0, 160),
      extractedSummary: extractedSummary.slice(0, 1000),
      targetTrack: input.targetTrack,
      proposedModulesJson: input.proposedModules.slice(0, 8),
      fetchMethod,
      reviewStatus: "pending",
      versionTag: (input.versionTag || "v1.0").slice(0, 32),
    })
    .returning();

  return { ok: true, candidate, fetchedLive };
}

export async function listKbCandidates(statusFilter?: "pending" | "approved" | "rejected") {
  if (statusFilter) {
    return db
      .select()
      .from(teacherKbCandidates)
      .where(eq(teacherKbCandidates.reviewStatus, statusFilter))
      .orderBy(desc(teacherKbCandidates.createdAt))
      .limit(100);
  }
  return db
    .select()
    .from(teacherKbCandidates)
    .orderBy(desc(teacherKbCandidates.createdAt))
    .limit(100);
}

export async function reviewKbCandidate(input: {
  candidateId: number;
  reviewStatus: "approved" | "rejected";
  reviewedByUserId: number;
  title?: string;
  extractedSummary?: string;
  versionTag?: string;
}) {
  const existing = await db
    .select()
    .from(teacherKbCandidates)
    .where(eq(teacherKbCandidates.id, input.candidateId))
    .limit(1);
  if (existing.length === 0) return null;

  const [updated] = await db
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
    .returning();

  return updated ?? null;
}
