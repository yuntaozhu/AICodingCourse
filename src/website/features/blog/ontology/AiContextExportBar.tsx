import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink, Sparkles } from "lucide-react";
import {
  compileOntologyToAiMarkdown,
  estimateTokenCount,
} from "@/data/ontology/compiler";
import type { KnowledgeOntology } from "@/data/ontology/schema";

interface AiContextExportBarProps {
  ontology: KnowledgeOntology;
  title: string;
  slug: string;
}

/**
 * AI 原生导出栏：一键复制含 Mermaid 拓扑与认知状态台账的高密度 Markdown，并附带 Token 估算与 .md 原文入口。
 */
export default function AiContextExportBar({
  ontology,
  title,
  slug,
}: AiContextExportBarProps) {
  const [copied, setCopied] = useState(false);

  const aiMarkdown = useMemo(
    () => compileOntologyToAiMarkdown(ontology, title),
    [ontology, title]
  );
  const tokenEstimate = useMemo(
    () => estimateTokenCount(aiMarkdown),
    [aiMarkdown]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(aiMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* ignore clipboard error */
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-2.5 text-xs">
      <div className="flex items-center gap-2 text-slate-700">
        <Sparkles className="h-4 w-4 text-sky-600 shrink-0" />
        <span className="font-semibold text-slate-900">AI 原生知识包</span>
        <span className="hidden sm:inline text-slate-500">
          含 Mermaid 拓扑、认知状态台账与场景边界
        </span>
        <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[11px] text-slate-600 border border-slate-200">
          约 {tokenEstimate} tokens
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 font-medium text-white hover:bg-sky-700 transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>已复制 AI 上下文</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>复制高密度 Markdown</span>
            </>
          )}
        </button>

        <a
          href={`/blog/${encodeURIComponent(slug)}.md`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <span>.md 原文</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
