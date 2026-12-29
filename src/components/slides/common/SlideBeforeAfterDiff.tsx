import { AlertOctagon, CheckCircle2, Terminal } from "lucide-react";

interface SlideBeforeAfterDiffProps {
  badTitle: string;
  badCode: string;
  goodTitle: string;
  goodCode: string;
  terminalCommand: string;
  terminalResult: string;
}

/**
 * 红绿代码对照解剖台：左红翻车现场 vs 右绿护栏修复 + 底部客观终端退出码。
 */
export default function SlideBeforeAfterDiff({
  badTitle,
  badCode,
  goodTitle,
  goodCode,
  terminalCommand,
  terminalResult,
}: SlideBeforeAfterDiffProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/20 p-3.5 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-rose-300">
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>{badTitle}</span>
          </div>
          <pre className="text-[11px] font-mono leading-relaxed text-rose-100/95 overflow-x-auto bg-black/40 rounded-lg p-2.5">
            {badCode.trimEnd()}
          </pre>
        </div>

        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-3.5 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{goodTitle}</span>
          </div>
          <pre className="text-[11px] font-mono leading-relaxed text-emerald-100/95 overflow-x-auto bg-black/40 rounded-lg p-2.5">
            {goodCode.trimEnd()}
          </pre>
        </div>
      </div>

      <div className="rounded-xl border border-cyan-500/30 bg-black/75 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="inline-flex items-center gap-2 text-cyan-300">
          <Terminal className="w-3.5 h-3.5 shrink-0" />
          <span>$ {terminalCommand}</span>
        </div>
        <span className="text-emerald-300 font-semibold">{terminalResult}</span>
      </div>
    </div>
  );
}
