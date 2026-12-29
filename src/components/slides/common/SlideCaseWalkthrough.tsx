import { useState, type ReactNode } from "react";
import { AlertTriangle, Check, Copy, FolderGit2, Sparkles, Terminal } from "lucide-react";

interface SlideCaseWalkthroughProps {
  moduleCode: string;
  pillarLabel: string;
  conceptId?: string;
  caseTitle: string;
  debateQuestion: string;
  pitfall: string;
  steps: string[];
  deliverable: string;
  verifyCommand: string;
  starterPackMarkdown: string;
  visual?: ReactNode;
}

/**
 * 全站 14 模块统一的「本课前沿开发案例与实际产出页」，自带一键复制本地启动包 (.md)。
 */
export default function SlideCaseWalkthrough({
  moduleCode,
  pillarLabel,
  conceptId,
  caseTitle,
  debateQuestion,
  pitfall,
  steps,
  deliverable,
  verifyCommand,
  starterPackMarkdown,
  visual,
}: SlideCaseWalkthroughProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(starterPackMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-[11px] font-mono text-cyan-200">
            {moduleCode} 实操案例 · {pillarLabel}
          </span>
          {conceptId && (
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-[11px] font-mono text-indigo-200">
              {conceptId}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 hover:bg-emerald-500/30 px-3 py-1.5 text-xs font-semibold text-emerald-200 cursor-pointer transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? "已复制启动包 (.md)" : "复制本案启动包 (.md)"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        <div className={`${visual ? "lg:col-span-6" : "lg:col-span-12"} space-y-2.5 text-xs`}>
          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-3">
            <div className="text-sm font-bold text-white">{caseTitle}</div>
            <div className="inline-flex items-center gap-1 text-cyan-300 mt-1">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>探讨议题：{debateQuestion}</span>
            </div>
          </div>

          <div className="rounded-xl border border-rose-500/35 bg-rose-950/20 p-3">
            <div className="inline-flex items-center gap-1 font-mono text-[11px] text-rose-300 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>必抓翻车靶点</span>
            </div>
            <p className="text-slate-200 mt-1 leading-relaxed">{pitfall}</p>
          </div>

          <div className="rounded-xl border border-white/15 bg-white/[0.03] p-3 space-y-1">
            <div className="font-mono text-[11px] text-cyan-300 font-semibold">3 步本地跟跑</div>
            {steps.map((s, i) => (
              <div key={s} className="text-slate-200">
                <span className="font-mono text-cyan-400 mr-1.5">0{i + 1}.</span>
                <span>{s}</span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3 space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-300 font-semibold">
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>下课带走产出：{deliverable}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-200 bg-black/50 rounded-md px-2.5 py-1 w-full">
              <Terminal className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">{verifyCommand}</span>
            </div>
          </div>
        </div>

        {visual && <div className="lg:col-span-6 flex flex-col justify-center">{visual}</div>}
      </div>
    </div>
  );
}
