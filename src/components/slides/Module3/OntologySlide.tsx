import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M3 知识本体全景图：三层边界与服务端鉴权。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m3" activeEntityId="rule_layer" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M3 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「前端隐藏按钮」到「三层隔离与服务端鉴权」
        </h2>
        <SlideOntologyMap moduleId="m3" title="Module 3 · 三层结构与安全交付" />
      </SlideShell>
    </Slide>
  );
}
