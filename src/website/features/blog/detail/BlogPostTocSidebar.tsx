import { ListTree } from "lucide-react";
import type { BlogHeadingTocItem } from "@/data/blogSeoAndImport";

interface BlogPostTocSidebarProps {
  readingProgress: number;
  hasGeoDirectAnswer: boolean;
  toc: BlogHeadingTocItem[];
  activeHeadingId: string;
  faqCount: number;
  backlinksCount: number;
  isObsidian?: boolean;
}

export default function BlogPostTocSidebar({
  readingProgress,
  hasGeoDirectAnswer,
  toc,
  activeHeadingId,
  faqCount,
  backlinksCount,
  isObsidian = false,
}: BlogPostTocSidebarProps) {
  return (
    <aside className="hidden xl:block sticky top-28 space-y-4">
      <div
        className={`rounded-xl border p-3.5 shadow-sm transition-colors ${
          isObsidian
            ? "border-white/12 bg-[#0B0D14] text-slate-200"
            : "border-slate-200 bg-white text-slate-900"
        }`}
      >
        <div
          className={`flex items-center justify-between text-[11px] font-mono uppercase tracking-wider ${
            isObsidian ? "text-slate-400" : "text-slate-500"
          }`}
        >
          <span className={`inline-flex items-center gap-1.5 font-semibold ${isObsidian ? "text-[#bef264]" : "text-sky-700"}`}>
            <ListTree className="h-3.5 w-3.5" />
            文章导航
          </span>
          <span className="tabular-nums">{readingProgress}%</span>
        </div>

        <nav className="mt-3 space-y-1 text-xs">
          {hasGeoDirectAnswer && (
            <a
              href="#geo-direct-answer"
              className="block rounded px-2 py-1 text-emerald-700 font-medium hover:bg-slate-50"
            >
              核心结论速览 (GEO)
            </a>
          )}
          {toc.map((item) => {
            const isActive = activeHeadingId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(item.id)?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
                className={`block rounded px-2 py-1 transition-colors ${
                  item.level === 3 ? "pl-4 text-[11px]" : "font-medium"
                } ${
                  isActive
                    ? "bg-sky-50 text-sky-700 font-semibold"
                    : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
                }`}
              >
                {item.text}
              </a>
            );
          })}
          {faqCount > 0 && (
            <a
              href="#faq-section"
              className="block rounded px-2 py-1 text-slate-600 hover:text-slate-950"
            >
              常见问题 FAQ ({faqCount})
            </a>
          )}
          {backlinksCount > 0 && (
            <a
              href="#backlinks-network"
              className="block rounded px-2 py-1 text-slate-600 hover:text-slate-950"
            >
              双向链接网络 ({backlinksCount})
            </a>
          )}
        </nav>
      </div>
    </aside>
  );
}
