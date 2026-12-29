import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M6 本体因果全景图：独立审查上下文与单次审查行数控制。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="precision_review" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M6 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「同对话盲区」到「独立审查上下文 + 三层防泄密」
        </h2>
        <SlideOntologyMap moduleId="m6" title="Module 6 · 独立审查与安全加固" />
      </SlideShell>
    </Slide>
  );
}
