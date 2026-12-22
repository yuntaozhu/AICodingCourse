import { AUTHOR_PROFILE_CONFIG } from "@/data/blogAuthorAndFeatured";
import type { BlogPostRecord } from "@/data/blogPosts";

function upsertMetaTag(attr: "name" | "property", key: string, content: string): void {
  if (typeof document === "undefined") return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertHeadLink(rel: string, type: string | null, href: string, title?: string): void {
  if (typeof document === "undefined") return;
  const selector = type ? `link[rel="${rel}"][type="${type}"]` : `link[rel="${rel}"]`;
  let el = document.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    if (type) el.type = type;
    document.head.appendChild(el);
  }
  el.href = href;
  if (title) el.title = title;
}

function upsertJsonLd(id: string, payload: Record<string, unknown> | null): void {
  if (typeof document === "undefined") return;
  const existing = document.getElementById(id);
  if (!payload) {
    existing?.remove();
    return;
  }
  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export function syncRouteSeoMetadata(options: {
  title: string;
  description: string;
  pathname: string;
  blogPost?: BlogPostRecord;
  course?: {
    title: string;
    subtitle: string;
    oneLiner: string;
    slug: string;
    durationOrScope: string;
  };
}): void {
  if (typeof document === "undefined") return;

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const canonicalUrl = `${origin}${options.pathname}`;
  const resolvedTitle = options.blogPost?.seoTitle?.trim()
    ? `${options.blogPost.seoTitle.trim()} · ${AUTHOR_PROFILE_CONFIG.displayName}`
    : options.title;
  const resolvedDesc = options.blogPost?.seoDescription?.trim() || options.description;

  document.title = resolvedTitle;
  upsertMetaTag("name", "description", resolvedDesc);
  upsertMetaTag("property", "og:site_name", `${AUTHOR_PROFILE_CONFIG.displayName} · AI 学习工作台`);
  upsertMetaTag("property", "og:locale", "zh_CN");
  upsertMetaTag("property", "og:title", resolvedTitle);
  upsertMetaTag("property", "og:description", resolvedDesc);
  upsertMetaTag("property", "og:url", canonicalUrl);
  upsertMetaTag("property", "og:type", options.blogPost ? "article" : "website");

  const coverImage =
    options.blogPost?.coverImageUrl || options.blogPost?.videoEmbed?.coverImageUrl;
  if (coverImage) {
    const absImg = coverImage.startsWith("http") ? coverImage : `${origin}${coverImage}`;
    upsertMetaTag("property", "og:image", absImg);
    upsertMetaTag("name", "twitter:image", absImg);
  }

  upsertMetaTag("name", "twitter:card", coverImage ? "summary_large_image" : "summary");
  upsertMetaTag("name", "twitter:title", resolvedTitle);
  upsertMetaTag("name", "twitter:description", resolvedDesc);

  const keywords =
    options.blogPost?.seoKeywords && options.blogPost.seoKeywords.length > 0
      ? options.blogPost.seoKeywords
      : options.blogPost?.tags || ["AI Coding", "个人知识库", "Spec工程", "DoD门禁"];
  upsertMetaTag("name", "keywords", keywords.join(", "));

  upsertHeadLink("canonical", null, canonicalUrl);
  upsertHeadLink("alternate", "application/rss+xml", `${origin}/rss.xml`, "主讲人公开专栏 RSS");
  upsertHeadLink("alternate", "application/feed+json", `${origin}/api/blog/feed.json`, "主讲人公开专栏 JSON Feed");

  if (options.blogPost) {
    const post = options.blogPost;
    upsertMetaTag("property", "article:published_time", post.publishedAt);
    upsertMetaTag("property", "article:modified_time", post.updatedAt);
    upsertMetaTag("property", "article:author", AUTHOR_PROFILE_CONFIG.displayName);

    const graph: Array<Record<string, unknown>> = [
      {
        "@type": "BlogPosting",
        "@id": `${canonicalUrl}#article`,
        mainEntityOfPage: canonicalUrl,
        headline: post.seoTitle || post.title,
        alternativeHeadline: post.subtitle,
        description: post.geoDirectAnswer || resolvedDesc,
        abstract: post.geoDirectAnswer || post.summary,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        version: post.version,
        inLanguage: "zh-CN",
        keywords: keywords.join(", "),
        articleSection: post.series || "AI Coding 专栏",
        ...(coverImage
          ? {
              image: coverImage.startsWith("http") ? coverImage : `${origin}${coverImage}`,
            }
          : {}),
        author: {
          "@type": "Person",
          name: AUTHOR_PROFILE_CONFIG.displayName,
          jobTitle: AUTHOR_PROFILE_CONFIG.roleTitle,
          url: origin || canonicalUrl,
        },
        publisher: {
          "@type": "Person",
          name: AUTHOR_PROFILE_CONFIG.displayName,
        },
        url: canonicalUrl,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "首页",
            item: `${origin}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "公开专栏 Blog",
            item: `${origin}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: canonicalUrl,
          },
        ],
      },
    ];

    if (post.faqItems && post.faqItems.length > 0) {
      graph.push({
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: post.faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      });
    }

    if (post.videoEmbed) {
      graph.push({
        "@type": "VideoObject",
        name: post.title,
        description: post.videoEmbed.coverCaption || post.summary,
        uploadDate: post.publishedAt,
        contentUrl: post.videoEmbed.url,
        ...(post.videoEmbed.coverImageUrl
          ? {
              thumbnailUrl: post.videoEmbed.coverImageUrl.startsWith("http")
                ? post.videoEmbed.coverImageUrl
                : `${origin}${post.videoEmbed.coverImageUrl}`,
            }
          : {}),
      });
    }

    upsertJsonLd("seo-jsonld-primary", {
      "@context": "https://schema.org",
      "@graph": graph,
    });
  } else if (options.course) {
    upsertJsonLd("seo-jsonld-primary", {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Course",
          "@id": `${canonicalUrl}#course`,
          name: options.course.title,
          description: options.course.oneLiner,
          provider: {
            "@type": "Person",
            name: AUTHOR_PROFILE_CONFIG.displayName,
            jobTitle: AUTHOR_PROFILE_CONFIG.roleTitle,
          },
          inLanguage: "zh-CN",
          url: canonicalUrl,
        },
        {
          "@type": "WebSite",
          name: `${AUTHOR_PROFILE_CONFIG.displayName} · 个人教学品牌与 AI 学习工作台`,
          url: origin || canonicalUrl,
          inLanguage: "zh-CN",
        },
      ],
    });
  } else {
    upsertJsonLd("seo-jsonld-primary", {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Person",
          name: AUTHOR_PROFILE_CONFIG.displayName,
          jobTitle: AUTHOR_PROFILE_CONFIG.roleTitle,
          description: AUTHOR_PROFILE_CONFIG.tagline,
          url: canonicalUrl,
        },
        {
          "@type": "WebSite",
          name: `${AUTHOR_PROFILE_CONFIG.displayName} · 个人教学品牌与 AI 学习工作台`,
          url: origin || canonicalUrl,
          inLanguage: "zh-CN",
        },
      ],
    });
  }
}
