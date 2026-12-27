import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink, FileText, Sparkles } from "lucide-react";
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

const CO_READING_PROTOCOL = [
  "",
  "---",
  "## AI 协读防总结协议（Talk-to-This-Post Seed）",
  "请严格依据上述本体概念、对比案例与适用边界与我对话：",
  "1. 不要直接帮我做平庸的五点总结；",
  "2. 先结合上面最容易踩坑的边界，向我提 1 个结合我当前项目场景的预测问题；",
  "3. 等我回答后，再用文中的反例与实际后果和我的直觉做校准；",
  "4. 若超出本文适用边界，必须明确标明「以下为通用推断」。",
].join("\n");

/**
 * 双态导出栏：主按钮「复制 AI 协读版（带防总结协议）」，次按钮「复制纯净笔记版（适合 Obsidian/Notion）」。
 */
export default function AiContextExportBar({
  ontology,
  title,
  slug,
}: AiContextExportBarProps) {
  const [copiedMode, setCopiedMode] = useState<"ai" | "pure" | null>(null);

  const pureMarkdown = useMemo(
    () => compileOntologyToAiMarkdown(ontology, title),
    [ontology, title]
  );
  const aiSeedMarkdown = useMemo(
    () => `${pureMarkdown}\n${CO_READING_PROTOCOL}`,
    [pureMarkdown]
  );
  const tokenEstimate = useMemo(
    () => estimateTokenCount(aiSeedMarkdown),
    [aiSeedMarkdown]
  );

  const handleCopy = async (mode: "ai" | "pure") => {
    try {
      const payload = mode === "ai" ? aiSeedMarkdown : pureMarkdown;
      await navigator.clipboard.writeText(payload);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 2200);
    } catch {
      /* ignore clipboard error */
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-2.5 text-xs">
      <div className="flex items-center gap-2 text-slate-700">
        <Sparkles className="h-4 w-4 text-sky-600 shrink-0" />
        <span className="font-semibold text-slate-900">AI 协读与笔记导出</span>
        <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[11px] text-slate-600 border border-slate-200">
          约 {tokenEstimate} tokens
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleCopy("ai")}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 font-medium text-white hover:bg-sky-700 transition-colors cursor-pointer"
        >
          {copiedMode === "ai" ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>已复制 AI 协读版</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>复制 AI 协读版</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleCopy("pure")}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          title="不含 AI 协读指令，适合直接存入 Obsidian 或 Notion"
        >
          {copiedMode === "pure" ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>已复制纯净笔记</span>
            </>
          ) : (
            <>
              <FileText className="h-3.5 w-3.5 text-slate-500" />
              <span>复制纯净笔记版</span>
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
