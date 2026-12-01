import { AUTHOR_PROFILE_CONFIG, type BlogPostRecord } from "@/data/blogPosts";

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
}): void {
  if (typeof document === "undefined") return;

  document.title = options.title;
  upsertMetaTag("name", "description", options.description);
  upsertMetaTag("property", "og:title", options.title);
  upsertMetaTag("property", "og:description", options.description);
  upsertMetaTag("property", "og:type", options.blogPost ? "article" : "website");

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const canonicalUrl = `${origin}${options.pathname}`;
  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;

  if (options.blogPost) {
    upsertJsonLd("seo-jsonld-primary", {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: options.blogPost.title,
      description: options.blogPost.summary,
      datePublished: options.blogPost.publishedAt,
      dateModified: options.blogPost.updatedAt,
      version: options.blogPost.version,
      author: {
        "@type": "Person",
        name: AUTHOR_PROFILE_CONFIG.displayName,
      },
      url: canonicalUrl,
    });
  } else {
    upsertJsonLd("seo-jsonld-primary", {
      "@context": "https://schema.org",
      "@type": "Person",
      name: AUTHOR_PROFILE_CONFIG.displayName,
      jobTitle: AUTHOR_PROFILE_CONFIG.roleTitle,
      description: AUTHOR_PROFILE_CONFIG.tagline,
      url: canonicalUrl,
    });
  }
}
