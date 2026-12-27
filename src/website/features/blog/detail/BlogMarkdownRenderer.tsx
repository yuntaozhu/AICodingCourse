import {
  Children,
  Suspense,
  isValidElement,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import ReactMarkdown from "react-markdown";
import { safeMarkdownUrlTransform } from "@/lib/safeMarkdownUrl";
import { ArrowUpRight, Copy, ZoomIn } from "lucide-react";
import { BLOG_CONCEPTS } from "@/data/blogConcepts";
import type { BlogPostRecord } from "@/data/blogPosts";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import type { OntologyLens } from "@/website/features/blog/ontology/ontologyStore";

const OntologyProjection = lazy(
  () => import("@/website/features/blog/ontology/OntologyProjection")
);
import BlogImageLightbox, {
  type LightboxImageItem,
} from "@/website/features/blog/detail/BlogImageLightbox";
import MermaidDiagramBlock from "@/website/features/blog/detail/MermaidDiagramBlock";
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

function renderExplorableFence(
  lang: string,
  raw: string,
  ontology?: KnowledgeOntology | null,
  postTitle?: string
): ReactNode | null {
  const text = raw.replace(/\n$/, "").trim();
  if (lang === "ontology-projection" && ontology) {
    let lens: OntologyLens = "dag";
    try {
      const cfg = JSON.parse(text) as { lens?: OntologyLens };
      if (cfg.lens) lens = cfg.lens;
    } catch {
      /* default to dag */
    }
    const canonicalUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/blog/${encodeURIComponent(ontology.slug)}`
        : `/blog/${encodeURIComponent(ontology.slug)}`;
    return (
      <Suspense fallback={<div className="my-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">正在加载本体视图…</div>}>
        <OntologyProjection
          ontology={ontology}
          title={postTitle || ontology.thesis}
          canonicalUrl={canonicalUrl}
          lens={lens}
          showExportBar={false}
        />
      </Suspense>
    );
  }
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
  if (lang === "mermaid") {
    return <MermaidDiagramBlock code={text} />;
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

type MarkdownSegment =
  | { type: "markdown"; content: string }
  | { type: "table"; headers: string[]; rows: string[][] };

function splitTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isGfmSeparatorLine(line: string): boolean {
  return /^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*(?::?-{3,}:?\s*\|?)?\s*$/.test(line);
}

function splitMarkdownWithGfmTables(markdown: string): MarkdownSegment[] {
  const lines = markdown.split(/\r?\n/);
  const segments: MarkdownSegment[] = [];
  let mdBuffer: string[] = [];
  let inFence = false;

  const flushMd = () => {
    if (mdBuffer.length > 0) {
      segments.push({ type: "markdown", content: mdBuffer.join("\n") });
      mdBuffer = [];
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      mdBuffer.push(line);
      continue;
    }

    if (
      !inFence &&
      line.includes("|") &&
      i + 1 < lines.length &&
      isGfmSeparatorLine(lines[i + 1])
    ) {
      flushMd();
      const headers = splitTableCells(line);
      const rows: string[][] = [];
      i += 1;
      while (
        i + 1 < lines.length &&
        lines[i + 1].includes("|") &&
        lines[i + 1].trim() !== "" &&
        !lines[i + 1].trimStart().startsWith("```")
      ) {
        i += 1;
        rows.push(splitTableCells(lines[i]));
      }
      segments.push({ type: "table", headers, rows });
      continue;
    }

    const normalizedLine = !inFence
      ? line
          .replace(/^(\s*[-*])\s+\[ \]\s+/, "$1 ☐ ")
          .replace(/^(\s*[-*])\s+\[[xX]\]\s+/, "$1 ☑ ")
      : line;
    mdBuffer.push(normalizedLine);
  }
  flushMd();
  return segments;
}

interface BlogMarkdownRendererProps {
  markdown: string;
  allKnownPosts: BlogPostRecord[];
  unmatchedHrefBase?: string;
  isObsidian?: boolean;
  ontology?: KnowledgeOntology | null;
  postTitle?: string;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onOpenPostBySlug: (slug: string) => void;
}

