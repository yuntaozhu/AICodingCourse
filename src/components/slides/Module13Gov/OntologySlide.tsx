import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M13-Gov 知识本体全景图：无代码轨迹审查与准出签发。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m13-gov" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M13-Gov 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「3 条正向 Demo 100 分」到「4 类高危轨迹审查 + Go/No-Go 审签」
        </h2>
        <SlideOntologyMap moduleId="m13-gov" title="Module 13-Gov · 无代码治理毕业设计" />
      </SlideShell>
    </Slide>
  );
}
