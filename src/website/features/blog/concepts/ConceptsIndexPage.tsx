import { Suspense, lazy, useEffect } from "react";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { BLOG_CONCEPTS } from "@/data/blogConcepts";
import { getPublishedBlogSummaries } from "@/data/blogLoader";
import { useWebsiteActions } from "@/website/shell/websiteActionsCore";

const GlobalOntologyGraph = lazy(
  () => import("@/website/features/blog/ontology/GlobalOntologyGraph")
);

interface ConceptsIndexPageProps {
  conceptSlug?: string;
}

/** 原创概念永久锚点页（/concepts 与 /concepts/:slug） */
export default function ConceptsIndexPage({ conceptSlug }: ConceptsIndexPageProps) {
  const { navigatePage, openBlogPost } = useWebsiteActions();
  const published = getPublishedBlogSummaries();
  const active = conceptSlug ? BLOG_CONCEPTS.find((c) => c.slug === conceptSlug) : null;
  const list = active ? [active] : BLOG_CONCEPTS;

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title = active ? `${active.term} · 核心工程概念词库` : "核心工程概念词库 · CodingEverything";
  }, [active]);

  const jsonLd = active
    ? {
        "@context": "https://schema.org",
        "@type": "DefinedTerm",
        name: active.term,
        description: active.summary,
        url: `https://codingeverything.example/concepts/${active.slug}`,
        inDefinedTermSet: "https://codingeverything.example/concepts",
      }
    : {
        "@context": "https://schema.org",
        "@type": "DefinedTermSet",
        name: "核心工程概念词库",
        hasDefinedTerm: BLOG_CONCEPTS.map((c) => ({
          "@type": "DefinedTerm",
          name: c.term,
          description: c.summary,
          url: `https://codingeverything.example/concepts/${c.slug}`,
        })),
      };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (active ? navigatePage("concepts") : navigatePage("blog"))}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {active ? "查看全部核心概念" : "返回专栏首页"}
        </button>
        <span className="font-mono text-xs text-slate-500">
          DefinedTerm · 原创概念锚点
        </span>
      </div>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {active ? active.term : "核心工程概念词库"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        {active
          ? active.summary
          : "把专栏中反复出现的架构概念整理为固定锚点与适用边界，方便跨文章对照与机器实体识别。"}
      </p>

      {!active && (
        <Suspense
          fallback={
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-xs text-slate-500">
              正在加载跨文章 WebGL 概念网络…
            </div>
          }
        >
          <GlobalOntologyGraph onOpenPost={openBlogPost} />
        </Suspense>
      )}

      <div className="mt-8 space-y-5">
        {list.map((concept) => {
          const matchedPosts = published
            .filter((p) => {
              const hay = `${p.title} ${p.summary} ${p.tags.join(" ")} ${p.bodyMarkdown.slice(0, 2500)}`.toLowerCase();
              return concept.aliases.some((a) => hay.includes(a.toLowerCase()));
            })
            .slice(0, 5);

          return (
            <section
              key={concept.slug}
              id={concept.slug}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-900">
                  <BookOpen className="h-4 w-4 text-sky-700" />
                  {concept.term}
                </h2>
                <span className="font-mono text-[11px] text-slate-500">
                  /concepts/{concept.slug}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">{concept.summary}</p>

              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
                <strong>适用边界：</strong>
                {concept.boundary}
              </div>

              {matchedPosts.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="text-xs font-semibold text-slate-700">关联专栏文章</div>
                  <ul className="mt-2 space-y-1.5">
                    {matchedPosts.map((post) => (
                      <li key={post.slug}>
                        <button
                          type="button"
                          onClick={() => openBlogPost(post.slug)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:underline cursor-pointer text-left"
                        >
                          <span>{post.title}</span>
                          <ArrowRight className="h-3 w-3 shrink-0" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
