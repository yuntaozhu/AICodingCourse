import { useState } from "react";
import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";

export interface BugChoice {
  id: "A" | "B" | "C";
  label: string;
  isBug: boolean;
}

interface SlideSpotTheBugProps {
  topic: string;
  code: string;
  choices: BugChoice[];
  explanation: string;
  fixHint: string;
}

/**
 * 课堂盲猜挑刺组件：先让学生投票找出隐藏漏洞，再点击揭晓爆炸点。
 */
export default function SlideSpotTheBug({
  topic,
  code,
  choices,
  explanation,
  fixHint,
}: SlideSpotTheBugProps) {
  const [picked, setPicked] = useState<"A" | "B" | "C" | null>(null);
  const [revealed, setRevealed] = useState(false);

  const lines = code.trimEnd().split("\n");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <div className="lg:col-span-7 rounded-xl border border-amber-500/35 bg-slate-950/95 p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
          <span className="text-xs font-mono text-amber-300 font-semibold">
            课堂盲猜：{topic}
          </span>
          <span className="text-[11px] font-mono text-slate-400">找出必翻车的那一处</span>
        </div>
        <pre className="text-[12px] font-mono leading-relaxed text-slate-200 overflow-x-auto py-2.5">
          {lines.map((line, idx) => (
            <div key={idx} className="flex gap-3">
              <span className="text-slate-600 select-none w-5 text-right">{idx + 1}</span>
              <span>{line}</span>
            </div>
          ))}
        </pre>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-300">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>先选出你的判断：</span>
          </div>
          {choices.map((c) => {
            const isPicked = picked === c.id;
            const showRight = revealed && c.isBug;
            const showWrong = revealed && isPicked && !c.isBug;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setPicked(c.id);
                  setRevealed(true);
                }}
                className={`w-full text-left rounded-xl border px-3 py-2.5 text-xs transition-colors cursor-pointer ${
                  showRight
                    ? "border-emerald-400 bg-emerald-500/20 text-white"
                    : showWrong
                      ? "border-rose-400 bg-rose-500/20 text-rose-100"
                      : isPicked
                        ? "border-cyan-400 bg-cyan-500/15 text-white"
                        : "border-white/15 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]"
                }`}
              >
                <span className="font-mono font-bold mr-2 text-cyan-300">{c.id}.</span>
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>

        {revealed ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 space-y-1.5 text-xs">
            <div className="inline-flex items-center gap-1 font-bold text-rose-300">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>翻车根因揭晓</span>
            </div>
            <p className="text-slate-200 leading-relaxed">{explanation}</p>
            <div className="inline-flex items-center gap-1 text-emerald-300 font-medium pt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{fixHint}</span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="rounded-xl border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 py-2 text-xs font-semibold text-amber-200 cursor-pointer"
          >
            直接揭晓翻车根因
          </button>
        )}
      </div>
    </div>
  );
}
