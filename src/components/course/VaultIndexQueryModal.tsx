import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink, FileText, Search, X } from "lucide-react";
import type { PersonalVaultItem } from "@/data/personalVaultStore";
import { queryPersonalVault } from "@/data/vaultQuery";

interface VaultIndexQueryModalProps {
  open: boolean;
  items: PersonalVaultItem[];
  onClose: () => void;
  onOpenItem: (id: string) => void;
}

export default function VaultIndexQueryModal({
  open,
  items,
  onClose,
  onOpenItem,
}: VaultIndexQueryModalProps) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"query" | "index">("query");
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const result = useMemo(() => queryPersonalVault(items, query), [items, query]);

  if (!open) return null;

  const handleCopyPrompt = async () => {
    if (!result.groundedContextPrompt) return;
    try {
      await navigator.clipboard.writeText(result.groundedContextPrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="知识库索引检索与问答"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-sky-600" />
            <h2 className="text-sm font-bold text-slate-900">
              索引检索与上下文打包（Query）
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setTab("query")}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  tab === "query" ? "bg-white text-sky-700 shadow-xs" : "text-slate-600"
                }`}
              >
                关键词检索
              </button>
              <button
                type="button"
                onClick={() => setTab("index")}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  tab === "index" ? "bg-white text-sky-700 shadow-xs" : "text-slate-600"
                }`}
              >
                预览 wiki/INDEX.md
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {tab === "query" ? (
          <div className="p-5 space-y-4 overflow-y-auto flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="输入问题或关键词，例如：GEO 幻觉 敏感性分析 M2"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <button
                type="button"
                disabled={!result.groundedContextPrompt}
                onClick={() => void handleCopyPrompt()}
                className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPrompt ? "已复制带引用上下文" : "复制 AI 问答上下文"}</span>
              </button>
            </div>

            {!query.trim() ? (
              <div className="p-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 text-xs text-slate-600 leading-relaxed">
                输入关键词后，系统会零 Token 消耗检索标题、标签、个人批注与来源快照，并自动生成带 <code className="font-mono">[[笔记标题]]</code> 引用约束的 AI 问答上下文包，可直接粘贴到 Cursor / Claude Code 中提问。
              </div>
            ) : result.hits.length === 0 ? (
              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-600">
                未找到与「{query.trim()}」匹配的笔记。可以尝试更短的关键词，或通过「网页剪藏」补充新资料。
              </div>
            ) : (
              <div className="space-y-2.5">
                {result.hits.map((hit) => (
                  <div
                    key={hit.item.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-sky-300 transition-colors space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 font-mono text-[11px] shrink-0">
                          {hit.item.moduleCode || "General"}
                        </span>
                        <span className="font-bold text-slate-900 truncate">{hit.item.title}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] text-slate-500">
                          命中：{hit.matchedFields.join(" / ")}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onOpenItem(hit.item.id);
                            onClose();
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-slate-700 font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>打开</span>
                        </button>
                      </div>
                    </div>
                    {hit.snippet && (
                      <p className="text-slate-600 leading-relaxed">{hit.snippet}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="p-5 overflow-y-auto flex-1 space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <FileText className="w-3.5 h-3.5 text-violet-600" />
              <span>确定性编译生成的 `wiki/INDEX.md` 全局目录预览</span>
            </div>
            <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap">
              {result.indexPreview}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
