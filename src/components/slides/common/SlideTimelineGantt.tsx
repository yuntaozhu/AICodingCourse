import { useEffect, useRef, useState } from "react";
import * as Plot from "@observablehq/plot";

export interface GanttTask {
  lane: string;
  label: string;
  start: number;
  end: number;
  tone?: "normal" | "danger" | "good";
}

export interface GanttScenario {
  name: string;
  tasks: GanttTask[];
}

interface SlideTimelineGanttProps {
  title: string;
  scenarios: GanttScenario[];
  unit?: string;
  height?: number;
  className?: string;
}

const TONE_FILL = { normal: "#38bdf8", danger: "#fb7185", good: "#34d399" } as const;

/**
 * 甘特时间线：可在多个方案之间切换（如串行 vs 并行、团队 vs 个人），直观比较总用时。
 */
export default function SlideTimelineGantt({
  title,
  scenarios,
  unit = "小时",
  height = 190,
  className = "",
}: SlideTimelineGanttProps) {
  const [idx, setIdx] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);
  const maxEnd = Math.max(...scenarios.flatMap((s) => s.tasks.map((t) => t.end)));
  const scenario = scenarios[idx];
  const total = Math.max(...scenario.tasks.map((t) => t.end)) - Math.min(...scenario.tasks.map((t) => t.start));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";
    const lanes = [...new Set(scenarios.flatMap((s) => s.tasks.map((t) => t.lane)))];
    const chart = Plot.plot({
      width: 560,
      height,
      marginLeft: 110,
      marginBottom: 30,
      style: { background: "transparent", color: "#cbd5e1", fontSize: "11px" },
      x: { domain: [0, maxEnd], grid: true, label: unit },
      y: { domain: lanes, label: null },
      marks: [
        Plot.barX(scenario.tasks, {
          x1: "start",
          x2: "end",
          y: "lane",
          fill: (d: GanttTask) => TONE_FILL[d.tone ?? "normal"],
          rx: 4,
          insetTop: 4,
          insetBottom: 4,
        }),
        Plot.text(scenario.tasks, {
          x: (d: GanttTask) => (d.start + d.end) / 2,
          y: "lane",
          text: "label",
          fill: "#0b1020",
          fontSize: 10.5,
          fontWeight: 700,
        }),
      ],
    });
    el.appendChild(chart);
    return () => chart.remove();
  }, [scenario, scenarios, maxEnd, unit, height]);

  return (
    <div className={`rounded-xl border border-white/15 bg-[#060913] p-3.5 space-y-2 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-mono font-semibold text-sky-300">{title}</div>
        <div className="flex items-center gap-1.5">
          {scenarios.map((s, i) => (
            <button
              key={s.name}
              type="button"
              onClick={() => setIdx(i)}
              className={`rounded-md border px-2 py-0.5 text-[11px] cursor-pointer ${
                i === idx
                  ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
                  : "border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>
      <div ref={ref} className="w-full overflow-hidden [&_svg]:w-full [&_svg]:h-auto" role="img" aria-label={title} />
      <div className="text-xs text-slate-300">
        {scenario.name}总用时：<span className="font-mono font-bold text-white">{total}</span> {unit}
      </div>
    </div>
  );
}
