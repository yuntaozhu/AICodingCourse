import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M9 知识本体全景图：全栈白盒地图与五步分层排错。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m9" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M9 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「盲贴整屏报错」到「白盒三层定位与事务隔离」
        </h2>
        <SlideOntologyMap moduleId="m9" title="Module 9 · 全栈白盒地图" />
      </SlideShell>
    </Slide>
  );
}
