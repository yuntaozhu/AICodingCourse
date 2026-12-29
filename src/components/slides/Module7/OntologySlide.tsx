import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M7 本体因果全景图：点击揭晓单文件耦合膨胀如何引发 70% 崩溃魔咒。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="seventy_percent_wall" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M7 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「70% 耦合崩盘」到「四层拆分 + 规则资产复利」
        </h2>
        <SlideOntologyMap moduleId="m7" title="Module 7 · 跨过 70% 困境与 ROI 复利" />
      </SlideShell>
    </Slide>
  );
}
