import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyParamSim from "@/components/slides/common/SlideOntologyParamSim";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M5 新增可视化页：拖动 max_heal_rounds，权衡自愈成功率与无限死循环成本。
 */
export default function P80d() {
  return (
    <Slide backgroundColor="#020205" notes="M5 新增图 3：拖动自愈轮数滑块，看为什么 3 轮就必须熔断。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="deterministic_gate" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M5 图解 · 熔断轮数取舍
        </div>
        <h2 className={slideType.title}>为什么自愈最多跑 3 轮就必须交回人工？</h2>

        <SlideOntologyParamSim moduleId="m5" />
      </SlideShell>
    </Slide>
  );
}
