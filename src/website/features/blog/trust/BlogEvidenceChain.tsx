import { BookOpen, ExternalLink, FileWarning, FlaskConical, GitBranch, Image, ScrollText } from "lucide-react";
import type { BlogEvidenceChainItem, BlogEvidenceType } from "@/data/blogPosts";

const TYPE_META: Record<
  BlogEvidenceType,
  { label: string; icon: typeof FlaskConical }
> = {
  data: { label: "数据", icon: FlaskConical },
  repo: { label: "仓库/源码", icon: GitBranch },
  screenshot: { label: "截图", icon: Image },
  failure_log: { label: "失败记录", icon: FileWarning },
  paper: { label: "文献", icon: ScrollText },
  case_study: { label: "案例研究", icon: BookOpen },
};

interface BlogEvidenceChainProps {
  items?: BlogEvidenceChainItem[];
  compact?: boolean;
}

/** 「作者在场」证据链：用可核验材料证明人类修订，替代逐篇 AI 角标。 */
export default function BlogEvidenceChain({ items, compact = false }: BlogEvidenceChainProps) {
  const list = (items || []).filter((i) => i.label.trim().length >= 1);
  if (list.length === 0) return null;

  return (
    <section
      aria-label="作者在场证据链"
      className={
        compact
          ? "rounded-lg border border-slate-200 bg-slate-50/80 p-4"
          : "mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6"
      }
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
        <h2 className="text-base font-bold text-slate-900">作者在场 · 证据链</h2>
        <a
          href="/colophon"
          className="text-xs font-medium text-sky-700 hover:underline"
          onClick={(e) => {
            e.preventDefault();
            window.dispatchEvent(
              new CustomEvent("app:navigate-page", { detail: { page: "colophon" } })
            );
          }}
        >
          方法与溯源 → /colophon
        </a>
      </div>
      <ul className="mt-4 space-y-3">
        {list.map((item, idx) => {
          const meta = TYPE_META[item.type] || TYPE_META.data;
          const Icon = meta.icon;
          return (
            <li
              key={`${item.type}-${idx}-${item.label}`}
              className="flex gap-3 rounded-lg border border-slate-200 bg-white p-3"
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wide text-slate-500">
                    {meta.label}
                  </span>
                  <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                </div>
                {item.note ? (
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.note}</p>
                ) : null}
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    打开证据
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
