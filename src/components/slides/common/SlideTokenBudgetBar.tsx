import { useMemo, useState } from "react";

export interface TokenSegment {
  label: string;
  tokens: number;
  color: string;
}

interface SlideTokenBudgetBarProps {
  title: string;
  /** 上下文窗口总容量 */
  capacity: number;
  /** 固定占用（系统规则、对话历史等） */
  fixed: TokenSegment[];
  /** 可变项：单个文件的平均 Token 数，由滑块决定数量 */
  perItem: { label: string; tokens: number; color: string };
  maxItems: number;
  defaultItems?: number;
  /** 超过该占用比例时提示“中段信息开始被忽略” */
  warnRatio?: number;
  className?: string;
}

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : String(n));

/**
 * 上下文窗口占用堆叠条：拖动文件数量，直观看到什么时候接近上限、什么时候溢出。
 */
export default function SlideTokenBudgetBar({
  title,
  capacity,
  fixed,
  perItem,
  maxItems,
  defaultItems = Math.round(maxItems / 3),
  warnRatio = 0.6,
  className = "",
}: SlideTokenBudgetBarProps) {
  const [items, setItems] = useState(defaultItems);
  const segments = useMemo(
    () => [...fixed, { label: `${perItem.label} × ${items}`, tokens: perItem.tokens * items, color: perItem.color }],
    [fixed, perItem, items],
  );
  const used = segments.reduce((s, x) => s + x.tokens, 0);
  const ratio = used / capacity;
  const overflow = ratio > 1;
  const scale = Math.max(capacity, used);

  const status = overflow
    ? { text: `溢出 ${fmt(used - capacity)}，最早的内容会被截掉`, cls: "text-rose-300" }
    : ratio > warnRatio
      ? { text: "已超过建议占用，中段信息容易被忽略", cls: "text-amber-300" }
      : { text: "占用健康，留有推理空间", cls: "text-emerald-300" };

  return (
    <div className={`rounded-xl border border-white/15 bg-white/[0.04] p-4 space-y-3 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-mono font-semibold text-slate-200">{title}</div>
        <div className="text-xs font-mono text-slate-300">
          {fmt(used)} / {fmt(capacity)}（{Math.round(ratio * 100)}%）
        </div>
      </div>
      <div className="relative h-7 w-full rounded-md bg-white/5 overflow-hidden flex">
        {segments.map((s) => (
          <div
            key={s.label}
            title={`${s.label}：${fmt(s.tokens)}`}
            className="h-full transition-all duration-300"
            style={{ width: `${(s.tokens / scale) * 100}%`, backgroundColor: s.color }}
          />
        ))}
        <div
          className="absolute top-0 bottom-0 border-l-2 border-dashed border-white/80"
          style={{ left: `${(capacity / scale) * 100}%` }}
        />
        <div
          className="absolute top-0 bottom-0 border-l border-dashed border-amber-300/70"
          style={{ left: `${((capacity * warnRatio) / scale) * 100}%` }}
        />
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-300">
        {segments.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
            {s.label}：{fmt(s.tokens)}
          </span>
        ))}
      </div>
      <label className="flex items-center gap-3 text-xs text-slate-300">
        <span className="shrink-0">{perItem.label}数量</span>
        <input
          type="range"
          min={0}
          max={maxItems}
          value={items}
          onChange={(e) => setItems(Number(e.target.value))}
          className="flex-1 accent-cyan-400"
        />
        <span className="w-10 text-right font-mono text-white">{items}</span>
      </label>
      <div className={`text-xs font-semibold ${status.cls}`}>{status.text}</div>
    </div>
  );
}
