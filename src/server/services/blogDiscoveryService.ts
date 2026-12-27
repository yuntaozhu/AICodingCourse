import { getLabModel } from "../../content/lab/registry.ts";
import { BLOG_CONCEPTS } from "../../data/blogConcepts.ts";
import { AUTHOR_PROFILE_CONFIG, type BlogPostRecord } from "../../data/blogPosts.ts";
import { autoEnrichPostSeoAndGeo } from "../../data/blogSeoAndImport.ts";
import { CATALOG_COURSES } from "../../data/coursesCatalogData.ts";
import {
  compileOntologyToAiMarkdown,
  compileOntologyToJsonLd,
} from "../../data/ontology/compiler.ts";
import { loadOntologyBySlugInNode } from "../../data/ontology/nodeLoader.ts";

// ============================================================
// GEO & SEO Machine Discovery Endpoints (/llms.txt, /sitemap.xml, /robots.txt, /rss.xml, JSON Feed)
// Strictly exposes ONLY published posts — drafts & previews are never leaked!
// ============================================================

function appendBlogFeedUtm(link: string, source: "rss" | "jsonfeed"): string {
  try {
    const url = new URL(link);
    url.searchParams.set("utm_source", source);
    url.searchParams.set("utm_medium", "feed");
    return url.toString();
  } catch {
    const sep = link.includes("?") ? "&" : "?";
    return `${link}${sep}utm_source=${source}&utm_medium=feed`;
  }
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function tryExplorableSnapshotMarkdown(modelId?: string): string {
  if (!modelId) return "";
  try {
    const model = getLabModel(modelId);
    const snap = model?.renderStaticSnapshotMarkdown?.();
    return typeof snap === "string" ? snap : "";
  } catch {
    return "";
  }
}

export function buildRobotsTxt(baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const sharedAllows = [
    "Allow: /",
    "Allow: /courses",
    "Allow: /blog",
    "Allow: /colophon",
    "Allow: /cases",
    "Allow: /teens",
    "Allow: /teams",
    "Allow: /llms.txt",
    "Allow: /llms-full.txt",
    "Allow: /.well-known/webfinger",
    "Allow: /api/ap/",
    "Allow: /api/blog/feed.json",
    "Allow: /feed.json",
    "Allow: /rss.xml",
    "Disallow: /api/",
    "Disallow: /app",
  ];
  const citationBots = [
    "OAI-SearchBot",
    "ChatGPT-User",
    "Claude-User",
    "PerplexityBot",
    "Perplexity-User",
    "GPTBot",
    "ClaudeBot",
    "Google-Extended",
  ];
  const bulkScrapers = ["Bytespider", "CCBot"];
  return [
    "User-agent: *",
    ...sharedAllows,
    "",
    ...citationBots.flatMap((bot) => [
      `User-agent: ${bot}`,
      "Allow: /",
      "Disallow: /api/",
      "Disallow: /app",
      "",
    ]),
    ...bulkScrapers.flatMap((bot) => [
      `User-agent: ${bot}`,
      "Allow: /blog",
      "Disallow: /llms-full.txt",
      "Disallow: /api/",
      "Disallow: /app",
      "Crawl-delay: 10",
      "",
    ]),
    `Sitemap: ${cleanBase}/sitemap.xml`,
    "",
  ].join("\n");
}

export function buildLlmsTxt(baseUrl: string, posts: BlogPostRecord[]): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const published = posts
    .filter((p) => p.status === "published")
    .map((p) => autoEnrichPostSeoAndGeo(p));

  // Maintain-only lightweight index (not a growth KPI). Prefer .md twins for agent drill-down.
  const lines = [
    `# ${AUTHOR_PROFILE_CONFIG.displayName}`,
    `> ${AUTHOR_PROFILE_CONFIG.tagline}`,
    "",
    `- [课程目录](${cleanBase}/courses)`,
    `- [专栏](${cleanBase}/blog)`,
    `- [方法与溯源](${cleanBase}/colophon)`,
    `- [核心概念词库](${cleanBase}/concepts)`,
    `- [可挂载经验包](${cleanBase}/packs)`,
    `- [RSS](${cleanBase}/rss.xml)`,
    "",
    "## Concepts (DefinedTerm 永久锚点)",
    ...BLOG_CONCEPTS.map(
      (c) => `- [${c.term}](${cleanBase}/concepts/${encodeURIComponent(c.slug)}): ${c.summary}`
    ),
    "",
    "## Courses (专题实战课程)",
    ...CATALOG_COURSES.map(
      (course) =>
        `- [${course.title}](${cleanBase}/courses/${encodeURIComponent(course.slug)}): ${course.tagline}`
    ),
    "",
    "## Posts (markdown twins)",
  ];

  for (const post of published) {
    const summary = (post.geoDirectAnswer || post.summary || "").replace(/\s+/g, " ").slice(0, 140);
    lines.push(
      `- [${post.title}](${cleanBase}/blog/${encodeURIComponent(post.slug)}.md): ${summary}`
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
    sections.push(
      `Series: ${post.series || "专栏合集"} | Type: ${post.contentType} | Version: ${post.version} | Updated: ${post.updatedAt}`
    );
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
    { loc: `${cleanBase}/courses`, lastmod: today, changefreq: "weekly", priority: "0.95" },
    { loc: `${cleanBase}/blog`, lastmod: today, changefreq: "daily", priority: "0.9" },
    { loc: `${cleanBase}/cases`, lastmod: today, changefreq: "weekly", priority: "0.8" },
    { loc: `${cleanBase}/teens`, lastmod: today, changefreq: "monthly", priority: "0.7" },
    { loc: `${cleanBase}/teams`, lastmod: today, changefreq: "monthly", priority: "0.7" },
    { loc: `${cleanBase}/colophon`, lastmod: today, changefreq: "monthly", priority: "0.65" },
    { loc: `${cleanBase}/concepts`, lastmod: today, changefreq: "weekly", priority: "0.7" },
    { loc: `${cleanBase}/packs`, lastmod: today, changefreq: "weekly", priority: "0.7" },
    { loc: `${cleanBase}/llms.txt`, lastmod: today, changefreq: "weekly", priority: "0.6" },
  ];

  const courseUrls = CATALOG_COURSES.map((course) => ({
    loc: `${cleanBase}/courses/${encodeURIComponent(course.slug)}`,
    lastmod: today,
    changefreq: "weekly",
    priority: "0.9",
  }));

  const published = posts.filter((p) => p.status === "published");
  const postUrls = published.map((post) => ({
    loc: `${cleanBase}/blog/${encodeURIComponent(post.slug)}`,
    lastmod: post.updatedAt || post.publishedAt || today,
    changefreq: "weekly",
    priority: "0.85",
  }));

  const conceptUrls = BLOG_CONCEPTS.map((c) => ({
    loc: `${cleanBase}/concepts/${encodeURIComponent(c.slug)}`,
    lastmod: today,
    changefreq: "monthly",
    priority: "0.7",
  }));

  const entries = [...staticUrls, ...courseUrls, ...postUrls, ...conceptUrls]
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
      const link = appendBlogFeedUtm(
        `${cleanBase}/blog/${encodeURIComponent(post.slug)}`,
        "rss"
      );
      const snapshot = tryExplorableSnapshotMarkdown(post.explorableModelId);
      const encoded = [
        `<p><strong>核心结论：</strong>${escapeXml(post.geoDirectAnswer || post.summary)}</p>`,
        snapshot ? `<pre>${escapeXml(snapshot)}</pre>` : "",
        `<p><a href="${escapeXml(link)}">阅读全文</a> · <a href="${escapeXml(
          `${cleanBase}/blog/${encodeURIComponent(post.slug)}.md`
        )}">Markdown</a></p>`,
      ]
        .filter(Boolean)
        .join("");
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${new Date(post.publishedAt || Date.now()).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(post.geoDirectAnswer || post.summary)}</description>`,
        `      <content:encoded><![CDATA[${encoded}]]></content:encoded>`,
        ...post.tags.map((t) => `      <category>${escapeXml(t)}</category>`),
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">',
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
    feed_url: `${cleanBase}/feed.json`,
    description: AUTHOR_PROFILE_CONFIG.tagline,
    language: "zh-CN",
    authors: [{ name: AUTHOR_PROFILE_CONFIG.displayName, url: cleanBase }],
    items: published.map((post) => {
      const itemUrl = appendBlogFeedUtm(
        `${cleanBase}/blog/${encodeURIComponent(post.slug)}`,
        "jsonfeed"
      );
      return {
        id: itemUrl,
        url: itemUrl,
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
      };
    }),
  };
}

function preprocessInteractiveFencesForStatic(
  markdown: string,
  target: "html" | "markdown"
): string {
  return markdown.replace(
    /```(depth-lens|explorable-causal|mermaid|ontology-projection)\r?\n([\s\S]*?)```/g,
    (full, lang: string, rawBody: string) => {
      const body = rawBody.trim();
      if (lang === "ontology-projection") {
        let lens = "dag";
        try {
          const parsed = JSON.parse(body) as { lens?: string };
          if (parsed.lens) lens = parsed.lens;
        } catch {
          /* ignore */
        }
        return `> **本体交互投影（${lens}）**：完整结构已编译至本文「本体知识编译摘要」与语义图谱。`;
      }
      if (lang === "depth-lens") {
        const axiom = /:::axiom\s*([\s\S]*?)(?=:::(?:mechanism|evidence)|$)/.exec(body)?.[1]?.trim();
        const mechanism = /:::mechanism\s*([\s\S]*?)(?=:::evidence|$)/.exec(body)?.[1]?.trim();
        const evidence = /:::evidence\s*([\s\S]*?)$/.exec(body)?.[1]?.trim();
        const lines = [
          axiom ? `- **核心公理**：${axiom.replace(/\s+/g, " ")}` : "",
          mechanism ? `- **运行机制**：${mechanism.replace(/\s+/g, " ")}` : "",
          evidence ? `- **实证依据**：${evidence.replace(/\s+/g, " ")}` : "",
        ].filter(Boolean);
        return lines.length ? lines.join("\n") : full;
      }

      if (lang === "explorable-causal") {
        try {
          const parsed = JSON.parse(body) as {
            nodes?: Array<{ id: string; label: string }>;
            edges?: Array<{ from: string; to: string }>;
          };
          const labelById = new Map((parsed.nodes || []).map((n) => [n.id, n.label]));
          const steps = (parsed.edges || []).map(
            (e) => `- **因果路径**：${labelById.get(e.from) || e.from} → ${labelById.get(e.to) || e.to}`
          );
          return steps.length ? steps.join("\n") : full;
        } catch {
          return full;
        }
      }

      if (lang === "mermaid" && target === "html") {
        const lines = body
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l && !l.startsWith("%%") && !/^(?:flowchart|graph)\s+/i.test(l));
        const nodeLabels = new Map<string, string>();
        const edges: string[] = [];
        const regNode = (tok: string): string => {
          const clean = tok.trim();
          const m = /^([A-Za-z0-9_-]+)\s*(?:\["([^"]+)"\]|\[([^\]]+)\]|\(([^)]+)\)|\{([^}]+)\})?$/.exec(clean);
          if (!m) return clean;
          const id = m[1];
          const lbl = (m[2] || m[3] || m[4] || m[5] || id).trim();
          if (!nodeLabels.has(id) || lbl !== id) nodeLabels.set(id, lbl);
          return id;
        };
        for (const l of lines) {
          const em = /^(.+?)\s*(?:-->|-.->|==>)\s*(?:\|([^|]+)\|\s*)?(.+)$/.exec(l);
          if (em) {
            const fromId = regNode(em[1]);
            const toId = regNode(em[3]);
            const cond = em[2] ? `（${em[2].trim()}）` : "";
            edges.push(`${nodeLabels.get(fromId) || fromId} →${cond} ${nodeLabels.get(toId) || toId}`);
          } else {
            regNode(l);
          }
        }
        return edges.length ? edges.map((e, i) => `${i + 1}. ${e}`).join("\n") : full;
      }

      return full;
    }
  );
}

/** Minimal safe Markdown → HTML for AX / bot readers (no JS, no raw HTML passthrough). */
export function markdownToSafeHtml(markdown: string): string {
  const normalized = preprocessInteractiveFencesForStatic(markdown, "html");
  const escaped = escapeXml(normalized);
  const lines = escaped.split(/\r?\n/);
  const out: string[] = [];
  let inCode = false;
  let inUl = false;
  let inOl = false;
  let inBlockquote = false;
  const closeLists = () => {
    if (inUl) {
      out.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      out.push("</ol>");
      inOl = false;
    }
  };
  const closeBlockquote = () => {
    if (inBlockquote) {
      out.push("</blockquote>");
      inBlockquote = false;
    }
  };
  const inlineFormat = (text: string) =>
    text
      .replace(/\[([^\]]+)\]\((?:javascript|vbscript|data):[^)]*\)/gi, "$1")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(
        /\[([^\]]+)\]\((https?:[^)\s]+)\)/g,
        '<a href="$2" rel="noopener noreferrer">$1</a>'
      )
      .replace(/\[([^\]]+)\]\((\/(?:blog|courses|cases)[^)\s]*)\)/g, '<a href="$2">$1</a>');

  const splitTableRow = (line: string): string[] =>
    line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());

  const isTableSeparator = (line: string): boolean =>
    /^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/.test(line);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith("```")) {
      if (inCode) {
        out.push("</code></pre>");
        inCode = false;
      } else {
        closeLists();
        closeBlockquote();
        out.push("<pre><code>");
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      out.push(`${line}\n`);
      continue;
    }
    if (/^\s*(?:---|___|\*\*\*)\s*$/.test(line)) {
      closeLists();
      closeBlockquote();
      out.push("<hr />");
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.+)$/);
    if (h) {
      closeLists();
      closeBlockquote();
      const level = h[1].length;
      out.push(`<h${level}>${inlineFormat(h[2])}</h${level}>`);
      continue;
    }
    if (line.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      closeLists();
      closeBlockquote();
      const headers = splitTableRow(line);
      out.push("<table><thead><tr>");
      for (const cell of headers) {
        out.push(`<th>${inlineFormat(cell)}</th>`);
      }
      out.push("</tr></thead><tbody>");
      i += 1;
      while (i + 1 < lines.length && lines[i + 1].includes("|") && lines[i + 1].trim() !== "") {
        i += 1;
        const cells = splitTableRow(lines[i]);
        out.push("<tr>");
        for (let c = 0; c < headers.length; c += 1) {
          out.push(`<td>${inlineFormat(cells[c] ?? "")}</td>`);
        }
        out.push("</tr>");
      }
      out.push("</tbody></table>");
      continue;
    }
    if (/^&gt;\s?/.test(line)) {
      closeLists();
      if (!inBlockquote) {
        out.push("<blockquote>");
        inBlockquote = true;
      }
      const quoteText = line.replace(/^&gt;\s?/, "").trim();
      if (quoteText) {
        out.push(`<p>${inlineFormat(quoteText)}</p>`);
      }
      continue;
    }
    closeBlockquote();
    if (/^[-*]\s+/.test(line)) {
      if (!inUl) {
        closeLists();
        out.push("<ul>");
        inUl = true;
      }
      out.push(`<li>${inlineFormat(line.replace(/^[-*]\s+/, ""))}</li>`);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      if (!inOl) {
        closeLists();
        out.push("<ol>");
        inOl = true;
      }
      out.push(`<li>${inlineFormat(line.replace(/^\d+\.\s+/, ""))}</li>`);
      continue;
    }
    if (!line.trim()) {
      closeLists();
      continue;
    }
    closeLists();
    out.push(`<p>${inlineFormat(line)}</p>`);
  }
  closeLists();
  closeBlockquote();
  if (inCode) out.push("</code></pre>");
  return out.join("\n");
}

