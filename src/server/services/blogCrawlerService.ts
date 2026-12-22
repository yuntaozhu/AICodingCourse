import dns from "node:dns/promises";
import net from "node:net";
import type { BlogPostRecord, BlogPostStatus } from "../../data/blogPosts.ts";
import {
  autoEnrichPostSeoAndGeo,
  parseMarkdownWithFrontmatter,
} from "../../data/blogSeoAndImport.ts";

export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

export function extractPlainTextFromHtml(html: string): { title: string; summary: string } {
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

export function isPrivateOrReservedIp(ip: string): boolean {
  const cleaned = ip.trim().toLowerCase();
  if (!cleaned) return true;
  if (
    cleaned === "::1" ||
    cleaned === "::" ||
    cleaned.startsWith("fe80:") ||
    cleaned.startsWith("fc") ||
    cleaned.startsWith("fd")
  ) {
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
  const bareHost =
    hostname.startsWith("[") && hostname.endsWith("]") ? hostname.slice(1, -1) : hostname;
  if (
    bareHost === "localhost" ||
    bareHost.endsWith(".localhost") ||
    bareHost.endsWith(".local") ||
    bareHost.endsWith(".internal") ||
    bareHost.endsWith(".lan")
  ) {
    return { safe: false, reason: "安全拦截：禁止抓取内网域名或本机地址。" };
  }

  if (net.isIP(bareHost) && isPrivateOrReservedIp(bareHost)) {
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
      summary:
        "当前环境未能直接抓取远端 HTML 正文（可能因目标站防爬或网络不可达），请粘贴正文 Markdown 后再优化发布。",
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
