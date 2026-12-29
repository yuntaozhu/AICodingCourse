import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P6c() {
  return (
    <Slide backgroundColor="#020205" notes="案例 03 第 3 幕：三条本地主权铁律与 Rough.js 信任边界草图。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="sqlite_persistence" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          案例 03 · 第 3 幕 · 架构与三条主权铁律
        </div>
        <h2 className={slideType.title}>只读不改原件，找不到本地锚点直接拒答</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7">
            <SlideRoughSketch
              title="local-memory-twin/ 本地主权边界"
              boxes={[
                { x: 16, y: 74, w: 120, h: 72, label: "my-notes/", sub: "只读原件目录", stroke: "#38bdf8", fill: "rgba(56,189,248,0.16)" },
                { x: 186, y: 74, w: 145, h: 72, label: "scanner.ts", sub: "增量提取摘要+路径", stroke: "#fbbf24", fill: "rgba(251,191,36,0.16)" },
                { x: 386, y: 24, w: 132, h: 64, label: "memory.db", sub: "SQLite FTS5 索引", stroke: "#34d399", fill: "rgba(52,211,153,0.16)" },
                { x: 386, y: 124, w: 132, h: 64, label: "锚点拒答锁", sub: "无路径即拒答", stroke: "#fb7185", fill: "rgba(251,113,133,0.16)" },
              ]}
              arrows={[
                { x1: 138, y1: 110, x2: 184, y2: 110 },
                { x1: 332, y1: 100, x2: 384, y2: 56, stroke: "#34d399" },
                { x1: 332, y1: 120, x2: 384, y2: 156, stroke: "#fb7185" },
              ]}
            />
          </div>
          <div className="lg:col-span-5 space-y-2.5 text-xs">
            <div className={`${slideLayout.card} border-cyan-500/35 p-3`}>
              <div className="font-mono text-cyan-300 font-semibold">铁律 01 · 只读不覆盖</div>
              <p className="text-slate-200 mt-1">扫描器只读 `my-notes/`，严禁重命名或删除原图。</p>
            </div>
            <div className={`${slideLayout.card} border-emerald-500/35 p-3`}>
              <div className="font-mono text-emerald-300 font-semibold">铁律 02 · 物理断网可用</div>
              <p className="text-slate-200 mt-1">全文索引与向量检索全部跑在本机 SQLite 中。</p>
            </div>
            <div className={`${slideLayout.card} border-rose-500/35 p-3`}>
              <div className="font-mono text-rose-300 font-semibold">铁律 03 · 无锚点必拒答</div>
              <p className="text-slate-200 mt-1">找不到 `sourcePath` 时绝不编造回忆。</p>
            </div>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
