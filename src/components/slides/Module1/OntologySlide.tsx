import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="用一张因果本体图收束 M1：点击节点查看定义，点击揭晓故障传导看清为何网页聊天框连改两轮就崩。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="self_healing_test" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M1 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「聊天框三道墙」到「本地数据库 + 自动测试自愈」
        </h2>
        <SlideOntologyMap moduleId="m1" title="Module 1 · 30 分钟全景体验" />
      </SlideShell>
    </Slide>
  );
}
