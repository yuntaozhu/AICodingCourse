import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M13-Eng 知识本体全景图：全栈生产级 AI 系统与双层 Eval 门禁。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m13-eng" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M13-Eng 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「实验 Demo 雪崩」到「ACL + 双层 Eval + Harness 生产交付」
        </h2>
        <SlideOntologyMap moduleId="m13-eng" title="Module 13-Eng · 全栈工程毕业设计" />
      </SlideShell>
    </Slide>
  );
}
