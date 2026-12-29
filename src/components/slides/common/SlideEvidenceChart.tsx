import { useEffect, useRef } from "react";
import * as Plot from "@observablehq/plot";

export interface SlideBarDatum {
  label: string;
  value: number;
  group: "positive" | "negative" | "neutral";
}

interface SlideEvidenceChartProps {
  title: string;
  subtitle?: string;
  data: SlideBarDatum[];
  unit?: string;
  height?: number;
  className?: string;
}

const GROUP_COLOR: Record<SlideBarDatum["group"], string> = {
  positive: "#34d399",
  negative: "#fb7185",
  neutral: "#38bdf8",
};

/**
 * 复用 @observablehq/plot 的暗色幻灯片实证数据图（支持正负双向发散条形图）。
 */
export default function SlideEvidenceChart({
  title,
  subtitle,
  data,
  unit = "%",
  height = 175,
  className = "",
}: SlideEvidenceChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || data.length === 0) return;
    el.innerHTML = "";

    const minVal = Math.min(...data.map((d) => d.value), 0);
    const maxVal = Math.max(...data.map((d) => d.value), 1);
    const chart = Plot.plot({
      width: 520,
      height,
      marginLeft: 168,
      marginRight: 52,
      marginTop: 14,
      marginBottom: 28,
      style: {
        background: "transparent",
        color: "#cbd5e1",
        fontSize: "11px",
      },
      x: {
        grid: true,
        label: unit,
        domain: minVal < 0 ? [minVal * 1.25, Math.max(10, maxVal * 1.18)] : [0, maxVal * 1.18],
      },
      y: {
        label: null,
      },
      marks: [
        Plot.ruleX([0], { stroke: "#475569", strokeWidth: 1.5 }),
        Plot.barX(data, {
          x: "value",
          y: "label",
          fill: (d: SlideBarDatum) => GROUP_COLOR[d.group],
          rx: 4,
        }),
        Plot.text(data, {
          filter: (d: SlideBarDatum) => d.value >= 0,
          x: "value",
          y: "label",
          text: (d: SlideBarDatum) => `+${d.value}${unit}`,
          dx: 6,
          textAnchor: "start",
          fill: "#f8fafc",
          fontWeight: 700,
        }),
        Plot.text(data, {
          filter: (d: SlideBarDatum) => d.value < 0,
          x: "value",
          y: "label",
          text: (d: SlideBarDatum) => `${d.value}${unit}`,
          dx: -6,
          textAnchor: "end",
          fill: "#f8fafc",
          fontWeight: 700,
        }),
      ],
    });

    el.appendChild(chart);
    return () => {
      el.innerHTML = "";
    };
  }, [data, unit, height]);

  return (
    <div
      className={`rounded-xl border border-white/15 bg-slate-950/85 p-3.5 space-y-1.5 ${className}`}
    >
      <div className="text-xs font-mono font-semibold text-cyan-300">{title}</div>
      {subtitle && <div className="text-[11px] text-slate-400">{subtitle}</div>}
      <div ref={containerRef} className="w-full overflow-x-auto" />
    </div>
  );
}
