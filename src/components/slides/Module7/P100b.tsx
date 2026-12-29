import { useState } from "react";
import { Coordinates, Mafs, Plot, Point } from "mafs";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M7 新增可视化页：用 Mafs 曲线展示单文件行数越多，AI 一次改对率越低。
 */
export default function P100b() {
  const [loc, setLoc] = useState(250);
  const toX = (n: number) => (n / 1500) * 10;
  const successPct = (xNorm: number) => {
    const lines = (xNorm / 10) * 1500;
    const pct = 95 / (1 + Math.pow(lines / 420, 2.1));
    return Math.max(8, Math.min(96, pct));
  };
  const curPct = Math.round(successPct(toX(loc)));

  return (
    <Slide backgroundColor="#020205" notes="M7 新增图 1：拖动单文件行数滑块，看为什么超过 250 行就容易陷入改一处坏两处。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="seventy_percent_wall" />
        <div className={`${slideType.eyebrow} font-mono text-rose-300 tracking-[0.2em]`}>
          M7 图解 · 70% 困境曲线
        </div>
        <h2 className={slideType.title}>单文件涨到 1000 行时，AI 一次改对率跌到 {curPct}%</h2>

        <div className="rounded-xl border border-white/15 bg-[#060913] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-sky-300">单文件代码行数（建议红线 ≤ 250 行）</span>
            <span className={curPct < 55 ? "text-rose-300 font-bold" : "text-emerald-300 font-bold"}>
              当前 {loc} 行 → 一次改对率约 {curPct}%
            </span>
          </div>
          <div className="rounded-lg overflow-hidden border border-white/10 bg-[#04060c]">
            <Mafs height={205} viewBox={{ x: [-0.4, 10.4], y: [0, 5.2] }} preserveAspectRatio={false} pan={false} zoom={false}>
              <Coordinates.Cartesian xAxis={{ lines: 2, labels: false }} yAxis={{ lines: 1, labels: false }} />
              <Plot.OfX y={(x) => successPct(x) / 20} color="#38bdf8" weight={3} />
              <Point x={toX(250)} y={successPct(toX(250)) / 20} color="#34d399" />
              <Point x={toX(loc)} y={curPct / 20} color={curPct < 55 ? "#fb7185" : "#34d399"} />
            </Mafs>
          </div>
          <label className="flex items-center gap-3 text-xs text-slate-200">
            <span className="shrink-0">单文件行数</span>
            <input
              type="range"
              min={80}
              max={1500}
              step={20}
              value={loc}
              onChange={(e) => setLoc(Number(e.target.value))}
              className="flex-1 accent-sky-400"
            />
            <span className="w-16 text-right font-mono font-bold text-sky-300">{loc} 行</span>
          </label>
        </div>
      </SlideShell>
    </Slide>
  );
}
