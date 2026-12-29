import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M12 知识本体全景图：ACL 预过滤、版本淘汰与出处拒答。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m12" activeEntityId="acl_prefilter" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M12 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「先搜再删越权泄密」到「ACL 预过滤 + 有据作答/无据拒答」
        </h2>
        <SlideOntologyMap moduleId="m12" title="Module 12 · 给 Agent 装上真记忆" />
      </SlideShell>
    </Slide>
  );
}
