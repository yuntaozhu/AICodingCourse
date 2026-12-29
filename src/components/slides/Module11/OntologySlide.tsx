import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M11 知识本体全景图：Workflow vs Agent 判定与人工拍板点。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m11" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M11 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「过度自主乱跑」到「Workflow 选型 + HITL 人工闸门」
        </h2>
        <SlideOntologyMap moduleId="m11" title="Module 11 · 设计专属 Agent" />
      </SlideShell>
    </Slide>
  );
}
