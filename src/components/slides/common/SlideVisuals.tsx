import type { ReactNode } from "react";

export type SlideAccent = "cyan" | "purple" | "emerald" | "amber" | "rose";

export const ACCENT_MAP: Record<
  SlideAccent,
  { border: string; bg: string; text: string; bar: string; badge: string }
> = {
  cyan: {
    border: "border-cyan-400/35",
    bg: "bg-cyan-500/10",
    text: "text-cyan-300",
    bar: "#22d3ee",
    badge: "bg-cyan-500/20 text-cyan-200",
  },
  purple: {
    border: "border-violet-400/35",
    bg: "bg-violet-500/10",
    text: "text-violet-300",
    bar: "#a78bfa",
    badge: "bg-violet-500/20 text-violet-200",
  },
  emerald: {
    border: "border-emerald-400/35",
    bg: "bg-emerald-500/10",
    text: "text-emerald-300",
    bar: "#34d399",
    badge: "bg-emerald-500/20 text-emerald-200",
  },
  amber: {
    border: "border-amber-400/35",
    bg: "bg-amber-500/10",
    text: "text-amber-300",
    bar: "#fbbf24",
    badge: "bg-amber-500/20 text-amber-200",
  },
  rose: {
    border: "border-rose-400/35",
    bg: "bg-rose-500/10",
    text: "text-rose-300",
    bar: "#fb7185",
    badge: "bg-rose-500/20 text-rose-200",
  },
};

export interface FlowStepItem {
  step: string;
  title: string;
  detail: string;
  accent?: SlideAccent;
}

/**
 * 横向流程拓扑图：用编号节点与箭头直观表达多阶段工作流。
 */
export function SlideFlowDiagram({
  steps,
  className = "",
}: {
  steps: FlowStepItem[];
  className?: string;
}) {
  return (
    <div className={`flex flex-col sm:flex-row items-stretch gap-2 ${className}`}>
      {steps.map((item, idx) => {
        const style = ACCENT_MAP[item.accent ?? "cyan"];
        return (
          <div key={item.step} className="flex-1 flex items-center gap-2 min-w-0">
            <div
              className={`flex-1 h-full rounded-xl border ${style.border} ${style.bg} p-3 flex flex-col justify-between gap-1`}
            >
              <div className={`text-[11px] font-mono font-semibold ${style.text}`}>
                {item.step}
              </div>
              <div className="text-sm font-bold text-white leading-snug">{item.title}</div>
              <div className="text-xs text-slate-300 leading-relaxed">{item.detail}</div>
            </div>
            {idx < steps.length - 1 && (
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                className="shrink-0 text-slate-400 hidden sm:block"
                aria-hidden="true"
              >
                <path
                  d="M3 9h11m-4-4l4 4-4 4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}

export interface BarMetricItem {
  label: string;
  value: number;
  displayValue: string;
  note?: string;
  accent?: SlideAccent;
}

/**
 * 暗色幻灯片专用水平对比柱状图（高数据墨水比）。
 */
export function SlideBarChart({
  title,
  items,
  maxValue = 100,
  className = "",
}: {
  title: string;
  items: BarMetricItem[];
  maxValue?: number;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-white/15 bg-white/[0.04] p-4 space-y-3 ${className}`}
    >
      <div className="text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold">
        {title}
      </div>
      <div className="space-y-2.5">
        {items.map((item) => {
          const style = ACCENT_MAP[item.accent ?? "cyan"];
          const pct = Math.max(4, Math.min(100, Math.round((item.value / maxValue) * 100)));
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="text-slate-200 font-medium">{item.label}</span>
                <span className={`font-mono font-bold tabular-nums ${style.text}`}>
                  {item.displayValue}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: style.bar }}
                />
              </div>
              {item.note && (
                <div className="text-[11px] text-slate-400 leading-snug">{item.note}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface LayerItem {
  tag: string;
  title: string;
  description: string;
  accent?: SlideAccent;
  rightBadge?: string;
}

/**
 * 分层架构栈示意图：清晰区分只读底座、核心逻辑与对外边界。
 */
export function SlideLayerStack({
  title,
  layers,
  footer,
  className = "",
}: {
  title: string;
  layers: LayerItem[];
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-white/15 bg-white/[0.04] p-4 flex flex-col gap-2.5 ${className}`}
    >
      <div className="text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold">
        {title}
      </div>
      <div className="space-y-2">
        {layers.map((layer) => {
          const style = ACCENT_MAP[layer.accent ?? "cyan"];
          return (
            <div
              key={layer.title}
              className={`rounded-lg border ${style.border} ${style.bg} px-3.5 py-2.5 flex items-center justify-between gap-3`}
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-mono font-bold ${style.text}`}>
                    {layer.tag}
                  </span>
                  <span className="text-sm font-bold text-white truncate">{layer.title}</span>
                </div>
                <div className="text-xs text-slate-300 leading-snug">{layer.description}</div>
              </div>
              {layer.rightBadge && (
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold ${style.badge}`}
                >
                  {layer.rightBadge}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {footer && <div className="pt-1 text-xs text-slate-400">{footer}</div>}
    </div>
  );
}
