import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M13-Eng 新增可视化页：规则评测与模型评测双层门禁各拦住什么。
 */
export default function DualEvalLayerSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M13-Eng 新增图 2：讲清代码规则层与模型语义层两道门禁的分工。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m13-eng" activeEntityId="dual_eval" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M13-Eng 图解 · 双层评测
        </div>
        <h2 className={slideType.title}>第一层用代码卡死底线，第二层再用模型审语义</h2>

        <SlideLayerStack
          title="双层 Eval 门禁分工"
          layers={[
            { tag: "第一层", title: "确定性脚本门禁（毫秒级、零成本）", description: "Zod 格式校验、跨租户 0 行探针、[docId] 集合交集校验", accent: "cyan", rightBadge: "必过硬门" },
            { tag: "第二层", title: "语义忠实度与红队评测（Promptfoo）", description: "检查是否编造未检索事实、是否被间接提示词诱导越权", accent: "purple", rightBadge: "上线复检" },
            { tag: "测功机", title: "换代减法对比（历史基线 + 硬骨头）", description: "升级模型后先跑两半区，确认不退化再删旧拐杖", accent: "emerald", rightBadge: "防漂移" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
