import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M2 新增可视化页：三层外脑分工图（常驻规则 / 按需检索 / 禁止载入）。
 */
export default function P20d() {
  return (
    <Slide backgroundColor="#020205" notes="M2 新增图 3：把 50 份文件按常驻、按需、禁入三层拆开。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m2" activeEntityId="context_slicing" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M2 图解 · 三层外脑分工
        </div>
        <h2 className={slideType.title}>外脑不靠全背下来，靠三层按需调阅</h2>
        <p className={`${slideType.body} text-slate-300`}>
          把有限的窗口留给真正影响当前这一步的规则与摘要，其余资料留在磁盘索引里。
        </p>

        <SlideLayerStack
          title="个人与项目外脑三层结构"
          layers={[
            {
              tag: "常驻层",
              title: "AGENTS.md + index.md（< 3k Token）",
              description: "只放项目地图、命名约定与红线，每次对话固定加载",
              accent: "emerald",
              rightBadge: "永远在场",
            },
            {
              tag: "按需层",
              title: "summaries/ 单页摘要 + 选定源码片段",
              description: "查到哪篇才读哪篇的 300 字摘要，确认相关再打开全文",
              accent: "cyan",
              rightBadge: "用到再取",
            },
            {
              tag: "禁入层",
              title: ".cursorignore（node_modules / dist / 原始 PDF 堆）",
              description: "明确告诉 AI 别扫这些目录，彻底省掉无效 Token",
              accent: "rose",
              rightBadge: "物理屏蔽",
            },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
