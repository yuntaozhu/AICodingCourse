import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P4c() {
  return (
    <Slide backgroundColor="#020205" notes="案例 01 第 3 幕：用 Rough.js 手绘架构草图看清多文件工程边界。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="sqlite_persistence" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          案例 01 · 第 3 幕 · 工程架构与规格
        </div>
        <h2 className={slideType.title}>角色硬隔离：为什么 5 个文件比 1 个对话框更聪明？</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7">
            <SlideRoughSketch
              title="virtual-boardroom/ 手绘工程拓扑"
              boxes={[
                { x: 16, y: 24, w: 120, h: 64, label: "cashflow.csv", sub: "真实预算表", stroke: "#38bdf8", fill: "rgba(56,189,248,0.16)" },
                { x: 16, y: 124, w: 120, h: 64, label: "agents/*.md", sub: "5 角色隔离卡", stroke: "#a78bfa", fill: "rgba(167,139,250,0.16)" },
                { x: 196, y: 74, w: 145, h: 72, label: "debateEngine.ts", sub: "强制行号引用", stroke: "#fbbf24", fill: "rgba(251,191,36,0.16)" },
                { x: 396, y: 24, w: 128, h: 64, label: "decisions.db", sub: "SQLite 胜率库", stroke: "#34d399", fill: "rgba(52,211,153,0.16)" },
                { x: 396, y: 124, w: 128, h: 64, label: "tests/*.test.ts", sub: "防串台断言", stroke: "#fb7185", fill: "rgba(251,113,133,0.16)" },
              ]}
              arrows={[
                { x1: 138, y1: 56, x2: 194, y2: 100 },
                { x1: 138, y1: 156, x2: 194, y2: 120 },
                { x1: 342, y1: 100, x2: 394, y2: 56, stroke: "#34d399" },
                { x1: 342, y1: 120, x2: 394, y2: 156, stroke: "#fb7185" },
              ]}
            />
          </div>

          <div className="lg:col-span-5 space-y-2.5 text-xs">
            <div className={`${slideLayout.card} border-cyan-500/35 p-3.5`}>
              <div className="font-mono text-cyan-300 font-semibold">红线 01 · 角色零串台</div>
              <p className="text-slate-200 mt-1">每位董事独立读取 `agents/*.md`，严禁看到对手未发言稿。</p>
            </div>
            <div className={`${slideLayout.card} border-amber-500/35 p-3.5`}>
              <div className="font-mono text-amber-300 font-semibold">红线 02 · 反驳必带行号</div>
              <p className="text-slate-200 mt-1">任何财务质疑必须标注 `cashflow.csv#Lxx`，杜绝空话。</p>
            </div>
            <div className={`${slideLayout.card} border-emerald-500/35 p-3.5`}>
              <div className="font-mono text-emerald-300 font-semibold">红线 03 · 结论落盘 SQLite</div>
              <p className="text-slate-200 mt-1">每次辩论写入 `decisions.db`，方便 3 个月后复盘胜率。</p>
            </div>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
