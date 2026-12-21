import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, FileText, Package, Search, X } from "lucide-react";
import { BLOG_CONCEPTS } from "@/data/blogConcepts";
import { getPublishedBlogSummaries } from "@/data/blogLoader";
import { BLOG_PACKS } from "@/data/blogPacks";
import { useWebsiteActions } from "@/website/shell/websiteActionsCore";

interface BlogQuickSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export default function BlogQuickSearchModal({ open, onClose }: BlogQuickSearchModalProps) {
  const { openBlogPost, navigatePage } = useWebsiteActions();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      setQuery("");
      inputRef.current?.focus();
    }, 30);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const summaries = useMemo(() => getPublishedBlogSummaries(), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        posts: summaries.slice(0, 6),
        concepts: BLOG_CONCEPTS.slice(0, 4),
        packs: BLOG_PACKS.slice(0, 3),
      };
    }

    const terms = q.split(/\s+/).filter(Boolean);
    const scoredPosts = summaries
      .map((p) => {
        const title = p.title.toLowerCase();
        const geo = (p.geoDirectAnswer || "").toLowerCase();
        const summary = p.summary.toLowerCase();
        const tags = p.tags.join(" ").toLowerCase();
        let score = 0;
        for (const t of terms) {
          if (title.includes(t)) score += 6;
          if (tags.includes(t)) score += 4;
          if (geo.includes(t)) score += 3;
          if (summary.includes(t)) score += 2;
        }
        return { post: p, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((item) => item.post);

    const concepts = BLOG_CONCEPTS.filter((c) =>
      `${c.term} ${c.aliases.join(" ")} ${c.summary}`.toLowerCase().includes(q)
    ).slice(0, 4);

    const packs = BLOG_PACKS.filter((pk) =>
      `${pk.title} ${pk.summary} ${pk.hosts.join(" ")}`.toLowerCase().includes(q)
    ).slice(0, 4);

    return { posts: scoredPosts, concepts, packs };
  }, [query, summaries]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全局专栏与概念检索"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 px-4 pt-16 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索专栏文章、GEO 结论、核心概念或可挂载经验包…"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {results.posts.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold text-slate-400">
                专栏文章（{results.posts.length}）
              </div>
              <div className="space-y-1">
                {results.posts.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => {
                      onClose();
                      openBlogPost(p.slug, false);
                    }}
                    className="flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left hover:bg-sky-50/70 cursor-pointer"
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-900">{p.title}</div>
                      <div className="truncate text-xs text-slate-500">
                        {p.series || "专栏"} · {p.readingMinutes} 分钟 · {p.geoDirectAnswer || p.summary}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.concepts.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold text-slate-400">
                核心概念词库（{results.concepts.length}）
              </div>
              <div className="space-y-1">
                {results.concepts.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => {
                      onClose();
                      if (typeof window !== "undefined") {
                        window.history.pushState(null, "", `/concepts/${encodeURIComponent(c.slug)}`);
                      }
                      navigatePage("concepts");
                    }}
                    className="flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left hover:bg-emerald-50/70 cursor-pointer"
                  >
                    <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-900">{c.term}</div>
                      <div className="truncate text-xs text-slate-500">{c.summary}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.packs.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold text-slate-400">
                可挂载经验包（{results.packs.length}）
              </div>
              <div className="space-y-1">
                {results.packs.map((pk) => (
                  <button
                    key={pk.slug}
                    type="button"
                    onClick={() => {
                      onClose();
                      if (typeof window !== "undefined") {
                        window.history.pushState(null, "", `/packs/${encodeURIComponent(pk.slug)}`);
                      }
                      navigatePage("packs");
                    }}
                    className="flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left hover:bg-amber-50/70 cursor-pointer"
                  >
                    <Package className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-900">{pk.title}</div>
                      <div className="truncate text-xs text-slate-500">{pk.summary}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.posts.length === 0 &&
            results.concepts.length === 0 &&
            results.packs.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-500">
                未找到匹配文章或概念，试试换一个工程关键词。
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
