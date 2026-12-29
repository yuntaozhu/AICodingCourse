import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyParamSim from "@/components/slides/common/SlideOntologyParamSim";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M6 新增可视化页：拖动 review_batch_lines，观察审查批量过大时漏检率上升。
 */
export default function P90d() {
  return (
    <Slide backgroundColor="#020205" notes="M6 新增图 3：拖动每次审查行数，看 3200 行 PR 为什么一定会漏检。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="precision_review" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M6 图解 · 审查批量大小
        </div>
        <h2 className={slideType.title}>一次审 3200 行 PR 必漏高危漏洞：控制单批行数</h2>

        <SlideOntologyParamSim moduleId="m6" />
      </SlideShell>
    </Slide>
  );
}
