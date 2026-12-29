import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P5c() {
  return (
    <Slide backgroundColor="#020205" notes="案例 02 第 3 幕：用 Rough.js 画出公式核与界面分离的架构。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="sqlite_persistence" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          案例 02 · 第 3 幕 · 工程目录与数理硬约束
        </div>
        <h2 className={slideType.title}>先把纯数学核写对，再画交互滑块与错题库</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7">
            <SlideRoughSketch
              title="paper-sim-lab/ 手绘分离架构"
              boxes={[
                { x: 16, y: 24, w: 120, h: 64, label: "papers/*.pdf", sub: "论文/教材章节", stroke: "#38bdf8", fill: "rgba(56,189,248,0.16)" },
                { x: 16, y: 124, w: 120, h: 64, label: "bounds.test.ts", sub: "100 组极值测试", stroke: "#fb7185", fill: "rgba(251,113,133,0.16)" },
                { x: 196, y: 74, w: 145, h: 72, label: "sim/formulas.ts", sub: "纯计算核+硬截断", stroke: "#fbbf24", fill: "rgba(251,191,36,0.16)" },
                { x: 396, y: 24, w: 128, h: 64, label: "SliderCanvas", sub: "Mafs 双曲线画布", stroke: "#a78bfa", fill: "rgba(167,139,250,0.16)" },
                { x: 396, y: 124, w: 128, h: 64, label: "mistakes.db", sub: "SQLite 错题记录", stroke: "#34d399", fill: "rgba(52,211,153,0.16)" },
              ]}
              arrows={[
                { x1: 138, y1: 56, x2: 194, y2: 100 },
                { x1: 138, y1: 156, x2: 194, y2: 120, stroke: "#fb7185" },
                { x1: 342, y1: 100, x2: 394, y2: 56, stroke: "#a78bfa" },
                { x1: 342, y1: 120, x2: 394, y2: 156, stroke: "#34d399" },
              ]}
            />
          </div>
          <div className="lg:col-span-5 space-y-2.5 text-xs">
            <div className={`${slideLayout.card} border-rose-500/35 p-3.5`}>
              <div className="font-mono text-rose-300 font-semibold">硬约束 01 · 严禁物理/概率越界</div>
              <p className="text-slate-200 mt-1">速度 &gt;= 0、概率 ∈ [0, 1]，禁止静默输出 NaN。</p>
            </div>
            <div className={`${slideLayout.card} border-emerald-500/35 p-3.5`}>
              <div className="font-mono text-emerald-300 font-semibold">硬约束 02 · 学习轨迹可存档</div>
              <p className="text-slate-200 mt-1">每次猜错的参数拐点自动写入本地 mistakes.db。</p>
            </div>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
