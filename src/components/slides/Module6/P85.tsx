import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyParamSim from "@/components/slides/common/SlideOntologyParamSim";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P85() {
  return (
    <Slide backgroundColor="#020205" notes="M6 第 5 页：用 Mafs 参数曲线看懂审查行数上限与三层密钥防护。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="review_batch_lines" />
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          Module 6 · 第 5 幕 · 三层密钥防护与审查粒度
        </div>
        <h2 className={slideType.title}>控制单次审查行数，并配好提交前密钥扫描门</h2>
        <SlideOntologyParamSim moduleId="m6" entityId="review_batch_lines" />
      </SlideShell>
    </Slide>
  );
}
