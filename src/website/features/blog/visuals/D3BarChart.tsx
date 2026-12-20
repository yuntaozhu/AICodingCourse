import { useMemo } from "react";
import { area, line, scaleBand, scaleLinear } from "d3";

export interface D3ChartItem {
  label: string;
  value: number;
  color?: string;
}

export interface D3ChartSpec {
  title: string;
  type?: "bar" | "line";
  unit?: string;
  items: D3ChartItem[];
}

const CHART_WIDTH = 680;
const CHART_HEIGHT = 240;
const CHART_PAD = { t: 28, r: 24, b: 40, l: 56 };

/** 基于 D3 的轻量数据可视化图（支持柱状对比与折线趋势） */
export default function D3BarChart({ spec }: { spec: D3ChartSpec }) {
  const { xScale, yScale, maxVal, linePath, areaPath } = useMemo(() => {
    const maxV = Math.max(1, ...spec.items.map((d) => d.value));
    const xs = scaleBand<string>()
      .domain(spec.items.map((d) => d.label))
      .range([CHART_PAD.l, CHART_WIDTH - CHART_PAD.r])
      .padding(0.32);
    const ys = scaleLinear()
      .domain([0, maxV * 1.15])
      .range([CHART_HEIGHT - CHART_PAD.b, CHART_PAD.t]);

    const lp =
      line<D3ChartItem>()
        .x((d) => (xs(d.label) ?? CHART_PAD.l) + xs.bandwidth() / 2)
        .y((d) => ys(d.value))(spec.items) || "";
    const ap =
      area<D3ChartItem>()
        .x((d) => (xs(d.label) ?? CHART_PAD.l) + xs.bandwidth() / 2)
        .y0(CHART_HEIGHT - CHART_PAD.b)
        .y1((d) => ys(d.value))(spec.items) || "";

    return { xScale: xs, yScale: ys, maxVal: maxV, linePath: lp, areaPath: ap };
  }, [spec]);

  const isLine = spec.type === "line";

  return (
    <figure className="my-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-500">
        <span>D3.JS · {isLine ? "趋势折线图" : "数据对比图"}</span>
        <span>{spec.unit || ""}</span>
      </div>
      <div className="mb-2 text-sm font-bold text-slate-900">{spec.title}</div>
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="h-auto w-full" role="img" aria-label={spec.title}>
        {[0, 0.5, 1].map((ratio) => {
          const val = Math.round(maxVal * ratio);
          const y = yScale(val);
          return (
            <g key={ratio}>
              <line x1={CHART_PAD.l} x2={CHART_WIDTH - CHART_PAD.r} y1={y} y2={y} stroke="#E2E8F0" strokeWidth={1} />
              <text x={CHART_PAD.l - 8} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10.5px]">
                {val.toLocaleString()}
              </text>
            </g>
          );
        })}

        {isLine && areaPath && <path d={areaPath} fill="rgb(2 132 199 / 0.12)" />}
        {isLine && linePath && <path d={linePath} fill="none" stroke="#0284C7" strokeWidth={2.5} />}

        {spec.items.map((item) => {
          const x = xScale(item.label) ?? CHART_PAD.l;
          const bw = xScale.bandwidth();
          const cx = x + bw / 2;
          const y = yScale(item.value);
          const bh = Math.max(2, CHART_HEIGHT - CHART_PAD.b - y);
          return (
            <g key={item.label}>
              {isLine ? (
                <circle cx={cx} cy={y} r={5} fill={item.color || "#0284C7"} stroke="#FFFFFF" strokeWidth={1.5} />
              ) : (
                <rect x={x} y={y} width={bw} height={bh} rx={6} fill={item.color || "#0284C7"} />
              )}
              <text
                x={cx}
                y={y - 8}
                textAnchor="middle"
                className="fill-slate-800 text-[11px] font-mono font-semibold"
              >
                {item.value.toLocaleString()}
              </text>
              <text
                x={cx}
                y={CHART_HEIGHT - 14}
                textAnchor="middle"
                className="fill-slate-600 text-[11px]"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
