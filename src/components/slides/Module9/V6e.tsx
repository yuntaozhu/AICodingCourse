import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M9 新增可视化页：有白盒地图 vs 盲猜排错的耗时对比。
 */
export default function V6e() {
  return (
    <Slide backgroundColor="#020205" notes="M9 新增图 4：对比盲猜复制报错给 AI 与按白盒四层定位的排错耗时。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m9" activeEntityId="whitebox_stack" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M9 图解 · 排错用时对比
        </div>
        <h2 className={slideType.title}>有白盒地图后，混合故障排错平均只需 5 分钟</h2>

        <SlideEvidenceChart
          title="4 类混合故障平均定位耗时（分钟）"
          unit="分钟"
          data={[
            { label: "盲目整段贴给 AI 重试", value: 45, group: "negative" },
            { label: "对照白盒四站定位后再修", value: 5, group: "positive" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
