import { useState } from "react";
import { Coordinates, Mafs, Plot, Point } from "mafs";
import "mafs/core.css";
import Slide from "@/components/Slide";
import SlideAppWindowMock from "@/components/slides/common/SlideAppWindowMock";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P5b() {
  const [tProbe, setTProbe] = useState(8);
  const v0 = 30;
  const decel = 6;
  const rawV = v0 - decel * tProbe;
  const safeV = Math.max(0, rawV);

  return (
    <Slide backgroundColor="#020205" notes="案例 02 第 2 幕：在 PPT 里直接拖动滑块对比 Mafs 翻车红线与正确截断绿线。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="local_workspace" />
        <div className={`${slideType.eyebrow} font-mono text-gemini-purple tracking-[0.2em]`}>
          案例 02 · 第 2 幕 · 可交互仿真窗口
        </div>
        <h2 className={slideType.title}>把枯燥公式变成可直接拖滑块的交互实验室</h2>

        <SlideAppWindowMock title="paper-sim-lab — Mafs 物理边界对照台" badge="100 组边界已校验">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-8 rounded-xl overflow-hidden border border-white/10 bg-[#05070F]">
              <Mafs
                height={220}
                viewBox={{ x: [0, 10], y: [-25, 35] }}
                preserveAspectRatio={false}
                pan={false}
                zoom={false}
              >
                <Coordinates.Cartesian xAxis={{ lines: 2 }} yAxis={{ lines: 10 }} />
                <Plot.OfX y={(t) => v0 - decel * t} color="#fb7185" weight={2} />
                <Plot.OfX y={(t) => Math.max(0, v0 - decel * t)} color="#34d399" weight={3} />
                <Point x={tProbe} y={rawV} color="#fb7185" />
                <Point x={tProbe} y={safeV} color="#34d399" />
              </Mafs>
            </div>

            <div className="lg:col-span-4 space-y-3 text-xs">
              <div className="rounded-xl border border-white/15 bg-white/[0.04] p-3 space-y-2">
                <label htmlFor="m1-sim-t-slider" className="block font-mono text-cyan-300 font-semibold">
                  拖动时间滑块 t = {tProbe} 秒
                </label>
                <input
                  id="m1-sim-t-slider"
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={tProbe}
                  onChange={(e) => setTProbe(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="rounded-xl border border-rose-500/35 bg-rose-950/25 p-3">
                <div className="font-mono text-rose-300">红线 · 未截断公式</div>
                <div className="text-base font-bold text-white mt-0.5">{rawV.toFixed(1)} m/s</div>
              </div>

              <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/25 p-3">
                <div className="font-mono text-emerald-300">绿线 · 边界守卫后</div>
                <div className="text-base font-bold text-white mt-0.5">{safeV.toFixed(1)} m/s</div>
              </div>
            </div>
          </div>
        </SlideAppWindowMock>
      </SlideShell>
    </Slide>
  );
}