/** AX Read layer: full no-JS semantic HTML for bots / agents. */
export function buildBlogPostServerHtml(baseUrl: string, rawPost: BlogPostRecord): string {
  const post = autoEnrichPostSeoAndGeo(rawPost);
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const canonicalUrl = `${cleanBase}/blog/${encodeURIComponent(post.slug)}`;
  const mdUrl = `${canonicalUrl}.md`;
  const titleText = `${post.title} · Coding Everything 公开专栏`;
  const descText = (post.geoDirectAnswer || post.summary || AUTHOR_PROFILE_CONFIG.tagline).slice(
    0,
    260
  );
  const rawCover = (post.coverImageUrl || "").trim();
  const ogImageUrl = rawCover
    ? /^https?:\/\//i.test(rawCover)
      ? rawCover
      : `${cleanBase}${rawCover.startsWith("/") ? "" : "/"}${rawCover}`
    : `${cleanBase}/api/blog/og/${encodeURIComponent(post.slug)}.svg`;
  const snapshot = tryExplorableSnapshotMarkdown(post.explorableModelId);
  const evidenceHtml = (post.evidenceChain || [])
    .map(
      (e) =>
        `<li><strong>${escapeXml(e.type)}</strong> — ${escapeXml(e.label)}${
          e.url ? ` · <a href="${escapeXml(e.url)}">${escapeXml(e.url)}</a>` : ""
        }${e.note ? `：${escapeXml(e.note)}` : ""}</li>`
    )
    .join("\n");
  const faqHtml = (post.faqItems || [])
    .map(
      (f) =>
        `<div class="faq"><h3>${escapeXml(f.question)}</h3><p>${escapeXml(f.answer)}</p></div>`
    )
    .join("\n");

  const blogPosting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: descText,
    image: ogImageUrl,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Person",
      name: AUTHOR_PROFILE_CONFIG.displayName,
      url: cleanBase,
    },
    mainEntityOfPage: canonicalUrl,
    keywords: (post.seoKeywords || post.tags || []).join(", "),
  };
  const faqPage =
    (post.faqItems || []).length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: (post.faqItems || []).map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;
  const ontology = (() => {
    try {
      return loadOntologyBySlugInNode(post.slug);
    } catch {
      return null;
    }
  })();
  const ontologyJsonLd = ontology ? compileOntologyToJsonLd(ontology, canonicalUrl) : null;
  const ontologyDlHtml = ontology
    ? `<section aria-label="本体语义图谱"><h2>本体知识图谱</h2><p>${escapeXml(
        ontology.thesis
      )}</p><dl>${ontology.entities
        .map(
          (e) =>
            `<dt>${escapeXml(e.label)}（${escapeXml(e.type)} / ${escapeXml(
              e.epistemicStatus
            )}）</dt><dd>${escapeXml(e.summary)}</dd>`
        )
        .join("")}</dl></section>`
    : "";
  const graphItems = [blogPosting, ...(faqPage ? [faqPage] : []), ...(ontologyJsonLd ? [ontologyJsonLd] : [])];
  const graph =
    graphItems.length > 1
      ? { "@context": "https://schema.org", "@graph": graphItems }
      : blogPosting;
  const safeJsonLd = JSON.stringify(graph).replace(/</g, "\\u003c");
  const bodyHtml = markdownToSafeHtml(post.bodyMarkdown || "");

  return [
    "<!doctype html>",
    '<html lang="zh-CN">',
    "<head>",
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `  <title>${escapeXml(titleText)}</title>`,
    `  <meta name="description" content="${escapeXml(descText)}" />`,
    `  <link rel="canonical" href="${escapeXml(canonicalUrl)}" />`,
    `  <link rel="alternate" type="text/markdown" href="${escapeXml(mdUrl)}" />`,
    '  <meta property="og:type" content="article" />',
    '  <meta property="og:site_name" content="Coding Everything 公开专栏" />',
    '  <meta property="og:locale" content="zh_CN" />',
    `  <meta property="og:title" content="${escapeXml(titleText)}" />`,
    `  <meta property="og:description" content="${escapeXml(descText)}" />`,
    `  <meta property="og:url" content="${escapeXml(canonicalUrl)}" />`,
    `  <meta property="og:image" content="${escapeXml(ogImageUrl)}" />`,
    '  <meta property="og:image:width" content="1200" />',
    '  <meta property="og:image:height" content="630" />',
    `  <meta property="og:image:alt" content="${escapeXml(post.title)}" />`,
    '  <meta name="twitter:card" content="summary_large_image" />',
    `  <meta name="twitter:title" content="${escapeXml(titleText)}" />`,
    `  <meta name="twitter:description" content="${escapeXml(descText)}" />`,
    `  <meta name="twitter:image" content="${escapeXml(ogImageUrl)}" />`,
    `  <script type="application/ld+json">${safeJsonLd}</script>`,
    "  <style>body{font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',Georgia,serif;max-width:760px;margin:32px auto;padding:0 18px;color:#0f172a;line-height:1.75}img{max-width:100%;height:auto}pre{overflow:auto;background:#f8fafc;padding:12px;border:1px solid #e2e8f0}code{font-family:ui-monospace,monospace;font-size:0.9em}section{margin:1.5rem 0}.meta{color:#64748b;font-size:0.85rem}</style>",
    "</head>",
    "<body>",
    `  <article>`,
    `  <p class="meta"><a href="${escapeXml(cleanBase)}/colophon">方法与溯源</a> · ${escapeXml(
      post.editorialKind || "empirical"
    )} · ${escapeXml(post.maturityStage || "evergreen")} · ${escapeXml(post.version)}</p>`,
    `  <h1>${escapeXml(post.title)}</h1>`,
    post.subtitle ? `  <p><em>${escapeXml(post.subtitle)}</em></p>` : "",
    `  <section aria-label="核心结论"><h2>核心结论</h2><p>${escapeXml(descText)}</p></section>`,
    `  <section aria-label="正文">${bodyHtml}</section>`,
    snapshot
      ? `  <section aria-label="可探索模型静态快照"><h2>可探索模型 · 默认参数结论</h2>${markdownToSafeHtml(
          snapshot
        )}</section>`
      : "",
    evidenceHtml
      ? `  <section aria-label="作者在场证据链"><h2>作者在场 · 证据链</h2><ul>${evidenceHtml}</ul></section>`
      : "",
    ontologyDlHtml,
    faqHtml ? `  <section aria-label="FAQ"><h2>FAQ</h2>${faqHtml}</section>` : "",
    `  <p><a href="${escapeXml(canonicalUrl)}">在浏览器中打开交互版</a> · <a href="${escapeXml(
      mdUrl
    )}">Markdown 镜像</a> · <a href="${escapeXml(`${canonicalUrl}?ax=1`)}">无脚本可读版 (?ax=1)</a></p>`,
    `  </article>`,
    "</body>",
    "</html>",
  ]
    .filter(Boolean)
    .join("\n");
}

