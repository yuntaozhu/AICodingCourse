import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";

export type TerminalLineTone = "cmd" | "info" | "pass" | "fail" | "warn" | "muted";

export interface TerminalLine {
  text: string;
  tone?: TerminalLineTone;
}

const TONE_CLASS: Record<TerminalLineTone, string> = {
  cmd: "text-cyan-300",
  info: "text-slate-200",
  pass: "text-emerald-300",
  fail: "text-rose-300",
  warn: "text-amber-300",
  muted: "text-slate-500",
};

interface SlideTerminalReplayProps {
  title: string;
  lines: TerminalLine[];
  /** 每行出现间隔（毫秒） */
  intervalMs?: number;
  autoPlay?: boolean;
  height?: number;
  className?: string;
}

/**
 * 终端输出逐行回放：讲师可播放、暂停或单步，演示测试由红变绿、报错出现与消失的过程。
 */
export default function SlideTerminalReplay({
  title,
  lines,
  intervalMs = 650,
  autoPlay = false,
  height = 220,
  className = "",
}: SlideTerminalReplayProps) {
  const [shown, setShown] = useState(autoPlay ? 0 : lines.length);
  const [playing, setPlaying] = useState(autoPlay);
  const isPlaying = playing && shown < lines.length;

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => {
      setShown((n) => {
        const next = n + 1;
        if (next >= lines.length) setPlaying(false);
        return next;
      });
    }, intervalMs);
    return () => clearTimeout(t);
  }, [isPlaying, shown, lines.length, intervalMs]);

  const btn =
    "inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-white/10 cursor-pointer";

  return (
    <div className={`rounded-xl border border-white/15 bg-[#05070d] overflow-hidden ${className}`}>
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-1.5">
        <div className="flex items-center gap-2">
          <span className="flex gap-1">
            <i className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <i className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <i className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </span>
          <span className="text-[11px] font-mono text-slate-300">{title}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className={btn}
            onClick={() => {
              if (shown >= lines.length) setShown(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? "暂停" : "回放"}
          </button>
          <button
            type="button"
            className={btn}
            onClick={() => {
              setPlaying(false);
              setShown((n) => (n >= lines.length ? 1 : n + 1));
            }}
          >
            <StepForward className="h-3 w-3" />
            单步
          </button>
          <button
            type="button"
            className={btn}
            onClick={() => {
              setPlaying(false);
              setShown(0);
            }}
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>
      <div className="px-3 py-2 font-mono text-[12px] leading-relaxed overflow-y-auto" style={{ height }}>
        {lines.slice(0, shown).map((line, i) => (
          <motion.div
            key={`${i}-${line.text}`}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.18 }}
            className={`whitespace-pre-wrap ${TONE_CLASS[line.tone ?? "info"]}`}
          >
            {line.tone === "cmd" ? `$ ${line.text}` : line.text}
          </motion.div>
        ))}
        {shown < lines.length && <span className="inline-block h-3.5 w-2 animate-pulse bg-slate-300/70" />}
      </div>
    </div>
  );
}
