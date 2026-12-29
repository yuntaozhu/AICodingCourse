import { useState } from "react";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const PAIRS = [
  { name: "暗底浅灰字（AI 常见雷区）", bg: "#0f172a", fg: "#475569", ratio: 2.3 },
  { name: "暗底紫渐白字（勉强擦边）", bg: "#4c1d95", fg: "#c4b5fd", ratio: 3.9 },
  { name: "深碳底高对比字（Linear 达标）", bg: "#090d16", fg: "#e2e8f0", ratio: 14.8 },
] as const;

/**
 * M10 新增可视化页：交互切换配色组合，实时查看 WCAG 2.2 AA (4.5:1) 对比度数值。
 */
export default function ContrastPickerSlide() {
  const [idx, setIdx] = useState(2);
  const cur = PAIRS[idx];
  const pass = cur.ratio >= 4.5;

  return (
    <Slide backgroundColor="#020205" notes="M10 新增图 3：切换三组配色，现场演示 4.5:1 对比度门槛。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m10" activeEntityId="wcag_contrast" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M10 图解 · 配色对比度
        </div>
        <h2 className={slideType.title}>好不好看先看对比度：正文必须 ≥ 4.5 : 1</h2>

        <div className="flex flex-wrap gap-2">
          {PAIRS.map((p, i) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setIdx(i)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                idx === i ? "border-amber-400/70 bg-amber-500/20 text-amber-100" : "border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-white/15 p-6 space-y-3" style={{ backgroundColor: cur.bg, color: cur.fg }}>
          <div className="text-lg font-bold">这段预览文字在真实投影仪上能看清吗？</div>
          <div className="text-sm">当前对比度：{cur.ratio} : 1 — {pass ? "PASS · 符合 WCAG 2.2 AA" : "FAIL · 低于 4.5:1，投影必糊"}</div>
          <svg viewBox="0 0 400 18" className="w-full h-4" role="img" aria-label="对比度刻度尺">
            <rect x="0" y="5" width="400" height="8" rx="4" fill="rgba(255,255,255,0.12)" />
            <rect x="0" y="5" width={Math.min(400, (cur.ratio / 16) * 400)} height="8" rx="4" fill={pass ? "#34d399" : "#fb7185"} />
            <line x1={(4.5 / 16) * 400} y1="0" x2={(4.5 / 16) * 400} y2="18" stroke="#fbbf24" strokeWidth="2" />
          </svg>
        </div>
      </SlideShell>
    </Slide>
  );
}
