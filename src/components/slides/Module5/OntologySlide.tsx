import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M5 本体因果全景图：点击揭晓 AI 偷改测试作弊如何击穿验收体系。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="deterministic_gate" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M5 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「口头保证」到「只读测试锁 + 3 轮熔断自愈」
        </h2>
        <SlideOntologyMap moduleId="m5" title="Module 5 · 自动化验收与报错自愈" />
      </SlideShell>
    </Slide>
  );
}
