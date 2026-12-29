import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyParamSim from "@/components/slides/common/SlideOntologyParamSim";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P72() {
  return (
    <Slide backgroundColor="#020205" notes="M5 第 7 页：用 Mafs 参数曲线看懂为什么自愈循环必须 3 轮熔断。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="max_heal_rounds" />
        <div className={`${slideType.eyebrow} font-mono text-gemini-purple tracking-[0.2em]`}>
          Module 5 · 第 7 幕 · 防作弊护栏二
        </div>
        <h2 className={slideType.title}>有界自愈循环：为什么必须设 3 轮熔断上限？</h2>
        <SlideOntologyParamSim moduleId="m5" entityId="max_heal_rounds" />
      </SlideShell>
    </Slide>
  );
}
