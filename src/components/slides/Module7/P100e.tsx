import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M7 新增可视化页：每月算力账本与节省人天对比。
 */
export default function P100e() {
  return (
    <Slide backgroundColor="#020205" notes="M7 新增图 4：对比盲写返工与模块化路由后的算力成本与交付速度。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="rule_compounding" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M7 图解 · 算力账本
        </div>
        <h2 className={slideType.title}>拆层 + 大小模型路由后，算力账本与工时怎么变？</h2>

        <SlideEvidenceChart
          title="一人公司月度研发效率变化（%）"
          unit="%"
          data={[
            { label: "小模型承接常规改动节省费用", value: 64, group: "positive" },
            { label: "新功能周交付速度提升", value: 52, group: "neutral" },
            { label: "返工重生成浪费的 Token", value: -71, group: "negative" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