/** @deprecated alias — prefer buildBlogPostServerHtml */
export function buildBlogPostShareHtml(baseUrl: string, rawPost: BlogPostRecord): string {
  return buildBlogPostServerHtml(baseUrl, rawPost);
}

/** Pure markdown twin for Accept negotiation / .md URLs */
export function buildBlogPostMarkdownTwin(baseUrl: string, rawPost: BlogPostRecord): string {
  const post = autoEnrichPostSeoAndGeo(rawPost);
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const canonicalUrl = `${cleanBase}/blog/${encodeURIComponent(post.slug)}`;
  const ontology = (() => {
    try {
      return loadOntologyBySlugInNode(post.slug);
    } catch {
      return null;
    }
  })();
  const ontologyMarkdown = ontology ? compileOntologyToAiMarkdown(ontology, post.title) : "";
  const snapshot = tryExplorableSnapshotMarkdown(post.explorableModelId);
  const cleanBody = preprocessInteractiveFencesForStatic(post.bodyMarkdown || "", "markdown");
  const evidence = (post.evidenceChain || [])
    .map(
      (e) =>
        `- **${e.type}** ${e.label}${e.url ? ` — ${e.url}` : ""}${e.note ? `：${e.note}` : ""}`
    )
    .join("\n");
  return [
    `---`,
    `title: ${JSON.stringify(post.title)}`,
    `slug: ${post.slug}`,
    `version: ${post.version}`,
    `canonical: ${canonicalUrl}`,
    `editorialKind: ${post.editorialKind || "empirical"}`,
    `maturityStage: ${post.maturityStage || "evergreen"}`,
    `geoDirectAnswer: ${JSON.stringify(post.geoDirectAnswer || post.summary)}`,
    `---`,
    "",
    `# ${post.title}`,
    "",
    post.subtitle ? `> ${post.subtitle}\n` : "",
    `## 核心结论`,
    "",
    post.geoDirectAnswer || post.summary,
    "",
    ontologyMarkdown ? `${ontologyMarkdown}\n` : "",
    cleanBody,
    "",
    snapshot ? `## 可探索模型 · 默认参数结论\n\n${snapshot}\n` : "",
    evidence ? `## 作者在场 · 证据链\n\n${evidence}\n` : "",
    `---`,
    `方法与溯源：${cleanBase}/colophon`,
    `交互版：${canonicalUrl}`,
    "",
  ]
    .filter((line) => line !== undefined)
    .join("\n");
}

