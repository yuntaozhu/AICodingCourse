import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P84() {
  return (
    <Slide backgroundColor="#020205" notes="M6 第 4 页：乐观锁防并发覆盖 + SQLite 无损字段升级。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="async_worker" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          Module 6 · 第 4 幕 · 动手加固二
        </div>
        <h2 className={slideType.title}>乐观锁防并发覆盖 + SQLite 无损字段升级</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7">
            <SlideRoughSketch
              title="双人并发编辑保护 & 无损迁表"
              boxes={[
                { x: 16, y: 24, w: 140, h: 64, label: "用户 A 保存 v=3", sub: "UPDATE ... version=4", stroke: "#34d399", fill: "rgba(52,211,153,0.16)" },
                { x: 16, y: 124, w: 140, h: 64, label: "用户 B 迟交 v=3", sub: "WHERE version=3", stroke: "#fb7185", fill: "rgba(251,113,133,0.16)" },
                { x: 205, y: 24, w: 135, h: 64, label: "写入成功 200", sub: "版本升至 4", stroke: "#34d399", fill: "rgba(52,211,153,0.12)" },
                { x: 205, y: 124, w: 135, h: 64, label: "拦截冲突 409", sub: "提示先拉取新版", stroke: "#fbbf24", fill: "rgba(251,191,36,0.16)" },
                { x: 378, y: 74, w: 142, h: 72, label: "ADD COLUMN", sub: "不删表保留旧数据", stroke: "#38bdf8", fill: "rgba(56,189,248,0.16)" },
              ]}
              arrows={[
                { x1: 158, y1: 56, x2: 203, y2: 56, stroke: "#34d399" },
                { x1: 158, y1: 156, x2: 203, y2: 156, stroke: "#fb7185" },
              ]}
            />
          </div>
          <div className="lg:col-span-5 space-y-2.5 text-xs">
            <div className={`${slideLayout.card} border-cyan-500/35 p-3.5`}>
              <div className="font-mono text-cyan-300 font-semibold">乐观锁 `version`</div>
              <p className="text-slate-200 mt-1">更新语句必须带 `AND version = ?`，影响行数为 0 即返回 `409 Conflict`。</p>
            </div>
            <div className={`${slideLayout.card} border-emerald-500/35 p-3.5`}>
              <div className="font-mono text-emerald-300 font-semibold">无损迁表脚本</div>
              <p className="text-slate-200 mt-1">严禁直接 `DROP TABLE` 重建，使用 `ALTER TABLE ADD COLUMN` 保留全部历史资产。</p>
            </div>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
