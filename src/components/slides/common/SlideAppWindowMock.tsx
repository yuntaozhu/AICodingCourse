import type { ReactNode } from "react";

interface SlideAppWindowMockProps {
  title: string;
  badge?: string;
  badgeAccent?: "emerald" | "cyan" | "amber" | "rose";
  children: ReactNode;
  className?: string;
}

const BADGE_STYLE = {
  emerald: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
  cyan: "bg-cyan-500/20 text-cyan-300 border-cyan-400/40",
  amber: "bg-amber-500/20 text-amber-300 border-amber-400/40",
  rose: "bg-rose-500/20 text-rose-300 border-rose-400/40",
};

/**
 * 拟真软件窗口微缩容器：让幻灯片直接呈现真实可交互的产品界面。
 */
export default function SlideAppWindowMock({
  title,
  badge,
  badgeAccent = "emerald",
  children,
  className = "",
}: SlideAppWindowMockProps) {
  return (
    <div
      className={`rounded-2xl border border-white/15 bg-[#070B14] shadow-2xl overflow-hidden ${className}`}
    >
      <div className="px-3.5 py-2 border-b border-white/10 bg-white/[0.03] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/75" />
          </div>
          <span className="text-[11px] font-mono text-slate-300 ml-1">{title}</span>
        </div>
        {badge && (
          <span
            className={`px-2 py-0.5 rounded-full border text-[10px] font-mono font-semibold ${BADGE_STYLE[badgeAccent]}`}
          >
            {badge}
          </span>
        )}
      </div>
      <div className="p-3.5">{children}</div>
    </div>
  );
}