export default function BlogMarkdownRenderer({
  markdown,
  allKnownPosts,
  unmatchedHrefBase = "/blog?q=",
  isObsidian = false,
  ontology = null,
  postTitle,
  onNavigatePage,
  onOpenPostBySlug,
}: BlogMarkdownRendererProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const renderedMarkdown = useMemo(
    () => preprocessWikilinks(markdown, allKnownPosts, unmatchedHrefBase),
    [markdown, allKnownPosts, unmatchedHrefBase]
  );

  const articleImages = useMemo<LightboxImageItem[]>(() => {
    const items: LightboxImageItem[] = [];
    const matches = renderedMarkdown.matchAll(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g);
    for (const m of matches) {
      items.push({ alt: m[1] || "专栏配图", src: m[2] });
    }
    return items;
  }, [renderedMarkdown]);

  const segments = useMemo(
    () => splitMarkdownWithGfmTables(renderedMarkdown),
    [renderedMarkdown]
  );

  const markdownComponents: Parameters<typeof ReactMarkdown>[0]["components"] = {
          h2: ({ children }) => {
            const id = slugifyHeadingAnchor(extractNodeText(children));
            return (
              <h2
                id={id}
                className={`mt-10 mb-4 scroll-mt-24 border-b pb-2.5 text-xl font-bold tracking-tight ${
                  isObsidian ? "border-white/15 text-white" : "border-slate-200 text-slate-900"
                }`}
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
                className={`mt-7 mb-3 scroll-mt-24 text-lg font-semibold ${
                  isObsidian ? "text-slate-100" : "text-slate-900"
                }`}
              >
                {children}
              </h3>
            );
          },
          h4: ({ children }) => (
            <h4 className={`mt-5 mb-2 text-base font-semibold ${isObsidian ? "text-slate-200" : "text-slate-800"}`}>
              {children}
            </h4>
          ),
          p: ({ node, children }) => {
            const hasImageChild = Boolean(
              node?.children?.some(
                (child) => child.type === "element" && child.tagName === "img"
              )
            );
            const cls = `my-4 text-[15.5px] leading-[1.85] ${
              isObsidian ? "text-slate-300" : "text-slate-700"
            }`;
            return hasImageChild ? <div className={cls}>{children}</div> : <p className={cls}>{children}</p>;
          },
          ul: ({ children }) => (
            <ul
              className={`my-4 ml-5 list-disc space-y-2 text-[15.5px] leading-[1.8] ${
                isObsidian ? "text-slate-300 marker:text-[#bef264]" : "text-slate-700 marker:text-sky-700"
              }`}
            >
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol
              className={`my-4 ml-5 list-decimal space-y-2 text-[15.5px] leading-[1.8] ${
                isObsidian
                  ? "text-slate-300 marker:font-mono marker:text-[#bef264]"
                  : "text-slate-700 marker:font-mono marker:text-sky-700"
              }`}
            >
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1 leading-[1.8]">{children}</li>,
          strong: ({ children }) => (
            <strong className={`font-semibold ${isObsidian ? "text-white" : "text-slate-950"}`}>{children}</strong>
          ),
          blockquote: ({ children }) => (
            <blockquote
              className={`my-5 rounded-r-lg border-l-2 px-4 py-3 text-[14.5px] leading-relaxed ${
                isObsidian
                  ? "border-[#bef264] bg-white/[0.04] text-slate-200"
                  : "border-sky-600 bg-sky-50/70 text-slate-800"
              }`}
            >
              {children}
            </blockquote>
          ),
          hr: () => <hr className={`my-8 ${isObsidian ? "border-white/15" : "border-slate-200"}`} />,
          table: ({ children }) => (
            <div
              className={`my-6 overflow-x-auto rounded-xl border ${
                isObsidian ? "border-white/15 bg-white/[0.03]" : "border-slate-200 bg-white"
              }`}
            >
              <table className={`w-full border-collapse text-left text-xs ${isObsidian ? "text-slate-300" : "text-slate-700"}`}>
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead
              className={`border-b ${
                isObsidian ? "border-white/15 bg-white/[0.06] text-white" : "border-slate-200 bg-slate-50 text-slate-900"
              }`}
            >
              {children}
            </thead>
          ),
          th: ({ children }) => <th className="px-3.5 py-2.5 font-semibold">{children}</th>,
          td: ({ children }) => (
            <td className={`border-t px-3.5 py-2.5 ${isObsidian ? "border-white/10" : "border-slate-200"}`}>{children}</td>
          ),
          img: ({ src, alt }) => {
            const safeSrc = src || "";
            const idx = articleImages.findIndex((item) => item.src === safeSrc);
            return (
              <figure className="group my-6">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx >= 0 ? idx : 0)}
                  className={`relative block w-full overflow-hidden rounded-xl border text-left transition hover:shadow-md cursor-zoom-in ${
                    isObsidian
                      ? "border-white/15 bg-slate-900/70"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <img
                    src={safeSrc}
                    alt={alt || "专栏配图"}
                    loading="lazy"
                    className="mx-auto max-h-[560px] w-full object-contain"
                  />
                  <span className="pointer-events-none absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <ZoomIn className="h-3 w-3" />
                    点击放大
                  </span>
                </button>
                {alt && (
                  <figcaption
                    className={`mt-2 text-center text-xs ${
                      isObsidian ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {alt}
                  </figcaption>
                )}
              </figure>
            );
          },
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
                      {concept.relatedModuleIds.length > 0 && (
                        <span className="mt-1.5 block text-[10px] font-mono text-sky-700">
                          跨篇关联：{concept.relatedModuleIds.join(" · ")}（点击看演化时间线）
                        </span>
                      )}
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
            if (isValidElement<{ className?: string; children?: ReactNode }>(onlyChild)) {
              const lang = parseFenceLanguage(onlyChild.props?.className);
              if (lang) {
                const explorable = renderExplorableFence(
                  lang,
                  extractNodeText(onlyChild.props?.children),
                  ontology,
                  postTitle
                );
                if (explorable) return explorable;
              }
            }

            const rawText = extractNodeText(children);
            return <CopyableCodeBlock rawText={rawText}>{children}</CopyableCodeBlock>;
          },
          code: ({ className, children }) => {
            const isBlock = Boolean(className);
            if (isBlock) {
              const lang = parseFenceLanguage(className);
              if (lang) {
                const explorable = renderExplorableFence(
                  lang,
                  String(children),
                  ontology,
                  postTitle
                );
                if (explorable) return explorable;
              }
              return <code className={className}>{children}</code>;
            }
            return (
              <code
                className={`rounded px-1.5 py-0.5 font-mono text-[0.88em] ${
                  isObsidian ? "bg-white/10 text-sky-300" : "bg-slate-100 text-sky-800"
                }`}
              >
                {children}
              </code>
            );
          },
        };

  return (
    <div className={`blog-md-body mt-8 max-w-none ${isObsidian ? "text-slate-200" : "text-slate-800"}`}>
      {lightboxIndex !== null && articleImages.length > 0 && (
        <BlogImageLightbox
          images={articleImages}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
      {segments.map((seg, segIdx) => {
        if (seg.type === "table") {
          return (
            <div
              key={`tbl-${segIdx}`}
              className={`my-6 overflow-x-auto rounded-xl border ${
                isObsidian ? "border-white/15 bg-white/[0.03]" : "border-slate-200 bg-white"
              }`}
            >
              <table
                className={`w-full border-collapse text-left text-[13px] leading-relaxed ${
                  isObsidian ? "text-slate-300" : "text-slate-700"
                }`}
              >
                <thead
                  className={`border-b ${
                    isObsidian
                      ? "border-white/15 bg-white/[0.06] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-900"
                  }`}
                >
                  <tr>
                    {seg.headers.map((header, hIdx) => (
                      <th key={hIdx} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                        <ReactMarkdown
                          urlTransform={safeMarkdownUrlTransform}
                          components={{
                            ...markdownComponents,
                            p: ({ children }) => <>{children}</>,
                          }}
                        >
                          {header}
                        </ReactMarkdown>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {seg.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {seg.headers.map((_, cIdx) => (
                        <td
                          key={cIdx}
                          className={`border-t px-3.5 py-2.5 align-top ${
                            isObsidian ? "border-white/10" : "border-slate-200"
                          }`}
                        >
                          <ReactMarkdown
                            urlTransform={safeMarkdownUrlTransform}
                            components={{
                              ...markdownComponents,
                              p: ({ children }) => <>{children}</>,
                            }}
                          >
                            {row[cIdx] ?? ""}
                          </ReactMarkdown>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return (
          <ReactMarkdown
            key={`md-${segIdx}`}
            urlTransform={safeMarkdownUrlTransform}
            components={markdownComponents}
          >
            {seg.content}
          </ReactMarkdown>
        );
      })}
    </div>
  );
}