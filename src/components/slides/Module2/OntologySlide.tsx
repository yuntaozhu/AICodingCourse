import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M2 知识本体全景图：上下文噪音如何稀释注意力，以及 .cursorignore 与 INDEX.md 如何解救。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m2" activeEntityId="index_map" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M2 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「噪音淹没窗口」到「忽略清单 + 分层目录索引」
        </h2>
        <SlideOntologyMap moduleId="m2" title="Module 2 · 给 AI 建外脑" />
      </SlideShell>
    </Slide>
  );
}
