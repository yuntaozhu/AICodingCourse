import { useEffect, useRef } from "react";
import * as Plot from "@observablehq/plot";

export interface HeatCell {
  row: string;
  col: string;
  value: number;
  /** 可选的格内文字，不传时显示数值 */
  label?: string;
}

interface SlideHeatGridProps {
  title: string;
  subtitle?: string;
  cells: HeatCell[];
  /** 配色：heat 越大越红；status 用于红黄绿审签（0 红 / 1 黄 / 2 绿） */
  scheme?: "heat" | "status";
  width?: number;
  height?: number;
  className?: string;
}

/**
 * 热力格：基于 @observablehq/plot，用颜色深浅表示频次、风险或检查状态。
 */
export default function SlideHeatGrid({
  title,
  subtitle,
  cells,
  scheme = "heat",
  width = 540,
  height = 200,
  className = "",
}: SlideHeatGridProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || cells.length === 0) return;
    el.innerHTML = "";
    const rows = [...new Set(cells.map((c) => c.row))];
    const cols = [...new Set(cells.map((c) => c.col))];
    const color =
      scheme === "status"
        ? { type: "ordinal" as const, domain: [0, 1, 2], range: ["#be123c", "#b45309", "#047857"] }
        : { type: "linear" as const, scheme: "reds" as const };

    const maxVal = Math.max(...cells.map((c) => c.value), 1);
    const chart = Plot.plot({
      width,
      height,
      marginLeft: 120,
      marginTop: 28,
      marginBottom: 10,
      padding: 0.06,
      style: { background: "transparent", color: "#cbd5e1", fontSize: "11px" },
      x: { domain: cols, axis: "top", label: null },
      y: { domain: rows, label: null },
      color,
      marks: [
        Plot.cell(cells, { x: "col", y: "row", fill: "value", rx: 3, title: (d: HeatCell) => `${d.row} · ${d.col}：${d.value}` }),
        Plot.text(cells, {
          x: "col",
          y: "row",
          text: (d: HeatCell) => d.label ?? String(d.value),
          fill: (d: HeatCell) => (scheme === "heat" && d.value <= maxVal * 0.45 ? "#0f172a" : "#f8fafc"),
          fontSize: 11,
          fontWeight: 700,
        }),
      ],
    });
    el.appendChild(chart);
    return () => chart.remove();
  }, [cells, scheme, width, height]);

  return (
    <div className={`rounded-xl border border-white/15 bg-[#060913] p-3.5 space-y-1.5 ${className}`}>
      <div className="text-xs font-mono font-semibold text-rose-200">{title}</div>
      {subtitle && <div className="text-[11px] text-slate-400">{subtitle}</div>}
      <div ref={ref} className="w-full overflow-hidden [&_svg]:w-full [&_svg]:h-auto" role="img" aria-label={title} />
    </div>
  );
}
