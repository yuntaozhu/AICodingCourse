import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M5 新增可视化页：浮点分摊丢钱 vs 整数分余数归首单的误差分布对比。
 */
export default function P80e() {
  return (
    <Slide backgroundColor="#020205" notes="M5 新增图 4：用实证条形图对比 1000 笔订单下两种结算算法的误差。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="deterministic_gate" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M5 图解 · 1 分钱尾差
        </div>
        <h2 className={slideType.title}>1000 笔跨境分账下来，浮点算法丢了多少账？</h2>
        <p className={`${slideType.body} text-slate-300`}>
          浮点四舍五入看似每次只差 1 分，跑满千单就会出现账实不符；整数分 + 余数归首单保持零误差。
        </p>

        <SlideEvidenceChart
          title="1000 笔多币种分账对账结果（%）"
          unit="%"
          data={[
            { label: "整数分 + 余分归首单守恒率", value: 100, group: "positive" },
            { label: "浮点四舍五入对账通过率", value: 64, group: "neutral" },
            { label: "千单累积尾差报警比例", value: -36, group: "negative" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
