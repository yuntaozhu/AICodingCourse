import { useMemo } from "react";
import * as d3 from "d3";

export interface RadarAxis {
  label: string;
  primary: number; // 0-100
  baseline?: number; // 0-100
}

interface SlideRadarChartProps {
  title: string;
  axes: RadarAxis[];
  primaryLabel?: string;
  baselineLabel?: string;
  size?: number;
  className?: string;
}

/**
 * 复用 d3.lineRadial() 绘制的暗色多维雷达图（适用于风险雷达与能力覆盖对比）。
 */
export default function SlideRadarChart({
  title,
  axes,
  primaryLabel = "本地工程化方案",
  baselineLabel = "网页聊天框",
  size = 240,
  className = "",
}: SlideRadarChartProps) {
  const geometry = useMemo(() => {
    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.34;
    const n = axes.length;
    const angleStep = (Math.PI * 2) / Math.max(1, n);

    const radial = d3
      .lineRadial<number>()
      .angle((_, i) => i * angleStep)
      .radius((v) => (Math.max(0, Math.min(100, v)) / 100) * radius)
      .curve(d3.curveLinearClosed);

    const primaryPath = radial(axes.map((a) => a.primary)) ?? "";
    const hasBaseline = axes.some((a) => typeof a.baseline === "number");
    const baselinePath = hasBaseline
      ? radial(axes.map((a) => a.baseline ?? 0)) ?? ""
      : null;

    const spokes = axes.map((a, i) => {
      const angle = i * angleStep - Math.PI / 2;
      return {
        label: a.label,
        x2: cx + Math.cos(angle) * radius,
        y2: cy + Math.sin(angle) * radius,
        lx: cx + Math.cos(angle) * (radius + 22),
        ly: cy + Math.sin(angle) * (radius + 18),
      };
    });

    return { cx, cy, radius, primaryPath, baselinePath, spokes };
  }, [axes, size]);

  return (
    <div
      className={`rounded-xl border border-white/15 bg-slate-950/85 p-3.5 flex flex-col items-center gap-2 ${className}`}
    >
      <div className="w-full flex items-center justify-between text-[11px] font-mono">
        <span className="text-cyan-300 font-semibold">{title}</span>
        <div className="flex items-center gap-2.5 text-[10px]">
          <span className="text-emerald-300">● {primaryLabel}</span>
          {geometry.baselinePath && <span className="text-rose-300">● {baselineLabel}</span>}
        </div>
      </div>

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={title}>
        {[0.33, 0.66, 1].map((r) => (
          <circle
            key={r}
            cx={geometry.cx}
            cy={geometry.cy}
            r={geometry.radius * r}
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeDasharray="3 3"
          />
        ))}
        {geometry.spokes.map((s) => (
          <g key={s.label}>
            <line
              x1={geometry.cx}
              y1={geometry.cy}
              x2={s.x2}
              y2={s.y2}
              stroke="rgba(148,163,184,0.25)"
            />
            <text
              x={s.lx}
              y={s.ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="10"
              fill="#cbd5e1"
              fontWeight="600"
            >
              {s.label}
            </text>
          </g>
        ))}

        <g transform={`translate(${geometry.cx}, ${geometry.cy})`}>
          {geometry.baselinePath && (
            <path
              d={geometry.baselinePath}
              fill="rgba(251, 113, 133, 0.18)"
              stroke="#fb7185"
              strokeWidth="1.8"
            />
          )}
          <path
            d={geometry.primaryPath}
            fill="rgba(52, 211, 153, 0.22)"
            stroke="#34d399"
            strokeWidth="2.2"
          />
        </g>
      </svg>
    </div>
  );
}
