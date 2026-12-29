import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyMap from "@/components/slides/common/SlideOntologyMap";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function OntologySlide() {
  return (
    <Slide backgroundColor="#020205" notes="M4 知识本体全景图：项目规则文件与最小特权 MCP。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m4" />
        <div className={`${slideType.eyebrow} font-mono text-indigo-300 tracking-[0.2em]`}>
          课程知识本体 · M4 因果全景图
        </div>
        <h2 className="text-2xl font-bold text-white">
          从「全局规则打架」到「globs 触发 + 最小特权 MCP」
        </h2>
        <SlideOntologyMap moduleId="m4" title="Module 4 · Rules & MCP" />
      </SlideShell>
    </Slide>
  );
}
