import {
  Children,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import ReactMarkdown from "react-markdown";
import { safeMarkdownUrlTransform } from "@/lib/safeMarkdownUrl";
import { ArrowUpRight, Copy } from "lucide-react";
import { BLOG_CONCEPTS } from "@/data/blogConcepts";
import type { BlogPostRecord } from "@/data/blogPosts";
import { slugifyHeadingAnchor } from "@/data/blogSeoAndImport";
import {
  writeStoredBlogHubSearch,
  type WebsitePageRoute,
} from "@/website/shell/routeRegistry";
import {
  CausalGraph,
  DepthLens,
  ParamExplorer,
  parseDepthLensMarkdown,
  type CausalGraphSpec,
} from "@/website/features/blog/explorable";
import MarkmapTree from "@/website/features/blog/visuals/MarkmapTree";
import MermaidFlowPreview from "@/website/features/blog/visuals/MermaidFlowPreview";
import SlideDeckPreview from "@/website/features/blog/visuals/SlideDeckPreview";
import D3BarChart, { type D3ChartSpec } from "@/website/features/blog/visuals/D3BarChart";

function extractNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node) && node.props?.children) {
    return extractNodeText(node.props.children);
  }
  return "";
}

function isExplorableElement(node: ReactNode): node is ReactElement<{ "data-explorable"?: string }> {
  return (
    isValidElement(node) &&
    typeof node.props === "object" &&
    node.props !== null &&
    "data-explorable" in node.props &&
    Boolean((node.props as { "data-explorable"?: string })["data-explorable"])
  );
}

function parseFenceLanguage(className?: string): string | null {
  if (!className) return null;
  const match = /language-([\w-]+)/.exec(className);
  return match?.[1] ?? null;
}

function renderExplorableFence(lang: string, raw: string): ReactNode | null {
  const text = raw.replace(/\n$/, "").trim();
  if (lang === "explorable-param") {
    try {
      const config = JSON.parse(text) as { modelId?: string };
      if (!config.modelId) return null;
      return <ParamExplorer modelId={config.modelId} />;
    } catch {
      return null;
    }
  }
  if (lang === "explorable-causal") {
    try {
      const spec = JSON.parse(text) as CausalGraphSpec;
      if (!spec.nodes?.length || !spec.edges) return null;
      return <CausalGraph spec={spec} />;
    } catch {
      return null;
    }
  }
  if (lang === "depth-lens") {
    try {
      const parsed = JSON.parse(text) as { blocks?: unknown; defaultDepth?: string };
      if (parsed.blocks && Array.isArray(parsed.blocks)) {
        return <DepthLens spec={parsed as Parameters<typeof DepthLens>[0]["spec"]} />;
      }
    } catch {
      /* fall through to marker syntax */
    }
    const blocks = parseDepthLensMarkdown(text);
    if (blocks.length > 0) {
      return <DepthLens spec={{ blocks }} />;
    }
    return null;
  }
  if (lang === "markmap") {
    return (
      <div data-explorable="1">
        <MarkmapTree markdown={text} />
      </div>
    );
  }
  if (lang === "mermaid") {
    return (
      <div data-explorable="1">
        <MermaidFlowPreview code={text} />
      </div>
    );
  }
  if (lang === "slides" || lang === "marp") {
    return (
      <div data-explorable="1">
        <SlideDeckPreview markdown={text} />
      </div>
    );
  }
  if (lang === "d3-chart") {
    try {
      const spec = JSON.parse(text) as D3ChartSpec;
      if (!spec.title || !Array.isArray(spec.items) || spec.items.length === 0) return null;
      return (
        <div data-explorable="1">
          <D3BarChart spec={spec} />
        </div>
      );
    } catch {
      return null;
    }
  }
  return null;
}

function replaceWikilinksInProse(
  segment: string,
  allKnownPosts: BlogPostRecord[],
  unmatchedHrefBase: string
): string {
  return segment.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, targetRaw: string, alias?: string) => {
    const target = targetRaw.trim();
    const label = (alias || target).trim();
    const matchedPost = allKnownPosts.find(
      (p) => p.slug === target || p.title.toLowerCase().includes(target.toLowerCase())
    );
    if (matchedPost) {
      return `[${label}](/blog/${encodeURIComponent(matchedPost.slug)})`;
    }
    const matchedConcept = BLOG_CONCEPTS.find(
      (c) =>
        c.slug === target.toLowerCase() ||
        c.term.toLowerCase() === target.toLowerCase() ||
        c.aliases.some((a) => a.toLowerCase() === target.toLowerCase())
    );
    if (matchedConcept) {
      return `[${label}](/concepts/${encodeURIComponent(matchedConcept.slug)})`;
    }
    return `[${label}](${unmatchedHrefBase}${encodeURIComponent(target)})`;
  });
}

