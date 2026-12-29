import Slide from "@/components/Slide";
import SlideHeatGrid from "@/components/slides/common/SlideHeatGrid";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M7 新增可视化页：1000 行大文件里 UI、计费、存储混在一起的热力解剖。
 */
export default function P100c() {
  return (
    <Slide backgroundColor="#020205" notes="M7 新增图 2：解剖一个 1000 行大文件在不同行段里混杂了多少职责。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="seventy_percent_wall" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M7 图解 · 大文件解剖
        </div>
        <h2 className={slideType.title}>1000 行文件里混了 4 种职责，改按钮顺便改坏计费</h2>

        <SlideHeatGrid
          title="MegaPanel.tsx 各行段的职责耦合密度"
          height={205}
          cells={[
            { row: "1–250 行", col: "UI渲染", value: 18 },
            { row: "1–250 行", col: "计费逻辑", value: 6 },
            { row: "1–250 行", col: "本地存储", value: 4 },
            { row: "251–550 行", col: "UI渲染", value: 5 },
            { row: "251–550 行", col: "计费逻辑", value: 20 },
            { row: "251–550 行", col: "本地存储", value: 9 },
            { row: "551–800 行", col: "UI渲染", value: 11 },
            { row: "551–800 行", col: "计费逻辑", value: 8 },
            { row: "551–800 行", col: "本地存储", value: 17 },
            { row: "801–1000 行", col: "UI渲染", value: 14 },
            { row: "801–1000 行", col: "计费逻辑", value: 12 },
            { row: "801–1000 行", col: "本地存储", value: 13 },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
