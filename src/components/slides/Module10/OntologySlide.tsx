import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M10 知识本体全景图：告别紫色渐变 AI 模板味，建立离散设计令牌。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m10" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M10 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「紫色渐变 AI 模板味」到「离散令牌 + 三态完备」
        </h2>
        <SlideOntologyMap moduleId="m10" title="Module 10 · 计算美学与高质感界面" />
      </SlideShell>
    </Slide>
  );
}