function preprocessWikilinks(
  markdown: string,
  allKnownPosts: BlogPostRecord[],
  unmatchedHrefBase: string
): string {
  // Preserve fenced code blocks and inline code spans untouched when resolving [[wikilinks]].
  return markdown
    .split(/(```[\s\S]*?```|`[^`\n]+`)/g)
    .map((part) => {
      if (part.startsWith("```") || (part.startsWith("`") && part.endsWith("`"))) {
        return part;
      }
      return replaceWikilinksInProse(part, allKnownPosts, unmatchedHrefBase);
    })
    .join("");
}

function CopyableCodeBlock({ rawText, children }: { rawText: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(rawText).catch(() => null);
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="not-prose my-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-3.5 py-1.5 text-[11px] font-mono text-slate-600">
        <span>代码 / 规则片段</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-slate-700 hover:text-sky-700 cursor-pointer"
        >
          <Copy className="h-3 w-3" />
          {copied ? "已复制" : "复制"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-800">
        {children}
      </pre>
    </div>
  );
}

interface BlogMarkdownRendererProps {
  markdown: string;
  allKnownPosts: BlogPostRecord[];
  unmatchedHrefBase?: string;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onOpenPostBySlug: (slug: string) => void;
}

export default function BlogMarkdownRenderer({
  markdown,
  allKnownPosts,
  unmatchedHrefBase = "/blog?q=",
  onNavigatePage,
  onOpenPostBySlug,
}: BlogMarkdownRendererProps) {
  const renderedMarkdown = useMemo(
    () => preprocessWikilinks(markdown, allKnownPosts, unmatchedHrefBase),
    [markdown, allKnownPosts, unmatchedHrefBase]
  );

  return (
    <div className="blog-md-body mt-8 max-w-none text-slate-800">
      <ReactMarkdown
        urlTransform={safeMarkdownUrlTransform}
        components={{
          h2: ({ children }) => {
            const id = slugifyHeadingAnchor(extractNodeText(children));
            return (
              <h2
                id={id}
                className="mt-10 mb-4 scroll-mt-24 border-b border-slate-200 pb-2.5 text-xl font-bold tracking-tight text-slate-900"
              >
                {children}
              </h2>
            );
          },
          h3: ({ children }) => {
            const id = slugifyHeadingAnchor(extractNodeText(children));
            return (
              <h3
                id={id}
                className="mt-7 mb-3 scroll-mt-24 text-lg font-semibold text-slate-900"
              >
                {children}
              </h3>
            );
          },
          h4: ({ children }) => (
            <h4 className="mt-5 mb-2 text-base font-semibold text-slate-800">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="my-4 text-[15.5px] leading-[1.85] text-slate-700">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="my-4 ml-5 list-disc space-y-2 text-[15.5px] leading-[1.8] text-slate-700 marker:text-sky-700">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-4 ml-5 list-decimal space-y-2 text-[15.5px] leading-[1.8] text-slate-700 marker:font-mono marker:text-sky-700">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1 leading-[1.8]">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-slate-950">{children}</strong>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-5 rounded-r-lg border-l-2 border-sky-600 bg-sky-50/70 px-4 py-3 text-[14.5px] leading-relaxed text-slate-800">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-slate-200" />,
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left text-xs text-slate-700">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-900">
              {children}
            </thead>
          ),
          th: ({ children }) => <th className="px-3.5 py-2.5 font-semibold">{children}</th>,
          td: ({ children }) => (
            <td className="border-t border-slate-200 px-3.5 py-2.5">{children}</td>
          ),
          a: ({ href, children }) => {
            // urlTransform blanks non-whitelisted protocols (javascript:, data:, ...); render inert text.
            if (!href) return <span className="text-slate-500">{children}</span>;
            if (href?.startsWith("/blog?") || href === "/blog") {
              let qVal = "";
              try {
                const parsed = new URL(href, "https://example.local");
                qVal = parsed.searchParams.get("q") || "";
              } catch {
                qVal = "";
              }
              if (!qVal && href.startsWith("/blog?q=")) {
                qVal = decodeURIComponent(href.slice("/blog?q=".length).split("&")[0] || "");
              }
              if (!qVal) {
                return (
                  <button
                    type="button"
                    onClick={() => onNavigatePage("blog")}
                    className="inline-flex items-center gap-0.5 text-sky-700 underline decoration-sky-400 underline-offset-4 hover:text-sky-900 cursor-pointer"
                  >
                    {children}
                    <ArrowUpRight className="inline h-3 w-3" />
                  </button>
                );
              }
              return (
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      const qs = `q=${encodeURIComponent(qVal)}`;
                      window.history.pushState(null, "", `/blog?${qs}`);
                      writeStoredBlogHubSearch(qs);
                    }
                    onNavigatePage("blog");
                  }}
                  className="inline-flex items-center gap-0.5 border-b border-dashed border-emerald-600 text-emerald-700 hover:text-emerald-900 cursor-pointer"
                  title={`在专栏检索「${qVal}」相关文章`}
                >
                  {children}
                  <ArrowUpRight className="inline h-3 w-3" />
                </button>
              );
            }
            if (href?.startsWith("/concepts/")) {
              const targetSlug = decodeURIComponent(href.slice("/concepts/".length).split(/[?#]/)[0] || "");
              const concept = BLOG_CONCEPTS.find((c) => c.slug === targetSlug);
              return (
                <span className="group relative inline-block">
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        window.history.pushState(null, "", `/concepts/${encodeURIComponent(targetSlug)}`);
                      }
                      onNavigatePage("concepts");
                    }}
                    className="inline-flex items-center gap-0.5 border-b border-dashed border-sky-600 text-sky-800 hover:text-sky-950 cursor-pointer"
                  >
                    {children}
                  </button>
                  {concept && (
                    <span
                      role="tooltip"
                      className="pointer-events-none invisible absolute bottom-full left-0 z-30 mb-2 w-72 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs leading-relaxed text-slate-700 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100"
                    >
                      <span className="block font-semibold text-slate-900">{concept.term}</span>
                      <span className="mt-1 block text-slate-600">{concept.summary}</span>
                      <span className="mt-1.5 block rounded bg-amber-50 px-2 py-1 text-[11px] text-amber-900">
                        适用边界：{concept.boundary}
                      </span>
                    </span>
                  )}
                </span>
              );
            }
            if (href?.startsWith("/blog/")) {
              const rawPath = href.slice("/blog/".length).split(/[?#]/)[0] || "";
              const targetSlug = decodeURIComponent(rawPath).replace(/\.md$/i, "");
              if (!targetSlug) {
                return <span className="text-slate-500">{children}</span>;
              }
              return (
                <button
                  type="button"
                  onClick={() => onOpenPostBySlug(targetSlug)}
                  className="inline-flex items-center gap-0.5 text-sky-700 underline decoration-sky-400 underline-offset-4 hover:text-sky-900 cursor-pointer"
                >
                  {children}
                  <ArrowUpRight className="inline h-3 w-3" />
                </button>
              );
            }
            return (
              <a
                href={href}
                target={href?.startsWith("http") ? "_blank" : undefined}
                rel={href?.startsWith("http") ? "noreferrer" : undefined}
                className="text-sky-700 underline underline-offset-4 hover:text-sky-900"
              >
                {children}
              </a>
            );
          },
          pre: ({ children }) => {
            const onlyChild = Children.count(children) === 1 ? Children.only(children) : children;
            if (isExplorableElement(onlyChild)) {
              return onlyChild;
            }

            const rawText = extractNodeText(children);
            return <CopyableCodeBlock rawText={rawText}>{children}</CopyableCodeBlock>;
          },
          code: ({ className, children }) => {
            const isBlock = Boolean(className);
            if (isBlock) {
              const lang = parseFenceLanguage(className);
              if (lang) {
                const explorable = renderExplorableFence(lang, String(children));
                if (explorable) return explorable;
              }
              return <code className={className}>{children}</code>;
            }
            return (
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-sky-800">
                {children}
              </code>
            );
          },
        }}
      >
        {renderedMarkdown}
      </ReactMarkdown>
    </div>
  );
}