/** 自动生成 1200×630 专栏社交分享 SVG 封面（用于缺省 coverImageUrl 的文章） */
export function buildBlogOgSvg(rawPost: BlogPostRecord): string {
  const post = autoEnrichPostSeoAndGeo(rawPost);
  const series = escapeXml(post.series || "Coding Everything 公开专栏");
  const title = (post.title || "").trim();
  const mid = title.length > 22 ? Math.min(22, title.length) : title.length;
  const line1 = escapeXml(title.slice(0, mid));
  const line2 = title.length > mid ? escapeXml(title.slice(mid, mid + 24) + (title.length > mid + 24 ? "…" : "")) : "";
  const summary = escapeXml((post.geoDirectAnswer || post.summary || "").slice(0, 58) + "…");
  const tags = (post.tags || []).slice(0, 3).map((t) => escapeXml(t));

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">`,
    `  <rect width="1200" height="630" fill="#0f172a"/>`,
    `  <rect x="44" y="44" width="1112" height="542" rx="24" fill="#1e293b" stroke="#334155" stroke-width="2"/>`,
    `  <rect x="84" y="88" width="${Math.max(180, series.length * 16 + 44)}" height="40" rx="20" fill="#0284c7"/>`,
    `  <text x="106" y="114" font-family="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" font-size="18" font-weight="600" fill="#ffffff">${series}</text>`,
    `  <text x="84" y="210" font-family="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" font-size="44" font-weight="700" fill="#f8fafc">${line1}</text>`,
    line2
      ? `  <text x="84" y="272" font-family="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" font-size="44" font-weight="700" fill="#f8fafc">${line2}</text>`
      : "",
    `  <text x="84" y="${line2 ? 344 : 292}" font-family="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" font-size="24" fill="#cbd5e1">${summary}</text>`,
    tags
      .map(
        (tag, i) =>
          `  <rect x="${84 + i * 210}" y="438" width="190" height="42" rx="10" fill="#0f172a" stroke="#475569"/>\n  <text x="${179 + i * 210}" y="465" text-anchor="middle" font-family="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" font-size="18" fill="#38bdf8">${tag}</text>`
      )
      .join("\n"),
    `  <text x="84" y="542" font-family="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" font-size="20" font-weight="600" fill="#94a3b8">${escapeXml(AUTHOR_PROFILE_CONFIG.displayName)} · ${post.readingMinutes} 分钟精读 · ${escapeXml(post.version)}</text>`,
    `</svg>`,
  ]
    .filter(Boolean)
    .join("\n");
}
