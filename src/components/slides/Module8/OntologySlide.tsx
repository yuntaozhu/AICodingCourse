import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M8 知识本体全景图：长程任务与多智能体并行协同。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m8" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M8 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「第 15 轮长程失忆」到「状态锚点 + Worktree 并行」
        </h2>
        <SlideOntologyMap moduleId="m8" title="Module 8 · 长程任务与多智能体协同" />
      </SlideShell>
    </Slide>
  );
}
