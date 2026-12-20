import { useState } from "react";
import { ChevronDown, ChevronRight, Network } from "lucide-react";
import type { BlogHeadingTocItem } from "@/data/blogSeoAndImport";

interface BlogArticleMindmapProps {
  title: string;
  headings: BlogHeadingTocItem[];
  onJumpToHeading: (id: string) => void;
}

/** Markmap 风格文章结构思维导图（按 H2/H3 标题树折叠与跳转） */
export default function BlogArticleMindmap({
  title,
  headings,
  onJumpToHeading,
}: BlogArticleMindmapProps) {
  const [open, setOpen] = useState(false);

  const topHeadings = headings.filter((h) => h.level === 2);
  if (topHeadings.length < 2) return null;

  const grouped = topHeadings.map((h2, idx) => {
    const startIdx = headings.indexOf(h2);
    const nextH2 = topHeadings[idx + 1];
    const endIdx = nextH2 ? headings.indexOf(nextH2) : headings.length;
    const children = headings.slice(startIdx + 1, endIdx).filter((h) => h.level === 3);
    return { h2, children };
  });

  return (
    <section
      aria-label="文章结构思维导图"
      className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 text-left font-semibold text-slate-800 cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5">
          <Network className="h-3.5 w-3.5 text-sky-700" />
          文章结构导图（Markmap 视图 · {topHeadings.length} 个章节）
        </span>
        {open ? (
          <ChevronDown className="h-4 w-4 text-slate-500" />
        ) : (
          <ChevronRight className="h-4 w-4 text-slate-500" />
        )}
      </button>

      {open && (
        <div className="mt-3 border-t border-slate-200 pt-3">
          <div className="mb-2.5 inline-block rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 font-semibold text-sky-900">
            {title}
          </div>
          <div className="ml-3 border-l-2 border-sky-200 pl-4 space-y-2.5">
            {grouped.map(({ h2, children }) => (
              <div key={h2.id} className="relative">
                <button
                  type="button"
                  onClick={() => onJumpToHeading(h2.id)}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-left font-medium text-slate-800 hover:border-sky-400 hover:text-sky-800 cursor-pointer"
                >
                  {h2.text}
                </button>
                {children.length > 0 && (
                  <div className="ml-4 mt-1.5 flex flex-wrap gap-1.5 border-l border-slate-200 pl-3">
                    {children.map((h3) => (
                      <button
                        key={h3.id}
                        type="button"
                        onClick={() => onJumpToHeading(h3.id)}
                        className="rounded bg-white px-2 py-0.5 text-[11px] text-slate-600 border border-slate-200 hover:border-sky-300 hover:text-sky-700 cursor-pointer"
                      >
                        {h3.text}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
